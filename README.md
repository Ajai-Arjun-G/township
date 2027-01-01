# Township

A little voxel town that runs on your to-do list: tickets in the kitchen, long-term goals in the garden, treats on the shop street, and a monthly cash pool at the bank.

It is a static site (`public/`, no build step) that talks to its own Supabase project.

| Where | What |
| --- | --- |
| `public/rules.js` | Every number and rule, as pure functions |
| `public/store.js`, `public/tables.js` | Sign-in, saving, sync, closing the day; how the app's fields map to columns |
| `public/tour.js` | The tour for someone new, and its words |
| `public/friends.js` | Friends: inviting, answering, everyone's totals, and the split of the friends pot |
| `public/cheers.js`, `public/speech.js` | What the chef says, which line fits the day, and the speech bubble |
| `public/newyear.js` | The New Year fireworks. They play once per device from 1 to 7 January; `#newyear` in the address shows them again |
| `public/clouds.js` | The clouds that cover the screen while the town gets ready |
| `public/ui.js` | Panels, forms and cards |
| `public/pictures.js` | The drawings for people's own treats, and the words that suggest them |
| `public/quarters.js` | The chef's bedroom upstairs, and the walk to bed. `chefOff()` in `rules.js` decides when |
| `public/main.js` and the rest | The town itself (three.js) |
| `public/config.js` | Address and publishable key of the Supabase project. Both are public by design |
| `supabase/migrations/` | Tables, row-level security, `close_days()`, live sync |
| `dev/stack.mjs`, `tests/` | A local Postgres, GoTrue and PostgREST to test against |

## Setting it up

1. Create a Supabase project and run the files in `supabase/migrations/` in order (SQL editor, or `supabase db push`).
2. Put the project URL and the publishable key (`sb_publishable_…`) in `public/config.js`. Never a secret or service-role key.
3. Host `public/`. On Vercel, import the repository; `vercel.json` has the settings.
4. In Supabase, Authentication > URL Configuration: set Site URL to the site's address and add it to the redirect list, or the links in emails go to the wrong place.
5. Start your town on the site. Sign-ups are open to anyone with the address, and each person only sees their own town, plus the totals of friends who said yes. While there is no SMTP server, turn off "Confirm email" in Authentication > Sign In / Providers, or friends cannot get in.

Supabase's built-in email only reaches members of the Supabase organisation, two an hour. Inviting other people needs your own SMTP server.
A free project pauses after about a week with hardly any use. It can be restored from the dashboard.

Requests, ideas and problems that people send land in the `feedback` table (Table Editor in the Supabase dashboard). `status` is for working through them.

## Tests

`npm install`, then `npm test` for the rules. For the rest, start `node dev/stack.mjs` (environment variables are described in the file) and run
`node tests/access.test.mjs` and `node tests/c.cjs d` (or `m` for a phone). `tests/arrival.cjs d` (or `m`) takes frames of the opening. `tests/feedback.cjs` sends requests. `tests/weekly.cjs` follows a weekly task through its week. `tests/chef.cjs` puts the chef to bed, gets them up again and reloads a tab that was left open overnight. `tests/newyear.cjs` sees the fireworks and listens to the chef. `tests/close.cjs` closes a day early, also from two devices at once. `tests/treats.cjs` adds a treat with a picture. `tests/goals.cjs` finishes one goal in time and one late. `tests/friends.access.test.mjs` and `tests/friends.cjs` cover friends. `tests/tour.cjs` walks through the tour. `tests/flicker.cjs` looks for faces that would flicker. `tests/flows.cjs` needs the stack started with `CONFIRM=1`.

`npm run vendor` rebuilds `public/lib/supabase.js` after an update of supabase-js.
