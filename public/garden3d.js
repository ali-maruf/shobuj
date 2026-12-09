// Shobuj — 3D garden. Builds a roof or balcony from the plan and fills it with pots.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Palette: paper, ink, shobuj green — and tints of them.
const C = {
  paper: 0xfbfbf8, slab: 0xe3e2db, wall: 0xf6f5f1, ink: 0x1c1c1e, soil: 0x3a3a36,
  zone: 0xdde9e0, green: 0x2e7d4f, green2: 0x5c9f76, green3: 0x9cc8ab, trunk: 0x8b8a84, neighbour: 0xe4e3dc,
};
const mat = {};
for (const [k, v] of Object.entries(C)) mat[k] = new THREE.MeshStandardMaterial({ color: v, roughness: 0.9, metalness: 0 });
mat.canopy = new THREE.MeshStandardMaterial({ color: C.green2, roughness: 0.9, transparent: true, opacity: 0.92 });
mat.neighbour = new THREE.MeshStandardMaterial({ color: C.neighbour, roughness: 1, transparent: true, opacity: 0.6 });
mat.pot =new THREE.MeshStandardMaterial({ color: C.paper, roughness: 0.6 });
mat.glass = new THREE.MeshStandardMaterial({ color: C.ink, roughness: 0.4, transparent: true, opacity: 0.12 });

// Shared unit geometries; every mesh is a scaled copy.
const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.42, 1, 28),
  rod: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  ball: new THREE.SphereGeometry(0.5, 20, 14),
  cone: new THREE.ConeGeometry(0.5, 1, 16),
};

function mesh(geo, m, sx, sy, sz, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(G[geo], m);
  o.scale.set(sx, sy, sz);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

// Tiny seeded random so a plan always looks the same.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** One container plus its plant. Returns a group sitting on y = 0. */
function makePot(item, side, rand) {
  const g = new THREE.Group();
  const p = item.pot.toLowerCase();
  let h, top;

  if (p.includes('tray')) {
    const w = side * 0.92, d = side * 0.62;
    h = 0.14;
    g.add(mesh('box', mat.pot, w, h, d, 0, h / 2, 0));
    g.add(mesh('box', mat.soil, w * 0.92, 0.01, d * 0.86, 0, h, 0));
    top = { w, d };
  } else {
    const r = Math.max(0.09, (side - 0.06) / 2);
    h = p.includes('drum') ? 0.5 : Math.min(0.45, r * 1.7);
    g.add(mesh('cyl', mat.pot, r * 2, h, r * 2, 0, h / 2, 0));
    g.add(mesh('rod', mat.soil, r * 1.84, 0.01, r * 1.84, 0, h, 0));
    top = { w: r * 2, d: r * 2 };
  }

  const plant = new THREE.Group();
  plant.position.y = h;
  const s = Math.min(top.w, top.d);
  const green = [mat.green, mat.green2, mat.green3];
  const pickG = () => green[Math.floor(rand() * 2.99)];

  switch (item.type) {
    case 'leaf': {
      const n = top.w > top.d * 1.2 ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const x = n === 5 ? (i - 2) * top.w * 0.19 : (rand() - 0.5) * s * 0.35;
        const z = n === 5 ? (rand() - 0.5) * top.d * 0.3 : (rand() - 0.5) * s * 0.35;
        const r = s * (n === 5 ? 0.42 : 0.55) * (0.8 + rand() * 0.4);
        plant.add(mesh('ball', pickG(), r, r * 0.6, r, x, r * 0.25, z));
      }
      break;
    }
    case 'herb': {
      plant.add(mesh('rod', mat.green, 0.015, 0.18, 0.015, 0, 0.09, 0));
      plant.add(mesh('ball', mat.green2, s * 0.75, s * 0.7, s * 0.75, 0, 0.2, 0));
      break;
    }
    case 'fruit': {
      plant.add(mesh('rod', mat.trunk, 0.015, 0.7, 0.015, 0, 0.35, 0));
      plant.add(mesh('ball', mat.green, s * 1.1, s * 1.0, s * 1.1, 0, 0.55, 0));
      for (let i = 0; i < 4; i++) {
        const a = rand() * Math.PI * 2;
        plant.add(mesh('ball', mat.green3, 0.07, 0.07, 0.07, Math.cos(a) * s * 0.5, 0.45 + rand() * 0.2, Math.sin(a) * s * 0.5));
      }
      break;
    }
    case 'root': {
      for (let i = 0; i < 4; i++) {
        const o = mesh('cone', i % 2 ? mat.green2 : mat.green3, 0.07, 0.32 + rand() * 0.12, 0.07, (rand() - 0.5) * s * 0.4, 0.17, (rand() - 0.5) * s * 0.4);
        o.rotation.z = (rand() - 0.5) * 0.5;
        plant.add(o);
      }
      break;
    }
    case 'vine': {
      // Bamboo macha: four poles and a leafy roof — this is where rooftop shade comes from.
      const H = 1.8 - h, c = Math.max(side * 1.5, 0.75), q = c / 2 - 0.03;
      for (const [x, z] of [[-q, -q], [q, -q], [-q, q], [q, q]]) plant.add(mesh('rod', mat.trunk, 0.03, H, 0.03, x, H / 2, z));
      plant.add(mesh('rod', mat.green, 0.025, H, 0.025, 0, H / 2, 0));
      plant.add(mesh('box', mat.canopy, c, 0.06, c, 0, H, 0));
      plant.add(mesh('ball', mat.green2, s * 0.7, s * 0.5, s * 0.7, 0, 0.1, 0));
      break;
    }
    case 'tree': {
      plant.add(mesh('rod', mat.trunk, 0.07, 1.2, 0.07, 0, 0.6, 0));
      plant.add(mesh('ball', mat.green, 1.1, 0.95, 1.1, 0, 1.45, 0));
      plant.add(mesh('ball', mat.green2, 0.7, 0.6, 0.7, 0.28, 1.25, 0.2));
      break;
    }
    case 'flower': {
      plant.add(mesh('ball', mat.green2, s * 0.85, s * 0.6, s * 0.85, 0, 0.12, 0));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + rand();
        plant.add(mesh('ball', mat.paper, 0.06, 0.06, 0.06, Math.cos(a) * s * 0.3, 0.24, Math.sin(a) * s * 0.3));
      }
      break;
    }
    default: { // houseplants
      for (let i = 0; i < 3; i++) {
        const o = mesh('cone', mat.green, 0.06, 0.4 + rand() * 0.15, 0.03, (i - 1) * s * 0.18, 0.22, 0);
        o.rotation.z = (i - 1) * 0.18;
        plant.add(o);
      }
    }
  }

  g.add(plant);
  g.userData = { name: item.name, bn: item.bn, count: item.count, plant };
  return g;
}

