"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/prisma/db";
import { requireUser, requireRole, type CurrentUser } from "@/lib/auth";
import { MAX_REVISIONS, field, intField, safeUrl } from "@/lib/format";

export type FormState = { error?: string; ok?: boolean } | undefined;

type OrderStatus =
  | "WAITING_PAYMENT"
  | "PAID_ESCROW"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "REVISION"
  | "COMPLETED"
  | "DISPUTED"
  | "REFUNDED"
  | "PAID_OUT"
  | "CANCELLED";


type Party = "client" | "freelancer";

function partyOf(user: CurrentUser, order: { clientId: number; freelancerId: number }) {
  if (user.id === order.clientId) return "client" as const;
  if (user.id === order.freelancerId) return "freelancer" as const;
  return null;
}

function refresh(orderId: number) {
  revalidatePath(`/pesanan/${orderId}`);
  revalidatePath("/", "layout");
}

/**
 * Move an order between states inside a transaction with a row lock, so two
 * concurrent clicks cannot both apply. Throws when the caller is not the
 * expected party or the order is not in an allowed state.
 */
async function transition(
  orderId: number,
  by: Party,
  from: OrderStatus[],
  to: OrderStatus,
  extra: (order: { revisionCount: number }) => Record<string, unknown> = () => ({}),
) {
  const user = await requireUser();
  await db.transaction(async (tx) => {
    const order = await tx.orm.public.Order.where({ id: orderId }).forUpdate().first();
    if (!order || partyOf(user, order) !== by) {
      throw new Error("Kamu tidak berhak melakukan aksi ini.");
    }
    if (!from.includes(order.status as OrderStatus)) {
      throw new Error("Status pesanan sudah berubah. Muat ulang halaman.");
    }
    await tx.orm.public.Order.where({ id: order.id }).update({
      status: to,
      ...extra(order),
    });
  });
  refresh(orderId);
}

// ─── Client ────────────────────────────────────────────────────────────────

export async function submitPayment(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const orderId = intField(formData, "orderId") ?? 0;
  const user = await requireUser();
  const proofImageUrl = safeUrl(field(formData, "proofImageUrl"));
  if (!proofImageUrl) {
    return { error: "Masukkan link bukti transfer yang valid (https://...)." };
  }

  const order = await db.orm.public.Order.select("id", "clientId", "status", "agreedPrice")
    .first({ id: orderId });
  if (!order || order.clientId !== user.id) return { error: "Pesanan tidak ditemukan." };
  if (order.status !== "WAITING_PAYMENT") {
    return { error: "Pesanan ini tidak sedang menunggu pembayaran." };
  }

  const pending = await db.orm.public.Payment.select("id")
    .where({ orderId, status: "PENDING" })
    .first();
  if (pending) return { error: "Bukti transfer sebelumnya masih diverifikasi admin." };

  await db.orm.public.Payment.create({
    orderId,
    amount: order.agreedPrice,
    proofImageUrl,
  });
  refresh(orderId);
  return { ok: true };
}

export async function cancelOrder(orderId: number): Promise<void> {
  await transition(orderId, "client", ["WAITING_PAYMENT"], "CANCELLED");
}

export async function requestRevision(orderId: number): Promise<void> {
  await transition(orderId, "client", ["IN_REVIEW"], "REVISION", (order) => {
    if (order.revisionCount >= MAX_REVISIONS) {
      throw new Error(`Batas revisi (${MAX_REVISIONS}x) sudah tercapai.`);
    }
    return { revisionCount: order.revisionCount + 1 };
  });
}

/** Client approves the work: order completes and a payout is queued for the admin. */
export async function completeOrder(orderId: number): Promise<void> {
  const user = await requireUser();
  await db.transaction(async (tx) => {
    const order = await tx.orm.public.Order.where({ id: orderId }).forUpdate().first();
    if (!order || order.clientId !== user.id) throw new Error("Pesanan tidak ditemukan.");
    if (order.status !== "IN_REVIEW") throw new Error("Pesanan belum siap diselesaikan.");
    await finishOrder(tx, order);
  });
  refresh(orderId);
}

