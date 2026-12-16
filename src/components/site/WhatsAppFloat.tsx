"use client";

import { useSyncExternalStore } from "react";

const KEY = "dn-wa-hidden";
const EVT = "dn-wa-change";

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}
function readHidden() {
  try { return localStorage.getItem(KEY) === "1" ? "1" : "0"; } catch { return "0"; }
}

/** Small round WhatsApp help button. The visitor can tuck it away to a tiny edge tab and bring it back; the choice is remembered. */
export default function WhatsAppFloat({ href, bn }: { href: string; bn: boolean }) {
  // "1" hidden, "0" shown, null on the server (render nothing until the browser answers).
  const state = useSyncExternalStore(subscribe, readHidden, () => null);
  if (state === null) return null;
  const hidden = state === "1";

  function set(v: boolean) {
    try { localStorage.setItem(KEY, v ? "1" : "0"); } catch {}
    window.dispatchEvent(new Event(EVT));
  }

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => set(false)}
        aria-label={bn ? "সাহায্যের বাটন দেখান" : "Show help button"}
        title={bn ? "সাহায্যের বাটন দেখান" : "Show help button"}
        className="wa-float fixed bottom-24 right-0 z-40 flex h-9 w-5 items-center justify-center rounded-l-lg bg-[#25D366]/80 text-white shadow-md transition hover:w-7 hover:bg-[#25D366]"
      >
        <svg viewBox="0 0 20 20" className="h-3 w-3 fill-current" aria-hidden><path d="M12.7 4.3a1 1 0 0 1 0 1.4L8.4 10l4.3 4.3a1 1 0 1 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0Z" /></svg>
      </button>
    );
  }

  return (
    <div className="wa-float group fixed bottom-5 right-4 z-40">
      <a
        href={href}
        target="_blank"
        rel="noopener"
        aria-label={bn ? "হোয়াটসঅ্যাপে সাহায্য নিন" : "Get help on WhatsApp"}
        title={bn ? "সাহায্য দরকার?" : "Need help?"}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md shadow-black/20 transition hover:scale-105"
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current" aria-hidden>
          <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.3-.7.1a8.8 8.8 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.7 5.8 5.1 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6l-.6-.3Z" />
        </svg>
      </a>
      <button
        type="button"
        onClick={() => set(true)}
        aria-label={bn ? "বাটনটি লুকান" : "Hide this button"}
        title={bn ? "লুকান" : "Hide"}
        className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-black/10 bg-white text-[11px] leading-none text-ink-soft shadow"
      >
        ×
      </button>
    </div>
  );
}