/** Shelf-pack square footprints into a w × d zone. Returns centre positions. */
function pack(sides, w, d) {
  const gap = 0.12, aisle = 0.5;
  const out = [];
  let x = 0, z = 0, rowH = 0, row = 0;
  for (const s of sides) {
    if (x + s > w && x > 0) {
      z += rowH + (row % 2 ? aisle : gap);
      x = 0; rowH = 0; row++;
    }
    out.push({ x: x + s / 2, z: z + s / 2 });
    x += s + gap;
    rowH = Math.max(rowH, s);
  }
  const used = z + rowH;
  const k = used > d ? d / used : 1; // squeeze if it overflows
  return { pos: out.map((p) => ({ x: p.x, z: p.z * k })), k };
}

export function createGarden(canvas, tip) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.32;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.autoRotate = !still;
  controls.autoRotateSpeed = 0.5;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9e4dc, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  let world = new THREE.Group();
  scene.add(world);
  let pots = [];
  let grown = 0;
  let lastKey = '';

  function update(data) {
    const { space, items, sun: light } = data;
    const balcony = space.id === 'balcony';
    const total = space.total, garden = Math.min(space.garden, total);

    scene.remove(world);
    world = new THREE.Group();
    scene.add(world);
    pots = [];

    // The slab
    const W = balcony ? Math.sqrt(total * 3) : Math.sqrt(total * 1.3);
    const D = total / W;
    const t = 0.12;
    world.add(mesh('box', mat.slab, W + t * 2, 0.3, D + t * 2, 0, -0.15, 0));

    if (balcony) {
      world.add(mesh('box', mat.wall, W + t * 2, 3, 0.2, 0, 1.5, -D / 2 - t - 0.1));            // building wall
      world.add(mesh('box', mat.glass, W * 0.4, 2.1, 0.02, W * 0.2, 1.05, -D / 2 - t + 0.005)); // door
      for (const sx of [-1, 1]) world.add(mesh('box', mat.wall, t, 1, D + t * 2, sx * (W / 2 + t / 2), 0.5, 0));
      world.add(mesh('box', mat.wall, W + t * 2, 0.05, 0.05, 0, 1.0, D / 2 + t / 2));            // rail
      world.add(mesh('box', mat.wall, W + t * 2, 0.45, t, 0, 0.225, D / 2 + t / 2));
      const bars = Math.max(4, Math.round(W / 0.25));
      for (let i = 1; i < bars; i++) world.add(mesh('rod', mat.wall, 0.025, 0.55, 0.025, -W / 2 + (i * W) / bars, 0.72, D / 2 + t / 2));
    } else {
      const ph = 0.9;
      world.add(mesh('box', mat.wall, W + t * 2, ph, t, 0, ph / 2, -D / 2 - t / 2));
      world.add(mesh('box', mat.wall, W + t * 2, ph, t, 0, ph / 2, D / 2 + t / 2));
      world.add(mesh('box', mat.wall, t, ph, D, -W / 2 - t / 2, ph / 2, 0));
      world.add(mesh('box', mat.wall, t, ph, D, W / 2 + t / 2, ph / 2, 0));
      // Stair room (chilekotha) and a water tank — every Dhaka roof has them.
      if (total >= 30 && garden / total < 0.72) {
        const sw = 2.4, sd = 2.6;
        const sx = W / 2 - sw / 2, sz = D / 2 - sd / 2;
        world.add(mesh('box', mat.wall, sw, 2.4, sd, sx, 1.2, sz));
        world.add(mesh('box', mat.glass, 0.9, 2.0, 0.02, sx - 0.4, 1.0, sz - sd / 2 - 0.011));
        world.add(mesh('cyl', mat.slab, 1.1, 1.0, 1.1, sx + 0.4, 2.9, sz + 0.3));
      }
    }

    // Neighbouring buildings explain the light level.
    const nb = light.id === 'full' ? [] : light.id === 'partial' ? [[1, 0]] : [[1, 0], [0, -1]];
    for (const [ax, az] of nb) {
      const tall = balcony ? 9 : 7;
      if (ax) world.add(mesh('box', mat.neighbour, 3, tall, D + 3, W / 2 + t + 2.6, tall / 2 - 0.3, 0));
      if (az) world.add(mesh('box', mat.neighbour, W + 6, tall, 3, 0, tall / 2 - 0.3, -D / 2 - t - 2.6 - (balcony ? 0.2 : 0)));
    }

    // Garden zone: a scaled copy of the roof, tucked into the back-left corner.
    let zw, zd;
    if (balcony) { zw = (W * garden) / total; zd = D; }
    else { const k = Math.sqrt(garden / total); zw = W * k; zd = D * k; }
    const zx = -W / 2 + zw / 2, zz = -D / 2 + zd / 2;
    world.add(mesh('box', mat.zone, zw, 0.02, zd, zx, 0.01, zz));

    // Pots, biggest first, kinds kept together.
    const list = [];
    items.forEach((it, i) => { for (let c = 0; c < it.count; c++) list.push({ it, i, side: Math.sqrt(it.footprint) }); });
    list.sort((a, b) => b.side - a.side || a.i - b.i);
    const inset = 0.15;
    const { pos, k } = pack(list.map((p) => p.side), zw - inset * 2, zd - inset * 2);
    const rand = rng(list.length * 31 + Math.round(garden * 7));
    list.forEach((p, n) => {
      const g = makePot(p.it, p.side * Math.min(1, k + 0.15), rand);
      g.position.set(-W / 2 + inset + pos[n].x, 0.02, -D / 2 + inset + pos[n].z);
      g.rotation.y = rand() * Math.PI * 2;
      g.userData.delay = Math.min(n * 0.012, 0.8);
      g.userData.plant.scale.setScalar(0.001);
      world.add(g);
      pots.push(g);
    });
    grown = performance.now();

    // Sun follows the light level.
    sun.intensity = { full: 2.6, partial: 1.9, low: 1.3 }[light.id];
    const R = Math.max(W, D) + 6;
    sun.position.set(-R * 0.6, R * 1.1, R * 0.8);
    Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: R * 4 });
    sun.shadow.camera.updateProjectionMatrix();

    // Re-frame only when the space itself changes.
    const key = `${space.id}:${total}`;
    if (key !== lastKey) {
      lastKey = key;
      framing = { size: Math.max(W, D * 1.2), balcony };
      frameView();
    }
    wake();
  }

  let framing = null;
  function frameView() {
    if (!framing) return;
    const { size, balcony } = framing;
    const fit = Math.max(1, 1.6 / camera.aspect); // narrow screens need to step back
    const dist = (size * 1.2 + (balcony ? 3.5 : 2.5)) * fit;
    controls.target.set(0, balcony ? 0.6 : 0.2, 0);
    camera.position.set(dist * 0.62, dist * 0.6, dist * 0.78);
    controls.update();
  }

  // Hover a pot to see what it is.
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) { tip.hidden = true; return; }
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(pots, true)[0];
    let o = hit?.object;
    while (o && !o.userData.name) o = o.parent;
    if (!o) { tip.hidden = true; return; }
    tip.innerHTML = `${o.userData.name}<small>${o.userData.bn} · ×${o.userData.count}</small>`;
    tip.style.left = `${e.clientX - r.left}px`;
    tip.style.top = `${e.clientY - r.top}px`;
    tip.hidden = false;
  });
  canvas.addEventListener('pointerleave', () => { tip.hidden = true; });

  // Size + render loop (paused when off screen).
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frameView();
    wake();
  }
  new ResizeObserver(resize).observe(canvas);

  const ease = (x) => 1 - Math.pow(1 - x, 3);
  let visible = true;
  function frame(now) {
    const t = (now - grown) / 1000;
    let growing = false;
    for (const g of pots) {
      const p = Math.min(1, Math.max(0, (t - g.userData.delay) / 0.6));
      if (p < 1) growing = true;
      g.userData.plant.scale.setScalar(Math.max(0.001, still ? 1 : ease(p)));
    }
    const moving = controls.update();
    renderer.render(scene, camera);
    if (!visible || (!growing && !moving && !controls.autoRotate)) renderer.setAnimationLoop(null);
  }
  function wake() { if (visible) renderer.setAnimationLoop(frame); }
  controls.addEventListener('change', wake);
  canvas.addEventListener('pointerdown', wake);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);

  resize();
  return { update };
}
