// Shobuj — front end. Talks to /api/plan and draws the garden in 3D.
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SUNS = ['full', 'partial', 'low'];
const SUN_LABEL = { full: 'full sun', partial: 'partial sun', low: 'low light' };
const ICON = { leaf: 'i-leaf', fruit: 'i-fruit', vine: 'i-vine', root: 'i-root', herb: 'i-herb', tree: 'i-tree', flower: 'i-flower', house: 'i-house' };
const SPACE = {
  roof:    { min: 10, max: 300, area: 100, garden: 30 },
  balcony: { min: 2,  max: 30,  area: 6,   garden: 3 },
};
const NOW = new Date().getMonth() + 1;
const SQFT = 10.7639;

const $ = (s) => document.querySelector(s);
const icon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');

// State, restored from the URL so plans can be shared.
const q = new URLSearchParams(location.search);
const space = SPACE[q.get('space')] ? q.get('space') : 'roof';
const clampN = (v, lo, hi, d) => (Number.isFinite(v) && v > 0 ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
const area = clampN(Number(q.get('area')), SPACE[space].min, SPACE[space].max, SPACE[space].area);
const state = {
  month: Math.min(12, Math.max(1, Number(q.get('month')) || NOW)),
  sun: SUNS.includes(q.get('sun')) ? q.get('sun') : 'full',
  space,
  area,
  garden: clampN(Number(q.get('garden')), 1, area, Math.min(area, SPACE[space].garden)),
  goal: ['food', 'cool', 'both'].includes(q.get('goal')) ? q.get('goal') : 'both',
};

// Inputs
const areaEl = $('#area');
const gardenEl = $('#garden');
const monthsEl = $('#months');
monthsEl.innerHTML = MONTHS.map((m, i) =>
  `<button type="button" role="radio" data-month="${i + 1}" class="${i + 1 === NOW ? 'now' : ''}" aria-label="${m}">${m.slice(0, 3)}</button>`
).join('');

const pick = (sel, key, fn) => $(sel).addEventListener('click', (e) => {
  const b = e.target.closest(`[data-${key}]`);
  if (b) fn(b.dataset[key]);
});
pick('#months', 'month', (v) => set({ month: Number(v) }));
pick('#sun', 'sun', (v) => set({ sun: v }));
pick('#goal', 'goal', (v) => set({ goal: v }));
pick('#space', 'space', setSpace);

function setSpace(v) {
  if (v === state.space) return;
  set({ space: v, area: SPACE[v].area, garden: SPACE[v].garden });
}
areaEl.addEventListener('input', () => {
  const a = Number(areaEl.value);
  set({ area: a, garden: Math.min(state.garden, a) }, true);
});
gardenEl.addEventListener('input', () => set({ garden: Number(gardenEl.value) }, true));

let timer;
function set(patch, soft = false) {
  Object.assign(state, patch);
  const url = new URL(location.href);
  for (const k of ['space', 'area', 'garden', 'goal', 'month', 'sun']) url.searchParams.set(k, state[k]);
  history.replaceState(null, '', url);
  paintInputs();
  clearTimeout(timer);
  if (soft) timer = setTimeout(load, 140); // sliders: wait for the hand to settle
  else load();
}

function fill(el) {
  const p = ((el.value - el.min) / (el.max - el.min)) * 100;
  el.style.setProperty('--p', `${p}%`);
}

function paintInputs() {
  const lim = SPACE[state.space];
  areaEl.min = lim.min;
  areaEl.max = lim.max;
  areaEl.value = state.area;
  gardenEl.max = state.area;
  gardenEl.value = state.garden;
  fill(areaEl);
  fill(gardenEl);
  $('#area-out').innerHTML = `${fmt(state.area)} m²<small>≈ ${fmt(state.area * SQFT)} sq ft</small>`;
  $('#garden-out').innerHTML = `${fmt(state.garden)} m²<small>${Math.round((state.garden / state.area) * 100)}% of ${state.space === 'roof' ? 'roof' : 'balcony'}</small>`;

  const check = (sel, key, val) => document.querySelectorAll(`${sel} [data-${key}]`).forEach((b) => b.setAttribute('aria-checked', b.dataset[key] === String(val)));
  check('#space', 'space', state.space);
  check('#goal', 'goal', state.goal);
  check('#sun', 'sun', state.sun);
  monthsEl.querySelectorAll('button').forEach((b) => {
    const on = Number(b.dataset.month) === state.month;
    b.setAttribute('aria-checked', on);
    if (on && shownMonth !== state.month) monthsEl.scrollTo({ left: b.offsetLeft - monthsEl.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' });
  });
  shownMonth = state.month;
}
let shownMonth = null;

// 3D garden (loaded on its own so the planner still works if it can't start)
let garden = null;
const gardenReady = import('./garden3d.js')
  .then((m) => { garden = m.createGarden($('#scene'), $('#tip3d')); })
  .catch(() => { $('#stage-fallback').hidden = false; $('.stage-hint').hidden = true; });

let controller;
async function load() {
  const list = $('#list');
  list.classList.add('loading');
  controller?.abort();
  controller = new AbortController();
  const qs = new URLSearchParams({ month: state.month, sun: state.sun, space: state.space, area: state.area, garden: state.garden, goal: state.goal });

  try {
    const res = await fetch(`/api/plan?${qs}`, { signal: controller.signal });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    renderPlan(data);
    renderList(data);
    await gardenReady;
    garden?.update(data);
  } catch (err) {
    if (err.name === 'AbortError') return;
    list.innerHTML = `<li class="empty">Couldn’t reach the garden. Check your connection and try again.</li>`;
  }
  list.classList.remove('loading');
}

function renderPlan(data) {
  const { stats, items, space: sp } = data;
  $('#season').textContent = `${data.month.season} · ${data.month.name}`;
  $('#note').textContent = data.month.note;
  $('#plan-title').textContent = stats.pots
    ? `${stats.pots} pots, ${stats.varieties} kinds of plant`
    : 'Not much to plant yet';
  $('#plan-sub').textContent = stats.pots
    ? `On ${fmt(sp.garden)} m² of your ${sp.id === 'roof' ? 'rooftop' : 'balcony'} · ${data.month.name}, ${SUN_LABEL[state.sun]}.`
    : 'Give it a little more space or try another month.';
  $('#s-pots').textContent = stats.pots;
  $('#s-varieties').textContent = stats.varieties;
  $('#s-coverage').textContent = `${stats.coverage}%`;
  $('#s-water').textContent = `${stats.water} L`;
  $('#legend').innerHTML = items.map((p) =>
    `<li>${icon(ICON[p.type] || 'i-leaf')}${esc(p.name)} <b>×${p.count}</b></li>`
  ).join('');
}

function renderList(data) {
  const list = $('#list');
  const n = data.plants.length;
  $('#results-title').innerHTML = `${n} ${n === 1 ? 'plant' : 'plants'} to sow <span>in ${esc(data.month.name)}, ${SUN_LABEL[state.sun]}</span>`;
  list.innerHTML = n ? data.plants.map((p, i) => `
    <li class="row" style="animation-delay:${Math.min(i, 10) * 30}ms">
      <div class="badge">${icon(ICON[p.type] || 'i-leaf')}</div>
      <div>
        <div class="row-head"><b>${esc(p.name)}</b><span class="bn" lang="bn">${esc(p.bn)}</span>${p.best ? '<span class="best">Best match</span>' : ''}</div>
        <div class="meta">
          <span>${icon('i-clock')}${p.days === '—' ? 'Ornamental' : esc(p.days) + (/^\d/.test(p.days) && !/year/.test(p.days) ? ' days' : '')}</span>
          <span>${icon('i-pot')}${esc(p.pot)}</span>
        </div>
        <p class="tip">${esc(p.tip)}</p>
      </div>
    </li>`).join('')
    : `<li class="empty">Nothing to sow right now in this light. Try another month.</li>`;
}

// Keyboard commands
const cmd = $('#cmd');
const typing = (e) => /input|textarea|select/i.test(e.target.tagName) && e.target.type !== 'range';
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); return; }
  if (cmd.open || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.type === 'range') return; // let arrows move the slider
  if (e.key === 'ArrowLeft') set({ month: ((state.month + 10) % 12) + 1 });
  else if (e.key === 'ArrowRight') set({ month: (state.month % 12) + 1 });
  else if (['1', '2', '3'].includes(e.key)) set({ sun: SUNS[Number(e.key) - 1] });
  else if (e.key.toLowerCase() === 't') set({ month: NOW });
});

