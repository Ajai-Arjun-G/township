-- Township: one town per signed-in person.
-- Every table carries user_id, and row-level security limits every read and write to its owner.
-- Ids of tickets, goals and purchases are made on the device, so a tap can show at once and be saved after.

create table public.towns (
  user_id        uuid primary key default auth.uid() references auth.users on delete cascade,
  monthly_pool   numeric(12,2) not null check (monthly_pool > 0),
  opened_on      date not null,
  closed_through date not null,          -- the last day whose takings were tallied
  seen_through   date not null,          -- the last bill that was looked at
  created_at     timestamptz not null default now()
);
comment on table public.towns is 'One row per person: the pool amount and how far the days have been closed.';

create table public.opening_hours (
  user_id  uuid not null default auth.uid() references public.towns on delete cascade,
  from_day date not null,
  opens    smallint not null check (opens between 0 and 12),
  closes   smallint not null check (closes between 13 and 24),
  primary key (user_id, from_day)
);
comment on table public.opening_hours is 'Hours apply from from_day until the next row.';

create table public.months (
  user_id        uuid not null default auth.uid() references auth.users on delete cascade,
  month          date not null check (extract(day from month) = 1),
  counts_from    date not null,
  pool           numeric(12,2) not null check (pool > 0),
  coins_start    integer not null default 0,
  savings_start  integer not null default 0 check (savings_start >= 0),
  savings_run    smallint not null default 0,
  friends_start  numeric(12,2) not null default 0,
  allowance      integer,
  interest       integer,
  interest_rate  numeric(4,2),
  debt_fee       integer,
  last_saved     integer,
  last_friends   integer,
  last_dishes    integer,
  last_worked    smallint,
  last_perfect   smallint,
  primary key (user_id, month)
);
comment on table public.months is 'Opening balances of each month, with a summary of the month before.';

create table public.habits (
  user_id         uuid not null default auth.uid() references auth.users on delete cascade,
  id              text not null check (length(id) <= 80),
  title           text not null check (length(title) between 1 and 80),
  size            text not null check (size in ('habit','small','regular','big')),
  steps           text[] not null default '{}',
  repeats         text not null check (repeats in ('daily','weekdays','weekly')),
  start_day       date not null,
  end_day         date,
  streak          integer not null default 0,
  last_day        date,
  previous_day    date,                   -- what last_day and streak were before the latest serve, for undo
  previous_streak integer,
  created_at      timestamptz not null default now(),
  primary key (user_id, id)
);
comment on table public.habits is 'Repeating tasks. A ticket is written to tasks once one of its days is touched.';

create table public.tasks (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  id         text not null check (length(id) <= 120),
  title      text not null check (length(title) between 1 and 80),
  size       text not null check (size in ('habit','small','regular','big')),
  steps      jsonb not null default '[]' check (jsonb_typeof(steps) = 'array'),   -- [{"t": "text", "d": done}]
  plan_day   date not null,
  first_day  date,
  served_day date,
  served_at  timestamptz,
  habit_id   text,
  repeats    text,
  streak     integer,
  created_at timestamptz not null default now(),
  primary key (user_id, id),
  foreign key (user_id, habit_id) references public.habits (user_id, id) on delete cascade
);
comment on table public.tasks is 'Open tickets, and tickets served today. Closed ones move to day_tickets.';
create index tasks_habit on public.tasks (user_id, habit_id);

