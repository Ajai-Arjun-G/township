-- The picture on a treat the player added: the name of one of the drawings in public/models.js. Empty: the gift box.
alter table public.treats add column picture text check (length(picture) between 1 and 40);
