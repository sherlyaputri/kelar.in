import { db } from "@/prisma/db";

export async function getCategories() {
  return db.orm.public.Category.select("id", "name", "slug")
    .orderBy((c) => c.id.asc())
    .all();
}

/** Escape LIKE wildcards in user input. */
export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
}

export function averageRating(avg: number | null): string {
  return avg === null ? "Baru" : avg.toFixed(1);
}
