import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/prisma/db";
import { getCategories, likePattern, averageRating } from "@/lib/queries";
import { rupiah } from "@/lib/format";
import {
  EmptyState,
  PageHeader,
  PageShell,
  Skeleton,
  inputClass,
  primaryButton,
} from "@/components/ui";

export const metadata: Metadata = { title: "Eksplorasi Jasa — Kelar.in" };

const COVERS = [
  "from-indigo-600 via-violet-600 to-purple-600",
  "from-amber-500/90 via-orange-500 to-rose-500",
  "from-rose-500 via-pink-500 to-fuchsia-600",
  "from-emerald-500 via-teal-500 to-cyan-600",
  "from-sky-500 via-blue-500 to-indigo-600",
];

export default function JasaPage({ searchParams }: PageProps<"/jasa">) {
  return (
    <PageShell>
      <PageHeader
        title="Eksplorasi Jasa"
        subtitle="Pilih jasa siap pesan dari talenta mahasiswa lintas jurusan."
        action={
          <Link href="/jasa/baru" className={primaryButton}>
            + Tawarkan Jasa
          </Link>
        }
      />
      <Suspense fallback={<Skeleton rows={4} />}>
        <ServiceList searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function ServiceList({
  searchParams,
}: {
  searchParams: PageProps<"/jasa">["searchParams"];
}) {
  const params = await searchParams;
  // Query DB hanya saat request (bukan saat prerender).
  await io();
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const kategori = typeof params.kategori === "string" ? params.kategori : "";

  const categories = await getCategories();
  const active = categories.find((c) => c.slug === kategori);

  let query = db.orm.public.Service.where({ isActive: true });
  if (active) query = query.where({ categoryId: active.id });
  if (q) query = query.where((s) => s.title.ilike(likePattern(q)));

  const services = await query
    .include("freelancer", (f) =>
      f
        .select("id", "name", "university", "major")
        .include("receivedReviews", (r) => r.avg("rating")),
    )
    .include("category", (c) => c.select("name"))
    .orderBy((s) => s.createdAt.desc())
    .limit(60)
    .all();

  return (
    <>
      <form className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          name="q"
          defaultValue={q}
          placeholder="Cari jasa AutoCAD, Next.js, SPSS..."
          className={inputClass}
        />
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

      {services.length === 0 ? (
        <EmptyState href="/jasa/baru" cta="Tawarkan jasa pertama">
          Belum ada jasa yang cocok dengan pencarianmu.
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <Link
              key={s.id}
              href={`/jasa/${s.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div
                className={`relative h-36 bg-gradient-to-br ${COVERS[s.categoryId % COVERS.length]} bg-cover bg-center p-4`}
                style={s.thumbnailUrl ? { backgroundImage: `url(${JSON.stringify(s.thumbnailUrl)})` } : undefined}
              >
                <span className="inline-block rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                  {s.category?.name}
                </span>
                <div className="absolute right-3 bottom-3 rounded-lg bg-slate-900/60 px-2 py-0.5 text-[11px] font-medium text-white">
                  Est. {s.estimatedDays} Hari
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-slate-700">
                      {s.freelancer?.name}
                    </span>
                    <span className="shrink-0 font-semibold text-amber-500">
                      ★ {averageRating(s.freelancer?.receivedReviews ?? null)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {[s.freelancer?.major, s.freelancer?.university].filter(Boolean).join(" • ")}
                  </p>
                  <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-indigo-600">
                    {s.title}
                  </h3>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <span className="block text-[10px] uppercase tracking-wide text-slate-400">
                    Harga
                  </span>
                  <span className="text-sm font-bold text-slate-900">{rupiah(s.price)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
