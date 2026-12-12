import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/prisma/db";
import { requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/queries";
import { Card, PageHeader, PageShell, Skeleton } from "@/components/ui";
import { deletePortfolio } from "./actions";
import { PortfolioForm, ProfileForm } from "./ProfileForms";

export const metadata: Metadata = { title: "Profil — Kelar.in" };

export default function ProfilePage({ searchParams }: PageProps<"/dashboard/profil">) {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Profil Saya"
          subtitle="Profil lengkap membangun kepercayaan client."
        />
        <Suspense fallback={<Skeleton rows={4} />}>
          <Profile searchParams={searchParams} />
        </Suspense>
      </div>
    </PageShell>
  );
}

async function Profile({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard/profil">["searchParams"];
}) {
  const current = await requireUser();
  const { welcome } = await searchParams;
  const profile = await db.orm.public.User.select(
    "name",
    "email",
    "role",
    "university",
    "major",
    "bio",
    "avatarUrl",
    "bankName",
    "bankAccountNumber",
    "bankAccountName",
  ).first({ id: current.id });
  if (!profile) return null;

  const isFreelancer = current.role === "FREELANCER";
  const [categories, portfolios] = isFreelancer
    ? await Promise.all([
        getCategories(),
        db.orm.public.Portfolio.where({ freelancerId: current.id })
          .include("category", (c) => c.select("name"))
          .orderBy((p) => p.createdAt.desc())
          .all(),
      ])
    : [[], []];

  return (
    <div className="space-y-6">
      {welcome && isFreelancer && (
        <p className="rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm text-indigo-800">
          Selamat bergabung! Lengkapi profil, rekening pencairan, dan portofolio agar client
          lebih percaya memilihmu.
        </p>
      )}
      <Card>
        <ProfileForm profile={profile} showBank={isFreelancer} />
      </Card>

      {isFreelancer && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Portofolio</h2>
          {portfolios.length > 0 && (
            <ul className="mt-4 divide-y divide-slate-100">
              {portfolios.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-500">
                      {p.category?.name}
                      {p.projectLink && (
                        <>
                          {" • "}
                          <a
                            href={p.projectLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600"
                          >
                            link
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                  <form action={deletePortfolio.bind(null, p.id)}>
                    <button
                      type="submit"
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      Hapus
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 border-t border-slate-100 pt-5">
            <PortfolioForm categories={categories} />
          </div>
        </Card>
      )}
    </div>
  );
}
