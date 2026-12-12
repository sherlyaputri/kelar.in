import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const CATEGORIES = [
  {
    name: "IT & Pemrograman",
    slug: "it-pemrograman",
    desc: "Web App, Mobile, UI/UX, Python & Data",
    count: "120+ Jasa",
    accent: "from-indigo-500 to-blue-600",
    bg: "bg-indigo-50 text-indigo-600",
  },
  {
    name: "Teknik Sipil & Arsitektur",
    slug: "teknik-sipil-arsitektur",
    desc: "AutoCAD 2D/3D, SketchUp, RAB & Struktur",
    count: "65+ Jasa",
    accent: "from-amber-500 to-orange-600",
    bg: "bg-amber-50 text-amber-600",
  },
  {
    name: "Desain & Multimedia",
    slug: "desain-multimedia",
    desc: "Logo, Poster, Video Editing & Slide PPT",
    count: "95+ Jasa",
    accent: "from-rose-500 to-pink-600",
    bg: "bg-rose-50 text-rose-600",
  },
  {
    name: "Ekonomi & Olah Data",
    slug: "ekonomi-olah-data",
    desc: "SPSS, EViews, Analisis Keuangan & Riset",
    count: "50+ Jasa",
    accent: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50 text-emerald-600",
  },
  {
    name: "Penulisan & Akademik",
    slug: "penulisan-akademik",
    desc: "Proofreading, Translate, Layout & CV",
    count: "80+ Jasa",
    accent: "from-violet-500 to-purple-600",
    bg: "bg-violet-50 text-violet-600",
  },
  {
    name: "Teknik & Sains Lainnya",
    slug: "teknik-sains-lainnya",
    desc: "SolidWorks, MATLAB, Simulasi & Pemodelan",
    count: "40+ Jasa",
    accent: "from-sky-500 to-cyan-600",
    bg: "bg-sky-50 text-sky-600",
  },
];

const FEATURED_SERVICES = [
  {
    title: "Gambar Kerja AutoCAD 2D & Perhitungan RAB Bangunan",
    freelancer: "Raka Pratama",
    campus: "Teknik Sipil • ITS",
    rating: "4.9",
    reviews: 34,
    price: "Rp 75.000",
    estimate: "2 Hari",
    coverGradient: "from-amber-500/90 via-orange-500 to-rose-500",
    tag: "Teknik Sipil",
  },
  {
    title: "Pembuatan Website Modern & Dashboard Responsif (Next.js)",
    freelancer: "Nadia Putri",
    campus: "Ilmu Komputer • UI",
    rating: "5.0",
    reviews: 48,
    price: "Rp 150.000",
    estimate: "3 Hari",
    coverGradient: "from-indigo-600 via-violet-600 to-purple-600",
    tag: "IT & Web",
  },
  {
    title: "Desain Slide Presentasi & Infografis Pitch Deck Profesional",
    freelancer: "Dimas Wijaya",
    campus: "DKV • ITB",
    rating: "4.9",
    reviews: 52,
    price: "Rp 50.000",
    estimate: "1 Hari",
    coverGradient: "from-rose-500 via-pink-500 to-fuchsia-600",
    tag: "Desain",
  },
  {
    title: "Olah Data Kuesioner, Uji Validitas & Regresi (SPSS / R)",
    freelancer: "Aulia Rahma",
    campus: "Statistika • UGM",
    rating: "5.0",
    reviews: 29,
    price: "Rp 85.000",
    estimate: "2 Hari",
    coverGradient: "from-emerald-500 via-teal-500 to-cyan-600",
    tag: "Olah Data",
  },
];