// Command bar (⌘K)
const COMMANDS = [
  { label: 'This month', hint: MONTHS[NOW - 1], icon: 'i-clock', keys: 'today now this month', run: () => set({ month: NOW }) },
  { label: 'Rooftop', hint: 'Space', icon: 'i-roof', keys: 'roof rooftop chhad', run: () => setSpace('roof') },
  { label: 'Balcony', hint: 'Space', icon: 'i-balcony', keys: 'balcony baranda', run: () => setSpace('balcony') },
  { label: 'Grow food', hint: 'Goal', icon: 'i-basket', keys: 'food vegetables eat', run: () => set({ goal: 'food' }) },
  { label: 'Keep cool', hint: 'Goal', icon: 'i-thermo', keys: 'cool shade heat', run: () => set({ goal: 'cool' }) },
  { label: 'Full sun', hint: '6+ hours', icon: 'i-sun-full', keys: 'full sun bright', run: () => set({ sun: 'full' }) },
  { label: 'Partial sun', hint: '3–6 hours', icon: 'i-sun-partial', keys: 'partial half some', run: () => set({ sun: 'partial' }) },
  { label: 'Low light', hint: 'Under 3 hours', icon: 'i-sun-low', keys: 'low shade shady', run: () => set({ sun: 'low' }) },
  { label: 'See it in 3D', hint: 'Jump', icon: 'i-rotate', keys: '3d view garden model', run: () => $('#garden').scrollIntoView() },
  ...MONTHS.map((m, i) => ({ label: m, hint: 'Month', icon: 'i-leaf', keys: m.toLowerCase(), run: () => set({ month: i + 1 }) })),
  { label: 'Why a rooftop garden?', hint: 'Read', icon: 'i-thermo', keys: 'why about benefits', run: () => $('#why').scrollIntoView() },
  { label: 'View source on GitHub', hint: 'Link', icon: 'i-git', keys: 'github code source', run: () => window.open('https://github.com/ali-maruf/shobuj', '_blank', 'noopener') },
];
const input = $('#cmd-input');
const cmdList = $('#cmd-list');
let matches = [], sel = 0;

