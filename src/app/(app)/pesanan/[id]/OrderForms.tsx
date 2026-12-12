"use client";

import { useActionState, useState } from "react";
import {
  deliverWork,
  markPayoutTransferred,
  sendMessage,
  submitPayment,
  submitReview,
} from "../actions";
import { FormMessage, inputClass, labelClass, primaryButton } from "@/components/ui";

export function PaymentForm({ orderId }: { orderId: number }) {
  const [state, action, pending] = useActionState(submitPayment, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <FormMessage error={state?.error} />
      <div>
        <label htmlFor="proofImageUrl" className={labelClass}>
          Link bukti transfer
        </label>
        <input
          id="proofImageUrl"
          name="proofImageUrl"
          type="url"
          required
          placeholder="https://drive.google.com/..."
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Mengirim..." : "Kirim Bukti Transfer"}
      </button>
    </form>
  );
}

export function DeliverForm({ orderId }: { orderId: number }) {
  const [state, action, pending] = useActionState(deliverWork, undefined);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <FormMessage error={state?.error} />
      <div>
        <label htmlFor="deliverableUrl" className={labelClass}>
          Link hasil kerja
        </label>
        <input
          id="deliverableUrl"
          name="deliverableUrl"
          type="url"
          required
          placeholder="https://drive.google.com/..."
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="note" className={labelClass}>
          Catatan <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <textarea id="note" name="note" rows={3} className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Mengirim..." : "Kirim Hasil Kerja"}
      </button>
    </form>
  );
}

export function MessageForm({ orderId }: { orderId: number }) {
  const [state, action, pending] = useActionState(sendMessage, undefined);
  const [showAttachment, setShowAttachment] = useState(false);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <FormMessage error={state?.error} />
      <textarea
        name="message"
        rows={3}
        required
        maxLength={2000}
        placeholder="Tulis pesan..."
        className={inputClass}
      />
      {showAttachment && (
        <input
          name="attachmentUrl"
          type="url"
          placeholder="Link lampiran (https://...)"
          className={inputClass}
        />
      )}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowAttachment((v) => !v)}
          className="text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          {showAttachment ? "− Tanpa lampiran" : "+ Lampirkan link"}
        </button>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Mengirim..." : "Kirim"}
        </button>
      </div>
    </form>
  );
}

export function ReviewForm({ orderId }: { orderId: number }) {
  const [state, action, pending] = useActionState(submitReview, undefined);
  const [rating, setRating] = useState(5);
  if (state?.ok) return null;
  return (
    <form action={action} className="space-y-3 border-t border-slate-100 pt-4">
      <input type="hidden" name="orderId" value={orderId} />
      <p className="font-semibold text-slate-900">Beri ulasan untuk freelancer</p>
      <FormMessage error={state?.error} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1 text-2xl">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} bintang`}
            className={n <= rating ? "text-amber-400" : "text-slate-300"}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        name="comment"
        rows={3}
        placeholder="Ceritakan pengalamanmu..."
        className={inputClass}
      />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Mengirim..." : "Kirim Ulasan"}
      </button>
    </form>
  );
}

export function PayoutForm({ payoutId }: { payoutId: number }) {
  const [state, action, pending] = useActionState(markPayoutTransferred, undefined);
  if (state?.ok) {
    return <p className="text-sm font-medium text-emerald-700">Payout ditandai selesai.</p>;
  }
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="payoutId" value={payoutId} />
      <FormMessage error={state?.error} />
      <input
        name="proofImageUrl"
        type="url"
        required
        placeholder="Link bukti transfer payout"
        className={inputClass}
      />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Memproses..." : "Tandai Sudah Ditransfer"}
      </button>
    </form>
  );
}
