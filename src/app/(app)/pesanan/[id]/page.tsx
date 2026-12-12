import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/prisma/db";
import { requireUser } from "@/lib/auth";
import { MAX_REVISIONS, rupiah, tanggal, tanggalWaktu } from "@/lib/format";
import {
  Card,
  PageShell,
  Skeleton,
  StatusBadge,
  dangerButton,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import {
  cancelOrder,
  completeOrder,
  openDispute,
  rejectPayment,
  requestRevision,
  resolveDispute,
  startWork,
  verifyPayment,
} from "../actions";
import {
  DeliverForm,
  MessageForm,
  PaymentForm,
  PayoutForm,
  ReviewForm,
} from "./OrderForms";

const STEPS = [
  { key: "WAITING_PAYMENT", label: "Pembayaran" },
  { key: "PAID_ESCROW", label: "Dana Aman" },
  { key: "IN_PROGRESS", label: "Dikerjakan" },
  { key: "IN_REVIEW", label: "Review" },
  { key: "COMPLETED", label: "Selesai" },
  { key: "PAID_OUT", label: "Dicairkan" },
];
const STEP_INDEX: Record<string, number> = {
  WAITING_PAYMENT: 0,
  PAID_ESCROW: 1,
  IN_PROGRESS: 2,
  REVISION: 2,
  IN_REVIEW: 3,
  DISPUTED: 3,
  COMPLETED: 4,
  PAID_OUT: 5,
};

const PAYMENT_STATUS: Record<string, string> = {
  PENDING: "Menunggu verifikasi",
  VERIFIED: "Terverifikasi",
  REJECTED: "Ditolak",
};

export default function OrderPage({ params }: PageProps<"/pesanan/[id]">) {
  return (
    <PageShell>
      <Link href="/dashboard" className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← Kembali ke dashboard
      </Link>
      <div className="mt-4">
        <Suspense fallback={<Skeleton rows={4} />}>
          <OrderWorkspace params={params} />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function OrderWorkspace({ params }: { params: PageProps<"/pesanan/[id]">["params"] }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();

  const order = await db.orm.public.Order.where({ id })
    .include("client", (u) => u.select("id", "name", "university"))
    .include("freelancer", (u) => u.select("id", "name", "university"))
    .include("service", (s) => s.select("id", "title"))
    .include("project", (p) => p.select("id", "title"))
    .include("payments", (p) => p.orderBy((x) => x.createdAt.desc()))
    .include("payout", (p) =>
      p.select("id", "amount", "status", "bankDetailsSnapshot", "proofImageUrl", "transferredAt"),
    )
    .include("messages", (m) =>
      m
        .include("sender", (u) => u.select("id", "name", "role"))
        .orderBy((x) => x.createdAt.asc()),
    )
    .include("reviews", (r) => r.select("id", "rating", "comment"))
    .first();
  if (!order) notFound();

  const isClient = user.id === order.clientId;
  const isFreelancer = user.id === order.freelancerId;
  const isAdmin = user.role === "ADMIN";
  if (!isClient && !isFreelancer && !isAdmin) notFound();

  const status = order.status;
  const title = order.service?.title ?? order.project?.title ?? `Pesanan #${order.id}`;
  const pendingPayment = order.payments.find((p) => p.status === "PENDING");
  const stepIndex = STEP_INDEX[status] ?? -1;
  const review = order.reviews[0];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Pesanan #{order.id} • {order.orderType === "SERVICE" ? "Katalog Jasa" : "Posting Proyek"}
            </p>
            <StatusBadge status={status} />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Client: <strong className="text-slate-700">{order.client?.name}</strong> • Freelancer:{" "}
            <strong className="text-slate-700">{order.freelancer?.name}</strong> • Dibuat{" "}
            {tanggal(order.createdAt)}
          </p>

          {stepIndex >= 0 && (
            <ol className="mt-6 grid grid-cols-6 gap-2">
              {STEPS.map((step, i) => (
                <li key={step.key} className="text-center">
                  <div
                    className={`h-1.5 rounded-full ${i <= stepIndex ? "bg-indigo-600" : "bg-slate-200"}`}
                  />
                  <span
                    className={`mt-1.5 block text-[11px] font-medium ${
                      i <= stepIndex ? "text-indigo-700" : "text-slate-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Brief</p>
            <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{order.briefNotes}</p>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Diskusi & Hasil Kerja</h2>
          <ul className="mt-4 space-y-3">
            {order.messages.length === 0 && (
              <li className="text-sm text-slate-500">Belum ada pesan. Mulai diskusi di bawah.</li>
            )}
            {order.messages.map((m) => {
              const mine = m.senderId === user.id;
              return (
                <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      mine ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    <p className={`text-[11px] font-semibold ${mine ? "text-indigo-100" : "text-slate-500"}`}>
                      {m.sender?.name}
                      {m.sender?.role === "ADMIN" ? " (Admin)" : ""} • {tanggalWaktu(m.createdAt)}
                    </p>
                    <p className="mt-0.5 whitespace-pre-line">{m.message}</p>
                    {m.attachmentUrl && (
                      <a
                        href={m.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-1 inline-block text-xs font-semibold underline ${
                          mine ? "text-white" : "text-indigo-600"
                        }`}
                      >
                        Buka lampiran →
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {!["CANCELLED", "REFUNDED", "PAID_OUT"].includes(status) && (
            <div className="mt-5 border-t border-slate-100 pt-5">
              <MessageForm orderId={order.id} />
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Harga Disepakati</p>
          <p className="text-2xl font-bold text-slate-900">{rupiah(order.agreedPrice)}</p>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between text-slate-500">
              <dt>Komisi platform</dt>
              <dd>{rupiah(order.adminFee)}</dd>
            </div>
            <div className="flex justify-between text-slate-500">
              <dt>Diterima freelancer</dt>
              <dd className="font-semibold text-slate-700">{rupiah(order.freelancerNetAmount)}</dd>
            </div>
            <div className="flex justify-between text-slate-500">
              <dt>Revisi</dt>
              <dd>
                {order.revisionCount}/{MAX_REVISIONS}
              </dd>
            </div>
          </dl>
        </Card>

        {/* ── Aksi sesuai peran & status ── */}
        <Card>
          <h2 className="font-bold text-slate-900">Langkah Selanjutnya</h2>
          <div className="mt-3 space-y-3 text-sm text-slate-600">
            {status === "WAITING_PAYMENT" && isClient && (
              <>
                <PaymentInstructions amount={order.agreedPrice} />
                {pendingPayment ? (
                  <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 font-medium text-amber-700">
                    Bukti transfer sedang diverifikasi admin.
                  </p>
                ) : (
                  <PaymentForm orderId={order.id} />
                )}
                <form action={cancelOrder.bind(null, order.id)}>
                  <button type="submit" className={`${dangerButton} w-full`}>
                    Batalkan Pesanan
                  </button>
                </form>
              </>
            )}
            {status === "WAITING_PAYMENT" && isFreelancer && (
              <p>Menunggu client membayar ke rekening Kelar.in. Jangan mulai bekerja dulu.</p>
            )}

            {status === "PAID_ESCROW" &&
              (isFreelancer ? (
                <>
                  <p>Dana client sudah aman di escrow Kelar.in. Silakan mulai bekerja.</p>
                  <form action={startWork.bind(null, order.id)}>
                    <button type="submit" className={`${primaryButton} w-full`}>
                      Mulai Kerjakan
                    </button>
                  </form>
                </>
              ) : (
                <p>Pembayaran terverifikasi. Menunggu freelancer mulai bekerja.</p>
              ))}

            {(status === "IN_PROGRESS" || status === "REVISION") &&
              (isFreelancer ? (
                <>
                  {status === "REVISION" && (
                    <p className="font-medium text-orange-700">
                      Client meminta revisi — cek diskusi untuk detailnya.
                    </p>
                  )}
                  <DeliverForm orderId={order.id} />
                </>
              ) : (
                <p>Freelancer sedang mengerjakan pesanan.</p>
              ))}

            {status === "IN_REVIEW" &&
              (isClient ? (
                <>
                  <p>Hasil kerja sudah dikirim. Periksa lampiran di diskusi.</p>
                  <form action={completeOrder.bind(null, order.id)}>
                    <button type="submit" className={`${primaryButton} w-full`}>
                      Terima & Selesaikan
                    </button>
                  </form>
                  {order.revisionCount < MAX_REVISIONS && (
                    <form action={requestRevision.bind(null, order.id)}>
                      <button type="submit" className={`${secondaryButton} w-full`}>
                        Minta Revisi ({MAX_REVISIONS - order.revisionCount} tersisa)
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <p>Menunggu client meninjau hasil kerja.</p>
              ))}

            {(status === "IN_REVIEW" || status === "REVISION") && (isClient || isFreelancer) && (
              <form action={openDispute.bind(null, order.id)}>
                <button type="submit" className={`${dangerButton} w-full`}>
                  Ajukan Sengketa ke Admin
                </button>
              </form>
            )}

            {status === "DISPUTED" &&
              (isAdmin ? (
                <div className="grid gap-2">
                  <form action={resolveDispute.bind(null, order.id, "freelancer")}>
                    <button type="submit" className={`${primaryButton} w-full`}>
                      Putuskan: Bayar Freelancer
                    </button>
                  </form>
                  <form action={resolveDispute.bind(null, order.id, "refund")}>
                    <button type="submit" className={`${dangerButton} w-full`}>
                      Putuskan: Refund Client
                    </button>
                  </form>
                </div>
              ) : (
                <p>Sengketa sedang ditinjau admin. Jelaskan masalahmu di diskusi.</p>
              ))}

            {status === "COMPLETED" && (
              <p>
                Pesanan selesai.{" "}
                {isFreelancer
                  ? "Dana akan segera dicairkan admin ke rekeningmu."
                  : "Dana sedang diproses untuk dicairkan ke freelancer."}
              </p>
            )}
            {status === "PAID_OUT" && <p>Dana telah dicairkan ke freelancer. Terima kasih!</p>}
            {status === "CANCELLED" && <p>Pesanan dibatalkan.</p>}
            {status === "REFUNDED" && <p>Dana telah dikembalikan ke client.</p>}

            {(status === "COMPLETED" || status === "PAID_OUT") && isClient && !review && (
              <ReviewForm orderId={order.id} />
            )}
            {review && (
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-amber-500">{"★".repeat(review.rating)}</p>
                {review.comment && <p className="mt-1 text-slate-700">{review.comment}</p>}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-bold text-slate-900">Riwayat Pembayaran</h2>
          {order.payments.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Belum ada bukti transfer.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {order.payments.map((p) => (
                <li key={p.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-800">{rupiah(p.amount)}</span>
                    <span className="text-xs text-slate-500">{PAYMENT_STATUS[p.status]}</span>
                  </div>
                  <a
                    href={p.proofImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs font-semibold text-indigo-600"
                  >
                    Lihat bukti →
                  </a>
                  {isAdmin && p.status === "PENDING" && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <form action={verifyPayment.bind(null, p.id)}>
                        <button type="submit" className={`${primaryButton} w-full`}>
                          Approve
                        </button>
                      </form>
                      <form action={rejectPayment.bind(null, p.id)}>
                        <button type="submit" className={`${dangerButton} w-full`}>
                          Tolak
                        </button>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {order.payout && (isAdmin || isFreelancer) && (
          <Card>
            <h2 className="font-bold text-slate-900">Pencairan Dana</h2>
            <p className="mt-2 text-sm text-slate-600">
              {rupiah(order.payout.amount)} ke <strong>{order.payout.bankDetailsSnapshot}</strong>
            </p>
            {order.payout.status === "TRANSFERRED" ? (
              <p className="mt-2 text-sm text-emerald-700">
                Ditransfer {order.payout.transferredAt ? tanggal(order.payout.transferredAt) : ""}
                {order.payout.proofImageUrl && (
                  <>
                    {" "}•{" "}
                    <a
                      href={order.payout.proofImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                    >
                      bukti
                    </a>
                  </>
                )}
              </p>
            ) : isAdmin ? (
              <div className="mt-3">
                <PayoutForm payoutId={order.payout.id} />
              </div>
            ) : (
              <p className="mt-2 text-sm text-amber-700">Menunggu transfer dari admin.</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

function PaymentInstructions({ amount }: { amount: number }) {
  const bank = process.env["PAYMENT_BANK_NAME"] || "BCA";
  const number = process.env["PAYMENT_ACCOUNT_NUMBER"] || "(atur PAYMENT_ACCOUNT_NUMBER di .env)";
  const name = process.env["PAYMENT_ACCOUNT_NAME"] || "Kelar.in";
  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
        Transfer ke Rekening Bersama
      </p>
      <p className="mt-2 font-bold text-slate-900">
        {bank} {number}
      </p>
      <p className="text-slate-600">a.n. {name}</p>
      <p className="mt-2 text-slate-600">
        Nominal: <strong className="text-slate-900">{rupiah(amount)}</strong>
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Setelah transfer, unggah foto bukti ke Google Drive/Imgur lalu tempel link-nya di bawah.
      </p>
    </div>
  );
}
