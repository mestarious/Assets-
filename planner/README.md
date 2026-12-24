# Planning 360 template pack

`templates.json` holds 296 original planner templates. The Planning 360 app downloads it
from this repo's default branch, so an edit here reaches the app without a new release.

- Keep each `id` unique and never change it. The app skips repeated or broken entries.
- Block kinds: `heading`, `text`, `check`, `grid`. Grid types: `text`, `tick`, `sum`
  (adds up its columns), `month` (calendar of the page's month).
- `paper` is optional: `dots`, `lines` or `squares`.

The last 192 entries come from `tools/build_planner_pages.mjs`, so change them there.

# Designed pages

`pages.json` lists 261 designed pages for Discipline360, My Diary and Planning 360. Each is a
picture in `pages/` (1500 x 2121, WebP) plus the places on it that can be filled in.

```
https://raw.githubusercontent.com/mestarious/Assets-/ccr-4d94eaae-mlnl01/planner/pages.json
https://raw.githubusercontent.com/mestarious/Assets-/ccr-4d94eaae-mlnl01/<file>
```

- `apps` says which apps a page suits: `discipline360`, `mydiary`, `planning360`.
- `bytes` and `sha256` check the download. `ink` is the writing colour, `mark` the tick colour.
- A field's `x`, `y`, `w`, `h` and `lineHeight` are fractions of the page (`x`, `w` of its
  width, the rest of its height), so put it at `left: x * 100%`, `top: y * 100%` over the picture.
- Field types:
  - `text`, `date`: one line. `area`: many lines; `lineHeight` matches the printed rules.
  - `tick`: on or off.
  - A tapped field with `tint` turns that colour. One with `emoji` is printed grey: lay `emoji/<emoji>.webp`
    over it in the same box.
  - `pick`: choose one of its `group`. `rate`: fill every one up to the chosen `value`.
- `values`, when a page has it, is writing shown from the start that people can change, by field `id`.
- `category` is where the page belongs and `vip` marks the luxury ones. `thumb` is a small picture for a list.
- To change what is printed: `words` are the printed words (place, size, font and colour) and `pictures` the
  drawings. `blank` is the same page without them; show it behind a word or picture that has been changed.
  A picture with `over` has a word printed across it and is still in `blank`. A word with `hint`
  ("Tap to add a picture") goes once there is a picture. `room` is how much wider a word may grow.
- `looks` are the outlines of what is tapped in a group, for colouring in just the star or the face.
- `writing-fonts.json` lists the fonts people can pick for what they type, in groups. Each font comes in parts by
  script (`range` is the CSS `unicode-range`) and in two weights; `arabic` ones also have the Urdu letters and `pashto`
  ones the Pashto letters; `scale` is how much smaller to write a tall font. All are SIL OFL or Apache 2.0, with the
  licence beside the font. Add one in `tools/build_writing_fonts.mjs`; never replace a file that is already there.
- `fonts.json` lists the fonts of the printed words and `emoji.json` the stickers by group (`emoji/<code>.webp`).
- Save what people write by field `id`, and never change an id once it is live.

Rebuild after an edit with `node tools/build_planner_pages.mjs`. The first 44 pages are drawn in that file. The other
217 are lists of sections in `tools/studio_pages.mjs` and `tools/studio_pages_more.mjs`, drawn by `tools/studio.mjs`
(backgrounds, 66 looks, sections). On those in the `_more` files only titles, photo frames and the places to write or tap
can be changed (`few`), so `words` and `pictures` list just those.

# Linked planners

`books.json` lists planners and journals; one without a `year` is undated. Each has a `cover` picture and a `file`, its `book.json`.
`books/2027/` has 164 pages: a cover, the year, quarters, months, money and wellness trackers
for every month, recipes, a watchlist, contacts and eight note papers. Tapping a tab or a button
opens another page.

- `pages` are in reading order, so a swipe left opens the next one and a swipe right the one before.
- Open the page whose id is `start`. Download a page's picture (`file`) when it is first opened.
- `links` are the tap areas of a page: go to the page whose id is `to`. `nav` holds the tabs that
  every page with `"nav": true` also has.
- The fields of a page are `layouts[page.layout]`, in the format above. A field with `rot` is
  turned that many degrees clockwise around its own centre.
- Several pages can share a picture or a layout, so save writing by page `id` and field `id`.
- `values`, when a page has it, is writing to show in its fields from the start, by field `id`: the
  date on a day page, for example. Pages that differ only by date share a picture this way.
- `ink` and `mark` are set once for the whole planner.
- `prints[page.print]` holds the page's `blank`, `words`, `pictures` and `looks`. `category`, `vip` and `thumb` are in `books.json`.
- A link over a tenth of the page or more lies under the words and pictures, so give it its own button.

The 80 books described in `tools/studio_diaries.mjs` and `tools/studio_diaries_more.mjs` are the premium diaries (1500 x 2121, 39 to 100 pages). Each has a cover, About me, contents, a page for every day (or week, book, party…), four special sections and
notes, with an emoji menu along the bottom. Rebuild all of them with `node tools/build_studio_books.mjs`, or some by adding their ids.

`books/2027-wellness/` is an open book, two pages side by side (2121 x 1500, so use each planner's own
`width` and `height`). Its 535 pages are a cover, index, goals, self-care, wellness, a 75-day
challenge, 12 months, 53 weeks each with a skin routine, a page for every day, and 40 note pages.

`books/2027-life/` is a one-page landscape planner (2121 x 1500) with 876 pages: cover, index, yearly
plan and goals, a plan and a budget for each month, a plan and a meal page for each week, a plan and
a to-do list for each day, and 12 note pages.

`books/2027-everyday/` is a simple portrait planner (1500 x 2121) with 453 pages: cover, index, year,
12 months, 53 weeks, a page for every day, and 10 blank and 10 lined note pages.

`books/reflection/` is an undated open-book journal (2121 x 1500) with 25 pages: a cover, 12 spreads of
four questions each, and 12 free spreads. Rebuild it with `node tools/build_reflection_book.mjs`.

`books/daily-reflection/` is an undated portrait journal (1500 x 2121) with 146 pages: a cover, a list of days,
and four weeks of five pages a day (morning, today, gratitude, mood, tomorrow) and one page to look back on
the week. Rebuild it with `node tools/build_daily_reflection_book.mjs`.

`books/balance/` is an open-book journal for any year (2121 x 1500) with 410 pages: a cover, contents, six
pages about life, goals, lists and people, and for each month a plan, trackers, money and a page for every
day (29 February included). Rebuild it with `node tools/build_balance_book.mjs`.

`books/evening/` is an undated portrait journal (1500 x 2121) with 572 pages: a cover, a list of 30 evenings,
and for each evening a checklist and 18 lined question pages. Rebuild it with
`node tools/build_evening_book.mjs`.

`books/2027-bullet/` is a dotted open-book bullet journal (2121 x 1500) with 81 pages: a cover, a name page,
a start page, the year, and for each month a picture page, a calendar and its weeks (53 in all). The month
pictures are in `tools/bullet_art.mjs`.

Make another year with `node tools/build_planner_book.mjs 2028`,
`node tools/build_wellness_book.mjs 2028`, `node tools/build_life_book.mjs 2028`,
`node tools/build_everyday_book.mjs 2028` or `node tools/build_bullet_book.mjs 2028`.
