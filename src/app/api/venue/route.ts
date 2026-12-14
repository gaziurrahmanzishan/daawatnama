import { NextResponse } from "next/server";
import { clientIp, rateLimited, tooMany } from "@/lib/rate-limit";

/** Venue search via Photon (OpenStreetMap data), biased to Bangladesh. */
export async function GET(req: Request) {
  if (rateLimited(`venue:${clientIp(req)}`, 60, 60_000)) return tooMany();
  const q = (new URL(req.url).searchParams.get("q")?.trim() ?? "").slice(0, 120);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=7&lat=23.78&lon=90.40&bbox=88.0,20.5,92.7,26.7`;
  try {
    const r = await fetch(url, { headers: { "user-agent": "daawatnama/1.0" }, next: { revalidate: 3600 } });
    const j = await r.json();
    const results = (j.features ?? []).map((f: { geometry: { coordinates: [number, number] }; properties: Record<string, string> }) => {
      const p = f.properties;
      return {
        name: p.name ?? p.street ?? "",
        address: [p.street, p.district, p.city ?? p.county, p.state].filter(Boolean).join(", "),
        lat: f.geometry.coordinates[1],
        lng: f.geometry.coordinates[0],
      };
    });
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
