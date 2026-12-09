<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="Shobuj logo">

# Shobuj

**What will your roof grow?**

A calm, simple *chhad bagan* (ছাদ বাগান · rooftop garden) planner for Dhaka and the rest of Bangladesh.
Tell it how big your roof or balcony is, how much of it you can give to plants, the month and your sun — Shobuj plans the pots and shows you the garden in **3D**.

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

- 📐 **Your space first** — rooftop or balcony, total area and how much of it you can plant (in m², with sq ft shown), and a goal: grow food, keep cool, or both.
- 🧊 **Live 3D garden** — your roof is built in 3D with its parapet, stair room and water tank (or a balcony with railings), then filled with the planned pots. Vines get bamboo *macha* canopies, neighbouring buildings appear when you pick partial or low light. Drag to turn it, hover a pot to see what it is.
- 🧮 **A real plan** — how many pots of each plant fit, how much of your space turns green, and roughly how much water it needs a day this month.
- 🗓 **Month picker** with the Bangla season — Sheet, Boshonto, Grishmo, Borsha, Shorot, Hemonto — and a short rooftop tip for each.
- ☀️ **Three light levels** — full sun (6+ h), partial (3–6 h), low light (under 3 h).
- 🌱 **37 plants** tuned for Bangladesh's climate — shak, gourds, beans, roots, herbs, fruit trees, flowers and shade-loving houseplants — each with its Bangla name, days to harvest, pot size and one practical tip.
- ⌨️ **Keyboard first** — `←` `→` month · `1` `2` `3` sunlight · `T` this month · `⌘K` command bar.
- 🔗 **Shareable** — your whole plan is saved in the URL, e.g. `/?space=roof&area=100&garden=30&goal=cool&month=4&sun=full`.
- ✏️ **Custom icon set** — every icon is a hand-drawn line SVG on a 24px grid. No icon libraries, no frameworks, no build step. The only dependency is [three.js](https://threejs.org), loaded from a CDN for the 3D view.

## Design

Apple-inspired and deliberately quiet: one headline, small precise controls, and around 80% of the page left empty.

| | Colour | Hex |
|---|---|---|
| ⬜ | Paper | `#FBFBF8` |
| ⬛ | Ink | `#1C1C1E` |
| 🟩 | Shobuj green | `#2E7D4F` |

That's the whole palette. Greys are Ink at lower opacity. Type is the system font (SF Pro on Apple devices). The full brief lives in [`DESIGN_PROMPT.md`](DESIGN_PROMPT.md).

## API

Two endpoints, served as Vercel serverless functions.

### Plan a garden

```http
GET /api/plan?space=roof&area=100&garden=30&goal=both&month=10&sun=full
```

| Param | Values |
|---|---|
| `space` | `roof` · `balcony` |
| `area` | total area in m² (`1`–`1000`) |
| `garden` | m² you can give to plants (capped at `area`) |
| `goal` | `food` · `cool` · `both` |
| `month` | `1`–`12` |
| `sun` | `full` · `partial` · `low` |

Returns `items` (each plant with its pot count and footprint), `stats` (`pots`, `varieties`, `coverage` %, `planted` m², `water` L/day) and the full `plants` list. Pot counts leave about 40% of the space free for walking and watering.

### Suggest plants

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
├── api/plan.js         # Serverless API → /api/plan
├── api/suggest.js      # Serverless API → /api/suggest
├── lib/plants.js       # Months, seasons and all plant data
├── lib/plan.js         # Turns space + goal + season into a pot plan
├── public/
│   ├── index.html      # Markup + custom SVG icon set
│   ├── style.css       # Three-colour design system
│   ├── app.js          # Planner, shortcuts, ⌘K command bar
│   ├── garden3d.js     # Three.js scene: roof, pots and plants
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
