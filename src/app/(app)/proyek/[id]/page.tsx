import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/prisma/db";
import { getCurrentUser } from "@/lib/auth";
import { rupiah, tanggal } from "@/lib/format";
import { Card, PageShell, Skeleton, dangerButton, primaryButton } from "@/components/ui";
import { acceptProposal, cancelProject } from "../actions";
import { ProposalForm } from "./ProposalForm";

const PROJECT_STATUS: Record<string, string> = {
  OPEN: "Terbuka",
  IN_PROGRESS: "Sedang Dikerjakan",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

const PROPOSAL_STATUS: Record<string, string> = {
  PENDING: "Menunggu",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

export default function ProjectDetailPage({ params }: PageProps<"/proyek/[id]">) {
  return (
    <PageShell>
      <Link href="/proyek" className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← Kembali ke daftar proyek
      </Link>
      <div className="mt-4">
        <Suspense fallback={<Skeleton rows={3} />}>
          <ProjectDetail params={params} />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function ProjectDetail({ params }: { params: PageProps<"/proyek/[id]">["params"] }) {
  const id = Number((await params).id);
  // Query DB hanya saat request (bukan saat prerender).
  await io();
  if (!Number.isSafeInteger(id)) notFound();

  const project = await db.orm.public.Project.where({ id })
    .include("category", (c) => c.select("name"))
    .include("client", (c) => c.select("id", "name", "university", "major"))
    .include("proposals", (p) =>
      p
        .include("freelancer", (f) =>
          f
            .select("id", "name", "university", "major")
            .include("receivedReviews", (r) => r.avg("rating")),
        )
        .orderBy((x) => x.createdAt.asc()),
    )
    .include("orders", (o) => o.select("id").limit(1))
    .first();
  if (!project) notFound();

  const user = await getCurrentUser();
  const isOwner = user?.id === project.clientId;
  const myProposal = user
    ? project.proposals.find((p) => p.freelancerId === user.id)
    : undefined;
  // Only the project owner sees every proposal; a freelancer sees only their own.
  const visibleProposals = isOwner ? project.proposals : myProposal ? [myProposal] : [];
  const order = project.orders[0];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
              {project.category?.name}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
              {PROJECT_STATUS[project.status]}
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {project.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Diposting oleh {project.client?.name} • {tanggal(project.createdAt)}
          </p>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {project.description}
          </p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">
            Penawaran ({project.proposals.length})
          </h2>
          {!isOwner && !myProposal && (
            <p className="mt-2 text-sm text-slate-500">
              Daftar penawaran hanya terlihat oleh pemilik proyek.
            </p>
          )}
          {visibleProposals.length > 0 && (
            <ul className="mt-4 space-y-4">
              {visibleProposals.map((p) => (
                <li key={p.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {p.freelancer?.name}{" "}
                        <span className="text-xs font-semibold text-amber-500">
                          ★{" "}
                          {p.freelancer?.receivedReviews === null ||
                          p.freelancer?.receivedReviews === undefined
                            ? "Baru"
                            : p.freelancer.receivedReviews.toFixed(1)}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {[p.freelancer?.major, p.freelancer?.university]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">{rupiah(p.bidAmount)}</p>
                      <p className="text-xs text-slate-500">{p.estimatedDays} hari</p>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm text-slate-700">
                    {p.coverLetter}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Status: {PROPOSAL_STATUS[p.status]}
                    </span>
                    {isOwner && project.status === "OPEN" && p.status === "PENDING" && (
                      <form action={acceptProposal.bind(null, p.id)}>
                        <button type="submit" className={primaryButton}>
                          Pilih & Buat Pesanan
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Estimasi Budget</p>
          <p className="text-xl font-bold text-slate-900">
            {rupiah(project.budgetMin)} – {rupiah(project.budgetMax)}
          </p>
          <p className="mt-1 text-sm text-slate-500">Deadline {tanggal(project.deadline)}</p>

          <div className="mt-5 border-t border-slate-100 pt-5">
            {order && (isOwner || myProposal?.status === "ACCEPTED") ? (
              <Link href={`/pesanan/${order.id}`} className={`${primaryButton} w-full`}>
                Buka Ruang Kerja Pesanan
              </Link>
            ) : !user ? (
              <Link
                href={`/login?next=/proyek/${project.id}`}
                className={`${primaryButton} w-full`}
              >
                Masuk untuk Menawar
              </Link>
            ) : isOwner ? (
              project.status === "OPEN" ? (
                <form action={cancelProject.bind(null, project.id)}>
                  <p className="mb-3 text-sm text-slate-500">
                    Pilih salah satu penawaran untuk memulai pesanan.
                  </p>
                  <button type="submit" className={`${dangerButton} w-full`}>
                    Batalkan Proyek
                  </button>
                </form>
              ) : (
                <p className="text-sm text-slate-500">Proyek ini sudah ditutup.</p>
              )
            ) : user.role === "FREELANCER" && project.status === "OPEN" && !myProposal ? (
              <ProposalForm projectId={project.id} />
            ) : myProposal ? (
              <p className="text-sm text-slate-600">
                Penawaranmu: <strong>{PROPOSAL_STATUS[myProposal.status]}</strong>
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                {project.status === "OPEN"
                  ? "Hanya akun Freelancer yang dapat mengajukan penawaran."
                  : "Proyek ini sudah tidak menerima penawaran."}
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
