<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="Shobuj logo">

# Shobuj

**What will your roof grow?**

A calm, simple *chhad bagan* (ছাদ বাগান · rooftop garden) planner for Dhaka and the rest of Bangladesh.
Pick a month and how much sun your roof or balcony gets — Shobuj tells you what to plant.

[**Live site →**](https://shobuj-garden.vercel.app) &nbsp;·&nbsp; [API](https://shobuj-garden.vercel.app/api/suggest?month=10&sun=full) &nbsp;·&nbsp; [Design prompt](DESIGN_PROMPT.md)

</div>

---

## Why

Dhaka is a city of concrete roofs. Turn one green and you get:

- **Cooler rooms** — soil and leaves shade the slab, so the floor below stays cooler in summer.
- **Fresh food** — a handful of pots of shak, chili and tomato feeds a family for months.
- **A greener city** — green roofs soak up monsoon rain and give bees and birds somewhere to land.

The hard part is knowing *what to sow, and when*. That's the only thing Shobuj does.

## Features

- 🗓 **Month picker** with the Bangla season — Sheet, Boshonto, Grishmo, Borsha, Shorot, Hemonto — and a short rooftop tip for each.
- ☀️ **Three light levels** — full sun (6+ h), partial (3–6 h), low light (under 3 h).
- 🌱 **37 plants** tuned for Bangladesh's climate — shak, gourds, beans, roots, herbs, fruit trees, flowers and shade-loving houseplants — each with its Bangla name, days to harvest, pot size and one practical tip.
- ⌨️ **Keyboard first** — `←` `→` month · `1` `2` `3` sunlight · `T` this month · `⌘K` command bar.
- 🔗 **Shareable** — your choice is saved in the URL, e.g. `/?month=7&sun=partial`.
- ✏️ **Custom icon set** — every icon is a hand-drawn line SVG on a 24px grid. No icon libraries, no frameworks, no build step.

## Design

Apple-inspired and deliberately quiet: one headline, small precise controls, and around 80% of the page left empty.

| | Colour | Hex |
|---|---|---|
| ⬜ | Paper | `#FBFBF8` |
| ⬛ | Ink | `#1C1C1E` |
| 🟩 | Shobuj green | `#2E7D4F` |

That's the whole palette. Greys are Ink at lower opacity. Type is the system font (SF Pro on Apple devices). The full brief lives in [`DESIGN_PROMPT.md`](DESIGN_PROMPT.md).

## API

One endpoint, served as a Vercel serverless function.

```http
GET /api/suggest?month=10&sun=full
```

| Param | Values |
|---|---|
| `month` | `1`–`12` |
| `sun` | `full` · `partial` · `low` |

```json
{
  "month": { "n": 10, "name": "October", "season": "Hemonto", "note": "The best month on a Dhaka rooftop. Sow almost anything." },
  "sun": { "id": "full", "label": "Full sun", "hours": "6+ hours" },
  "plants": [
    { "id": "tomato", "name": "Tomato", "bn": "টমেটো", "type": "fruit", "days": "75–90", "pot": "12″ pot", "tip": "Stake early and water at the base, in the morning.", "best": true }
  ]
}
```

Plants whose favourite light matches yours come first (`"best": true`).

## Run it locally

No dependencies. Just Node 20+.

```bash
git clone https://github.com/ali-maruf/shobuj.git
cd shobuj
npm run dev
```

Then open <http://localhost:3000>.

## Project structure

```
shobuj/
├── api/suggest.js      # Serverless API → /api/suggest
├── lib/plants.js       # Months, seasons and all plant data
├── public/
│   ├── index.html      # Markup + custom SVG icon set
│   ├── style.css       # Three-colour design system
│   ├── app.js          # Planner, shortcuts, ⌘K command bar
│   └── favicon.svg
├── dev.js              # Zero-dependency local server
├── vercel.json
└── DESIGN_PROMPT.md    # The design brief
```

## Add a plant

Everything lives in [`lib/plants.js`](lib/plants.js). Add one line:

```js
{ id: 'mustard', name: 'Mustard greens', bn: 'সরিষা শাক', type: 'leaf',
  sow: [10, 11, 12], sun: ['full', 'partial'], days: '30–40',
  pot: 'Shallow tray', tip: 'Harvest young leaves for the mildest taste.' },
```

`type` picks the icon: `leaf`, `fruit`, `vine`, `root`, `herb`, `tree`, `flower` or `house`.
Pull requests with local knowledge are very welcome.

## Deploy

```bash
npx vercel --prod
```

No build step — Vercel serves `public/` and turns `api/` into functions.

## A note on the data

Sowing windows are general guidance for central Bangladesh, gathered from common rooftop-gardening practice. Your roof's wind, heat and water will change things — treat Shobuj as a friendly starting point, not a rulebook.

## License

[MIT](LICENSE) — grow freely.

<div align="center"><sub>Made in Dhaka · one roof at a time 🌿</sub></div>
