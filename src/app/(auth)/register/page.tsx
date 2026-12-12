import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Daftar — Kelar.in" };

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Buat akun Kelar.in
      </h1>
      <p className="mt-1.5 text-sm text-slate-600">
        Gratis. Pilih peranmu — kamu bisa mencari jasa atau menawarkan keahlian.
      </p>
      <div className="mt-6">
        <Suspense fallback={<RegisterForm defaultRole="CLIENT" />}>
          <RegisterWithRole searchParams={searchParams} />
        </Suspense>
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Masuk
        </Link>
      </p>
    </>
  );
}

async function RegisterWithRole({
  searchParams,
}: {
  searchParams: PageProps<"/register">["searchParams"];
}) {
  const { role } = await searchParams;
  return <RegisterForm defaultRole={role === "freelancer" ? "FREELANCER" : "CLIENT"} />;
}
