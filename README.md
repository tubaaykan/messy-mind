# Messy Mind

**A planner for heads that are too full.** Say everything at once; it finds its drawer.

![A paper brain made of torn, crumpled paper](img/cover.jpg)

Messy Mind is a voice-first planner that looks like an old scrapbook: torn parchment, painted drawers with chipped paint, scrolls tied with twine and a leather diary.

| | |
|---|---|
| **Record** | Talk or type, then pick Diary, Task or Calendar. Every microphone tidies up what you said. |
| **Drawers** | Today, This week, Later, plus your own. Dividers inside, your own paint and handles. |
| **Projects** | Parchment scrolls that unroll beside the shelf, with steps, sections, a picture and links. |
| **Week** | Drag cards to a day and hour. Seven days on a desktop, three on a phone. |
| **Diary** | A scrapbook with photos and stickers you can move around. |
| **Daily** | Sixteen paper moods, paper chains for habits, sleep, coffee and sport. |
| **Wishes** | Candles that burn for as long as you want them. |
| **Paint box** | Colours of pages, drawers, twine and cover, and the lettering. |
| **Account** | Optional login that keeps every device in step. Works offline and catches up later. |
| **Your things** | Save a copy, open a copy, export a calendar file, erase everything. |

## Run it

No build step and no dependencies.

```sh
python3 -m http.server 8160
# http://localhost:8160
```

The site is plain files, so any static host works. On GitHub: *Settings → Pages → Deploy from a branch → main, / (root)*.

## Two homes

| | On its own website | As a Claude artifact |
|---|---|---|
| Saved in | this browser, plus an account if you turn that on | the visitor's private store in Claude |
| Listening | the browser's speech recognition (Chrome, Edge, Safari) | Claude's dictation |
| Tidying up | rules in `js/understand.js`: fillers, repeats, times, days | rewritten by Claude, with the rules as a safety net |
| Calendar | `.ics` export | Google Calendar, both ways |

`python3 build.py` folds everything into `dist/index.html` for hosts that want one page.

## Accounts

The site works without them. To turn on the login:

The button appears by itself once the project lets new people in without a confirmation mail, or once `mail` is `true`.

1. Make a project at [supabase.com](https://supabase.com) in an EU region.
2. Run [`supabase/schema.sql`](supabase/schema.sql) once in its SQL editor.
3. Under *Authentication → Sign In / Providers → Email*, switch off *Confirm email* until the project can send mail.
4. Put the project URL and the **publishable** key in [`js/config.js`](js/config.js). Never the secret key.

Supabase only delivers mail to strangers once you add your own SMTP server. After that, switch *Confirm email* back on, add the site's address under *URL Configuration*, and set `mail: true` in the config. That turns on "forgot it?".

Everyone can only read and write their own rows. Whoever owns the Supabase project can still open the database, and the page tells visitors so.

## Where things are

```
index.html           the page
style.css fonts.css  the look; fonts are hosted here, nothing is loaded from elsewhere
js/store.js          saving, days, languages
js/record.js         microphones and tidying up
js/understand.js     turning a sentence into tasks, days and hours
js/account.js        login and keeping devices in step
js/drag.js           one drag engine for everything
js/*.js              one file per part of the page
tests/fifty.py       fifty scripted visitors
```

## Tests

`tests/fifty.py` sends fifty scripted visitors through the page: ten screen sizes, eight languages, light and dark, with, without and with a refused microphone. See [docs/fifty-visitors.md](docs/fifty-visitors.md) for what they found.

`tests/accounts.py` plays two devices, going offline, logging out and deleting an account. `tests/overlap.py` looks for words sitting on other words.

## Rights

© 2026 Tuba Aykan. All rights reserved. The code is here to read, not to reuse without permission.
The fonts (Abril Fatface, Alfa Slab One, Bowlby One, Caveat, Courier Prime) are under the SIL Open Font License, see `fonts/OFL.txt`.
