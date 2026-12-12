import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk — Kelar.in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Selamat datang kembali
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Masuk untuk mengelola pesanan dan proyekmu.
      </p>
      <div className="mt-6">
        <Suspense fallback={<LoginForm next="/dashboard" />}>
          <LoginWithNext searchParams={searchParams} />
        </Suspense>
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Daftar gratis
        </Link>
      </p>
    </>
  );
}

async function LoginWithNext({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : "/dashboard"} />;
}
