"use client";

import { useActionState } from "react";
import { createService } from "../actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

type Category = { id: number; name: string };

export function ServiceForm({ categories }: { categories: Category[] }) {
  const [state, action, pending] = useActionState(createService, undefined);

  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} />
      <div>
        <label htmlFor="title" className={labelClass}>
          Judul jasa
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={10}
          placeholder="Gambar Kerja AutoCAD 2D & Perhitungan RAB"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="categoryId" className={labelClass}>
          Kategori
        </label>
        <select id="categoryId" name="categoryId" required className={inputClass}>
          <option value="">Pilih kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="description" className={labelClass}>
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          rows={6}
          required
          minLength={30}
          placeholder="Apa yang client dapatkan, format file hasil, jumlah revisi..."
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="price" className={labelClass}>
            Harga (Rp)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={10000}
            step={1000}
            required
            placeholder="75000"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="estimatedDays" className={labelClass}>
            Estimasi (hari)
          </label>
          <input
            id="estimatedDays"
            name="estimatedDays"
            type="number"
            min={1}
            max={90}
            required
            placeholder="2"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="thumbnailUrl" className={labelClass}>
          URL gambar sampul <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input
          id="thumbnailUrl"
          name="thumbnailUrl"
          type="url"
          placeholder="https://..."
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Menyimpan..." : "Pasang Jasa"}
      </button>
    </form>
  );
}
