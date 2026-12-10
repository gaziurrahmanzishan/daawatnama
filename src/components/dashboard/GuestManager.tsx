"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { num, t } from "@/lib/i18n";
import type { EventItem, Group, Guest, Lang } from "@/lib/types";

type Props = {
  invitationId: string;
  slug: string;
  published: boolean;
  events: EventItem[];
  title: string;
  lang: Lang;
  initialGroups: Group[];
  initialGuests: Guest[];
  repliedGuestIds: string[];
};

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || Math.random().toString(36).slice(2, 7);

function waNumber(phone?: string | null) {
  if (!phone) return "";
  let p = phone.replace(/[^0-9]/g, "");
  if (p.startsWith("01")) p = `88${p}`;
  return p;
}

export default function GuestManager({ invitationId, slug, published, events, title, lang, initialGroups, initialGuests, repliedGuestIds }: Props) {
  const bn = lang === "bn";
  const L = (b: string, e: string) => (bn ? b : e);
  const sb = createClient();
  const [groups, setGroups] = useState(initialGroups);
  const [guests, setGuests] = useState(initialGuests);
  const [bulk, setBulk] = useState("");
  const [bulkGroup, setBulkGroup] = useState("");
  const [gName, setGName] = useState("");
  const [gEvents, setGEvents] = useState<string[]>(events.map((e) => e.id));
  const [filter, setFilter] = useState<"all" | "unopened" | "noreply">("all");
  const [copied, setCopied] = useState("");
  const [err, setErr] = useState("");
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const replied = useMemo(() => new Set(repliedGuestIds), [repliedGuestIds]);

  const [tplInvite, setTplInvite] = useState(
    bn ? `আসসালামু আলাইকুম {name},\n${title}-এর অনুষ্ঠানে আপনাকে সপরিবারে আমন্ত্রণ জানাচ্ছি। দাওয়াতপত্র দেখুন ও উপস্থিতি জানান:\n{link}` : `Dear {name},\nYou are warmly invited to celebrate with ${title}. Open your invitation and RSVP here:\n{link}`,
  );
  const [tplRemind, setTplRemind] = useState(
    bn ? `{name}, একটা ছোট্ট মনে করিয়ে দেওয়া — আপনি আসছেন কিনা জানালে আয়োজনে খুব সুবিধা হবে 🙏\n{link}` : `Hi {name}, a gentle reminder to let us know if you can make it 🙏\n{link}`,
  );

  const guestLink = (g: Guest) => `${origin}/for/${g.code}`;
  const groupLink = (g: Group) => `${origin}/${slug}/${g.code}`;
  const fill = (tpl: string, name: string, link: string) => tpl.replaceAll("{name}", name).replaceAll("{link}", link);

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  };

  async function addGroup() {
    if (!gName.trim()) return;
    const { data, error } = await sb.from("groups").insert({ invitation_id: invitationId, name: gName.trim(), code: slugify(gName), event_ids: gEvents }).select().single();
    if (error) return setErr(error.code === "23505" ? L("এই নামের গ্রুপ আগেই আছে", "A group with this name exists") : error.message);
    setGroups([...groups, data as Group]);
    setGName(""); setErr("");
  }

  async function deleteGroup(id: string) {
    await sb.from("groups").delete().eq("id", id);
    setGroups(groups.filter((g) => g.id !== id));
    setGuests(guests.map((g) => (g.group_id === id ? { ...g, group_id: null } : g)));
  }

  async function addBulk() {
    const rows = bulk.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
      const [name, phone, count] = line.split(/[,\t]/).map((x) => x?.trim());
      return { invitation_id: invitationId, name, phone: phone || null, max_headcount: Math.max(1, Math.min(50, Number(count) || 2)), group_id: bulkGroup || null };
    }).filter((r) => r.name);
    if (!rows.length) return;
    if (guests.length + rows.length > 300) return setErr(L("সর্বোচ্চ ৩০০ জন অতিথি", "Max 300 guests"));
    const { data, error } = await sb.from("guests").insert(rows).select();
    if (error) return setErr(error.message);
    setGuests([...guests, ...(data as Guest[])]);
    setBulk(""); setErr("");
  }

  async function updateGuest(id: string, patch: Partial<Guest>) {
    setGuests(guests.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    await sb.from("guests").update(patch).eq("id", id);
  }

  async function deleteGuest(id: string) {
    await sb.from("guests").delete().eq("id", id);
    setGuests(guests.filter((g) => g.id !== id));
  }

  async function sendWa(g: Guest, remind: boolean) {
    const text = fill(remind ? tplRemind : tplInvite, g.name, guestLink(g));
    window.open(`https://wa.me/${waNumber(g.phone)}?text=${encodeURIComponent(text)}`, "_blank");
    if (remind) updateGuest(g.id, { reminded_at: new Date().toISOString() });
  }

  const shown = guests.filter((g) => (filter === "unopened" ? !g.opened_at : filter === "noreply" ? !replied.has(g.id) : true));

  return (
    <div className="space-y-8">
      {!published && (
        <div className="rounded-2xl bg-turmeric/20 p-4 text-sm">{L("দাওয়াত প্রকাশ না হওয়া পর্যন্ত লিংকগুলো অতিথিরা খুলতে পারবেন না। আগে থেকে তালিকা বানিয়ে রাখতে পারেন।", "Guests can't open links until you publish. You can prepare the list now.")}</div>
      )}
      {err && <div className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{err}</div>}

      {/* Main link */}
      <section className="rounded-3xl border border-ink/10 bg-white p-5">
        <h3 className="font-semibold">{L("সাধারণ লিংক (সবার জন্য)", "Main link (for everyone)")}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-paper px-3 py-2 text-sm">{origin}/{slug}</code>
          <button onClick={() => copy(`${origin}/${slug}`, "main")} className="rounded-full border border-ink/20 px-3 py-1.5 text-sm">{copied === "main" ? "✓" : L("কপি", "Copy")}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`${origin}/${slug}`)}`} target="_blank" className="rounded-full bg-[#25D366] px-3 py-1.5 text-sm text-white">WhatsApp</a>
        </div>
      </section>

      {/* Groups */}
      <section className="rounded-3xl border border-ink/10 bg-white p-5">
        <h3 className="font-semibold">{L("গ্রুপ লিংক", "Group links")}</h3>
        <p className="text-sm text-ink-soft">{L("যেমন: \"বর পক্ষ\" শুধু বিয়ে ও ওয়ালিমা দেখবে, \"অফিস\" শুধু রিসেপশন।", "E.g. \"Groom's side\" sees the wedding and walima, \"Office\" only the reception.")}</p>
        <div className="mt-4 space-y-2">
          {groups.map((g) => (
            <div key={g.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-paper px-3 py-2 text-sm">
              <b>{g.name}</b>
              <span className="text-ink-soft">· {g.event_ids.map((id) => t(events.find((e) => e.id === id)?.title, lang)).filter(Boolean).join(", ")}</span>
              <span className="ml-auto flex gap-2">
                <button onClick={() => copy(groupLink(g), g.id)} className="underline">{copied === g.id ? "✓" : `/${slug}/${g.code}`}</button>
                <button onClick={() => deleteGroup(g.id)} className="text-red-600">×</button>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
          <input className="rounded-xl border border-ink/15 px-3 py-2 text-sm" placeholder={L("গ্রুপের নাম (যেমন: Office friends)", "Group name (e.g. Office friends)")} value={gName} onChange={(e) => setGName(e.target.value)} />
          <button onClick={addGroup} className="rounded-full bg-ink px-4 py-2 text-sm text-paper">+ {L("গ্রুপ", "Group")}</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          {events.map((e) => (
            <label key={e.id} className="flex items-center gap-1.5">
              <input type="checkbox" checked={gEvents.includes(e.id)} onChange={(x) => setGEvents(x.target.checked ? [...gEvents, e.id] : gEvents.filter((i) => i !== e.id))} />
              {t(e.title, lang)}
            </label>
          ))}
        </div>
      </section>

      {/* Add guests */}
      <section className="rounded-3xl border border-ink/10 bg-white p-5">
        <h3 className="font-semibold">{L("অতিথি যোগ করুন", "Add guests")}</h3>
        <p className="text-sm text-ink-soft">{L("প্রতি লাইনে একজন: নাম, ফোন, কতজন। যেমন:", "One per line: name, phone, headcount. E.g.:")} <code>Rahim Chacha, 01711000000, 4</code></p>
        <textarea className="mt-3 w-full rounded-xl border border-ink/15 p-3 text-sm" rows={5} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"Rahim Chacha, 01711000000, 4\nNadia Apu, 01811000000, 2"} />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select className="rounded-xl border border-ink/15 px-3 py-2 text-sm" value={bulkGroup} onChange={(e) => setBulkGroup(e.target.value)}>
            <option value="">{L("গ্রুপ ছাড়া (সব অনুষ্ঠান)", "No group (all events)")}</option>
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <button onClick={addBulk} className="rounded-full bg-sindoor px-5 py-2 text-sm text-paper">{L("যোগ করুন", "Add")}</button>
          <span className="text-xs text-ink-soft">{num(guests.length, lang)}/{num(300, lang)}</span>
        </div>
      </section>

      {/* Message templates */}
      <details className="rounded-3xl border border-ink/10 bg-white p-5">
        <summary className="cursor-pointer font-semibold">{L("হোয়াটসঅ্যাপ বার্তা সাজান", "Customise WhatsApp messages")}</summary>
        <p className="mt-2 text-xs text-ink-soft">{L("{name} = অতিথির নাম, {link} = তার ব্যক্তিগত লিংক", "{name} = guest name, {link} = personal link")}</p>
        <label className="mt-3 block text-sm">{L("দাওয়াত", "Invitation")}</label>
        <textarea className="w-full rounded-xl border border-ink/15 p-3 text-sm" rows={4} value={tplInvite} onChange={(e) => setTplInvite(e.target.value)} />
        <label className="mt-3 block text-sm">{L("রিমাইন্ডার", "Reminder")}</label>
        <textarea className="w-full rounded-xl border border-ink/15 p-3 text-sm" rows={3} value={tplRemind} onChange={(e) => setTplRemind(e.target.value)} />
      </details>

      {/* Guest table */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{L("অতিথি তালিকা", "Guest list")}</h3>
          <div className="flex gap-1 text-xs">
            {([["all", L("সবাই", "All")], ["unopened", L("খোলেননি", "Not opened")], ["noreply", L("উত্তর দেননি", "No reply")]] as const).map(([k, label]) => (
              <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3 py-1 ${filter === k ? "bg-ink text-paper" : "bg-white ring-1 ring-ink/10"}`}>{label}</button>
            ))}
          </div>
        </div>
        <div className="mt-3 overflow-x-auto rounded-3xl border border-ink/10 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs text-ink-soft">
              <tr><th className="p-3">{L("নাম", "Name")}</th><th className="p-3">{L("গ্রুপ", "Group")}</th><th className="p-3">{L("জন", "Max")}</th><th className="p-3">{L("অবস্থা", "Status")}</th><th className="p-3 text-right">{L("পাঠান", "Send")}</th></tr>
            </thead>
            <tbody>
              {shown.map((g) => (
                <tr key={g.id} className="border-t border-ink/5">
                  <td className="p-3">
                    <input className="w-full bg-transparent font-medium outline-none" defaultValue={g.name} onBlur={(e) => e.target.value !== g.name && updateGuest(g.id, { name: e.target.value })} />
                    <input className="w-full bg-transparent text-xs text-ink-soft outline-none" defaultValue={g.phone ?? ""} placeholder={L("ফোন", "phone")} onBlur={(e) => e.target.value !== (g.phone ?? "") && updateGuest(g.id, { phone: e.target.value })} />
                  </td>
                  <td className="p-3">
                    <select className="rounded-lg border border-ink/10 bg-white px-2 py-1 text-xs" value={g.group_id ?? ""} onChange={(e) => updateGuest(g.id, { group_id: e.target.value || null })}>
                      <option value="">—</option>
                      {groups.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                    </select>
                  </td>
                  <td className="p-3"><input type="number" min={1} max={50} className="w-14 rounded-lg border border-ink/10 px-2 py-1" defaultValue={g.max_headcount} onBlur={(e) => updateGuest(g.id, { max_headcount: Math.max(1, Number(e.target.value) || 1) })} /></td>
                  <td className="p-3 text-xs">
                    <span className={g.opened_at ? "text-leaf" : "text-ink-soft"}>{g.opened_at ? `👁 ${num(g.open_count, lang)}×` : L("খোলেননি", "unopened")}</span>
                    <br />
                    <span className={replied.has(g.id) ? "text-leaf" : "text-ink-soft"}>{replied.has(g.id) ? L("✓ উত্তর দিয়েছেন", "✓ replied") : L("উত্তর নেই", "no reply")}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => copy(guestLink(g), g.id)} className="rounded-full border border-ink/15 px-2.5 py-1 text-xs">{copied === g.id ? "✓" : L("লিংক", "Link")}</button>
                      <button onClick={() => sendWa(g, false)} className="rounded-full bg-[#25D366] px-2.5 py-1 text-xs text-white">WA</button>
                      {!replied.has(g.id) && <button onClick={() => sendWa(g, true)} className="rounded-full bg-turmeric px-2.5 py-1 text-xs" title={L("রিমাইন্ডার", "Reminder")}>⏰</button>}
                      <button onClick={() => deleteGuest(g.id)} className="px-1 text-red-600">×</button>
                    </div>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-ink-soft">{L("কেউ নেই", "Nobody here")}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
