import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MONTHS, SUN, PLANTS, suggest } from '../lib/plants.js';

const TYPES = ['leaf', 'fruit', 'vine', 'root', 'herb', 'tree', 'flower', 'house'];

test('there are 12 months with a season and note', () => {
  assert.equal(MONTHS.length, 12);
  MONTHS.forEach((m, i) => {
    assert.equal(m.n, i + 1);
    assert.ok(m.season && m.note);
  });
});

test('every plant is well formed', () => {
  const ids = new Set();
  for (const p of PLANTS) {
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
    ids.add(p.id);
    assert.ok(p.name && p.bn && p.pot && p.tip && p.days, `${p.id} is missing a field`);
    assert.ok(TYPES.includes(p.type), `${p.id} has unknown type ${p.type}`);
    assert.ok(p.sow.length && p.sow.every((m) => m >= 1 && m <= 12), `${p.id} has bad sow months`);
    assert.ok(p.sun.length && p.sun.every((s) => s in SUN), `${p.id} has bad sun levels`);
  }
});

test('every month and light level has something to sow', () => {
  for (let m = 1; m <= 12; m++) {
    for (const s of Object.keys(SUN)) assert.ok(suggest(m, s).length > 0, `nothing for month ${m}, ${s}`);
  }
});

test('best matches come first', () => {
  const list = suggest(10, 'full');
  const firstOther = list.findIndex((p) => !p.best);
  if (firstOther !== -1) assert.ok(list.slice(firstOther).every((p) => !p.best));
});