export async function submitReview(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const orderId = intField(formData, "orderId") ?? 0;
  const user = await requireUser();
  const rating = intField(formData, "rating");
  const comment = field(formData, "comment");
  if (!rating || rating > 5) return { error: "Pilih rating 1–5 bintang." };

  const order = await db.orm.public.Order.select("id", "clientId", "freelancerId", "status")
    .first({ id: orderId });
  if (!order || order.clientId !== user.id) return { error: "Pesanan tidak ditemukan." };
  if (order.status !== "COMPLETED" && order.status !== "PAID_OUT") {
    return { error: "Ulasan hanya bisa diberikan setelah pesanan selesai." };
  }
  const existing = await db.orm.public.Review.select("id")
    .where({ orderId, reviewerId: user.id })
    .first();
  if (existing) return { error: "Kamu sudah memberi ulasan untuk pesanan ini." };

  await db.orm.public.Review.create({
    orderId,
    reviewerId: user.id,
    revieweeId: order.freelancerId,
    rating,
    comment: comment || null,
  });
  refresh(orderId);
  return { ok: true };
}

// ─── Freelancer ────────────────────────────────────────────────────────────

export async function startWork(orderId: number): Promise<void> {
  await transition(orderId, "freelancer", ["PAID_ESCROW"], "IN_PROGRESS");
}

