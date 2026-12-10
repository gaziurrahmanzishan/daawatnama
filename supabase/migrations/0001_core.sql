create extension if not exists pgcrypto;

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,40}$'),
  design text not null,
  status text not null default 'draft' check (status in ('draft','published')),
  plan text not null default 'free',
  paid boolean not null default false,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index on public.invitations(owner_id);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  code text not null check (code ~ '^[a-z0-9-]{1,40}$'),
  name text not null,
  event_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (invitation_id, code)
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  code text not null unique default lower(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
  name text not null,
  phone text,
  group_id uuid references public.groups(id) on delete set null,
  max_headcount int not null default 2 check (max_headcount between 1 and 50),
  opened_at timestamptz,
  open_count int not null default 0,
  reminded_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.guests(invitation_id);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  event_id text not null,
  name text not null check (char_length(name) between 1 and 120),
  phone text,
  attending boolean not null,
  headcount int not null default 1 check (headcount between 0 and 50),
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.rsvps(invitation_id);
create unique index rsvps_guest_event on public.rsvps(guest_id, event_id) where guest_id is not null;

create table public.wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  message text not null check (char_length(message) between 1 and 600),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.wishes(invitation_id);

create table public.views (
  id bigint generated always as identity primary key,
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.views(invitation_id);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  amount int not null,
  method text not null,
  trx_id text,
  sender text,
  status text not null default 'pending' check (status in ('pending','paid','rejected')),
  created_at timestamptz not null default now()
);

alter table public.invitations enable row level security;
alter table public.groups enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;
alter table public.views enable row level security;
alter table public.orders enable row level security;

create or replace function public.owns_invitation(inv uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from invitations where id = inv and owner_id = auth.uid());
$$;

create policy inv_owner_all on public.invitations for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy groups_owner_all on public.groups for all to authenticated
  using (owns_invitation(invitation_id)) with check (owns_invitation(invitation_id));
create policy guests_owner_all on public.guests for all to authenticated
  using (owns_invitation(invitation_id)) with check (owns_invitation(invitation_id));
create policy rsvps_owner_all on public.rsvps for all to authenticated
  using (owns_invitation(invitation_id)) with check (owns_invitation(invitation_id));
create policy wishes_owner_all on public.wishes for all to authenticated
  using (owns_invitation(invitation_id)) with check (owns_invitation(invitation_id));
create policy views_owner_read on public.views for select to authenticated
  using (owns_invitation(invitation_id));
create policy orders_owner_read on public.orders for select to authenticated
  using (owner_id = auth.uid());
create policy orders_owner_insert on public.orders for insert to authenticated
  with check (owner_id = auth.uid() and owns_invitation(invitation_id) and status = 'pending');

create or replace function public.public_invitation(p_slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', id, 'slug', slug, 'design', design, 'status', status, 'data', data)
  from invitations where slug = p_slug and status = 'published';
$$;

create or replace function public.public_group(p_slug text, p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'name', g.name, 'code', g.code, 'event_ids', g.event_ids)
  from groups g join invitations i on i.id = g.invitation_id
  where i.slug = p_slug and i.status = 'published' and g.code = p_code;
$$;

create or replace function public.public_guest(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'invitation', jsonb_build_object('id', i.id, 'slug', i.slug, 'design', i.design, 'status', i.status, 'data', i.data),
    'guest', jsonb_build_object('id', gu.id, 'name', gu.name, 'code', gu.code, 'max_headcount', gu.max_headcount),
    'group', case when g.id is null then null else jsonb_build_object('id', g.id, 'name', g.name, 'code', g.code, 'event_ids', g.event_ids) end,
    'rsvps', coalesce((select jsonb_agg(jsonb_build_object('event_id', r.event_id, 'attending', r.attending, 'headcount', r.headcount)) from rsvps r where r.guest_id = gu.id), '[]'::jsonb)
  )
  from guests gu join invitations i on i.id = gu.invitation_id
  left join groups g on g.id = gu.group_id
  where gu.code = p_code and i.status = 'published';
$$;

create or replace function public.public_wishes(p_invitation uuid)
returns table(id uuid, name text, message text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select w.id, w.name, w.message, w.created_at from wishes w
  join invitations i on i.id = w.invitation_id
  where w.invitation_id = p_invitation and w.approved and i.status = 'published'
  order by w.created_at desc limit 200;
$$;

create or replace function public.submit_rsvp(
  p_invitation uuid, p_event text, p_name text, p_phone text, p_attending boolean,
  p_headcount int, p_note text, p_guest_code text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_inv invitations; v_guest guests; v_max int; v_count int;
begin
  select * into v_inv from invitations where id = p_invitation and status = 'published';
  if not found then raise exception 'not_found'; end if;
  if not ((v_inv.data->'rsvp'->>'enabled')::boolean) then raise exception 'rsvp_closed'; end if;
  if not exists (select 1 from jsonb_array_elements(v_inv.data->'events') e where e->>'id' = p_event) then
    raise exception 'bad_event';
  end if;
  v_max := coalesce((v_inv.data->'rsvp'->>'maxHeadcount')::int, 10);
  if p_guest_code is not null and p_guest_code <> '' then
    select * into v_guest from guests where code = p_guest_code and invitation_id = p_invitation;
    if found then v_max := v_guest.max_headcount; end if;
  end if;
  v_count := case when p_attending then greatest(1, least(coalesce(p_headcount,1), v_max)) else 0 end;
  if v_guest.id is not null then
    insert into rsvps(invitation_id, guest_id, event_id, name, phone, attending, headcount, note)
    values (p_invitation, v_guest.id, p_event, left(p_name,120), left(p_phone,30), p_attending, v_count, left(p_note,500))
    on conflict (guest_id, event_id) where guest_id is not null do update
      set name = excluded.name, phone = excluded.phone, attending = excluded.attending,
          headcount = excluded.headcount, note = excluded.note, updated_at = now();
  else
    insert into rsvps(invitation_id, event_id, name, phone, attending, headcount, note)
    values (p_invitation, p_event, left(p_name,120), left(p_phone,30), p_attending, v_count, left(p_note,500));
  end if;
  return jsonb_build_object('ok', true, 'headcount', v_count);
end; $$;

create or replace function public.submit_wish(p_invitation uuid, p_name text, p_message text, p_guest_code text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_inv invitations; v_guest uuid; v_mod boolean;
begin
  select * into v_inv from invitations where id = p_invitation and status = 'published';
  if not found then raise exception 'not_found'; end if;
  if not ((v_inv.data->'wishes'->>'enabled')::boolean) then raise exception 'wishes_closed'; end if;
  v_mod := coalesce((v_inv.data->'wishes'->>'moderate')::boolean, true);
  if p_guest_code is not null then select id into v_guest from guests where code = p_guest_code and invitation_id = p_invitation; end if;
  insert into wishes(invitation_id, guest_id, name, message, approved)
  values (p_invitation, v_guest, left(trim(p_name),120), left(trim(p_message),600), not v_mod);
  return jsonb_build_object('ok', true, 'approved', not v_mod);
end; $$;

create or replace function public.track_open(p_invitation uuid, p_guest_code text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_guest uuid;
begin
  if not exists (select 1 from invitations where id = p_invitation and status = 'published') then return; end if;
  if p_guest_code is not null then
    update guests set open_count = open_count + 1, opened_at = coalesce(opened_at, now())
    where code = p_guest_code and invitation_id = p_invitation returning id into v_guest;
  end if;
  insert into views(invitation_id, guest_id) values (p_invitation, v_guest);
end; $$;

create or replace function public.slug_available(p_slug text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists(select 1 from invitations where slug = lower(p_slug));
$$;

revoke all on function public.owns_invitation(uuid) from public, anon;
grant execute on function public.public_invitation(text), public.public_group(text,text), public.public_guest(text),
  public.public_wishes(uuid), public.submit_rsvp(uuid,text,text,text,boolean,int,text,text),
  public.submit_wish(uuid,text,text,text), public.track_open(uuid,text), public.slug_available(text)
  to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 15728640) on conflict (id) do nothing;

create policy media_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy media_owner_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy media_owner_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
