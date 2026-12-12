import Link from "next/link";
import { averageRating } from "@/lib/queries";
import { rupiah, tanggal } from "@/lib/format";

const COVERS = [
  "from-indigo-600 via-violet-600 to-purple-600",
  "from-amber-500/90 via-orange-500 to-rose-500",
  "from-rose-500 via-pink-500 to-fuchsia-600",
  "from-emerald-500 via-teal-500 to-cyan-600",
  "from-sky-500 via-blue-500 to-indigo-600",
];

export type ServiceCardData = {
  id: number;
  title: string;
  price: number;
  estimatedDays: number;
  categoryId: number;
  thumbnailUrl: string | null;
  category: { name: string } | null;
  freelancer: {
    name: string;
    university: string | null;
    major: string | null;
    receivedReviews: number | null;
  } | null;
};

export function ServiceCard({ s }: { s: ServiceCardData }) {
  return (
    <Link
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
            <span className="truncate font-medium text-slate-700">{s.freelancer?.name}</span>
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
          <span className="block text-[10px] uppercase tracking-wide text-slate-400">Harga</span>
          <span className="text-sm font-bold text-slate-900">{rupiah(s.price)}</span>
        </div>
      </div>
    </Link>
  );
}

function daysLeft(deadline: Date): string {
  const days = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "Lewat";
  if (days === 0) return "Hari ini";
  if (days === 1) return "Besok";
  return `${days} hari lagi`;
}

export type ProjectCardData = {
  id: number;
  title: string;
  budgetMin: number;
  budgetMax: number;
  deadline: Date;
  proposals: number;
  category: { name: string } | null;
  client: { name: string; university: string | null } | null;
};

export function ProjectCard({ p }: { p: ProjectCardData }) {
  const left = daysLeft(p.deadline);
  const urgent = left === "Hari ini" || left === "Besok";
  return (
    <Link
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
        <h3 className="mt-4 text-base font-bold leading-snug text-slate-900">{p.title}</h3>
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
        <span className="text-xs font-medium text-slate-500">{p.proposals} penawaran</span>
      </div>
    </Link>
  );
}
