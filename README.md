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
| Saved in | this browser (`localStorage`) | the visitor's private store in Claude |
| Listening | the browser's speech recognition (Chrome, Edge, Safari) | Claude's dictation |
| Tidying up | rules in `js/understand.js`: fillers, repeats, times, days | rewritten by Claude, with the rules as a safety net |
| Calendar | `.ics` export | Google Calendar, both ways |

`python3 build.py` folds everything into `dist/index.html` for hosts that want one page.

## Where things are

```
index.html           the page
style.css fonts.css  the look; fonts are hosted here, nothing is loaded from elsewhere
js/store.js          saving, days, languages
js/record.js         microphones and tidying up
js/understand.js     turning a sentence into tasks, days and hours
js/drag.js           one drag engine for everything
js/*.js              one file per part of the page
tests/fifty.py       fifty scripted visitors
```

## Tests

`tests/fifty.py` sends fifty scripted visitors through the page: ten screen sizes, eight languages, light and dark, with, without and with a refused microphone. See [docs/fifty-visitors.md](docs/fifty-visitors.md) for what they found.

## Rights

© 2026 Tuba Aykan. All rights reserved. The code is here to read, not to reuse without permission.
The fonts (Abril Fatface, Alfa Slab One, Bowlby One, Caveat, Courier Prime) are under the SIL Open Font License, see `fonts/OFL.txt`.
