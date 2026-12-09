// Shobuj garden planner: turns a space + month + sun + goal into a pot plan.
import { MONTHS, SUN, suggest } from './plants.js';

export const SPACES = { roof: 'Rooftop', balcony: 'Balcony' };
export const GOALS = { food: 'Grow food', cool: 'Keep cool', both: 'A bit of both' };

const FOOD = new Set(['leaf', 'fruit', 'root', 'herb']);
const COOL = new Set(['vine', 'tree']);

/** Floor footprint of one container in m² (square it sits in, with a little room). */
export function footprint(pot) {
  const p = pot.toLowerCase();
  if (p.includes('half drum')) return 0.36;
  if (p.includes('tray')) return 0.24;
  if (p.includes('tub')) return 0.25;
  if (p.includes('any')) return 0.04;
  const m = p.match(/(\d+)″/);
  const d = m ? Number(m[1]) * 0.0254 : 0.25;
  return Math.round((d + 0.05) ** 2 * 1000) / 1000;
}

function score(p, goal) {
  let s = p.best ? 2 : 0;
  if (goal === 'food') s += FOOD.has(p.type) ? 2 : p.type === 'house' ? -3 : 0;
  if (goal === 'cool') s += COOL.has(p.type) ? 3 : p.type === 'house' ? -1 : 0;
  if (goal === 'both') s += FOOD.has(p.type) || COOL.has(p.type) ? 1 : -1;
  return s;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function parsePlanQuery(params) {
  const month = Number(params.get('month'));
  const sun = String(params.get('sun') || '');
  const space = String(params.get('space') || 'roof');
  const goal = String(params.get('goal') || 'both');
  const total = Number(params.get('area'));
  const garden = Number(params.get('garden'));
  if (!Number.isInteger(month) || month < 1 || month > 12 || !SUN[sun] || !SPACES[space] || !GOALS[goal]) return null;
  if (!Number.isFinite(total) || total < 1 || total > 1000) return null;
  if (!Number.isFinite(garden) || garden <= 0) return null;
  return { month, sun, space, goal, total, garden: Math.min(garden, total) };
}

export function plan({ month, sun, space, goal, total, garden }) {
  const all = suggest(month, sun);
  const balcony = space === 'balcony';

  // Balconies can't take drums or trees.
  const options = all
    .filter((p) => !(balcony && (p.type === 'tree' || p.pot.includes('drum'))))
    .map((p, i) => ({ ...p, i, fit: score(p, goal), fp: footprint(p.pot) }))
    .sort((a, b) => b.fit - a.fit || a.i - b.i);

  // Leave room to walk and water.
  const usable = garden * (balcony ? 0.55 : 0.6);
  const varieties = balcony ? clamp(Math.round(garden / 1.2), 2, 5) : clamp(Math.round(garden / 3), 2, 10);
  const picks = options.filter((p) => p.fp <= usable).slice(0, varieties);

  const maxTrees = Math.floor(garden / 12);
  const maxPots = clamp(Math.round(garden * 2.4), 4, 240); // a realistic number to look after
  const perKind = Math.max(3, Math.ceil(maxPots / Math.max(picks.length, 1)) + 2);
  const counts = new Map(picks.map((p) => [p.id, 0]));
  let used = 0;
  let trees = 0;
  let pots = 0;
  let added = true;
  while (added) {
    added = false;
    for (const p of picks) {
      const share = p.fit >= 3 ? 2 : 1; // goal matches get more pots
      for (let k = 0; k < share; k++) {
        if (used + p.fp > usable || pots >= maxPots || counts.get(p.id) >= perKind) break;
        if (p.type === 'tree' && trees >= maxTrees) break;
        counts.set(p.id, counts.get(p.id) + 1);
        used += p.fp;
        pots++;
        if (p.type === 'tree') trees++;
        added = true;
      }
    }
  }

  const items = picks
    .filter((p) => counts.get(p.id) > 0)
    .map(({ id, name, bn, type, pot, days, fp, best }) => ({ id, name, bn, type, pot, days, footprint: fp, best, count: counts.get(id) }));

  const heat = [4, 5].includes(month) ? 1.3 : [6, 7, 8, 9].includes(month) ? 0.5 : 1;
  const sunFactor = { full: 1.5, partial: 1, low: 0.6 }[sun];
  const water = Math.round(items.reduce((l, p) => l + p.count * p.footprint * 6, 0) * heat * sunFactor);

  return {
    month: MONTHS[month - 1],
    sun: { id: sun, ...SUN[sun] },
    space: { id: space, label: SPACES[space], total, garden },
    goal: { id: goal, label: GOALS[goal] },
    items,
    stats: {
      pots,
      varieties: items.length,
      coverage: Math.round((garden / total) * 100),
      planted: Math.round(used * 10) / 10,
      water,
    },
    plants: all,
  };
}
