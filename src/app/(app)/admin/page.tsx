import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import { rupiah, tanggal } from "@/lib/format";
import {
  Card,
  PageHeader,
  PageShell,
  Skeleton,
  StatusBadge,
  dangerButton,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { RoleGate } from "@/components/RoleGate";
import { rejectPayment, verifyPayment } from "../pesanan/actions";

export const metadata: Metadata = { title: "Panel Admin — Kelar.in" };

const HELD_STATUSES = ["PAID_ESCROW", "IN_PROGRESS", "IN_REVIEW", "REVISION", "DISPUTED", "COMPLETED"] as const;

export default function AdminPage() {
  return (
    <PageShell>
      {/* Nothing of the page is shown until the role is verified. */}
      <Suspense fallback={<Skeleton rows={5} />}>
        <RoleGate roles={["ADMIN"]} loginNext="/admin">
          <PageHeader
            title="Panel Admin"
            subtitle="Verifikasi pembayaran, selesaikan sengketa, dan cairkan dana freelancer."
            action={
              <Link href="/dashboard/profil" className={secondaryButton}>
                Edit Profil
              </Link>
            }
          />
          <AdminPanel />
        </RoleGate>
      </Suspense>
    </PageShell>
  );
}

async function AdminPanel() {
  await requireRole("ADMIN");

  const [held, commission, paidOut, payments, disputes, payouts, recent] = await Promise.all([
    db.orm.public.Order.where((o) => o.status.in(HELD_STATUSES)).aggregate((a) => ({
      total: a.sum("agreedPrice"),
    })),
    db.orm.public.Order.where((o) => o.status.in(["COMPLETED", "PAID_OUT"])).aggregate((a) => ({
      total: a.sum("adminFee"),
    })),
    db.orm.public.Payout.where({ status: "TRANSFERRED" }).aggregate((a) => ({
      total: a.sum("amount"),
    })),
    db.orm.public.Payment.where({ status: "PENDING" })
      .include("order", (o) =>
        o.select("id", "agreedPrice").include("client", (c) => c.select("name")),
      )
      .orderBy((p) => p.createdAt.asc())
      .all(),
    db.orm.public.Order.where({ status: "DISPUTED" })
      .include("client", (c) => c.select("name"))
      .include("freelancer", (c) => c.select("name"))
      .orderBy((o) => o.updatedAt.asc())
      .all(),
    db.orm.public.Payout.where({ status: "PENDING" })
      .include("freelancer", (f) => f.select("name"))
      .orderBy((p) => p.createdAt.asc())
      .all(),
    db.orm.public.Order.include("client", (c) => c.select("name"))
      .include("freelancer", (c) => c.select("name"))
      .orderBy((o) => o.updatedAt.desc())
      .limit(15)
      .all(),
  ]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Dana ditahan (escrow)" value={rupiah(held.total ?? 0)} />
        <Stat label="Sudah dicairkan" value={rupiah(paidOut.total ?? 0)} />
        <Stat label="Pendapatan komisi" value={rupiah(commission.total ?? 0)} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Pembayaran Menunggu Verifikasi ({payments.length})
        </h2>
        {payments.length === 0 ? (
          <Empty>Tidak ada pembayaran yang perlu diverifikasi.</Empty>
        ) : (
          <Card className="p-0">
            <ul className="divide-y divide-slate-100">
              {payments.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <Link
                      href={`/pesanan/${p.orderId}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      Pesanan #{p.orderId} — {p.order?.client?.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Transfer {rupiah(p.amount)} • tagihan {rupiah(p.order?.agreedPrice ?? 0)} •{" "}
                      {tanggal(p.createdAt)} •{" "}
                      <a
                        href={p.proofImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-indigo-600"
                      >
                        lihat bukti
                      </a>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action={verifyPayment.bind(null, p.id)}>
                      <button type="submit" className={primaryButton}>
                        Approve
                      </button>
                    </form>
                    <form action={rejectPayment.bind(null, p.id)}>
                      <button type="submit" className={dangerButton}>
                        Tolak
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Sengketa ({disputes.length})</h2>
        {disputes.length === 0 ? (
          <Empty>Tidak ada sengketa aktif.</Empty>
        ) : (
          <Card className="p-0">
            <ul className="divide-y divide-slate-100">
              {disputes.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/pesanan/${o.id}`}
                    className="flex justify-between px-6 py-4 hover:bg-slate-50"
                  >
                    <span className="font-semibold text-slate-900">
                      #{o.id} — {o.client?.name} vs {o.freelancer?.name}
                    </span>
                    <span className="text-sm text-slate-600">{rupiah(o.agreedPrice)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">
          Payout Menunggu Transfer ({payouts.length})
        </h2>
        {payouts.length === 0 ? (
          <Empty>Tidak ada payout tertunda.</Empty>
        ) : (
          <Card className="p-0">
            <ul className="divide-y divide-slate-100">
              {payouts.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/pesanan/${p.orderId}`}
                    className="flex flex-col gap-1 px-6 py-4 hover:bg-slate-50 sm:flex-row sm:justify-between"
                  >
                    <span>
                      <span className="font-semibold text-slate-900">
                        {p.freelancer?.name} — {rupiah(p.amount)}
                      </span>
                      <span className="block text-xs text-slate-500">{p.bankDetailsSnapshot}</span>
                    </span>
                    <span className="text-sm font-semibold text-indigo-600">Proses →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Pesanan Terbaru</h2>
        <Card className="p-0">
          <ul className="divide-y divide-slate-100">
            {recent.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/pesanan/${o.id}`}
                  className="flex items-center justify-between gap-3 px-6 py-3 hover:bg-slate-50"
                >
                  <span className="text-sm text-slate-700">
                    #{o.id} • {o.client?.name} → {o.freelancer?.name} • {rupiah(o.agreedPrice)}
                  </span>
                  <StatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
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

function Empty({ children }: { children: string }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-6 text-center text-sm text-slate-500">
      {children}
    </p>
  );
}
