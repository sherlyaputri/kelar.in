import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/prisma/db";
import { getCurrentUser } from "@/lib/auth";
import { ShowForRoles } from "@/components/RoleGate";
import { getCategories, likePattern } from "@/lib/queries";
import { ServiceCard } from "@/components/Cards";
import {
  EmptyState,
  PageHeader,
  PageShell,
  Skeleton,
  inputClass,
  primaryButton,
} from "@/components/ui";

export const metadata: Metadata = { title: "Eksplorasi Jasa — Kelar.in" };

export default function JasaPage({ searchParams }: PageProps<"/jasa">) {
  return (
    <PageShell>
      <PageHeader
        title="Eksplorasi Jasa"
        subtitle="Pilih jasa siap pesan dari talenta mahasiswa lintas jurusan."
        action={
          <Suspense fallback={null}>
            <ShowForRoles roles={["FREELANCER"]} guests>
              <Link href="/jasa/baru" className={primaryButton}>
                + Tawarkan Jasa
              </Link>
            </ShowForRoles>
          </Suspense>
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

  // Tombol CTA hanya untuk FREELANCER (atau tamu, yang akan diminta login).
  const user = await getCurrentUser();
  const emptyCta =
    !user || user.role === "FREELANCER" ? { href: "/jasa/baru", cta: "Tawarkan jasa pertama" } : {};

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
        <EmptyState {...emptyCta}>
          Belum ada jasa yang cocok dengan pencarianmu.
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <ServiceCard key={s.id} s={s} />
          ))}
        </div>
      )}
    </>
  );
}
