export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900">
            Kelar<span className="text-indigo-600">.in</span>
          </span>
          <span>— Wadah Freelance Mahasiswa dengan Sistem Rekening Bersama.</span>
        </div>
        <p className="text-xs text-slate-400">
          © 2026 Kelar.in. Semua transaksi dilindungi Escrow Admin.
        </p>
      </div>
    </footer>
  );
}
