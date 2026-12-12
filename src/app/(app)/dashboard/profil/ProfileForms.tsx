"use client";

import { useActionState } from "react";
import { addPortfolio, updateProfile } from "./actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

type Profile = {
  name: string;
  email: string;
  university: string | null;
  major: string | null;
  bio: string | null;
  avatarUrl: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountName: string | null;
};

function Saved({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
      Tersimpan.
    </p>
  );
}

export function ProfileForm({ profile, showBank }: { profile: Profile; showBank: boolean }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);

  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} />
      <Saved show={state?.ok} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Nama
          </label>
          <input id="name" name="name" required defaultValue={profile.name} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input value={profile.email} disabled className={`${inputClass} bg-slate-50 text-slate-500`} />
        </div>
        <div>
          <label htmlFor="university" className={labelClass}>
            Kampus
          </label>
          <input
            id="university"
            name="university"
            defaultValue={profile.university ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="major" className={labelClass}>
            Jurusan
          </label>
          <input id="major" name="major" defaultValue={profile.major ?? ""} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="bio" className={labelClass}>
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          defaultValue={profile.bio ?? ""}
          placeholder="Ceritakan keahlian dan pengalamanmu..."
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="avatarUrl" className={labelClass}>
          URL foto profil <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input
          id="avatarUrl"
          name="avatarUrl"
          type="url"
          defaultValue={profile.avatarUrl ?? ""}
          className={inputClass}
        />
      </div>

      {showBank && (
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold text-slate-900">
            Rekening Pencairan Dana
          </legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="bankName" className={labelClass}>
                Bank / E-Wallet
              </label>
              <input
                id="bankName"
                name="bankName"
                placeholder="BCA / DANA"
                defaultValue={profile.bankName ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="bankAccountNumber" className={labelClass}>
                No. Rekening
              </label>
              <input
                id="bankAccountNumber"
                name="bankAccountNumber"
                inputMode="numeric"
                defaultValue={profile.bankAccountNumber ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="bankAccountName" className={labelClass}>
                Atas Nama
              </label>
              <input
                id="bankAccountName"
                name="bankAccountName"
                defaultValue={profile.bankAccountName ?? ""}
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>
      )}

      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Menyimpan..." : "Simpan Profil"}
      </button>
    </form>
  );
}

export function PortfolioForm({ categories }: { categories: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(addPortfolio, undefined);
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm font-semibold text-slate-900">Tambah karya</p>
      <FormMessage error={state?.error} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="title" required placeholder="Judul karya" className={inputClass} />
        <select name="categoryId" required className={inputClass} defaultValue="">
          <option value="">Pilih kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input name="imageUrl" type="url" placeholder="URL gambar (opsional)" className={inputClass} />
        <input
          name="projectLink"
          type="url"
          placeholder="Link karya (opsional)"
          className={inputClass}
        />
      </div>
      <textarea
        name="description"
        rows={2}
        placeholder="Deskripsi singkat (opsional)"
        className={inputClass}
      />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Menyimpan..." : "Tambah Portofolio"}
      </button>
    </form>
  );
}
