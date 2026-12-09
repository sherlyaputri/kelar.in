import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
            K
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Kelar<span className="text-indigo-600">.in</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <a href="#kategori" className="transition hover:text-indigo-600">
            Kategori Jurusan
          </a>
          <a href="#cara-kerja" className="transition hover:text-indigo-600">
            Sistem Escrow
          </a>
          <a href="#posting-tugas" className="transition hover:text-indigo-600">
            Tugas Terbaru
          </a>
          <a href="#katalog-jasa" className="transition hover:text-indigo-600">
            Katalog Jasa
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#cara-kerja"
            className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:inline-block"
          >
            Masuk
          </a>
          <a
            href="#posting-tugas"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Posting Tugas
          </a>
        </div>
      </div>
    </header>
  );
}
