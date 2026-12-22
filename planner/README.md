# Planning 360 template pack

`templates.json` holds 44 original planner templates. The Planning 360 app downloads it
from this repo's default branch, so an edit here reaches the app without a new release.

- Keep each `id` unique and never change it. The app skips repeated or broken entries.
- Block kinds: `heading`, `text`, `check`, `grid`. Grid types: `text`, `tick`, `sum`
  (adds up its columns), `month` (calendar of the page's month).
- `paper` is optional: `dots`, `lines` or `squares`.

The 14 entries at the end come from `tools/build_planner_pages.mjs`, so change them there.

# Designed pages

`pages.json` lists 15 designed pages for Discipline360, My Diary and Planning 360. Each is a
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
  - `pick`: choose one of its `group`. `rate`: fill every one up to the chosen `value`.
- Save what people write by field `id`, and never change an id once it is live.

Rebuild after an edit with `node tools/build_planner_pages.mjs`.
