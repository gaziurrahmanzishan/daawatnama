# দাওয়াতনামা · Daawatnama

Animated digital invitations for Bangladeshi celebrations (wedding, holud, walima, birthday, aqiqah).

- Next.js 16 (App Router, `src/proxy.ts`), Tailwind 4, `motion`
- Supabase (auth, Postgres, storage) — schema in `supabase/migrations`
- Vercel hosting; Gemini for AI cover art (`/api/ai/image`, `scripts/gen-art.mjs`)

## Routes
- `/` landing · `/designs` · `/pricing` · `/demo-<design>` demos
- `/<slug>` public invitation · `/<slug>/<group>` group link · `/for/<code>` personal guest link
- `/dashboard` owner area (editor, guests, RSVPs, wishes, publish) · `/admin` payments

## Develop
```
cp .env.example .env.local   # fill in values
npm install && npm run dev
```

Design art lives in `public/art/<design>.webp` (3:4). Designs are defined in `src/designs/registry.ts`, ornaments in `src/designs/ornaments.tsx`, opening animations in `src/components/invite/Opening.tsx`.