create table public.goals (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  id         text not null check (length(id) <= 80),
  title      text not null check (length(title) between 1 and 80),
  plot       text not null check (plot in ('kimchi','cheese','wine','cow')),
  steps      jsonb not null default '[]' check (jsonb_typeof(steps) = 'array'),
  target     integer not null default 0,
  progress   integer not null default 0 check (progress >= 0),
  coins_paid integer not null default 0,
  done_day   date,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
comment on table public.goals is 'Long-term goals. target and progress are for the ones done again and again.';

create table public.treats (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  id         text not null check (length(id) <= 80),
  shop       text not null,
  title      text not null check (length(title) between 1 and 80),
  price      integer not null check (price > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
comment on table public.treats is 'Shop items the player added.';

create table public.days (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  day        date not null,
  day_off    boolean not null default false,
  worked     boolean not null default false,
  perfect    boolean not null default false,
  early      boolean not null default false,
  weekend    boolean not null default false,
  streak     integer not null default 0,
  dish_coins integer not null default 0,
  extra      integer not null default 0,
  wage       integer not null default 0,
  tip_pct    smallint not null default 0,
  tips       integer not null default 0,
  coins      integer not null default 0,
  saved      numeric(12,2) not null default 0,
  to_friends numeric(12,2) not null default 0,
  planned    integer not null default 0,
  primary key (user_id, day)
);
comment on table public.days is 'The tally of each closed day.';

create table public.day_tickets (
  user_id  uuid not null default auth.uid(),
  day      date not null,
  position smallint not null,
  outcome  text not null check (outcome in ('served','missed','expired')),
  task_id  text,
  title    text not null,
  size     text,
  coins    integer,
  dish     text,
  primary key (user_id, day, position),
  foreign key (user_id, day) references public.days (user_id, day) on delete cascade
);
comment on table public.day_tickets is 'What was served, left over or expired on each closed day.';

create table public.ledger (
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  id          text not null check (length(id) <= 80),
  kind        text not null check (kind in ('buy','goal','off','save','gift')),
  day         date not null,
  amount      numeric(12,2) not null,
  title       text,
  item        text,
  shop        text,
  friend      text,
  goal_id     text,
  happened_at timestamptz not null default now(),
  primary key (user_id, id)
);
comment on table public.ledger is 'Every movement of coins (buy, goal, off, save) and of real money spent on friends (gift).';
create index ledger_day on public.ledger (user_id, day);

-- Access: signed-in people reach their own rows only. Visitors who are not signed in reach nothing.
do $$
declare t text;
begin
  foreach t in array array['towns','opening_hours','months','habits','tasks','goals','treats','days','day_tickets','ledger'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy "Own rows only" on public.%I for all to authenticated
                    using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Closing the books. The app works out the tally; this saves all of it or none of it, and only once:
-- the town row is locked, and if another device already closed these days nothing is written.
create function public.close_days(
  p_from date, p_through date, p_months jsonb, p_days jsonb, p_tickets jsonb, p_drop text[], p_carry jsonb
) returns boolean language plpgsql security invoker set search_path = '' as $$
declare me uuid := auth.uid(); done date;
begin
  select closed_through into done from public.towns where user_id = me for update;
  if done is null or done <> p_from or p_through < p_from then return false; end if;

  insert into public.months (user_id, month, counts_from, pool, coins_start, savings_start, savings_run, friends_start,
      allowance, interest, interest_rate, debt_fee, last_saved, last_friends, last_dishes, last_worked, last_perfect)
  select me, m.month, m.counts_from, m.pool, m.coins_start, m.savings_start, m.savings_run, m.friends_start,
      m.allowance, m.interest, m.interest_rate, m.debt_fee, m.last_saved, m.last_friends, m.last_dishes, m.last_worked, m.last_perfect
  from jsonb_populate_recordset(null::public.months, p_months) m
  on conflict do nothing;

  insert into public.days (user_id, day, day_off, worked, perfect, early, weekend, streak, dish_coins, extra, wage,
      tip_pct, tips, coins, saved, to_friends, planned)
  select me, d.day, d.day_off, d.worked, d.perfect, d.early, d.weekend, d.streak, d.dish_coins, d.extra, d.wage,
      d.tip_pct, d.tips, d.coins, d.saved, d.to_friends, d.planned
  from jsonb_populate_recordset(null::public.days, p_days) d;

  insert into public.day_tickets (user_id, day, position, outcome, task_id, title, size, coins, dish)
  select me, k.day, k.position, k.outcome, k.task_id, k.title, k.size, k.coins, k.dish
  from jsonb_populate_recordset(null::public.day_tickets, p_tickets) k;

  delete from public.tasks where user_id = me and id = any (p_drop);

  update public.tasks t set served_day = c.served_day, plan_day = coalesce(c.plan_day, t.plan_day)
  from jsonb_populate_recordset(null::public.tasks, p_carry) c
  where t.user_id = me and t.id = c.id;

  update public.towns set closed_through = p_through where user_id = me;
  return true;
end $$;
revoke all on function public.close_days from public, anon;
grant execute on function public.close_days to authenticated;

-- Live sync: after each change the person's other devices are told which table to read again.
-- The message carries no data, and only its owner may listen.
create function public.tell_devices() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    begin
      perform realtime.send(jsonb_build_object('table', tg_table_name), 'changed', 'town:' || auth.uid()::text, true);
    exception when others then null;     -- saving matters more than telling
    end;
  end if;
  return null;
end $$;
revoke all on function public.tell_devices from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['towns','opening_hours','months','habits','tasks','goals','treats','days','ledger'] loop
    execute format('create trigger tell_devices after insert or update or delete on public.%I
                    for each statement execute function public.tell_devices()', t);
  end loop;
end $$;

create policy "Listen to your own town" on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast' and (select realtime.topic()) = 'town:' || (select auth.uid())::text);
