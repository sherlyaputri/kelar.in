import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
                K
              </span>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Kelar<span className="text-indigo-600">.in</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
              Platform kolaborasi talenta mahasiswa lintas jurusan. Temukan
              freelancer terpercaya untuk menyelesaikan proyek Anda tepat waktu
              dengan transaksi yang aman.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Layanan
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link href="/#kategori" className="hover:text-indigo-600">
                  IT & Pemrograman
                </Link>
              </li>
              <li>
                <Link href="/#kategori" className="hover:text-indigo-600">
                  Teknik Sipil & Arsitektur
                </Link>
              </li>
              <li>
                <Link href="/#kategori" className="hover:text-indigo-600">
                  Desain & Multimedia
                </Link>
              </li>
              <li>
                <Link href="/#kategori" className="hover:text-indigo-600">
                  Olah Data & Riset
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link href="/jasa" className="hover:text-indigo-600">
                  Eksplorasi Jasa
                </Link>
              </li>
              <li>
                <Link href="/proyek/baru" className="hover:text-indigo-600">
                  Posting Proyek
                </Link>
              </li>
              <li>
                <Link href="/#keunggulan" className="hover:text-indigo-600">
                  Jaminan Keamanan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 Kelar.in. Seluruh hak cipta dilindungi.</p>
          <p>Dibuat untuk ekosistem talenta mahasiswa Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
