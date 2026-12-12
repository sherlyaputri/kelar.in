"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/prisma/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { calcFees, field, intField } from "@/lib/format";

export type FormState = { error?: string; ok?: boolean } | undefined;

export async function createProject(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireRole("CLIENT");

  const title = field(formData, "title");
  const description = field(formData, "description");
  const categoryId = intField(formData, "categoryId");
  const budgetMin = intField(formData, "budgetMin");
  const budgetMax = intField(formData, "budgetMax");
  const deadlineRaw = field(formData, "deadline");
  const deadline = new Date(`${deadlineRaw}T23:59:59`);

  if (title.length < 10) return { error: "Judul proyek minimal 10 karakter." };
  if (description.length < 30) return { error: "Deskripsi minimal 30 karakter." };
  if (!categoryId) return { error: "Pilih kategori." };
  if (!budgetMin || !budgetMax || budgetMin < 10000) {
    return { error: "Budget minimal Rp 10.000." };
  }
  if (budgetMax < budgetMin) {
    return { error: "Budget maksimal harus ≥ budget minimal." };
  }
  if (!deadlineRaw || Number.isNaN(deadline.getTime()) || deadline.getTime() < Date.now()) {
    return { error: "Deadline harus tanggal di masa depan." };
  }

  const category = await db.orm.public.Category.select("id").first({ id: categoryId });
  if (!category) return { error: "Kategori tidak ditemukan." };

  const project = await db.orm.public.Project.select("id").create({
    clientId: user.id,
    categoryId,
    title,
    description,
    budgetMin,
    budgetMax,
    deadline,
  });

  revalidatePath("/", "layout");
  redirect(`/proyek/${project.id}`);
}

export async function submitProposal(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const projectId = intField(formData, "projectId") ?? 0;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/proyek/${projectId}`);
  if (user.role !== "FREELANCER") {
    return { error: "Hanya akun Freelancer yang bisa mengajukan penawaran." };
  }

  const bidAmount = intField(formData, "bidAmount");
  const estimatedDays = intField(formData, "estimatedDays");
  const coverLetter = field(formData, "coverLetter");

  if (!bidAmount || bidAmount < 10000) return { error: "Penawaran minimal Rp 10.000." };
  if (!estimatedDays || estimatedDays > 90) return { error: "Estimasi 1–90 hari." };
  if (coverLetter.length < 20) return { error: "Catatan penawaran minimal 20 karakter." };

  const project = await db.orm.public.Project.select("id", "status", "clientId")
    .first({ id: projectId });
  if (!project || project.status !== "OPEN") {
    return { error: "Proyek ini sudah tidak menerima penawaran." };
  }

  const existing = await db.orm.public.Proposal.select("id")
    .where({ projectId, freelancerId: user.id })
    .first();
  if (existing) return { error: "Kamu sudah mengajukan penawaran untuk proyek ini." };

  await db.orm.public.Proposal.create({
    projectId,
    freelancerId: user.id,
    bidAmount,
    estimatedDays,
    coverLetter,
  });

  revalidatePath("/", "layout");
  return { ok: true };
}

/** Client accepts one proposal: rejects the others, closes the project and opens an Order. */
export async function acceptProposal(proposalId: number): Promise<void> {
  const user = await requireRole("CLIENT");

  const orderId = await db.transaction(async (tx) => {
    const proposal = await tx.orm.public.Proposal.where({ id: proposalId })
      .forUpdate()
      .first();
    if (!proposal || proposal.status !== "PENDING") {
      throw new Error("Penawaran tidak ditemukan atau sudah diproses.");
    }

    const project = await tx.orm.public.Project.where({ id: proposal.projectId })
      .forUpdate()
      .first();
    if (!project || project.clientId !== user.id) {
      throw new Error("Kamu tidak berhak menerima penawaran ini.");
    }
    if (project.status !== "OPEN") throw new Error("Proyek sudah tidak terbuka.");

    await tx.orm.public.Proposal.where({ projectId: project.id }).updateAll({
      status: "REJECTED",
    });
    await tx.orm.public.Proposal.where({ id: proposal.id }).update({ status: "ACCEPTED" });
    await tx.orm.public.Project.where({ id: project.id }).update({ status: "IN_PROGRESS" });

    const order = await tx.orm.public.Order.select("id").create({
      orderType: "PROJECT",
      projectId: project.id,
      clientId: user.id,
      freelancerId: proposal.freelancerId,
      briefNotes: `${project.title}\n\n${project.description}`,
      agreedPrice: proposal.bidAmount,
      ...calcFees(proposal.bidAmount),
    });
    return order.id;
  });

  revalidatePath("/", "layout");
  redirect(`/pesanan/${orderId}`);
}

export async function cancelProject(projectId: number): Promise<void> {
  const user = await requireRole("CLIENT");
  const project = await db.orm.public.Project.select("id", "status")
    .where({ id: projectId, clientId: user.id })
    .first();
  if (!project || project.status !== "OPEN") {
    throw new Error("Proyek tidak dapat dibatalkan.");
  }
  await db.orm.public.Project.where({ id: project.id }).update({ status: "CANCELLED" });
  await db.orm.public.Proposal.where({ projectId: project.id, status: "PENDING" }).updateAll({
    status: "REJECTED",
  });
  revalidatePath("/", "layout");
}
