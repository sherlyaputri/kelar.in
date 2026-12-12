"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/prisma/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import { field } from "@/lib/format";

export type AuthState = { error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow redirects to local paths. */
function safeNext(value: string): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export async function register(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const role = field(formData, "role");
  const university = field(formData, "university");
  const major = field(formData, "major");

  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  if (!EMAIL_RE.test(email)) return { error: "Format email tidak valid." };
  if (password.length < 8) return { error: "Password minimal 8 karakter." };
  if (role !== "CLIENT" && role !== "FREELANCER") {
    return { error: "Pilih peran: Client atau Freelancer." };
  }

  const existing = await db.orm.public.User.select("id").where({ email }).first();
  if (existing) return { error: "Email sudah terdaftar. Silakan masuk." };

  const user = await db.orm.public.User.select("id").create({
    name,
    email,
    passwordHash: await hashPassword(password),
    role,
    university: university || null,
    major: major || null,
  });

  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(role === "FREELANCER" ? "/dashboard/profil?welcome=1" : "/dashboard");
}

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const nextRaw = field(formData, "next");

  if (!email || !password) return { error: "Email dan password wajib diisi." };

  const user = await db.orm.public.User.select("id", "passwordHash", "role")
    .where({ email })
    .first();
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Email atau password salah." };
  }

  await createSession(user.id);
  revalidatePath("/", "layout");
  // Admin langsung ke Panel Admin, kecuali diarahkan ke halaman tertentu (mis. /pesanan/5).
  const next = safeNext(nextRaw);
  redirect(user.role === "ADMIN" && next === "/dashboard" ? "/admin" : next);
}

export async function logout(): Promise<void> {
  await deleteSession();
  revalidatePath("/", "layout");
  redirect("/");
}
