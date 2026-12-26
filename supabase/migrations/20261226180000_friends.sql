-- Friends. Two people who both agree see each other's totals: tickets served, days worked, perfect days, streak and
-- the last seven days. Never a task's name, coins, purchases or the pool.
-- Neither table can be read or written directly: everything goes through the functions below, which work out who is
-- asking from the sign-in and answer with a friendship's id, never with a person's user id or email.

create table public.profiles (
  user_id    uuid primary key references auth.users on delete cascade,
  name       text not null check (length(btrim(name)) between 1 and 24),
  picture    text not null check (length(picture) between 1 and 40),
  code       text not null unique,
  created_at timestamptz not null default now()
);
comment on table public.profiles is 'The name and picture friends see, and the code that finds someone. Made when a person first opens Friends.';

create table public.friendships (
  id           uuid primary key default gen_random_uuid(),
  asker        uuid not null references auth.users on delete cascade,
  friend       uuid not null references auth.users on delete cascade,
  -- declined: the asker still sees it as waiting. withdrawn: declined, and then taken back by the asker
  status       text not null default 'asked' check (status in ('asked','friends','declined','withdrawn')),
  asker_treats boolean not null default false,
  friend_treats boolean not null default false,
  asked_at     timestamptz not null default now(),
  answered_at  timestamptz,
  check (asker <> friend)
);
comment on table public.friendships is 'One row for two people. asker_treats: the asker gives this friend a part of their friends pot (friend_treats: the other way round). Each side only sees its own.';
create unique index friendships_pair on public.friendships (least(asker, friend), greatest(asker, friend));
create index friendships_asker on public.friendships (asker);
create index friendships_friend on public.friendships (friend);

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
revoke all on public.profiles, public.friendships from anon, authenticated;
grant all on public.profiles, public.friendships to service_role;

-- A gift from the friends pot can name the friendship it was for. The words in "friend" stay when the friendship ends.
alter table public.ledger add column friendship_id uuid references public.friendships on delete set null;
comment on column public.ledger.friendship_id is 'The friend a gift was for, when it is someone on the friends list.';
create index ledger_friendship on public.ledger (friendship_id);

-- One person's totals. Only for the functions below: nobody can call it from outside.
create function public.town_progress(p_user uuid, p_today date) returns jsonb
language sql stable security definer set search_path = '' as $$
  with t as (select opened_on, closed_through from public.towns where user_id = p_user),
  -- tickets of closed days, and the ones served since
  served as (
    select k.day, true as dish from public.day_tickets k where k.user_id = p_user and k.outcome = 'served'
    union all
    select q.served_day, q.size <> 'habit' from public.tasks q where q.user_id = p_user and q.served_day is not null),
  -- days with a dish served that are not closed yet
  fresh as (select distinct s.served_day as day from public.tasks s, t
            where s.user_id = p_user and s.size <> 'habit' and s.served_day > t.closed_through),
  worked as (select day from public.days where user_id = p_user and worked union select day from fresh),
  perfect as (select day from public.days where user_id = p_user and perfect),
  m as (select date_trunc('month', p_today)::date as first)
  select jsonb_build_object(
    'since', (select opened_on from t),
    'all', jsonb_build_object('tasks', (select count(*) from served), 'days', (select count(*) from worked), 'perfect', (select count(*) from perfect)),
    'month', jsonb_build_object('tasks', (select count(*) from served, m where day >= m.first), 'days', (select count(*) from worked, m where day >= m.first),
             'perfect', (select count(*) from perfect, m where day >= m.first)),
    -- the streak of the last closed day; a town that has not been opened for days has lost it
    'streak', coalesce((select d.streak from public.days d, t where d.user_id = p_user and d.day = t.closed_through and t.closed_through >= p_today - 2), 0)
              + (select count(*) from fresh),
    'week', (select jsonb_agg(jsonb_build_object('day', g.day::date, 'n', (select count(*) from served s where s.day = g.day::date),
               'perfect', coalesce(d.perfect, false), 'off', coalesce(d.day_off, false)) order by g.day)
             from generate_series(p_today - 6, p_today, interval '1 day') g(day)
             left join public.days d on d.user_id = p_user and d.day = g.day::date))
$$;
revoke all on function public.town_progress(uuid, date) from public, anon, authenticated;

-- Everything the friends card shows.
create function public.friends_board(p_today date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); today date := least(greatest(p_today, current_date - 1), current_date + 2);
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  return jsonb_build_object(
    'me', (select jsonb_build_object('name', p.name, 'picture', p.picture, 'code', p.code) || public.town_progress(me, today) from public.profiles p where p.user_id = me),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', p.name, 'picture', p.picture,
          'treats', case when f.asker = me then f.asker_treats else f.friend_treats end) || public.town_progress(p.user_id, today) order by lower(p.name), f.id)
        from public.friendships f join public.profiles p on p.user_id = case when f.asker = me then f.friend else f.asker end
        where me in (f.asker, f.friend) and f.status = 'friends'), '[]'),
    'asking', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', p.name, 'picture', p.picture) order by f.asked_at)
        from public.friendships f join public.profiles p on p.user_id = f.asker where f.friend = me and f.status = 'asked'), '[]'),
    'waiting', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', p.name, 'picture', p.picture) order by f.asked_at)
        from public.friendships f join public.profiles p on p.user_id = f.friend where f.asker = me and f.status in ('asked','declined')), '[]'));
