-- Messy Mind accounts. Run once in the Supabase SQL editor.
-- One row per task, project, day, habit, wish or drawer. A person can only ever touch their own rows.

create table public.things (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9-]{1,60}$'),
  data jsonb,
  gone boolean not null default false,
  at timestamptz not null default clock_timestamp(),
  primary key (user_id, id),
  constraint not_too_big check (data is null or octet_length(data::text) < 1500000)
);
create index things_by_time on public.things (user_id, at);

alter table public.things enable row level security;
create policy "own things" on public.things for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.things from anon, authenticated;
grant select, insert, update on public.things to authenticated;

-- the server keeps the time, so devices with a wrong clock can't hide changes
create function public.stamp_thing() returns trigger language plpgsql set search_path = '' as $$
begin
  new.at := clock_timestamp();
  if new.gone then new.data := null; end if;
  return new;
end $$;
create trigger stamp before insert or update on public.things
  for each row execute function public.stamp_thing();

-- a ceiling per person, so one account can't fill the database
create function public.room_left() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.things where user_id = new.user_id) >= 20000
     and not exists (select 1 from public.things where user_id = new.user_id and id = new.id) then
    raise exception 'too many things';
  end if;
  return new;
end $$;
create trigger room before insert on public.things
  for each row execute function public.room_left();
revoke execute on function public.stamp_thing(), public.room_left() from public, anon, authenticated;

-- "delete my account": removes the login, and the rows go with it
create function public.delete_me() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
