import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/format";
import { logout } from "@/app/(auth)/actions";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-sm shadow-indigo-500/20">
            K
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Kelar<span className="text-indigo-600">.in</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#kategori" className="transition hover:text-slate-900">
            Kategori
          </Link>
          <Link href="/jasa" className="transition hover:text-slate-900">
            Eksplorasi Jasa
          </Link>
          <Link href="/proyek" className="transition hover:text-slate-900">
            Proyek Terbuka
          </Link>
          <Link href="/#keunggulan" className="transition hover:text-slate-900">
            Cara Kerja
          </Link>
        </nav>

        {/* Neutral placeholder while the session loads, so a signed-in user
            is never shown the guest buttons (and vice versa). */}
        <Suspense fallback={<div className="h-10 w-40 animate-pulse rounded-xl bg-slate-100" />}>
          <UserActions />
        </Suspense>
      </div>
    </header>
  );
}

function GuestActions() {
  return (
    <div className="flex items-center gap-3">
      <Link
        href="/login"
        className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-block"
      >
        Masuk
      </Link>
      <Link
        href="/register"
        className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-600"
      >
        Mulai Sekarang
      </Link>
    </div>
  );
}

async function UserActions() {
  const user = await getCurrentUser();
  if (!user) return <GuestActions />;

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-block"
        >
          Panel Admin
        </Link>
      )}
      <Link
        href="/dashboard"
        className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 transition hover:border-indigo-300"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block max-w-32 truncate text-sm font-semibold text-slate-900">
            {user.name}
          </span>
          <span className="block text-[11px] text-slate-500">{ROLE_LABEL[user.role]}</span>
        </span>
      </Link>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          Keluar
        </button>
      </form>
    </div>
  );
}
