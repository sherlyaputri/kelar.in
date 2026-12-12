"use client";

import { useActionState } from "react";
import { createProject } from "../actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

type Category = { id: number; name: string };

export function ProjectForm({ categories }: { categories: Category[] }) {
  const [state, action, pending] = useActionState(createProject, undefined);

  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} />
      <div>
        <label htmlFor="title" className={labelClass}>
          Judul proyek
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={10}
          placeholder="Desain Denah Rumah Minimalis 2 Lantai (AutoCAD)"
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
          Deskripsi kebutuhan
        </label>
        <textarea
          id="description"
          name="description"
          rows={6}
          required
          minLength={30}
          placeholder="Detail pekerjaan, format file, referensi, dan kriteria hasil..."
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="budgetMin" className={labelClass}>
            Budget min (Rp)
          </label>
          <input
            id="budgetMin"
            name="budgetMin"
            type="number"
            min={10000}
            step={1000}
            required
            placeholder="100000"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="budgetMax" className={labelClass}>
            Budget maks (Rp)
          </label>
          <input
            id="budgetMax"
            name="budgetMax"
            type="number"
            min={10000}
            step={1000}
            required
            placeholder="200000"
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="deadline" className={labelClass}>
          Deadline
        </label>
        <input id="deadline" name="deadline" type="date" required className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Memposting..." : "Posting Proyek"}
      </button>
    </form>
  );
}
