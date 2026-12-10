# Database

Supabase project ref `aetepjfyeljfgtombhid` (ap-south-1). Schema lives in `migrations/`:

- `0001_core.sql` – tables (invitations, groups, guests, rsvps, wishes, views, orders), RLS, guest RPCs, `media` storage bucket
- `0002_payments_admin.sql` – admins table, payment gate trigger, admin RPCs

Guests never read tables directly: every public read/write goes through the
`security definer` functions (`public_invitation`, `public_group`, `public_guest`,
`public_wishes`, `submit_rsvp`, `submit_wish`, `track_open`, `slug_available`).
Owners use RLS-protected tables. Publishing needs `paid = true`, which only
`admin_set_order` / `admin_publish` can set.
