/** Komisi platform: 10% dari harga yang disepakati. */
export const ADMIN_FEE_RATE = 0.1;

/** Batas revisi yang bisa diminta client per pesanan. */
export const MAX_REVISIONS = 3;

export function calcFees(agreedPrice: number) {
  const adminFee = Math.round(agreedPrice * ADMIN_FEE_RATE);
  return { adminFee, freelancerNetAmount: agreedPrice - adminFee };
}

export function rupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function tanggal(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function tanggalWaktu(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  WAITING_PAYMENT: "Menunggu Pembayaran",
  PAID_ESCROW: "Dana Ditahan (Escrow)",
  IN_PROGRESS: "Sedang Dikerjakan",
  IN_REVIEW: "Menunggu Review",
  REVISION: "Revisi",
  COMPLETED: "Selesai",
  DISPUTED: "Sengketa",
  REFUNDED: "Dana Dikembalikan",
  PAID_OUT: "Dana Dicairkan",
  CANCELLED: "Dibatalkan",
};

export const ORDER_STATUS_TONE: Record<string, string> = {
  WAITING_PAYMENT: "bg-amber-50 text-amber-700",
  PAID_ESCROW: "bg-sky-50 text-sky-700",
  IN_PROGRESS: "bg-indigo-50 text-indigo-700",
  IN_REVIEW: "bg-violet-50 text-violet-700",
  REVISION: "bg-orange-50 text-orange-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  DISPUTED: "bg-rose-50 text-rose-700",
  REFUNDED: "bg-slate-100 text-slate-700",
  PAID_OUT: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-slate-100 text-slate-500",
};

export const ROLE_LABEL: Record<string, string> = {
  CLIENT: "Client",
  FREELANCER: "Freelancer",
  ADMIN: "Admin",
};

/** Read a trimmed string field from a FormData. */
export function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Read a positive integer field, or null. */
export function intField(formData: FormData, name: string): number | null {
  const n = Number(field(formData, name).replace(/[^\d]/g, ""));
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Only allow http(s) URLs for user-supplied links. */
export function safeUrl(value: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