end $$;

-- The name and picture friends see. The first time, the code is made too.
create function public.save_profile(p_name text, p_picture text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text; r bytea;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  update public.profiles set name = btrim(p_name), picture = p_picture where user_id = me;
  if found then return; end if;
  for try in 1..5 loop
    r := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    -- bytes 6 and 8 of a random uuid carry its version, so they are left out
    select string_agg(substr(letters, 1 + get_byte(r, i) % length(letters), 1), '' order by i) into c from unnest(array[0,1,2,3,4,5,10,11]) i;
    insert into public.profiles (user_id, name, picture, code) values (me, btrim(p_name), p_picture, c) on conflict do nothing;
    if exists (select 1 from public.profiles where user_id = me) then return; end if;
  end loop;
  raise exception 'Try again';
end $$;

create function public.tidy_code(p_code text) returns text language sql immutable set search_path = '' as
$$ select regexp_replace(upper(coalesce(p_code, '')), '[^A-Z0-9]', '', 'g') $$;
revoke all on function public.tidy_code(text) from public, anon, authenticated;

-- Who a code belongs to: a name and a picture, nothing else. Null when there is nobody.
create function public.find_friend(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  return (select jsonb_build_object('name', p.name, 'picture', p.picture, 'state', case when p.user_id = me then 'you'
      else (select case when f.status = 'friends' then 'friends' when f.asker = me and f.status in ('asked','declined') then 'waiting' end
            from public.friendships f where least(f.asker, f.friend) = least(me, p.user_id) and greatest(f.asker, f.friend) = greatest(me, p.user_id)) end)
    from public.profiles p where p.code = public.tidy_code(p_code));
end $$;

-- Ask someone. If they had already asked, both have now said yes. Returns 'waiting' or 'friends'.
create function public.ask_friend(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); other uuid; f public.friendships;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  -- the person's own row is locked, so asks from one person are counted one at a time
  perform 1 from public.profiles where user_id = me for update;
  if not found then raise exception 'Choose a name first'; end if;
  select user_id into other from public.profiles where code = public.tidy_code(p_code);
  if other is null or other = me then raise exception 'Nobody has that code'; end if;
  if (select count(*) from public.friendships where asker = me and asked_at > now() - interval '1 day') >= 20 then raise exception 'Too many asks today'; end if;
  insert into public.friendships (asker, friend) values (me, other) on conflict do nothing;
  if found then return 'waiting'; end if;
  select * into f from public.friendships where least(asker, friend) = least(me, other) and greatest(asker, friend) = greatest(me, other) for update;
  if not found then raise exception 'Try again'; end if;
  if f.status = 'friends' then return 'friends'; end if;
  if f.asker = me then
    -- a no stays a no, and the person who asked is not told
    if f.status = 'withdrawn' then update public.friendships set status = 'declined', asked_at = now() where id = f.id; end if;
    return 'waiting';
  end if;
  if f.status = 'asked' then update public.friendships set status = 'friends', answered_at = now() where id = f.id; return 'friends'; end if;
  -- I said no to them before and now ask them myself
  update public.friendships set asker = me, friend = other, status = 'asked', asked_at = now(), answered_at = null, asker_treats = false, friend_treats = false where id = f.id;
  return 'waiting';
end $$;

create function public.answer_friend(p_id uuid, p_yes boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.friendships set status = case when p_yes then 'friends' else 'declined' end, answered_at = now()
  where id = p_id and friend = auth.uid() and status = 'asked';
end $$;

-- Stop being friends, or take back an ask.
create function public.end_friend(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.friendships set status = 'withdrawn' where id = p_id and asker = auth.uid() and status = 'declined';
  delete from public.friendships where id = p_id and ((auth.uid() in (asker, friend) and status = 'friends') or (asker = auth.uid() and status = 'asked'));
end $$;

-- Give this friend a part of my friends pot, or stop. The friend is not told.
create function public.treat_friend(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.friendships set asker_treats = case when asker = auth.uid() then p_on else asker_treats end,
    friend_treats = case when friend = auth.uid() then p_on else friend_treats end
  where id = p_id and auth.uid() in (asker, friend) and status = 'friends';
end $$;

do $$
declare f text;
begin
  foreach f in array array['friends_board(date)','save_profile(text,text)','find_friend(text)','ask_friend(text)','answer_friend(uuid,boolean)','end_friend(uuid)','treat_friend(uuid,boolean)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Both people's devices are told to read the card again, except when only the one who did it would see a difference.
create function public.tell_friends() returns trigger language plpgsql security definer set search_path = '' as $$
declare r public.friendships; who uuid;
begin
  if tg_op = 'DELETE' then r := old; else r := new; end if;
  foreach who in array array[r.asker, r.friend] loop
    if who = auth.uid() or tg_op <> 'UPDATE' or (new.status is distinct from old.status and new.status in ('asked','friends')) then
      begin
        perform realtime.send(jsonb_build_object('table', 'friendships'), 'changed', 'town:' || who::text, true);
      exception when others then null;     -- saving matters more than telling
      end;
    end if;
  end loop;
  return null;
end $$;
revoke all on function public.tell_friends() from public, anon, authenticated;
create trigger tell_friends after insert or update or delete on public.friendships for each row execute function public.tell_friends();
