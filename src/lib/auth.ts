import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { getSessionUserId } from "./session";

export type Role = "CLIENT" | "FREELANCER" | "ADMIN";

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

/** The signed-in user (deduplicated per request), or null. Never exposes passwordHash. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const userId = await getSessionUserId();
  if (userId === null) return null;
  const user = await db.orm.public.User.select("id", "name", "email", "role")
    .where({ id: userId })
    .first();
  return user ? { ...user, role: user.role as Role } : null;
});

/** Redirects to /login when not signed in. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Redirects to /dashboard when the user's role is not allowed. */
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}
