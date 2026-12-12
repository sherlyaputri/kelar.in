"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Terjadi kesalahan</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        {process.env.NODE_ENV === "development"
          ? error.message
          : "Aksi tidak dapat diproses. Coba muat ulang halaman."}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Coba lagi
        </button>
        <Link
          href="/dashboard"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
        >
          Ke Dashboard
        </Link>
      </div>
    </main>
  );
}
