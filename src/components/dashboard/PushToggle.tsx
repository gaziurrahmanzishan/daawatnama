"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { VAPID_PUBLIC_KEY } from "@/lib/push-key";

type State = "loading" | "unsupported" | "ios-install" | "denied" | "off" | "on" | "busy" | "error";

function keyBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** "Turn on notifications" for invitation owners: a phone/browser notification for every new RSVP and wish. */
export default function PushToggle({ bn }: { bn: boolean }) {
  const [state, setState] = useState<State>("loading");
  const L = (b: string, e: string) => (bn ? b : e);

  useEffect(() => {
    (async () => {
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        setState(ios && !standalone ? "ios-install" : "unsupported");
        return;
      }
      if (Notification.permission === "denied") return setState("denied");
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = await reg?.pushManager.getSubscription();
      setState(sub && Notification.permission === "granted" ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function turnOn() {
    setState("busy");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return setState(permission === "denied" ? "denied" : "off");
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
      const j = sub.toJSON();
      const { error } = await createClient().rpc("save_push_subscription", { p_endpoint: sub.endpoint, p_p256dh: j.keys?.p256dh, p_auth: j.keys?.auth });
      setState(error ? "error" : "on");
    } catch {
      setState("error");
    }
  }

  async function turnOff() {
    setState("busy");
    try {
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await createClient().rpc("delete_push_subscription", { p_endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      setState("off");
    } catch {
      setState("error");
    }
  }

  if (state === "loading" || state === "unsupported") return null;

  const box = "flex flex-wrap items-center gap-3 rounded-2xl border border-ink/10 bg-white/80 px-4 py-3 text-sm";
  if (state === "on")
    return (
      <div className={box}>
        <span className="text-leaf">🔔 {L("নোটিফিকেশন চালু আছে। কেউ উত্তর বা শুভকামনা পাঠালেই এই ফোনে জানতে পারবেন।", "Notifications are on. You'll hear on this device whenever someone replies or sends a wish.")}</span>
        <button type="button" onClick={turnOff} className="ml-auto text-xs text-ink-soft underline">{L("বন্ধ করুন", "Turn off")}</button>
      </div>
    );
  if (state === "ios-install")
    return <div className={box}>🔔 {L("আইফোনে নোটিফিকেশন পেতে আগে Safari-র শেয়ার বাটন থেকে \"Add to Home Screen\" দিন, তারপর হোম স্ক্রিনের আইকন থেকে খুলে এখানে চালু করুন।", "On iPhone, first use Safari's Share button > \"Add to Home Screen\", then open it from the home screen and turn notifications on here.")}</div>;
  if (state === "denied")
    return <div className={box}>🔕 {L("এই ব্রাউজারে নোটিফিকেশন বন্ধ করা আছে। ঠিকানার পাশের তালা আইকনে চেপে Notifications \"Allow\" করে পেজটা আবার খুলুন।", "Notifications are blocked in this browser. Tap the lock icon next to the address, allow Notifications, then reload.")}</div>;
  return (
    <div className={box}>
      <span>🔔 {L("কেউ উত্তর বা শুভকামনা পাঠালেই ফোনে নোটিফিকেশন পেতে চান?", "Want a notification on this phone whenever someone replies or sends a wish?")}</span>
      <button type="button" disabled={state === "busy"} onClick={turnOn} className="btn btn-primary ml-auto px-4 py-2 text-sm text-paper disabled:opacity-60">
        {state === "busy" ? L("চালু হচ্ছে…", "Turning on…") : L("নোটিফিকেশন চালু করুন", "Turn on notifications")}
      </button>
      {state === "error" && <p className="w-full text-xs text-red-700">{L("চালু করা গেল না। একটু পরে আবার চেষ্টা করুন।", "Couldn't turn them on. Please try again in a moment.")}</p>}
    </div>
  );
}
