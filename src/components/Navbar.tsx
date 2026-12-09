import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-sm shadow-indigo-500/20">
            K
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Kelar<span className="text-indigo-600">.in</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#kategori" className="transition hover:text-slate-900">
            Kategori
          </a>
          <a href="#jasa" className="transition hover:text-slate-900">
            Eksplorasi Jasa
          </a>
          <a href="#proyek" className="transition hover:text-slate-900">
            Proyek Terbuka
          </a>
          <a href="#keunggulan" className="transition hover:text-slate-900">
            Cara Kerja
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#jasa"
            className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-block"
          >
            Masuk
          </a>
          <a
            href="#proyek"
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-600"
          >
            Mulai Sekarang
          </a>
        </div>
      </div>
    </header>
  );
}
