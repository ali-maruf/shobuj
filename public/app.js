// Shobuj — front end. Talks to /api/suggest.
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SUNS = ['full', 'partial', 'low'];
const SUN_LABEL = { full: 'full sun', partial: 'partial sun', low: 'low light' };
const ICON = { leaf: 'i-leaf', fruit: 'i-fruit', vine: 'i-vine', root: 'i-root', herb: 'i-herb', tree: 'i-tree', flower: 'i-flower', house: 'i-house' };
const NOW = new Date().getMonth() + 1;

const $ = (s) => document.querySelector(s);
const icon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// State, restored from the URL so results can be shared.
const q = new URLSearchParams(location.search);
const state = {
  month: Math.min(12, Math.max(1, Number(q.get('month')) || NOW)),
  sun: SUNS.includes(q.get('sun')) ? q.get('sun') : 'full',
};

// Month pills
const monthsEl = $('#months');
monthsEl.innerHTML = MONTHS.map((m, i) =>
  `<button type="button" role="radio" data-month="${i + 1}" class="${i + 1 === NOW ? 'now' : ''}" aria-label="${m}">${m.slice(0, 3)}</button>`
).join('');
monthsEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-month]');
  if (b) set({ month: Number(b.dataset.month) });
});
$('#sun').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sun]');
  if (b) set({ sun: b.dataset.sun });
});

function set(patch) {
  Object.assign(state, patch);
  const url = new URL(location.href);
  url.searchParams.set('month', state.month);
  url.searchParams.set('sun', state.sun);
  history.replaceState(null, '', url);
  render();
}

let controller;
async function render() {
  monthsEl.querySelectorAll('button').forEach((b) => {
    const on = Number(b.dataset.month) === state.month;
    b.setAttribute('aria-checked', on);
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  });
  document.querySelectorAll('#sun button').forEach((b) => b.setAttribute('aria-checked', b.dataset.sun === state.sun));

  const list = $('#list');
  list.classList.add('loading');
  controller?.abort();
  controller = new AbortController();

  try {
    const res = await fetch(`/api/suggest?month=${state.month}&sun=${state.sun}`, { signal: controller.signal });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();

    $('#season').textContent = `${data.month.season} · ${data.month.name}`;
    $('#note').textContent = data.month.note;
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
  } catch (err) {
    if (err.name === 'AbortError') return;
    list.innerHTML = `<li class="empty">Couldn’t reach the garden. Check your connection and try again.</li>`;
  }
  list.classList.remove('loading');
}

// Keyboard commands
const cmd = $('#cmd');
const typing = (e) => /input|textarea|select/i.test(e.target.tagName);
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); return; }
  if (cmd.open || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowLeft') set({ month: ((state.month + 10) % 12) + 1 });
  else if (e.key === 'ArrowRight') set({ month: (state.month % 12) + 1 });
  else if (['1', '2', '3'].includes(e.key)) set({ sun: SUNS[Number(e.key) - 1] });
  else if (e.key.toLowerCase() === 't') set({ month: NOW });
});

// Command bar (⌘K)
const COMMANDS = [
  { label: 'This month', hint: MONTHS[NOW - 1], icon: 'i-clock', keys: 'today now this month', run: () => set({ month: NOW }) },
  { label: 'Full sun', hint: '6+ hours', icon: 'i-sun-full', keys: 'full sun bright', run: () => set({ sun: 'full' }) },
  { label: 'Partial sun', hint: '3–6 hours', icon: 'i-sun-partial', keys: 'partial half some', run: () => set({ sun: 'partial' }) },
  { label: 'Low light', hint: 'Under 3 hours', icon: 'i-sun-low', keys: 'low shade shady balcony', run: () => set({ sun: 'low' }) },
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
const top = $('.top');
addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#year').textContent = new Date().getFullYear();

render();
