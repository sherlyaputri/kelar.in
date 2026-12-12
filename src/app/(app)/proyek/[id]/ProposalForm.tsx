"use client";

import { useActionState } from "react";
import { submitProposal } from "../actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

export function ProposalForm({ projectId }: { projectId: number }) {
  const [state, action, pending] = useActionState(submitProposal, undefined);

  if (state?.ok) {
    return (
      <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
        Penawaran terkirim! Kamu akan dikabari jika client memilihmu.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="projectId" value={projectId} />
      <FormMessage error={state?.error} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="bidAmount" className={labelClass}>
            Harga (Rp)
          </label>
          <input
            id="bidAmount"
            name="bidAmount"
            type="number"
            min={10000}
            step={1000}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="estimatedDays" className={labelClass}>
            Hari
          </label>
          <input
            id="estimatedDays"
            name="estimatedDays"
            type="number"
            min={1}
            max={90}
            required
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="coverLetter" className={labelClass}>
          Catatan & link portofolio
        </label>
        <textarea
          id="coverLetter"
          name="coverLetter"
          rows={4}
          required
          minLength={20}
          placeholder="Kenapa kamu cocok untuk proyek ini..."
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Mengirim..." : "Ajukan Penawaran"}
      </button>
    </form>
  );
}
