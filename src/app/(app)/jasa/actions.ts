"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/prisma/db";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { calcFees, field, intField, safeUrl } from "@/lib/format";

export type FormState = { error?: string } | undefined;

export async function createService(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireRole("FREELANCER");

  const title = field(formData, "title");
  const description = field(formData, "description");
  const categoryId = intField(formData, "categoryId");
  const price = intField(formData, "price");
  const estimatedDays = intField(formData, "estimatedDays");
  const thumbnailRaw = field(formData, "thumbnailUrl");
  const thumbnailUrl = safeUrl(thumbnailRaw);

  if (title.length < 10) return { error: "Judul jasa minimal 10 karakter." };
  if (description.length < 30) return { error: "Deskripsi minimal 30 karakter." };
  if (!categoryId) return { error: "Pilih kategori." };
  if (!price || price < 10000) return { error: "Harga minimal Rp 10.000." };
  if (!estimatedDays || estimatedDays > 90) {
    return { error: "Estimasi pengerjaan 1–90 hari." };
  }
  if (thumbnailRaw && !thumbnailUrl) {
    return { error: "URL gambar harus diawali http:// atau https://" };
  }

  const category = await db.orm.public.Category.select("id").first({ id: categoryId });
  if (!category) return { error: "Kategori tidak ditemukan." };

  const service = await db.orm.public.Service.select("id").create({
    freelancerId: user.id,
    categoryId,
    title,
    description,
    price,
    estimatedDays,
    thumbnailUrl,
  });

  revalidatePath("/", "layout");
  redirect(`/jasa/${service.id}`);
}

export async function toggleService(serviceId: number): Promise<void> {
  const user = await requireRole("FREELANCER");
  const service = await db.orm.public.Service.select("id", "isActive")
    .where({ id: serviceId, freelancerId: user.id })
    .first();
  if (!service) throw new Error("Jasa tidak ditemukan.");

  await db.orm.public.Service.where({ id: service.id }).update({
    isActive: !service.isActive,
  });
  revalidatePath("/", "layout");
}

export async function orderService(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const serviceId = intField(formData, "serviceId") ?? 0;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/jasa/${serviceId}`);
  if (user.role !== "CLIENT") {
    return { error: "Hanya akun Client yang bisa memesan jasa." };
  }

  const briefNotes = field(formData, "briefNotes");
  if (briefNotes.length < 20) {
    return { error: "Jelaskan kebutuhanmu minimal 20 karakter." };
  }

  const service = await db.orm.public.Service.select("id", "freelancerId", "price", "isActive")
    .first({ id: serviceId });
  if (!service || !service.isActive) return { error: "Jasa tidak tersedia." };

  const order = await db.orm.public.Order.select("id").create({
    orderType: "SERVICE",
    serviceId: service.id,
    clientId: user.id,
    freelancerId: service.freelancerId,
    briefNotes,
    agreedPrice: service.price,
    ...calcFees(service.price),
  });

  revalidatePath("/", "layout");
  redirect(`/pesanan/${order.id}`);
}