function openCmd() {
  if (cmd.open) return;
  input.value = '';
  filter();
  cmd.showModal();
  input.focus();
}
function filter() {
  const t = input.value.trim().toLowerCase();
  matches = COMMANDS.filter((c) => !t || c.label.toLowerCase().includes(t) || c.keys.includes(t));
  sel = 0;
  drawCmd();
}
function drawCmd() {
  cmdList.innerHTML = matches.length
    ? matches.map((c, i) => `<li role="option" data-i="${i}" aria-selected="${i === sel}">${icon(c.icon)}${esc(c.label)}<small>${esc(c.hint)}</small></li>`).join('')
    : '<li aria-disabled="true"><small style="margin:0">No matching command</small></li>';
  cmdList.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
}
function runCmd(i) {
  const c = matches[i];
  if (!c) return;
  cmd.close();
  c.run();
}
input.addEventListener('input', filter);
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(matches.length, 1); drawCmd(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + matches.length) % Math.max(matches.length, 1); drawCmd(); }
});
$('#cmd-form').addEventListener('submit', (e) => { e.preventDefault(); runCmd(sel); });
cmdList.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) runCmd(Number(li.dataset.i)); });
cmd.addEventListener('click', (e) => { if (e.target === cmd) cmd.close(); });
document.querySelectorAll('[data-open-cmd]').forEach((b) => b.addEventListener('click', openCmd));

// Header hairline on scroll, footer year
const header = $('.top');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#year').textContent = new Date().getFullYear();

paintInputs();
load();