export async function deliverWork(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const orderId = intField(formData, "orderId") ?? 0;
  const user = await requireUser();
  const link = safeUrl(field(formData, "deliverableUrl"));
  const note = field(formData, "note");
  if (!link) return { error: "Masukkan link file hasil kerja (Google Drive, GitHub, dll)." };

  try {
    await db.transaction(async (tx) => {
      const order = await tx.orm.public.Order.where({ id: orderId }).forUpdate().first();
      if (!order || order.freelancerId !== user.id) throw new Error("Pesanan tidak ditemukan.");
      if (order.status !== "IN_PROGRESS" && order.status !== "REVISION") {
        throw new Error("Pesanan tidak sedang dikerjakan.");
      }
      await tx.orm.public.OrderMessage.create({
        orderId,
        senderId: user.id,
        message: `📦 Hasil pekerjaan dikirim${note ? `:\n${note}` : "."}`,
        attachmentUrl: link,
      });
      await tx.orm.public.Order.where({ id: orderId }).update({ status: "IN_REVIEW" });
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal mengirim hasil." };
  }
  refresh(orderId);
  return { ok: true };
}

// ─── Both parties ──────────────────────────────────────────────────────────

export async function openDispute(orderId: number): Promise<void> {
  const user = await requireUser();
  await db.transaction(async (tx) => {
    const order = await tx.orm.public.Order.where({ id: orderId }).forUpdate().first();
    if (!order || !partyOf(user, order)) throw new Error("Pesanan tidak ditemukan.");
    if (order.status !== "IN_REVIEW" && order.status !== "REVISION") {
      throw new Error("Sengketa hanya bisa diajukan saat review atau revisi.");
    }
    await tx.orm.public.Order.where({ id: orderId }).update({ status: "DISPUTED" });
  });
  refresh(orderId);
}

export async function sendMessage(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const orderId = intField(formData, "orderId") ?? 0;
  const user = await requireUser();
  const message = field(formData, "message");
  const attachmentRaw = field(formData, "attachmentUrl");
  const attachmentUrl = safeUrl(attachmentRaw);
  if (!message) return { error: "Pesan tidak boleh kosong." };
  if (message.length > 2000) return { error: "Pesan maksimal 2000 karakter." };
  if (attachmentRaw && !attachmentUrl) return { error: "Link lampiran tidak valid." };

  const order = await db.orm.public.Order.select("id", "clientId", "freelancerId")
    .first({ id: orderId });
  if (!order || (!partyOf(user, order) && user.role !== "ADMIN")) {
    return { error: "Pesanan tidak ditemukan." };
  }

  await db.orm.public.OrderMessage.create({
    orderId,
    senderId: user.id,
    message,
    attachmentUrl,
  });
  refresh(orderId);
  return { ok: true };
}

// ─── Admin ─────────────────────────────────────────────────────────────────

export async function verifyPayment(paymentId: number): Promise<void> {
  const admin = await requireRole("ADMIN");
  const orderId = await db.transaction(async (tx) => {
    const payment = await tx.orm.public.Payment.where({ id: paymentId }).forUpdate().first();
    if (!payment || payment.status !== "PENDING") throw new Error("Pembayaran sudah diproses.");
    const order = await tx.orm.public.Order.where({ id: payment.orderId }).forUpdate().first();
    if (!order || order.status !== "WAITING_PAYMENT") {
      throw new Error("Pesanan tidak sedang menunggu pembayaran.");
    }
    await tx.orm.public.Payment.where({ id: payment.id }).update({
      status: "VERIFIED",
      verifiedById: admin.id,
      verifiedAt: new Date(),
    });
    await tx.orm.public.Order.where({ id: order.id }).update({ status: "PAID_ESCROW" });
    return order.id;
  });
  refresh(orderId);
}

export async function rejectPayment(paymentId: number): Promise<void> {
  const admin = await requireRole("ADMIN");
  const payment = await db.orm.public.Payment.select("id", "orderId", "status")
    .first({ id: paymentId });
  if (!payment || payment.status !== "PENDING") throw new Error("Pembayaran sudah diproses.");
  await db.orm.public.Payment.where({ id: payment.id }).update({
    status: "REJECTED",
    verifiedById: admin.id,
    verifiedAt: new Date(),
  });
  refresh(payment.orderId);
}

export async function resolveDispute(
  orderId: number,
  decision: "freelancer" | "refund",
): Promise<void> {
  await requireRole("ADMIN");
  await db.transaction(async (tx) => {
    const order = await tx.orm.public.Order.where({ id: orderId }).forUpdate().first();
    if (!order || order.status !== "DISPUTED") throw new Error("Pesanan tidak dalam sengketa.");
    if (decision === "refund") {
      await tx.orm.public.Order.where({ id: order.id }).update({ status: "REFUNDED" });
    } else {
      await finishOrder(tx, order);
    }
  });
  refresh(orderId);
}

export async function markPayoutTransferred(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const payoutId = intField(formData, "payoutId") ?? 0;
  await requireRole("ADMIN");
  const proofImageUrl = safeUrl(field(formData, "proofImageUrl"));
  if (!proofImageUrl) return { error: "Masukkan link bukti transfer yang valid." };

  let orderId = 0;
  try {
    orderId = await db.transaction(async (tx) => {
      const payout = await tx.orm.public.Payout.where({ id: payoutId }).forUpdate().first();
      if (!payout || payout.status !== "PENDING") throw new Error("Payout sudah diproses.");
      await tx.orm.public.Payout.where({ id: payout.id }).update({
        status: "TRANSFERRED",
        proofImageUrl,
        transferredAt: new Date(),
      });
      await tx.orm.public.Order.where({ id: payout.orderId }).update({ status: "PAID_OUT" });
      return payout.orderId;
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal memproses payout." };
  }
  refresh(orderId);
  return { ok: true };
}

// ─── Shared ────────────────────────────────────────────────────────────────

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Mark an order COMPLETED and queue its payout with a snapshot of the freelancer's bank details. */
async function finishOrder(
  tx: Tx,
  order: { id: number; freelancerId: number; freelancerNetAmount: number },
) {
  const freelancer = await tx.orm.public.User.select(
    "bankName",
    "bankAccountNumber",
    "bankAccountName",
  ).first({ id: order.freelancerId });
  const bankDetailsSnapshot =
    freelancer?.bankName && freelancer.bankAccountNumber
      ? `${freelancer.bankName} ${freelancer.bankAccountNumber} a.n. ${freelancer.bankAccountName ?? "-"}`
      : "Belum diisi freelancer";

  await tx.orm.public.Order.where({ id: order.id }).update({
    status: "COMPLETED",
    completedAt: new Date(),
  });
  await tx.orm.public.Payout.create({
    orderId: order.id,
    freelancerId: order.freelancerId,
    amount: order.freelancerNetAmount,
    bankDetailsSnapshot,
  });
}
