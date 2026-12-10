-- Which host's side a guest belongs to ('a' = first host, 'b' = second host).
alter table public.rsvps add column if not exists side text check (side in ('a','b'));

drop function if exists public.submit_rsvp(uuid,text,text,text,boolean,int,text,text);

create or replace function public.submit_rsvp(
  p_invitation uuid, p_event text, p_name text, p_phone text, p_attending boolean,
  p_headcount int, p_note text, p_guest_code text default null, p_side text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_inv invitations; v_guest guests; v_max int; v_count int; v_side text;
begin
  select * into v_inv from invitations where id = p_invitation and status = 'published';
  if not found then raise exception 'not_found'; end if;
  if not ((v_inv.data->'rsvp'->>'enabled')::boolean) then raise exception 'rsvp_closed'; end if;
  if not exists (select 1 from jsonb_array_elements(v_inv.data->'events') e where e->>'id' = p_event) then
    raise exception 'bad_event';
  end if;
  v_side := case when p_side in ('a','b') then p_side else null end;
  v_max := coalesce((v_inv.data->'rsvp'->>'maxHeadcount')::int, 10);
  if p_guest_code is not null and p_guest_code <> '' then
    select * into v_guest from guests where code = p_guest_code and invitation_id = p_invitation;
    if found then v_max := v_guest.max_headcount; end if;
  end if;
  v_count := case when p_attending then greatest(1, least(coalesce(p_headcount,1), v_max)) else 0 end;
  if v_guest.id is not null then
    insert into rsvps(invitation_id, guest_id, event_id, name, phone, attending, headcount, note, side)
    values (p_invitation, v_guest.id, p_event, left(p_name,120), left(p_phone,30), p_attending, v_count, left(p_note,500), v_side)
    on conflict (guest_id, event_id) where guest_id is not null do update
      set name = excluded.name, phone = excluded.phone, attending = excluded.attending,
          headcount = excluded.headcount, note = excluded.note, side = excluded.side, updated_at = now();
  else
    insert into rsvps(invitation_id, event_id, name, phone, attending, headcount, note, side)
    values (p_invitation, p_event, left(p_name,120), left(p_phone,30), p_attending, v_count, left(p_note,500), v_side);
  end if;
  return jsonb_build_object('ok', true, 'headcount', v_count);
end; $$;

grant execute on function public.submit_rsvp(uuid,text,text,text,boolean,int,text,text,text) to anon, authenticated;
