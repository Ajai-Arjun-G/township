-- Requests and feedback. People can send and see their own; only the owner of the project (dashboard, service role)
-- reads everyone's and moves the status along.
create table public.feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  kind       text not null check (kind in ('item','idea','problem')),
  message    text not null check (length(btrim(message)) between 1 and 1000),
  about      text check (length(about) <= 40),          -- the shop it was sent from, if any
  status     text not null default 'new' check (status in ('new','planned','done','declined')),
  created_at timestamptz not null default now()
);
comment on table public.feedback is 'Shop items people ask for, ideas and problems. Set status by hand while working through them.';
create index feedback_by_person on public.feedback (user_id, created_at);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;
grant select on public.feedback to authenticated;
grant insert (kind, message, about) on public.feedback to authenticated;
grant all on public.feedback to service_role;
create policy "See your own" on public.feedback for select to authenticated using ((select auth.uid()) = user_id);
create policy "Send as yourself" on public.feedback for insert to authenticated with check ((select auth.uid()) = user_id);

-- at most 20 messages a day from one person
create function public.feedback_limit() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.feedback f where f.user_id = new.user_id and f.created_at > now() - interval '1 day') >= 20 then
    raise exception 'Too many messages today' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.feedback_limit() from public, anon, authenticated;
create trigger feedback_limit before insert on public.feedback for each row execute function public.feedback_limit();
