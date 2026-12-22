-- Local stand-in for what a Supabase project already has: roles, auth helpers, and the realtime functions we use.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create role authenticator login noinherit password 'local'; grant anon, authenticated, service_role to authenticator;
create user supabase_auth_admin noinherit createrole login password 'local';
create schema auth authorization supabase_auth_admin; grant create on database postgres to supabase_auth_admin;
alter user supabase_auth_admin set search_path = 'auth';
grant usage on schema public, auth to anon, authenticated, service_role;
create schema realtime; grant usage on schema realtime to anon, authenticated, service_role;
create table realtime.messages (id bigserial primary key, topic text, extension text, payload jsonb, event text, private boolean, inserted_at timestamp default now());
alter table realtime.messages enable row level security; grant select, insert on realtime.messages to authenticated, anon;
create function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '')::text $$;
create function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language plpgsql as $$
begin insert into realtime.messages(payload,event,topic,private,extension) values (payload,event,topic,private,'broadcast');
 perform pg_notify('realtime', json_build_object('topic',topic,'event',event,'payload',payload)::text); end $$;
