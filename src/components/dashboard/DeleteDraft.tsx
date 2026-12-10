"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { deleteDraft } from "@/app/dashboard/actions";

function Confirm({ bn }: { bn: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="rounded-full bg-sindoor px-4 py-1.5 text-xs text-white disabled:opacity-60">
      {pending ? (bn ? "মুছছি…" : "Deleting…") : bn ? "হ্যাঁ, মুছুন" : "Yes, delete"}
    </button>
  );
}

/** Trash button on a draft card, with a confirm step over the card. */
export default function DeleteDraft({ id, bn }: { id: string; bn: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={bn ? "খসড়া মুছুন" : "Delete draft"}
        title={bn ? "খসড়া মুছুন" : "Delete draft"}
        className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/85 text-ink-soft shadow-sm ring-1 ring-ink/10 transition hover:bg-white hover:text-sindoor"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
        </svg>
      </button>
      {open && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-[inherit] bg-paper/95 p-5 text-center backdrop-blur-sm">
          <div>
            <p className="font-semibold">{bn ? "এই খসড়াটা মুছে ফেলবেন?" : "Delete this draft?"}</p>
            <p className="mt-1 text-xs text-ink-soft">{bn ? "মুছে ফেললে আর ফেরত আনা যাবে না।" : "This can't be undone."}</p>
            <form action={deleteDraft} className="mt-4 flex justify-center gap-2">
              <input type="hidden" name="id" value={id} />
              <button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-1.5 text-xs ring-1 ring-ink/15">{bn ? "না" : "Cancel"}</button>
              <Confirm bn={bn} />
            </form>
          </div>
        </div>
      )}
    </>
  );
}
