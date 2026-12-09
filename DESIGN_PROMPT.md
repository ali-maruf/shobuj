# Design prompt — Shobuj

> The brief this project was designed and built from.

Design **Shobuj** (সবুজ, "green") — a rooftop garden (*chhad bagan*) planner for Dhaka and the rest of Bangladesh.

**What it does.** The visitor first describes their space — rooftop or balcony, total area, how much they can plant, and a goal (food, cool, both). Then they pick a month and how much sun their roof or balcony gets. Shobuj suggests vegetables, herbs and plants that grow well in Bangladesh's climate at that time of year, with days to harvest, pot size and one practical tip for each.

**Feel.** Quiet, confident, Apple-like. Not flashy, not bare. Big calm headline, small precise controls, lots of air. Roughly 80% of every screen should be empty space. Someone who has never gardened should understand it in five seconds.

**Palette — three colours only.**

| Token   | Hex       | Use                                   |
|---------|-----------|---------------------------------------|
| Paper   | `#FBFBF8` | Page background                       |
| Ink     | `#1C1C1E` | Text, lines (softer greys are Ink at reduced opacity) |
| Shobuj  | `#2E7D4F` | Selection, accents, the logo          |

**Type.** The system font stack (SF Pro on Apple devices). One large headline, everything else small and plain. No more than three sizes on screen at once.

**Icons.** All custom, drawn as 1.6px-stroke line SVGs on a 24px grid: the logo (a leaf growing from a roof line), three sun levels (full sun, half sun, cloud), and one icon per plant family — leafy green, fruiting vegetable, vine, root, herb, tree, flower, houseplant.

**Commands.** Everything works from the keyboard:
`←` `→` change month · `1` `2` `3` choose sun · `T` jump to this month · `⌘K` open a small command bar ("july", "shade", "today").

**Layout.**
1. **Header** — logo and name on the left, three quiet links on the right. Thin hairline beneath, frosted on scroll.
2. **Hero** — one line headline, one line of help text.
3. **Step 1 · Your space (comes first)** — Rooftop/Balcony segmented control, two thin Apple-style sliders (total area, space for plants, in m² with sq ft beside), and a Goal control (food, cool, both).
4. **Step 2 · Season and light** — 12 short month pills in a single row with the Bangla season name, then a three-way sun control with icons and hours (6+ h, 3–6 h, under 3 h).
5. **Step 3 · Your garden in 3D** — a wide, softly lit stage. The roof is drawn from the inputs: slab, parapet, stair room, water tank; pots packed into the garden area, vines on bamboo canopies, plants growing in with a short ease. Neighbouring buildings appear for partial/low light. Drag to turn, hover a pot for its name. Below: four big numbers (pots, plants, % greened, water a day) and a row of plant chips.
6. **Step 4 · Everything you can sow** — a simple list: icon, English and Bangla name, days to harvest, pot size, one tip. Best matches first.
7. **Why** — three short facts on why rooftop gardens matter in Dhaka.
8. **Footer** — name, one-line mission, keyboard shortcuts, links, credit.

**Backend.** A tiny serverless API: `GET /api/plan?space=roof&area=100&garden=30&goal=both&month=10&sun=full` returns the pot plan and stats; `GET /api/suggest?month=7&sun=partial` returns the season and a ranked plant list. The plant data lives in one file so it is easy to grow.
