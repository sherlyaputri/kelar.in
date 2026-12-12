"use client";

import { useActionState } from "react";
import { orderService } from "../actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

export function OrderServiceForm({ serviceId }: { serviceId: number }) {
  const [state, action, pending] = useActionState(orderService, undefined);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="serviceId" value={serviceId} />
      <FormMessage error={state?.error} />
      <div>
        <label htmlFor="briefNotes" className={labelClass}>
          Brief kebutuhanmu
        </label>
        <textarea
          id="briefNotes"
          name="briefNotes"
          rows={5}
          required
          minLength={20}
          placeholder="Jelaskan detail tugas, format file, dan tenggat yang kamu inginkan..."
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Membuat pesanan..." : "Pesan Jasa"}
      </button>
    </form>
  );
}
