import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan, footprint, parsePlanQuery } from '../lib/plan.js';

const base = { month: 10, sun: 'full', space: 'roof', goal: 'both', total: 100, garden: 30 };

test('footprint reads common pot sizes', () => {
  assert.equal(footprint('Half drum'), 0.36);
  assert.equal(footprint('Shallow tray'), 0.24);
  assert.ok(footprint('12″ pot') > footprint('8″ pot'));
});

test('a plan never uses more space than it has', () => {
  for (const garden of [1, 5, 30, 120]) {
    const r = plan({ ...base, garden });
    assert.ok(r.stats.planted <= garden, `planted ${r.stats.planted} on ${garden} m²`);
    assert.equal(r.stats.pots, r.items.reduce((n, p) => n + p.count, 0));
  }
});

test('more space means at least as many pots', () => {
  assert.ok(plan({ ...base, garden: 60 }).stats.pots >= plan({ ...base, garden: 20 }).stats.pots);
});

test('balconies get no trees or drums', () => {
  const r = plan({ ...base, space: 'balcony', total: 8, garden: 6, month: 7 });
  assert.ok(r.items.every((p) => p.type !== 'tree' && !p.pot.includes('drum')));
});

test('"keep cool" leads with vines or trees', () => {
  const r = plan({ ...base, month: 4, goal: 'cool' });
  assert.ok(['vine', 'tree'].includes(r.items[0].type));
});

test('query parsing rejects bad input and caps garden at total', () => {
  const q = (s) => parsePlanQuery(new URLSearchParams(s));
  assert.equal(q('month=13&sun=full&area=10&garden=5'), null);
  assert.equal(q('month=3&sun=dark&area=10&garden=5'), null);
  assert.equal(q('month=3&sun=full&area=10&garden=50').garden, 10);
});
