import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { requireUser, type CurrentUser } from "@/lib/auth";
import { ROLE_LABEL, rupiah, tanggal } from "@/lib/format";
import {
  Card,
  EmptyState,
  PageShell,
  Skeleton,
  StatusBadge,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { toggleService } from "../jasa/actions";

export const metadata: Metadata = { title: "Dashboard — Kelar.in" };

export default function DashboardPage() {
  return (
    <PageShell>
      <Suspense fallback={<Skeleton rows={4} />}>
        <Dashboard />
      </Suspense>
    </PageShell>
  );
}

async function Dashboard() {
  const user = await requireUser();
  // Admin tidak punya dashboard sendiri: langsung ke Panel Admin.
  if (user.role === "ADMIN") redirect("/admin");
  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">{ROLE_LABEL[user.role]}</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Halo, {user.name.split(" ")[0]} 👋
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/profil" className={secondaryButton}>
            Edit Profil
          </Link>
          {user.role === "CLIENT" && (
            <>
              <Link href="/jasa" className={secondaryButton}>
                Cari Jasa
              </Link>
              <Link href="/proyek/baru" className={primaryButton}>
                + Posting Proyek
              </Link>
            </>
          )}
          {user.role === "FREELANCER" && (
            <>
              <Link href="/proyek" className={secondaryButton}>
                Cari Proyek
              </Link>
              <Link href="/jasa/baru" className={primaryButton}>
                + Tawarkan Jasa
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="space-y-8">
        <OrdersSection user={user} />
        {user.role === "CLIENT" && <ClientProjects userId={user.id} />}
        {user.role === "FREELANCER" && (
          <>
            <FreelancerServices userId={user.id} />
            <FreelancerProposals userId={user.id} />
          </>
        )}
      </div>
    </>
  );
}

async function OrdersSection({ user }: { user: CurrentUser }) {
  if (user.role === "ADMIN") return null;
  const isClient = user.role === "CLIENT";
  const base = isClient
    ? db.orm.public.Order.where({ clientId: user.id })
    : db.orm.public.Order.where({ freelancerId: user.id });

  const orders = await base
    .include("client", (u) => u.select("name"))
    .include("freelancer", (u) => u.select("name"))
    .include("service", (s) => s.select("title"))
    .include("project", (p) => p.select("title"))
    .orderBy((o) => o.updatedAt.desc())
    .limit(30)
    .all();

  const active = orders.filter(
    (o) => !["CANCELLED", "REFUNDED", "PAID_OUT"].includes(o.status),
  ).length;
  const earned = orders
    .filter((o) => o.status === "PAID_OUT")
    .reduce((sum, o) => sum + (isClient ? o.agreedPrice : o.freelancerNetAmount), 0);

  return (
    <section>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Stat label="Pesanan aktif" value={String(active)} />
        <Stat label="Total pesanan" value={String(orders.length)} />
        <Stat
          label={isClient ? "Total dibayar (selesai)" : "Total pendapatan"}
          value={rupiah(earned)}
        />
      </div>
      <h2 className="mb-3 text-lg font-bold text-slate-900">Pesanan Saya</h2>
      {orders.length === 0 ? (
        <EmptyState
          href={isClient ? "/jasa" : "/proyek"}
          cta={isClient ? "Jelajahi jasa" : "Cari proyek"}
        >
          Belum ada pesanan.
        </EmptyState>
      ) : (
        <Card className="p-0">
          <ul className="divide-y divide-slate-100">
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/pesanan/${o.id}`}
                  className="flex flex-col gap-2 px-6 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {o.service?.title ?? o.project?.title ?? `Pesanan #${o.id}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      #{o.id} • {isClient ? `Freelancer: ${o.freelancer?.name}` : `Client: ${o.client?.name}`}{" "}
                      • {tanggal(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">
                      {rupiah(isClient ? o.agreedPrice : o.freelancerNetAmount)}
                    </span>
                    <StatusBadge status={o.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}

async function ClientProjects({ userId }: { userId: number }) {
  const projects = await db.orm.public.Project.where({ clientId: userId })
    .include("proposals", (p) => p.count())
    .orderBy((p) => p.createdAt.desc())
    .limit(20)
    .all();

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">Proyek yang Saya Posting</h2>
      {projects.length === 0 ? (
        <EmptyState href="/proyek/baru" cta="Posting proyek">
          Kamu belum memposting proyek.
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/proyek/${p.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300"
            >
              <p className="font-semibold text-slate-900">{p.title}</p>
              <p className="mt-1 text-xs text-slate-500">
                {p.proposals} penawaran • Deadline {tanggal(p.deadline)} • {p.status}
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

async function FreelancerServices({ userId }: { userId: number }) {
  const services = await db.orm.public.Service.where({ freelancerId: userId })
    .include("orders", (o) => o.count())
    .orderBy((s) => s.createdAt.desc())
    .all();

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">Jasa Saya</h2>
      {services.length === 0 ? (
        <EmptyState href="/jasa/baru" cta="Tawarkan jasa">
          Kamu belum memasang jasa di katalog.
        </EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((s) => (
            <Card key={s.id} className="flex items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <Link href={`/jasa/${s.id}`} className="font-semibold text-slate-900 hover:text-indigo-600">
                  {s.title}
                </Link>
                <p className="mt-1 text-xs text-slate-500">
                  {rupiah(s.price)} • {s.estimatedDays} hari • {s.orders} pesanan
                </p>
              </div>
              <form action={toggleService.bind(null, s.id)}>
                <button
                  type="submit"
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    s.isActive
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                  title="Klik untuk mengubah"
                >
                  {s.isActive ? "Aktif" : "Nonaktif"}
                </button>
              </form>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

const PROPOSAL_TONE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  ACCEPTED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-slate-100 text-slate-500",
};
const PROPOSAL_LABEL: Record<string, string> = {
  PENDING: "Menunggu",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

async function FreelancerProposals({ userId }: { userId: number }) {
  const proposals = await db.orm.public.Proposal.where({ freelancerId: userId })
    .include("project", (p) => p.select("id", "title"))
    .orderBy((p) => p.createdAt.desc())
    .limit(20)
    .all();

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-slate-900">Penawaran Saya</h2>
      {proposals.length === 0 ? (
        <EmptyState href="/proyek" cta="Cari proyek">
          Kamu belum mengajukan penawaran.
        </EmptyState>
      ) : (
        <Card className="p-0">
          <ul className="divide-y divide-slate-100">
            {proposals.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/proyek/${p.projectId}`}
                  className="flex items-center justify-between gap-3 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{p.project?.title}</p>
                    <p className="text-xs text-slate-500">
                      {rupiah(p.bidAmount)} • {p.estimatedDays} hari
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${PROPOSAL_TONE[p.status]}`}
                  >
                    {PROPOSAL_LABEL[p.status]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </Card>
  );
}
