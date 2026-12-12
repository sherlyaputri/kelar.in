import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/prisma/db";
import { getCurrentUser } from "@/lib/auth";
import { ShowForRoles } from "@/components/RoleGate";
import { getCategories, likePattern } from "@/lib/queries";
import { ProjectCard } from "@/components/Cards";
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
          <Suspense fallback={null}>
            <ShowForRoles roles={["CLIENT"]} guests>
              <Link href="/proyek/baru" className={primaryButton}>
                + Posting Proyek
              </Link>
            </ShowForRoles>
          </Suspense>
        }
      />
      <Suspense fallback={<Skeleton rows={4} />}>
        <ProjectList searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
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

  // Tombol CTA hanya untuk CLIENT (atau tamu, yang akan diminta login).
  const user = await getCurrentUser();
  const emptyCta =
    !user || user.role === "CLIENT" ? { href: "/proyek/baru", cta: "Posting proyek" } : {};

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
        <EmptyState {...emptyCta}>
          Belum ada proyek terbuka yang cocok.
        </EmptyState>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </>
  );
}
