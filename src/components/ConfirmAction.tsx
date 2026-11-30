"use client";

import { useState } from "react";

/**
 * A small two-step button for things that cannot be undone: first click shows the question, second click does it.
 */
export function ConfirmAction({
  label,
  question,
  confirmLabel,
  onConfirm,
  ariaLabel,
}: {
  label: string;
  question: string;
  confirmLabel: string;
  onConfirm: () => void | Promise<void>;
  ariaLabel?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="text-xs text-[#B3261E] underline" aria-label={ariaLabel} onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-xs text-tw-navy">
      {question}
      <button
        type="button"
        className="text-xs font-bold text-[#B3261E] underline"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } finally {
            setBusy(false);
            setAsking(false);
          }
        }}
      >
        {busy ? "Working…" : confirmLabel}
      </button>
      <button type="button" className="text-xs text-tw-grey underline" disabled={busy} onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  );
}
