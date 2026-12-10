-- Private secret shared with the app server so anonymous RSVP/wish routes can look up who to notify.
create table if not exists public.app_secrets (name text primary key, value text not null);
alter table public.app_secrets enable row level security; -- no policies: unreadable through the API

create or replace function public.notify_info(p_invitation uuid, p_secret text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v jsonb;
begin
  if p_secret is null or not exists (select 1 from app_secrets where name = 'email_hook' and value = p_secret) then
    raise exception 'forbidden';
  end if;
  select jsonb_build_object(
    'email', u.email, 'slug', i.slug, 'id', i.id, 'data', i.data,
    'totals', coalesce((select jsonb_object_agg(event_id, heads) from (
      select event_id, sum(headcount) filter (where attending) as heads from rsvps where invitation_id = i.id group by event_id) t), '{}'::jsonb)
  ) into v
  from invitations i join auth.users u on u.id = i.owner_id where i.id = p_invitation;
  return v;
end; $$;
grant execute on function public.notify_info(uuid, text) to anon, authenticated;
-- insert into public.app_secrets(name, value) values ('email_hook', '<same value as EMAIL_HOOK_SECRET>');
