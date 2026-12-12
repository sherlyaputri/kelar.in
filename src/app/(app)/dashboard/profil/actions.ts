"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/prisma/db";
import { requireRole, requireUser } from "@/lib/auth";
import { field, intField, safeUrl } from "@/lib/format";

export type FormState = { error?: string; ok?: boolean } | undefined;

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const name = field(formData, "name");
  const avatarRaw = field(formData, "avatarUrl");
  const avatarUrl = safeUrl(avatarRaw);
  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  if (avatarRaw && !avatarUrl) return { error: "URL foto profil tidak valid." };

  const opt = (key: string) => field(formData, key) || null;

  await db.orm.public.User.where({ id: user.id }).update({
    name,
    university: opt("university"),
    major: opt("major"),
    bio: opt("bio"),
    avatarUrl,
    // Rekening pencairan hanya relevan untuk freelancer.
    ...(user.role === "FREELANCER" && {
      bankName: opt("bankName"),
      bankAccountNumber: opt("bankAccountNumber"),
      bankAccountName: opt("bankAccountName"),
    }),
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function addPortfolio(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireRole("FREELANCER");
  const title = field(formData, "title");
  const description = field(formData, "description");
  const categoryId = intField(formData, "categoryId");
  const imageRaw = field(formData, "imageUrl");
  const linkRaw = field(formData, "projectLink");
  const imageUrl = safeUrl(imageRaw);
  const projectLink = safeUrl(linkRaw);

  if (title.length < 3) return { error: "Judul portofolio minimal 3 karakter." };
  if (!categoryId) return { error: "Pilih kategori." };
  if ((imageRaw && !imageUrl) || (linkRaw && !projectLink)) {
    return { error: "Link harus diawali http:// atau https://" };
  }

  await db.orm.public.Portfolio.create({
    freelancerId: user.id,
    categoryId,
    title,
    description: description || null,
    imageUrl,
    projectLink,
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deletePortfolio(portfolioId: number): Promise<void> {
  const user = await requireRole("FREELANCER");
  await db.orm.public.Portfolio.where({ id: portfolioId, freelancerId: user.id }).deleteAll();
  revalidatePath("/", "layout");
}
