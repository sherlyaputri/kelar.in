import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const CATEGORIES = [
  {
    name: "IT & Komputer",
    desc: "Web/Mobile Dev, UI/UX, Debugging, Python, Machine Learning",
    count: "32 Jasa",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    name: "Teknik Sipil & Arsitektur",
    desc: "AutoCAD 2D/3D, SketchUp, RAB Bangunan, Struktur, Rendering",
    count: "18 Jasa",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    name: "Desain & Multimedia",
    desc: "Desain Grafis, Video Editing, Presentasi PPT, Ilustrasi",
    count: "27 Jasa",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    name: "Ekonomi & Olah Data",
    desc: "Analisis SPSS/R, Keuangan, Akuntansi, Riset Pasar, Transkripsi",
    count: "15 Jasa",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    name: "Umum & Akademik",
    desc: "Proofreading, Translate, Layout Dokumen, Pembuatan CV",
    count: "21 Jasa",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
  },
];

const SAMPLE_PROJECTS = [
  {
    title: "Gambar Kerja Denah Rumah 2 Lantai (AutoCAD)",
    category: "Teknik Sipil",
    budget: "Rp 150.000 – Rp 250.000",
    deadline: "2 hari lagi",
    proposals: 4,
  },
  {
    title: "Perbaikan Bug API Next.js & Integrasi Chart",
    category: "IT & Komputer",
    budget: "Rp 120.000 – Rp 200.000",
    deadline: "Besok",
    proposals: 6,
  },
  {
    title: "Olah Data Kuesioner Regresi Linear Pakai SPSS",
    category: "Ekonomi & Data",
    budget: "Rp 100.000 – Rp 150.000",
    deadline: "3 hari lagi",
    proposals: 3,
  },
];

const SAMPLE_SERVICES = [
  {
    title: "Jasa Gambar AutoCAD 2D & Hitung RAB Dasar",
    freelancer: "Raka Pratama",
    campus: "Teknik Sipil • ITS",
    rating: "4.9",
    reviews: 19,
    price: "Rp 75.000",
    estimate: "2 Hari",
  },
  {
    title: "Pembuatan Landing Page Modern (React / Next.js)",
    freelancer: "Nadia Putri",
    campus: "Informatika • UI",
    rating: "5.0",
    reviews: 24,
    price: "Rp 150.000",
    estimate: "3 Hari",
  },
  {
    title: "Desain Slide Presentasi & Infografis Profesional",
    freelancer: "Dimas Wijaya",
    campus: "DKV • ITB",
    rating: "4.8",
    reviews: 31,
    price: "Rp 50.000",
    estimate: "1 Hari",
  },
];

const ESCROW_STEPS = [
  {
    step: "01",
    title: "Sepakati Tugas & Harga",
    desc: "Client posting tugas (butuh cepat) atau langsung pesan dari Katalog Jasa & Portofolio Freelancer.",
  },
  {
    step: "02",
    title: "Bayar ke Rekening Admin",
    desc: "Client transfer ke rekening bersama Kelar.in. Admin memverifikasi dana aman sebelum kerja dimulai.",
  },
  {
    step: "03",
    title: "Kerjakan & Review Hasil",
    desc: "Freelancer bekerja dengan tenang tanpa takut hit-and-run. Hasil diunggah & bisa direvisi.",
  },
  {
    step: "04",
    title: "Cairkan Dana ke Freelancer",
    desc: "Setelah Client menyetujui hasil, Admin mentransfer dana ke Freelancer (dipotong biaya admin).",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
                Rekening Bersama (Escrow) • Khusus Mahasiswa Lintas Jurusan
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Tugas & Proyek Mahasiswa{" "}
                <span className="text-indigo-600">Kelar</span> Lebih Cepat &
                Aman
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Pertemukan mahasiswa yang butuh bantuan proyek dengan freelancer
                mahasiswa berbakat dari berbagai jurusan—IT, Teknik Sipil,
                Desain, hingga Ekonomi. Pembayaran ditahan aman oleh Admin
                sampai pekerjaan selesai.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="#posting-tugas"
                  className="w-full rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
                >
                  Posting Tugas (Butuh Cepat)
                </a>
                <a
                  href="#katalog-jasa"
                  className="w-full rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
                >
                  Lihat Katalog Jasa & Portofolio
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Kategori Jurusan */}
        <section id="kategori" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Kategori Lintas Jurusan
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Temukan talenta atau proyek sesuai bidang kuliahmu.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.badge}`}
                  >
                    {cat.count}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  {cat.name}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{cat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sistem Escrow */}
        <section
          id="cara-kerja"
          className="border-y border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-900">
                Cara Kerja Pembayaran Escrow (Admin Perantara)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Client tidak takut hasil mengecewakan, Freelancer tidak takut
                kabur setelah kerja.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ESCROW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <span className="text-xs font-extrabold tracking-wider text-indigo-600">
                    LANGKAH {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Jalur A: Posting Tugas */}
        <section
          id="posting-tugas"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Jalur A • Untuk yang Butuh Cepat
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Posting Tugas Terbaru (Bidding)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Client pasang budget & deadline, lalu Freelancer mengajukan
                penawaran beserta portofolionya.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SAMPLE_PROJECTS.map((project) => (
              <div
                key={project.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                      {project.category}
                    </span>
                    <span className="font-medium text-amber-600">
                      Deadline: {project.deadline}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {project.title}
                  </h3>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-indigo-600">
                      {project.budget}
                    </span>
                    <span className="text-xs text-slate-500">
                      {project.proposals} pelamar
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Jalur B: Katalog Jasa & Portofolio */}
        <section
          id="katalog-jasa"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Jalur B • Pilih Berdasarkan Portofolio
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Katalog Jasa Freelancer
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Cek karya sebelumnya, lihat rating kampus, dan langsung pesan
                jasa dengan aman lewat Escrow.
              </p>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {SAMPLE_SERVICES.map((service) => (
                <div
                  key={service.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="font-medium">{service.campus}</span>
                      <span className="font-semibold text-amber-600">
                        ★ {service.rating} ({service.reviews})
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900">
                      {service.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Oleh {service.freelancer} • Estimasi {service.estimate}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Mulai dari
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {service.price}
                      </span>
                    </div>
                    <span className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white">
                      Pesan Jasa
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