const OPEN_PROJECTS = [
  {
    title: "Desain Denah & Tampak Rumah Minimalis 2 Lantai (AutoCAD)",
    category: "Teknik Sipil",
    budget: "Rp 150.000 – Rp 250.000",
    deadline: "2 hari lagi",
    applicants: 5,
    urgent: true,
  },
  {
    title: "Perbaikan Bug Frontend & Integrasi Grafik Dashboard",
    category: "IT & Pemrograman",
    budget: "Rp 120.000 – Rp 200.000",
    deadline: "Besok",
    applicants: 8,
    urgent: true,
  },
  {
    title: "Editing Video Dokumentasi Acara Kampus (Durasi 3 Menit)",
    category: "Desain & Multimedia",
    budget: "Rp 100.000 – Rp 180.000",
    deadline: "4 hari lagi",
    applicants: 4,
    urgent: false,
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/80 via-white to-white" />

          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-1 text-xs font-semibold text-indigo-700">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                Platform Talenta Mahasiswa Lintas Jurusan
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Selesaikan Proyek Lebih Cepat bersama{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Talenta Kampus Terbaik
                </span>
              </h1>

              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                Temukan freelancer mahasiswa terverifikasi dari bidang IT,
                Teknik Sipil, Desain, hingga Ekonomi. Pilih langsung dari
                portofolio atau posting kebutuhanmu dalam hitungan menit.
              </p>

              {/* Search Bar Mockup */}
              <div className="mx-auto mt-8 max-w-xl">
                <form action="/jasa" className="flex items-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-200/50 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
                  <div className="pl-3.5 text-slate-400">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                      />
                    </svg>
                  </div>
                  <input
                    type="text"
                    name="q"
                    placeholder="Cari jasa AutoCAD, Web Next.js, Olah Data SPSS..."
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Cari Jasa
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
                  <span>Populer:</span>
                  {["AutoCAD 2D", "Next.js", "Olah Data SPSS", "Desain PPT", "RAB"].map(
                    (tag) => (
                      <Link
                        key={tag}
                        href={`/jasa?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
                      >
                        {tag}
                      </Link>
                    )
                  )}
                </div>
              </div>

              {/* Trust Stats */}
              <div className="mt-12 grid grid-cols-3 gap-4 border-t border-slate-100 pt-8 sm:mx-auto sm:max-w-lg">
                <div>
                  <p className="text-2xl font-bold text-slate-900">500+</p>
                  <p className="text-xs text-slate-500">Talenta Terdaftar</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">4.9/5</p>
                  <p className="text-xs text-slate-500">Rating Kepuasan</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">100%</p>
                  <p className="text-xs text-slate-500">Transaksi Terproteksi</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Kategori */}
        <section
          id="kategori"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Eksplorasi Kategori Keahlian
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Dukungan lengkap dari berbagai disiplin ilmu dan jurusan kuliah.
              </p>
            </div>
            <Link
              href="/jasa"
              className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
            >
              Lihat semua jasa →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/jasa?kategori=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold ${cat.bg}`}
                  >
                    {cat.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {cat.count}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 transition group-hover:text-indigo-600">
                  {cat.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Jasa Pilihan & Portofolio */}
        <section
          id="jasa"
          className="border-y border-slate-200/80 bg-white py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Jasa Pilihan & Portofolio Terpercaya
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Lihat rekam jejak karya, rating, dan estimasi pengerjaan
                  sebelum memesan.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURED_SERVICES.map((service) => (
                <div
                  key={service.title}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {/* Visual Cover */}
                  <div
                    className={`relative h-36 bg-gradient-to-br ${service.coverGradient} p-4`}
                  >
                    <span className="inline-block rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800 backdrop-blur-xs">
                      {service.tag}
                    </span>
                    <div className="absolute right-3 bottom-3 rounded-lg bg-slate-900/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                      Est. {service.estimate}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="truncate font-medium text-slate-700">
                          {service.freelancer}
                        </span>
                        <span className="flex shrink-0 items-center gap-1 font-semibold text-amber-500">
                          ★ {service.rating}
                          <span className="font-normal text-slate-400">
                            ({service.reviews})
                          </span>
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {service.campus}
                      </p>

                      <h3 className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-indigo-600">
                        {service.title}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wide text-slate-400">
                          Mulai dari
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {service.price}
                        </span>
                      </div>
                      <Link
                        href={`/jasa?q=${encodeURIComponent(service.tag)}`}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                      >
                        Lihat Detail
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Proyek Terbuka */}
        <section
          id="proyek"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Proyek yang Sedang Dibuka
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Punya kebutuhan mendesak atau proyek custom? Posting kebutuhanmu
                dan dapatkan penawaran terbaik.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/proyek"
                className="w-fit rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
              >
                Lihat semua proyek
              </Link>
              <Link
                href="/proyek/baru"
                className="w-fit rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
              >
                + Posting Kebutuhan Proyek
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {OPEN_PROJECTS.map((project) => (
              <div
                key={project.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {project.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        project.urgent
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Deadline: {project.deadline}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold leading-snug text-slate-900">
                    {project.title}
                  </h3>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="block text-[11px] text-slate-400">
                      Estimasi Budget
                    </span>
                    <span className="text-sm font-bold text-indigo-600">
                      {project.budget}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {project.applicants} penawaran
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Keunggulan Platform */}
        <section
          id="keunggulan"
          className="border-t border-slate-200/80 bg-white py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Dirancang untuk Kenyamanan & Keamanan Bersama
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Fokus pada kualitas hasil kerja—kami menjaga agar setiap proses
                kolaborasi berjalan lancar.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  Transaksi Aman & Terproteksi
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Dana tersimpan aman di sistem kami dan baru diteruskan setelah
                  hasil pekerjaan sesuai dengan kesepakatan.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  Talenta Mahasiswa Lintas Jurusan
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Terhubung langsung dengan mahasiswa yang memahami konteks
                  kebutuhan teknis maupun akademik dari berbagai kampus.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                    />
                  </svg>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  Fleksibel & Tepat Waktu
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Pilih jasa langsung dari portofolio untuk hasil terukur, atau
                  posting proyek agar segera ditangani talenta yang tersedia.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 px-6 py-12 text-center text-white shadow-xl sm:px-12">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Siap Menyelesaikan Proyekmu Hari Ini?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-indigo-100 sm:text-base">
              Bergabunglah bersama ratusan mahasiswa yang sudah berkolaborasi
              dan menghasilkan karya di Kelar.in.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/jasa"
                className="w-full rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-600 shadow-sm transition hover:bg-indigo-50 sm:w-auto"
              >
                Cari Freelancer
              </Link>
              <Link
                href="/register?role=freelancer"
                className="w-full rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:w-auto"
              >
                Gabung Jadi Freelancer
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
