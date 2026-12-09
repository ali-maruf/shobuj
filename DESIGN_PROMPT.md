# Design prompt — Shobuj

> The brief this project was designed and built from.

Design **Shobuj** (সবুজ, "green") — a rooftop garden (*chhad bagan*) planner for Dhaka and the rest of Bangladesh.

**What it does.** The visitor picks a month and how much sun their roof or balcony gets. Shobuj suggests vegetables, herbs and plants that grow well in Bangladesh's climate at that time of year, with days to harvest, pot size and one practical tip for each.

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
3. **Month** — 12 short month pills in a single row, with the Bangla season name shown beneath.
4. **Sun** — a three-way segmented control with icons and hours (6+ h, 3–6 h, under 3 h).
5. **Results** — a simple list: icon, English and Bangla name, days to harvest, pot size, one tip. Best matches first.
6. **Why** — three short facts on why rooftop gardens matter in Dhaka.
7. **Footer** — name, one-line mission, keyboard shortcuts, links, credit.

**Backend.** A tiny serverless API: `GET /api/suggest?month=7&sun=partial` returns the season and a ranked plant list. The plant data lives in one file so it is easy to grow.
