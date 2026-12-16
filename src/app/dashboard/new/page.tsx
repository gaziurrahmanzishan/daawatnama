import { OCCASIONS } from "@/designs/registry";
import { liveDesigns } from "@/lib/catalog";
import { num, t } from "@/lib/i18n";
import { siteLang } from "@/lib/site-lang";
import { createInvitation } from "../actions";

export const metadata = { title: "New invitation" };

export default async function NewInvitation({ searchParams }: PageProps<"/dashboard/new">) {
  const lang = await siteLang();
  const bn = lang === "bn";
  const { design } = await searchParams;
  const DESIGNS = await liveDesigns();
  const chosen = typeof design === "string" ? design : DESIGNS[0].id;
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="t-h1">{bn ? "নতুন দাওয়াত" : "New invitation"}</h1>
      <form action={createInvitation} className="mt-8 space-y-8">
        <fieldset>
          <legend className="font-semibold">{bn ? "১. কোন অনুষ্ঠান?" : "1. What's the occasion?"}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {OCCASIONS.map((o, i) => (
              <label key={o.id} className="cursor-pointer">
                <input type="radio" name="occasion" value={o.id} defaultChecked={i === 0} className="peer sr-only" />
                <span className="block rounded-full border border-ink/15 px-4 py-2 text-sm peer-checked:border-sindoor peer-checked:bg-sindoor peer-checked:text-paper">{t(o.label, lang)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold">{bn ? "২. নাম (পরে বদলানো যাবে)" : "2. Names (you can change later)"}</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input name="nameA" placeholder={bn ? "বর / মূল নাম" : "Groom / main name"} className="rounded-xl border border-ink/15 bg-white px-4 py-3" />
            <input name="nameB" placeholder={bn ? "কনে (জন্মদিনে ফাঁকা রাখুন)" : "Bride (leave empty for birthdays)"} className="rounded-xl border border-ink/15 bg-white px-4 py-3" />
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold">{bn ? "৩. ডিজাইন" : "3. Design"}</legend>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DESIGNS.map((d) => (
              <label key={d.id} className="cursor-pointer">
                <input type="radio" name="design" value={d.id} defaultChecked={d.id === chosen} className="peer sr-only" />
                <span className="block overflow-hidden rounded-2xl border-2 border-transparent ring-1 ring-ink/10 peer-checked:border-sindoor">
                  <span className="flex h-20 items-center justify-center text-2xl" style={{ background: d.colors.bg, color: d.colors.accent, fontFamily: bn ? d.fonts.bnDisplay : d.fonts.script }}>{t(d.name, lang)}</span>
                  <span className="flex justify-between bg-white px-3 py-2 text-xs"><span>{t(d.tagline, lang).slice(0, 22)}…</span><b>৳{num(d.price, lang)}</b></span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold">{bn ? "৪. লিংকের নাম (ইংরেজিতে, ঐচ্ছিক)" : "4. Link name (optional)"}</legend>
          <div className="mt-3 flex items-center rounded-xl border border-ink/15 bg-white px-4">
            <span className="text-ink-soft">daawatnama…/</span>
            <input name="slug" pattern="[a-zA-Z0-9-]{3,40}" placeholder="ariyan-weds-mehrin" className="flex-1 bg-transparent py-3 outline-none" />
          </div>
        </fieldset>
        <button className="w-full btn btn-primary py-4 text-lg text-paper">{bn ? "এডিটরে যান →" : "Open the editor →"}</button>
      </form>
    </main>
  );
}
