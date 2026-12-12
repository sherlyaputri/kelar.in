import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { db } from "@/prisma/db";
import { getCurrentUser } from "@/lib/auth";
import { averageRating } from "@/lib/queries";
import { calcFees, rupiah, tanggal } from "@/lib/format";
import { Card, PageShell, Skeleton, primaryButton } from "@/components/ui";
import { OrderServiceForm } from "./OrderServiceForm";

export default function ServiceDetailPage({ params }: PageProps<"/jasa/[id]">) {
  return (
    <PageShell>
      <Link href="/jasa" className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← Kembali ke katalog
      </Link>
      <div className="mt-4">
        <Suspense fallback={<Skeleton rows={3} />}>
          <ServiceDetail params={params} />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function ServiceDetail({ params }: { params: PageProps<"/jasa/[id]">["params"] }) {
  const id = Number((await params).id);
  // Query DB hanya saat request (bukan saat prerender).
  await io();
  if (!Number.isSafeInteger(id)) notFound();

  const service = await db.orm.public.Service.where({ id })
    .include("category", (c) => c.select("name"))
    .include("freelancer", (f) =>
      f
        .select("id", "name", "university", "major", "bio")
        .include("portfolios", (p) =>
          p.select("id", "title", "description", "imageUrl", "projectLink").limit(6),
        )
        .include("receivedReviews", (r) =>
          r.combine({
            avg: r.avg("rating"),
            total: r.count(),
            latest: r
              .select("id", "rating", "comment", "createdAt")
              .include("reviewer", (u) => u.select("name"))
              .orderBy((x) => x.createdAt.desc())
              .limit(5),
          }),
        ),
    )
    .first();
  if (!service || !service.freelancer) notFound();

  const user = await getCurrentUser();
  const { freelancer } = service;
  const reviews = freelancer.receivedReviews;
  const { adminFee } = calcFees(service.price);

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {service.category?.name}
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {service.title}
          </h1>
          {!service.isActive && (
            <p className="mt-2 text-sm font-medium text-amber-600">
              Jasa ini sedang dinonaktifkan oleh freelancer.
            </p>
          )}
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {service.description}
          </p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Portofolio</h2>
          {freelancer.portfolios.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Belum ada portofolio.</p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {freelancer.portfolios.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 p-4">
                  {p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="mb-3 h-32 w-full rounded-lg object-cover"
                    />
                  )}
                  <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                  {p.description && (
                    <p className="mt-1 text-xs text-slate-500">{p.description}</p>
                  )}
                  {p.projectLink && (
                    <a
                      href={p.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-xs font-semibold text-indigo-600"
                    >
                      Lihat karya →
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">
            Ulasan{" "}
            <span className="text-sm font-medium text-amber-500">
              ★ {averageRating(reviews.avg)} ({reviews.total})
            </span>
          </h2>
          {reviews.latest.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Belum ada ulasan.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {reviews.latest.map((r) => (
                <li key={r.id} className="py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{r.reviewer?.name}</span>
                    <span className="text-amber-500">{"★".repeat(r.rating)}</span>
                  </div>
                  {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
                  <p className="mt-1 text-[11px] text-slate-400">{tanggal(r.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <p className="text-xs uppercase tracking-wide text-slate-400">Harga</p>
          <p className="text-2xl font-bold text-slate-900">{rupiah(service.price)}</p>
          <p className="mt-1 text-sm text-slate-500">
            Estimasi {service.estimatedDays} hari pengerjaan
          </p>
          <div className="mt-5 border-t border-slate-100 pt-5">
            {!user ? (
              <Link href={`/login?next=/jasa/${service.id}`} className={`${primaryButton} w-full`}>
                Masuk untuk Memesan
              </Link>
            ) : user.role === "CLIENT" && service.isActive ? (
              <OrderServiceForm serviceId={service.id} />
            ) : user.id === freelancer.id ? (
              <p className="text-sm text-slate-500">
                Ini jasa milikmu. Kelola dari{" "}
                <Link href="/dashboard" className="font-semibold text-indigo-600">
                  dashboard
                </Link>
                .
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                Hanya akun Client yang dapat memesan jasa.
              </p>
            )}
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
            Pembayaran ditahan oleh Kelar.in (escrow) dan baru diteruskan ke freelancer
            setelah kamu menyetujui hasil. Komisi platform {rupiah(adminFee)} sudah termasuk.
          </p>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-600">
              {freelancer.name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <p className="font-bold text-slate-900">{freelancer.name}</p>
              <p className="text-xs text-slate-500">
                {[freelancer.major, freelancer.university].filter(Boolean).join(" • ") ||
                  "Freelancer Kelar.in"}
              </p>
            </div>
          </div>
          {freelancer.bio && (
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{freelancer.bio}</p>
          )}
        </Card>
      </div>
    </div>
  );
}
