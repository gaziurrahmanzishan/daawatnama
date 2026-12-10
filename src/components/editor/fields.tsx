"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import type { BiText } from "@/lib/types";

export const inputCls = "w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-sindoor";

export function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="text-sm font-medium">{children}</span>
      {hint && <span className="text-xs text-ink-soft">{hint}</span>}
    </div>
  );
}

/** A pair of inputs: Bangla and English. */
export function BiField({ label, value, onChange, multiline, placeholder }: { label: string; value: BiText; onChange: (v: BiText) => void; multiline?: boolean; placeholder?: BiText }) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div>
      <Label>{label}</Label>
      <div className="grid gap-2 sm:grid-cols-2">
        {(["bn", "en"] as const).map((k) => (
          <div key={k} className="relative">
            <span className="pointer-events-none absolute right-2 top-2 text-[10px] uppercase text-ink-soft">{k === "bn" ? "বাংলা" : "EN"}</span>
            <Tag
              className={`${inputCls} pr-12`}
              rows={multiline ? 4 : undefined}
              value={value?.[k] ?? ""}
              placeholder={placeholder?.[k]}
              onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [k]: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3">
      <span className="text-sm">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-leaf" : "bg-ink/20"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** Uploads a file to Supabase storage under the user's folder and returns its public URL. */
export async function uploadMedia(file: File, folder: string): Promise<string> {
  const sb = createClient();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) throw new Error("auth");
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${u.user.id}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export function UploadButton({ label, accept, folder, onUploaded, multiple, maxMb = 8 }: { label: string; accept: string; folder: string; onUploaded: (urls: string[]) => void; multiple?: boolean; maxMb?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="rounded-full border border-ink/20 bg-white px-4 py-2 text-sm hover:bg-ink/5 disabled:opacity-50">
        {busy ? "…" : label}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          if (!files.length) return;
          if (files.some((f) => f.size > maxMb * 1024 * 1024)) { setErr(`Max ${maxMb} MB`); return; }
          setBusy(true); setErr("");
          try {
            const urls = await Promise.all(files.map((f) => uploadMedia(f, folder)));
            onUploaded(urls);
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Upload failed");
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
