"use client";

import { useState } from "react";

const field = "w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-[15px] outline-none focus:border-sindoor";

/** "Share your idea": a short form that opens WhatsApp with everything already written. */
export default function CustomIdea({ whatsapp, bn }: { whatsapp: string; bn: boolean }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", event: "", date: "", idea: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bn
      ? ["আসসালামু আলাইকুম, আমি একটা কাস্টম দাওয়াত বানাতে চাই।", f.name && `নাম: ${f.name}`, f.event && `অনুষ্ঠান: ${f.event}`, f.date && `তারিখ: ${f.date}`, f.idea && `আমার আইডিয়া: ${f.idea}`]
      : ["Hi, I'd like a custom invitation.", f.name && `Name: ${f.name}`, f.event && `Event: ${f.event}`, f.date && `Date: ${f.date}`, f.idea && `My idea: ${f.idea}`];
    let n = whatsapp.replace(/\D/g, "");
    if (n.startsWith("0")) n = `88${n}`;
    window.open(`https://wa.me/${n}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-dark px-6 py-3.5 text-base">
        {bn ? "আপনার আইডিয়া জানান" : "Share your idea"} <span aria-hidden>→</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/50 p-3 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <form onSubmit={send} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-[28px] bg-paper p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="t-h3">{bn ? "আপনার স্বপ্নের দাওয়াত" : "Your dream invitation"}</h3>
                <p className="t-small mt-1">{bn ? "কয়েক লাইনেই হবে। পাঠালে হোয়াটসঅ্যাপে আমাদের কাছে চলে আসবে।" : "A few lines is enough. It opens WhatsApp with your message ready."}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="text-2xl leading-none text-ink-soft" aria-label={bn ? "বন্ধ করুন" : "Close"}>×</button>
            </div>
            <div className="mt-5 space-y-3">
              <input className={field} placeholder={bn ? "আপনার নাম" : "Your name"} value={f.name} onChange={set("name")} />
              <div className="grid grid-cols-2 gap-3">
                <input className={field} placeholder={bn ? "অনুষ্ঠান (বিয়ে, হলুদ…)" : "Event (wedding…)"} value={f.event} onChange={set("event")} />
                <input className={field} placeholder={bn ? "তারিখ" : "Date"} value={f.date} onChange={set("date")} />
              </div>
              <textarea className={`${field} min-h-28`} required placeholder={bn ? "ভেন্যু, রং, রীতি, ছোট ছোট গল্প: যা মনে আসে লিখুন। ছবি বা মুড বোর্ড হোয়াটসঅ্যাপে পাঠাতে পারবেন।" : "Venue, colours, traditions, little stories. You can send photos or a mood board on WhatsApp."} value={f.idea} onChange={set("idea")} />
            </div>
            <button className="btn btn-primary mt-5 w-full py-3.5">{bn ? "হোয়াটসঅ্যাপে পাঠান" : "Send on WhatsApp"}</button>
          </form>
        </div>
      )}
    </>
  );
}
