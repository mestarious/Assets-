# Planning 360 template pack

`templates.json` holds 30 original planner templates. The Planning 360 app downloads it
from this repo's default branch, so an edit here reaches the app without a new release.

- Keep each `id` unique and never change it. The app skips repeated or broken entries.
- Block kinds: `heading`, `text`, `check`, `grid`. Grid types: `text`, `tick`, `sum`
  (adds up its columns), `month` (calendar of the page's month).
- `paper` is optional: `dots`, `lines` or `squares`.
