# Contributing to Shobuj

Thanks for helping Dhaka grow more food on its roofs. 🌿

## Add or fix a plant

All plant data lives in [`lib/plants.js`](lib/plants.js). Each plant is one line:

| Field  | Meaning |
|--------|---------|
| `id`   | short, unique, lowercase |
| `name` / `bn` | English and Bangla names |
| `type` | `leaf` `fruit` `vine` `root` `herb` `tree` `flower` `house` (picks the icon and 3D model) |
| `sow`  | months (1–12) when it's a good time to sow or plant out |
| `sun`  | `full` `partial` `low`, best first |
| `days` | days to first harvest |
| `pot`  | container size, e.g. `12″ pot`, `Shallow tray`, `Half drum` |
| `tip`  | one short, practical tip |

Local knowledge beats textbooks — if your roof in Mirpur or Chattogram behaves differently, say so in the PR.

## Run it

```bash
npm run dev   # http://localhost:3000
npm test      # plant data + planner checks
```

## Style

- Three colours only: Paper `#FBFBF8`, Ink `#1C1C1E`, Shobuj `#2E7D4F`.
- Keep the page quiet. If a change adds clutter, it probably isn't needed.
- No build step and no new dependencies unless there's a very good reason.
