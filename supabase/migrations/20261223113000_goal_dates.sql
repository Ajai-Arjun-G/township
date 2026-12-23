-- The day a goal should be finished by. Finishing in time pays its amount a second time.
alter table public.goals add column due_day date;
comment on column public.goals.due_day is 'Finish by this day and the amount is paid once more. Empty: worked out from the plot and the day it was planted.';
