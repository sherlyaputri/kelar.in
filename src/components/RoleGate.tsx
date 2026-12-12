import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser, type Role } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/format";
import { Card, primaryButton } from "@/components/ui";

/**
 * Renders children only for the given roles. Guests see them too when
 * `guests` is set (the target page will ask them to log in).
 * Must be rendered inside <Suspense> because it reads the session cookie.
 */
export async function ShowForRoles({
  roles,
  guests = false,
  children,
}: {
  roles: Role[];
  guests?: boolean;
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) return guests ? children : null;
  return roles.includes(user.role) ? children : null;
}

/**
 * Guards a whole page: guests go to /login, users with the wrong role
 * get an "access denied" notice instead of the page content.
 * Must be rendered inside <Suspense> because it reads the session cookie.
 */
export async function RoleGate({
  roles,
  loginNext,
  children,
}: {
  roles: Role[];
  loginNext: string;
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(loginNext)}`);
  if (roles.includes(user.role)) return children;

  const allowed = roles.map((r) => ROLE_LABEL[r]).join(" / ");
  return (
    <div className="mx-auto max-w-lg">
      <Card className="text-center">
        <h1 className="text-xl font-bold text-slate-900">Akses ditolak</h1>
        <p className="mt-2 text-sm text-slate-600">
          Halaman ini khusus untuk akun <strong>{allowed}</strong>. Kamu masuk sebagai{" "}
          <strong>{ROLE_LABEL[user.role]}</strong>.
        </p>
        <Link href="/dashboard" className={`${primaryButton} mt-5`}>
          Kembali ke Dashboard
        </Link>
      </Card>
    </div>
  );
}
