-- The picture on a treat the player added: the name of one of the drawings in public/models.js. Empty: the gift box.
alter table public.treats add column picture text check (length(picture) between 1 and 40);

-- A treat can be corrected for 10 minutes after it is added (one more here, for a form that is still open).
-- After that it stays as it is until it is removed. The time it was added is the database's own.
create function public.treat_settles() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.created_at := now(); return new; end if;
  new.created_at := old.created_at;
  if (new.shop, new.title, new.price, new.picture) is distinct from (old.shop, old.title, old.price, old.picture)
     and old.created_at < now() - interval '11 minutes' then
    raise exception 'This treat can no longer be changed' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.treat_settles() from public, anon, authenticated;
create trigger treat_settles before insert or update on public.treats for each row execute function public.treat_settles();
