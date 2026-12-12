// Seed kategori layanan dan akun admin.
// Jalankan: npm run db:seed
// Akun admin dibuat dari ADMIN_EMAIL / ADMIN_PASSWORD di .env (jika diisi).
import { db } from "../src/prisma/db.ts";
import { hashPassword } from "../src/lib/password.ts";

const CATEGORIES = [
  { slug: "it-pemrograman", name: "IT & Pemrograman", description: "Web App, Mobile, UI/UX, Python & Data" },
  { slug: "teknik-sipil-arsitektur", name: "Teknik Sipil & Arsitektur", description: "AutoCAD 2D/3D, SketchUp, RAB & Struktur" },
  { slug: "desain-multimedia", name: "Desain & Multimedia", description: "Logo, Poster, Video Editing & Slide PPT" },
  { slug: "ekonomi-olah-data", name: "Ekonomi & Olah Data", description: "SPSS, EViews, Analisis Keuangan & Riset" },
  { slug: "penulisan-akademik", name: "Penulisan & Akademik", description: "Proofreading, Translate, Layout & CV" },
  { slug: "teknik-sains-lainnya", name: "Teknik & Sains Lainnya", description: "SolidWorks, MATLAB, Simulasi & Pemodelan" },
];

for (const category of CATEGORIES) {
  const existing = await db.orm.public.Category.select("id").where({ slug: category.slug }).first();
  if (existing) {
    await db.orm.public.Category.where({ id: existing.id }).update(category);
  } else {
    await db.orm.public.Category.create(category);
  }
}
console.log(`✓ ${CATEGORIES.length} kategori siap`);

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
if (adminEmail && adminPassword) {
  if (adminPassword.length < 8) throw new Error("ADMIN_PASSWORD minimal 8 karakter");
  const existing = await db.orm.public.User.select("id").where({ email: adminEmail }).first();
  if (existing) {
    await db.orm.public.User.where({ id: existing.id }).update({ role: "ADMIN" });
    console.log(`✓ ${adminEmail} dijadikan admin`);
  } else {
    await db.orm.public.User.create({
      name: "Admin Kelar.in",
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      role: "ADMIN",
    });
    console.log(`✓ Akun admin ${adminEmail} dibuat`);
  }
} else {
  console.log("• ADMIN_EMAIL / ADMIN_PASSWORD tidak diisi — akun admin dilewati");
}

await db.close();
