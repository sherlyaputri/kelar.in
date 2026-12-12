import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/prisma/db";
import { getCategories, likePattern } from "@/lib/queries";
import { rupiah, tanggal } from "@/lib/format";
import {
  EmptyState,
  PageHeader,
  PageShell,
  Skeleton,
  inputClass,
  primaryButton,
} from "@/components/ui";

export const metadata: Metadata = { title: "Proyek Terbuka — Kelar.in" };

export default function ProyekPage({ searchParams }: PageProps<"/proyek">) {
  return (
    <PageShell>
      <PageHeader
        title="Proyek yang Sedang Dibuka"
        subtitle="Ajukan penawaran untuk proyek sesuai keahlianmu, atau posting kebutuhanmu sendiri."
        action={
          <Link href="/proyek/baru" className={primaryButton}>
            + Posting Proyek
          </Link>
        }
      />
      <Suspense fallback={<Skeleton rows={4} />}>
        <ProjectList searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

function daysLeft(deadline: Date): string {
  const days = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "Lewat";
  if (days === 0) return "Hari ini";
  if (days === 1) return "Besok";
  return `${days} hari lagi`;
}

async function ProjectList({
  searchParams,
}: {
  searchParams: PageProps<"/proyek">["searchParams"];
}) {
  const params = await searchParams;
  // Query DB hanya saat request (bukan saat prerender).
  await io();
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const kategori = typeof params.kategori === "string" ? params.kategori : "";

  const categories = await getCategories();
  const active = categories.find((c) => c.slug === kategori);

  let query = db.orm.public.Project.where({ status: "OPEN" });
  if (active) query = query.where({ categoryId: active.id });
  if (q) query = query.where((p) => p.title.ilike(likePattern(q)));

  const projects = await query
    .include("category", (c) => c.select("name"))
    .include("client", (c) => c.select("name", "university"))
    .include("proposals", (p) => p.count())
    .orderBy((p) => p.createdAt.desc())
    .limit(60)
    .all();

  return (
    <>
      <form className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input name="q" defaultValue={q} placeholder="Cari proyek..." className={inputClass} />
        <select name="kategori" defaultValue={kategori} className={`${inputClass} sm:w-64`}>
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className={primaryButton}>
          Cari
        </button>
      </form>

      {projects.length === 0 ? (
        <EmptyState href="/proyek/baru" cta="Posting proyek">
          Belum ada proyek terbuka yang cocok.
        </EmptyState>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const left = daysLeft(p.deadline);
            const urgent = left === "Hari ini" || left === "Besok";
            return (
              <Link
                key={p.id}
                href={`/proyek/${p.id}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {p.category?.name}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        urgent ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"
                      }`}
                      title={tanggal(p.deadline)}
                    >
                      Deadline: {left}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold leading-snug text-slate-900">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    oleh {p.client?.name}
                    {p.client?.university ? ` • ${p.client.university}` : ""}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="block text-[11px] text-slate-400">Estimasi Budget</span>
                    <span className="text-sm font-bold text-indigo-600">
                      {rupiah(p.budgetMin)} – {rupiah(p.budgetMax)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {p.proposals} penawaran
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
