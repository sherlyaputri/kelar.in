"use client";

import { useActionState, useState } from "react";
import { register } from "../actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

const ROLES = [
  {
    value: "CLIENT",
    title: "Saya Client",
    desc: "Butuh bantuan mengerjakan proyek",
  },
  {
    value: "FREELANCER",
    title: "Saya Freelancer",
    desc: "Ingin menawarkan jasa & keahlian",
  },
] as const;

export function RegisterForm({
  defaultRole,
}: {
  defaultRole: "CLIENT" | "FREELANCER";
}) {
  const [state, action, pending] = useActionState(register, undefined);
  const [role, setRole] = useState<string>(defaultRole);

  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} />

      <fieldset>
        <legend className={labelClass}>Daftar sebagai</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-xl border p-3 transition ${
                role === r.value
                  ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                  : "border-slate-200 hover:border-indigo-300"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="block text-sm font-bold text-slate-900">{r.title}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{r.desc}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="name" className={labelClass}>
          Nama lengkap
        </label>
        <input id="name" name="name" required autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="nama@kampus.ac.id"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="university" className={labelClass}>
            Kampus
          </label>
          <input id="university" name="university" placeholder="ITS" className={inputClass} />
        </div>
        <div>
          <label htmlFor="major" className={labelClass}>
            Jurusan
          </label>
          <input id="major" name="major" placeholder="Teknik Sipil" className={inputClass} />
        </div>
      </div>

      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Membuat akun..." : "Daftar Sekarang"}
      </button>
    </form>
  );
}
