const worldRegions = [
  {
    name: 'Hawizeh Marsh',
    label: 'HAWIZEH',
    x: 404,
    y: 246,
    detail: 'The northern marsh. Shallow pools and seasonal reed beds span the Iraq–Iran border.',
  },
  {
    name: 'Central Marshes',
    label: 'CENTRAL',
    x: 252,
    y: 405,
    detail: 'The central marshes. Interconnected channels cross the reed beds.',
  },
  {
    name: 'Al-Hammar Marsh',
    label: 'HAMMAR',
    x: 483,
    y: 530,
    detail: 'The southern marsh. Open water and low banks connect its channels.',
  },
];
const world = document.createElement('section');
world.id = 'world-viewport';
world.hidden = true;
world.setAttribute('aria-label', 'Historical satellite world');
world.innerHTML =
  '<div id="world-plane"><img alt="False-colour historical satellite raster" draggable="false"><svg class="wet-overlay" viewBox="0 0 1000 966" aria-hidden="true"><path class="water" d="M106 464L153 501 217 516 247 544 359 542 401 567 370 589 279 575 243 561 184 550 108 525 71 532ZM427 481L474 494 525 537 481 548 453 530ZM539 569L589 570 638 620 609 654 555 631 526 610Z"/><path class="reeds" d="M146 307L202 288 259 317 291 364 293 433 254 482 173 472 145 416ZM361 197L421 164 463 179 474 223 450 287 437 344 393 406 362 382 360 310Z"/><path class="ripples" stroke-dasharray="6 9" d="M126 509L222 539 270 559 365 560M443 505L492 528M551 592L603 615"/></svg><div class="world-markers"></div></div>';
const plane = world.firstElementChild;
let rawImagery = false;
const image = plane.querySelector('img');
image.remove();
plane.style.width = '1000px';
plane.style.height = '750px';
plane.querySelector('svg').setAttribute('preserveAspectRatio', 'none');
const terrain = document.createElement('div');
terrain.className = 'terrain';
plane.prepend(terrain);
// EPSG:4326, 250 world units per degree. The detail origin is 45 E, 33 N.
const levels = [
  [11.5, 53.5, 32, 2048, 1344],
  [33, 40, 64, 1344, 960],
  [45, 33, 200, 800, 600],
];
const baseRaster = new Image();
baseRaster.src = 'assets/images/atlas-context.jpg';
baseRaster.alt = '';
baseRaster.style.cssText =
  'position:absolute;left:-8375px;top:-5125px;width:16000px;height:10500px;max-width:none';
terrain.prepend(baseRaster);
const countryLine = new Image();
countryLine.alt = '';
countryLine.src = 'assets/images/country-outline.svg';
countryLine.style.cssText =
  'position:absolute;left:-3000px;top:-1750px;width:5250px;height:3750px;max-width:none;z-index:3;pointer-events:none';
terrain.append(countryLine);
// Same geographic bounds as level 2, sampled at twice the density.
const detail = new Image();
detail.alt = '';
detail.draggable = false;
detail.style.cssText =
  'position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;mask-image:linear-gradient(90deg,transparent,#000 26px,#000 calc(100% - 4px),transparent),linear-gradient(transparent,#000 26px,#000 calc(100% - 9px),transparent);mask-composite:intersect';
detail.src = 'assets/images/detail-2004.png';
detail
  .decode()
  .then(() => terrain.append(detail))
  .catch(() => {}); // Local tiles remain the fallback.
const tiles = new Map();
function paintTiles(c) {
  const scale = c.zoom;
  for (const [level, [west, north, density, width, height]] of levels.entries()) {
    const unit = 250 / density;
    for (let row = 0; row < Math.ceil(height / 256); row++)
      for (let col = 0; col < Math.ceil(width / 256); col++) {
        const key = level + '-' + col + '-' + row;
        const x = (west - 45) * 250 + col * 256 * unit,
          y = (33 - north) * 250 + row * 256 * unit;
        const sx = (x - 500) * scale + c.x + innerWidth / 2,
          sy = (y - 375) * scale + c.y + innerHeight / 2;
        if (
          sx > innerWidth + 256 ||
          sy > innerHeight + 256 ||
          sx + 256 * unit * scale < -256 ||
          sy + 256 * unit * scale < -256 ||
          tiles.has(key)
        )
          continue;
        const tile = new Image();
        tile.alt = '';
        tile.draggable = false;
        tile.style.cssText =
          'position:absolute;left:' +
          x +
          'px;top:' +
          y +
          'px;width:' +
          (Math.min(256, width - col * 256) * unit + 0.05) +
          'px;height:' +
          (Math.min(256, height - row * 256) * unit + 0.05) +
          'px;z-index:' +
          level;
        if (level > 0) {
          const horizontal =
            'linear-gradient(90deg,transparent 0%,black ' +
            (col === 0 ? '8%' : '0%') +
            ',black ' +
            (col === Math.ceil(width / 256) - 1 ? '92%' : '100%') +
            ',transparent 100%)';
          const vertical =
            'linear-gradient(180deg,transparent 0%,black ' +
            (row === 0 ? '8%' : '0%') +
            ',black ' +
            (row === Math.ceil(height / 256) - 1 ? '92%' : '100%') +
            ',transparent 100%)';
          tile.style.maskImage = horizontal + ',' + vertical;
          tile.style.maskComposite = 'intersect';
        }
        tile.onload = () => {
          if (!motionOff() && !world.hidden)
            playEffect(tile, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
        };
        tile.src = 'assets/tiles/' + key + '.webp';
        terrain.append(tile);
        tiles.set(key, tile);
      }
  }
}
plane.querySelector('.world-markers').innerHTML = worldRegions
  .map(
    (r, i) =>
      '<button class="world-pin' +
      (i === 1 ? ' pin-west' : '') +
      '" data-action="inspect' +
      i +
      '" style="left:' +
      r.x / 10 +
      '%;top:' +
      r.y / 9.66 +
      '%" aria-label="Inspect ' +
      r.name +
      ' · ' +
      r.label +
      '"><span class="pin-point" aria-hidden="true"></span><span>' +
      r.label +
      '</span></button>',
  )
  .join('');
const surveyOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'g');
surveyOverlay.setAttribute('class', 'region-boundaries');
surveyOverlay.setAttribute('aria-hidden', 'true');
surveyOverlay.innerHTML =
  '<path d="M328 160L363 142 414 151 458 184 477 223 457 282 430 328 390 365 365 331 355 281Z"/><path d="M197 337L236 313 285 321 321 352 328 402 304 454 267 478 219 451 192 411Z"/><path d="M428 463L475 451 522 475 547 518 536 569 501 599 451 580 423 540Z"/>';
plane.querySelector('.wet-overlay').append(surveyOverlay);
// Labels stay at native screen resolution throughout camera movement.
const markers = plane.querySelector('.world-markers');
world.append(markers);
document.body.prepend(world);
const worldCredit = document.createElement('div');
worldCredit.id = 'world-credit';
worldCredit.hidden = true;
worldCredit.innerHTML =
  '<span id="raster-credit"></span><span class="habitat-legend"> · <i></i> Water <i></i> Reeds</span><button data-action="restore-hud" hidden>Restore interface</button>';
document.body.append(worldCredit);
let camera = { x: 0, y: 0, zoom: 1, tilt: 15 };
let painted = { ...camera },
  frame = 0,
  activeRegion = 0,
  hudHidden = false,
  hudFocus = null;
let previousResources = null;
const pointers = new Map();
let distance = 0,
  dragged = false;
const motionOff = () =>
  document.body.classList.contains('still') ||
  matchMedia('(prefers-reduced-motion: reduce)').matches;
function countryScale() {
  return Math.min(innerWidth / (13 * 250), innerHeight / (10.8 * 250));
}
function fitCountry() {
  camera.zoom = countryScale();
  camera.x = 3.5 * 250 * camera.zoom;
  camera.y = 1.7 * 250 * camera.zoom;
  if (innerHeight > innerWidth) {
    camera.x -= Math.min(180, innerWidth * 0.46);
    camera.y -= Math.min(155, innerHeight * 0.18);
    document.querySelector('.region-panel details')?.removeAttribute('open');
  }
  cameraUpdate();
}
function constrain(c) {
  const w = Math.max(0, Math.min(47 - 11.5, 75.5 - 47) * 250 * c.zoom - innerWidth / 2);
  const h = Math.max(0, Math.min(53.5 - 31.5, 31.5 - 11.5) * 250 * c.zoom - innerHeight / 2);
  c.x = Math.max(-w, Math.min(w, c.x));
  c.y = Math.max(-h, Math.min(h, c.y));
}
function cameraPaint() {
  constrain(painted);
  paintTiles(painted);
  plane.style.setProperty('--map-zoom', String(painted.zoom));
  markers.classList.toggle('distant', painted.zoom < 0.45);
  worldRegions.forEach(({ x, y }, i) => {
    const pin = markers.children[i];
    pin.style.left = Math.round(innerWidth / 2 + painted.x + (x - 500) * painted.zoom) + 'px';
    pin.style.top =
      Math.round(innerHeight / 2 + painted.y + (y / 966 - 0.5) * 750 * painted.zoom) + 'px';
  });
  plane.style.transform =
    'translate(-50%,-50%) translate(' +
    painted.x +
    'px,' +
    painted.y +
    'px) scale(' +
    painted.zoom +
    ')';
  plane.classList.toggle('distant', painted.zoom < 0.45);
  countryLine.style.opacity = String(Math.max(0, Math.min(1, (0.6 - painted.zoom) * 4)));
}
function cameraUpdate() {
  constrain(camera);
  if (motionOff() || world.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    painted = { ...camera };
    cameraPaint();
    return;
  }
  if (frame) return;
  let last = performance.now();
  const tick = (now) => {
    const a = 1 - Math.exp(-Math.min(50, now - last) / 44);
    last = now;
    let moving = false;
    for (const key of ['x', 'y', 'zoom', 'tilt']) {
      const d = camera[key] - painted[key];
      if (Math.abs(d) > 0.002) {
        painted[key] += d * a;
        moving = true;
      } else painted[key] = camera[key];
    }
    cameraPaint();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  frame = requestAnimationFrame(tick);
}
function resetCamera() {
  camera = { x: 0, y: 0, zoom: 1, tilt: 0 };
  cameraUpdate();
}
function zoomAt(amount, x = innerWidth / 2, y = innerHeight / 2) {
  const zoom = Math.max(countryScale() * 0.85, Math.min(4, camera.zoom * amount)),
    factor = zoom / camera.zoom;
  camera.x = x - innerWidth / 2 - (x - innerWidth / 2 - camera.x) * factor;
  camera.y = y - innerHeight / 2 - (y - innerHeight / 2 - camera.y) * factor;
  camera.zoom = zoom;
  cameraUpdate();
}
world.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    zoomAt(Math.exp(-e.deltaY * unit * 0.0015), e.clientX, e.clientY);
  },
  { passive: false },
);
world.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY });
  if (pointers.size === 1) {
    dragged = false;
    distance = 0;
  } else if (pointers.size === 2) {
    const [a, b] = pointers.values();
    distance = Math.hypot(a.x - b.x, a.y - b.y);
    dragged = true;
  }
});
world.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  if (pointers.size === 1 && !dragged && Math.hypot(p.x - p.ox, p.y - p.oy) < 5) return;
  dragged = true;
  if (!world.hasPointerCapture(e.pointerId)) world.setPointerCapture(e.pointerId);
  if (pointers.size === 2) {
    const [a, b] = pointers.values(),
      next = Math.hypot(a.x - b.x, a.y - b.y);
    if (distance > 0) zoomAt(next / distance, (a.x + b.x) / 2, (a.y + b.y) / 2);
    distance = next;
  } else {
    camera.x += dx;
    camera.y += dy;
    cameraUpdate();
  }
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
  document.addEventListener(name, (e) => {
    pointers.delete(e.pointerId);
    distance = 0;
  });
world.addEventListener(
  'click',
  (e) => {
    if (dragged && e.detail) {
      e.stopPropagation();
      e.preventDefault();
      dragged = false;
    }
  },
  true,
);
window.addEventListener('resize', cameraUpdate);
const transientEffects = new Set();
function playEffect(element, frames, options, remove = false) {
  const animation = element.animate(frames, options);
  transientEffects.add(animation);
  animation.finished
    .catch(() => {})
    .finally(() => {
      transientEffects.delete(animation);
      if (remove) element.remove();
    });
}
function surveyRegion(index) {
  if (motionOff() || painted.zoom < 0.45) return;
  const { x, y } = worldRegions[index];
  const sweep = document.createElementNS(ns, 'g');
  sweep.classList.add('pixel-survey');
  sweep.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  sweep.innerHTML =
    '<path class="survey-brackets" d="M-57-24v-18h19M38-42h19v18M57 24v18H38M-38 42h-19V24"/><path class="survey-beam" d="M-54 0H54"/><path class="survey-cross" d="M-8 0H8M0-8V8"/>';
  svg.append(sweep);
  playEffect(
    sweep,
    [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }],
    { duration: 1150 },
    true,
  );
  playEffect(
    sweep.querySelector('.survey-beam'),
    [{ transform: 'translateY(-39px)' }, { transform: 'translateY(39px)' }],
    { duration: 950, easing: 'steps(16,end)' },
  );
}
function pixelImpact(region, retreat) {
  const burst = document.createElementNS(ns, 'g');
  burst.style.transformBox = 'fill-box';
  burst.style.transformOrigin = 'center';
  burst.style.opacity = '0';
  const count = settings.quality === 'low' ? 8 : 32;
  for (let i = 0; i < count; i++) {
    const cell = document.createElementNS(ns, 'rect'),
      angle = i * 2.39996;
    const dx = Math.round(Math.cos(angle) * (18 + i * 2)),
      dy = Math.round(Math.sin(angle) * (14 + i * 1.3));
    cell.setAttribute('x', region.x + dx);
    cell.setAttribute('y', region.y + dy);
    cell.setAttribute('width', (i % 3) + 2);
    cell.setAttribute('height', (i % 3) + 2);
    cell.setAttribute('fill', retreat ? '#e8ad62' : i % 3 ? '#8ad5c7' : '#f6e6a7');
    burst.append(cell);
  }
  svg.append(burst);
  playEffect(
    burst,
    [
      { opacity: 0, scale: '.25' },
      { opacity: 1, offset: 0.28 },
      { opacity: 0, scale: '1.65' },
    ],
    { duration: 920, delay: 120, easing: 'steps(15,end)' },
    true,
  );
}
function commitFeedback(before, after) {
  if (motionOff()) return;
  const region = worldRegions[activeRegion];
  const deltas = [after[0] - before[0], after[2] - before[2]];
  pixelImpact(region, deltas[0] < 0);
  const count = settings.quality === 'low' ? 4 : innerWidth < 720 ? 12 : 24;
  const particles = getParticles(count);
  particles.forEach((dot, i) => {
    const angle = i * 2.39996,
      radius = 8 + i * 0.7;
    const dx = Math.cos(angle) * radius,
      dy = Math.sin(angle) * radius;
    dot.setAttribute('cx', region.x + dx);
    dot.setAttribute('cy', region.y + dy);
    dot.setAttribute('fill', deltas[i % 2] < 0 ? '#ebbc73' : '#b8dfcd');
    playEffect(
      dot,
      [
        { opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px)' },
      ],
      { duration: 780, delay: 220 + i * 7 },
    );
  });
  for (let wave = 0; wave < 3; wave++) {
    const ring = document.createElementNS(ns, 'circle');
    ring.setAttribute('cx', region.x);
    ring.setAttribute('cy', region.y);
    ring.setAttribute('r', 10);
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', deltas[wave % 2] < 0 ? '#efb758' : '#99ddd1');
    ring.setAttribute('stroke-width', '2');
    ring.setAttribute('stroke-dasharray', wave ? '3 5' : '7 3');
    ring.style.opacity = '0';
    svg.append(ring);
    playEffect(
      ring,
      [
        { r: '10', opacity: 0.9 },
        { r: '76', opacity: 0 },
      ],
      { duration: 850, delay: wave * 125, easing: 'ease-out' },
      true,
    );
  }
  const pin = world.querySelectorAll('.world-pin')[activeRegion];
  playEffect(pin, [{ outlineOffset: '2px' }, { outlineOffset: '10px' }, { outlineOffset: '2px' }], {
    duration: 500,
    delay: 150,
  });
  document.querySelectorAll('#hud .readout').forEach((el, i) => {
    const diff = after[i] - before[i];
    if (!diff) return;
    const flag = document.createElement('b');
    flag.className = 'index-change';
    flag.textContent = (diff > 0 ? '+' : '') + diff;
    el.append(flag);
    playEffect(
      flag,
      [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: 'translateY(-14px)' }],
      { duration: 700, delay: 300 },
      true,
    );
  });
}
function updateWorldStatus() {
  worldCredit.querySelector('.habitat-legend').hidden = rawImagery;
  document.querySelector('#raster-credit').textContent =
    'NASA MODIS · August 2004' + (rawImagery ? '' : ' · illustrative water and habitat');
}
// Each patch grows around its own centre, keeping disconnected marshes in place.
const svg = plane.querySelector('.wet-overlay');
const ns = svg.namespaceURI;
// Reuse the existing illustrative flow traces. The satellite layer is unchanged.
const current = svg.querySelector('.ripples');
for (const layer of ['channel-bank', 'channel-body', 'channel-light']) {
  const trace = current.cloneNode();
  trace.setAttribute('class', layer);
  trace.removeAttribute('stroke-dasharray');
  svg.insertBefore(trace, current);
}
const particlePool = [];
function getParticles(count) {
  for (const dot of particlePool) for (const animation of dot.getAnimations()) animation.cancel();
  while (particlePool.length < count) {
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('r', '1.8');
    dot.setAttribute('opacity', '0');
    svg.append(dot);
    particlePool.push(dot);
  }
  return particlePool.slice(0, count);
}
svg.insertAdjacentHTML(
  'afterbegin',
  '<defs><linearGradient id="water-depth" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#235d68" stop-opacity=".82"/><stop offset=".48" stop-color="#398f99" stop-opacity=".9"/><stop offset="1" stop-color="#72b6ad" stop-opacity=".82"/></linearGradient><pattern id="dry-cracks" width="30" height="26" patternUnits="userSpaceOnUse"><rect width="30" height="26" fill="#ad8c59" fill-opacity=".55"/><path d="M0 8l12 3 6-11m-6 11 3 9 15 4m-15-4-15 5m18-25 8 12 4-2" fill="none" stroke="#79613b" stroke-opacity=".45" stroke-width=".8"/></pattern><pattern id="reed-hatch" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="9" height="8" fill="#788e46" fill-opacity=".72"/><path d="M2 6l1-4m0 4 2-3m2 4 1-2" fill="none" stroke="#c1c88b" stroke-width=".85"/></pattern><pattern id="pool-lines" width="28" height="18" patternUnits="userSpaceOnUse"><rect width="28" height="18" fill="url(#water-depth)"/><path d="M-5 8q7-4 14 0t14 0m-18 8q5-2 10 0" stroke="#cce8df" fill="none" stroke-width="1.25" stroke-opacity=".62"/><path d="M20 3h4" stroke="#e4f1df" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".72"/></pattern></defs>',
);
function shoreline(outline) {
  const n = outline.match(/-?\d+(?:\.\d+)?/g).map(Number),
    pts = [];
  for (let i = 0; i < n.length; i += 2) {
    const x = n[i],
      y = n[i + 1],
      dx = n[(i + 2) % n.length] - x,
      dy = n[(i + 3) % n.length] - y;
    const length = Math.hypot(dx, dy),
      steps = Math.ceil(length / 2);
    for (let k = 0; k < steps; k++) {
      const f = k / steps,
        u = x + dx * f,
        v = y + dy * f;
      const offset =
        (3.6 * Math.sin(u * 0.13 + v * 0.11 + 2 * Math.cos(v * 0.08 - u * 0.05)) +
          2.3 * Math.cos(v * 0.41 - u * 0.33 + Math.sin(u * 0.21)) +
          1.6 * Math.sin(u * 2.13 + v * 1.4)) /
        length;
      pts.push([x + dx * f - dy * offset, y + dy * f + dx * offset]);
    }
  }
  const mid = (a, b) => a.map((v, i) => ((v + b[i]) / 2).toFixed(1)).join(' ');
  return (
    'M' +
    mid(pts.at(-1), pts[0]) +
    pts
      .map(
        (a, i) =>
          'Q' + a.map((v) => v.toFixed(1)).join(' ') + ' ' + mid(a, pts[(i + 1) % pts.length]),
      )
      .join('') +
    'Z'
  );
}
for (const layer of ['water', 'reeds']) {
  const old = svg.querySelector('.' + layer);
  if (layer === 'water') {
    const dry = old.cloneNode(true);
    dry.setAttribute('class', 'dry-ground');
    dry.setAttribute('fill', 'url(#dry-cracks)');
    svg.insertBefore(dry, old);
  }
  for (const outline of old.getAttribute('d').match(/M[^M]+/g)) {
    const patch = document.createElementNS(ns, 'path');
    patch.setAttribute('class', layer + ' patch');
    patch.setAttribute('d', shoreline(outline));
    // A stationary, porous margin lets the underlying raster show between pools.
    // Build once per patch. Only the fine surface pattern moves with the wind.
    const id = 'bank-' + svg.querySelectorAll('.patch').length;
    const mask = document.createElementNS(ns, 'mask');
    mask.id = id;
    const bank = patch.cloneNode();
    bank.removeAttribute('class');
    bank.setAttribute('fill', 'white');
    mask.append(bank);
    for (const [width, alpha] of [
      [12, 0.24],
      [6, 0.4],
      [3, 0.65],
    ]) {
      const rim = bank.cloneNode();
      rim.setAttribute('fill', 'none');
      rim.setAttribute('stroke', 'black');
      rim.setAttribute('stroke-width', width);
      rim.setAttribute('opacity', alpha);
      mask.append(rim);
    }
    svg.querySelector('defs').append(mask);
    patch.setAttribute('mask', 'url(#' + id + ')');
    svg.insertBefore(patch, old);
  }
  old.remove();
}
svg.insertAdjacentHTML(
  'beforeend',
  '<g class="settlement" fill="#dcc99c" stroke="#504633" stroke-width="1">' +
    [0, 1, 2, 3, 4, 5]
      .map(
        (n) =>
          '<path transform="translate(' +
          (475 + n * 5) +
          ' ' +
          (522 + Math.sin(n) * 5) +
          ')" d="M-3 0q1-5 5-4l2 4z"/>',
      )
      .join('') +
    '</g><g class="marsh-birds" fill="none" stroke="#f2ebcd" stroke-width="1.5"><path d="M385 268q4-2 6 2q1-4 5-5m2 10q4-2 6 2q1-4 5-5"/></g>',
);
function habitatScale(values, layer) {
  const strength = layer === 'reeds' ? Math.min(values[2], values[0] * 0.6 + 40) : values[0];
  return 0.15 + (strength / 100) * 1.14;
}
const forecastLayer = document.createElementNS(ns, 'g');
forecastLayer.classList.add('habitat-forecast');
svg.append(forecastLayer);
function showHabitatForecast(before, after) {
  forecastLayer.replaceChildren();
  if (!after) return;
  for (const layer of ['water', 'reeds']) {
    const current = habitatScale(before, layer),
      next = habitatScale(after, layer);
    if (current === next) continue;
    for (const patch of svg.querySelectorAll('.patch.' + layer)) {
      const outline = document.createElementNS(ns, 'path');
      outline.setAttribute('d', patch.getAttribute('d'));
      outline.classList.add(next < current ? 'retreat' : 'advance');
      outline.style.transform = 'scale(' + next + ')';
      forecastLayer.append(outline);
    }
  }
}
function drawHabitat(values) {
  svg.querySelector('.dry-ground')?.setAttribute('opacity', String((100 - values[0]) / 100));
  [...svg.querySelectorAll('.settlement path')].forEach(
    (house, i) => (house.style.display = i < Math.ceil(values[3] / 17) ? '' : 'none'),
  );
  svg.querySelector('.marsh-birds').style.display = values[2] >= 45 ? '' : 'none';
  for (const layer of ['water', 'reeds']) {
    const growth = habitatScale(values, layer) * (layer === 'water' ? 1.24 : 1);
    for (const patch of svg.querySelectorAll('.' + layer))
      patch.style.transform = 'scale(' + growth + ')';
  }
}
function syncWorld(open, resources) {
  world.hidden = !open;
  worldCredit.hidden = !open;
  document.body.classList.toggle('world-mode', open);
  if (!open) {
    cancelAnimationFrame(frame);
    frame = 0;
    pointers.clear();
    for (const effect of transientEffects) effect.cancel();
    return;
  }
  updateWorldStatus();
  if (!previousResources || resources.some((n, i) => n !== previousResources[i])) {
    previousResources = [...resources];
    drawHabitat(resources);
    plane.style.setProperty('--water-alpha', 0.12 + (0.28 * resources[0]) / 100);
    plane.style.setProperty('--reed-alpha', 0.06 + (0.28 * resources[2]) / 100);
    markers.style.setProperty('--community-alpha', 0.35 + (0.6 * resources[3]) / 100);
  }
  world
    .querySelectorAll('.world-pin')
    .forEach((el, i) => el.setAttribute('aria-pressed', String(i === activeRegion)));
  surveyOverlay.classList.remove('region-active-0', 'region-active-1', 'region-active-2');
  surveyOverlay.classList.add('region-active-' + activeRegion);
  cameraUpdate();
  applyHud();
}
function applyHud() {
  const hud = document.querySelector('#hud');
  if (!hud) return;
  hud.hidden = hudHidden;
  if (hudHidden) stopSpeaker();

  markers.hidden = hudHidden || world.classList.contains('fallback');
  worldCredit.querySelector('button').hidden = !hudHidden;
}
function toggleHud() {
  if (world.hidden) return;
  const focused = document.activeElement;
  if (!hudHidden) hudFocus = focused?.dataset.action;
  hudHidden = !hudHidden;
  applyHud();
  (hudHidden
    ? worldCredit.querySelector('button')
    : document.querySelector('[data-action="' + (hudFocus || 'hide-hud') + '"]') ||
      document.querySelector('[data-action="hide-hud"]')
  )?.focus();
}
document.addEventListener('keydown', (e) => {
  if (
    world.hidden ||
    document.querySelector('dialog').open ||
    e.repeat ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')
  )
    return;
  if (e.key === '/' || (e.key === 'Escape' && hudHidden)) {
    e.preventDefault();
    toggleHud();
    return;
  }
  if (e.key === '+' || e.key === '=') {
    zoomAt(1.25);
    e.preventDefault();
  }
  if (e.key === '-') {
    zoomAt(0.8);
    e.preventDefault();
  }
  const pan = { ArrowLeft: [65, 0], ArrowRight: [-65, 0], ArrowUp: [0, 65], ArrowDown: [0, -65] }[
    e.key
  ];
  if (pan && !e.target.closest('.field-report')) {
    camera.x += pan[0];
    camera.y += pan[1];
    cameraUpdate();
    e.preventDefault();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    pointers.clear();
  } else if (!world.hidden) cameraUpdate();
});

// Pattern motion stays in geographic space, including while the camera moves.
let environmentFrame = 0,
  environmentTime = 0,
  environmentLast = 0;
const waterPattern = svg.querySelector('#pool-lines'),
  reedPattern = svg.querySelector('#reed-hatch');
function texturePatch(pattern, width, height, count, reed) {
  pattern.setAttribute('width', width);
  pattern.setAttribute('height', height);
  const ground = pattern.querySelector('rect');
  ground.setAttribute('width', width);
  ground.setAttribute('height', height);
  ground.setAttribute('fill', reed ? '#46572a' : '#185458');
  pattern.querySelector('path').remove();
  let seed = reed ? 7109 : 3023;
  for (let j = 0; j < 115; j++) {
    const tuft = document.createElementNS(ns, 'ellipse');
    const x = (j * 43.51) % width,
      y = (j * j * 17.29) % height;
    for (const [key, value] of Object.entries({
      cx: x,
      cy: y,
      rx: 2 + (j % 11),
      ry: reed ? 2 + (j % 6) : 1 + (j % 3),
      opacity: 0.18,
      fill: j % 3 ? (reed ? '#b9bc62' : '#68bbb3') : '#102b24',
    }))
      tuft.setAttribute(key, value);
    pattern.append(tuft);
  }
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * width),
      y = Math.floor(random() * height);
    const mark = document.createElementNS(ns, 'path');
    const size = Math.floor(random() * 7) + 2;
    mark.setAttribute(
      'd',
      reed
        ? `M${x} ${y}q1 -3 ${size / 2} -${size}m-2 ${size} 5 -2`
        : `M${x} ${y}q${size} -2 ${size * 2} 0`,
    );
    mark.setAttribute('fill', 'none');
    mark.setAttribute('stroke', reed ? '#c4ce97' : '#adced0');
    mark.setAttribute('stroke-opacity', String(0.12 + random() * 0.41));
    mark.setAttribute('stroke-width', '.8');
    pattern.append(mark);
  }
}
texturePatch(waterPattern, 112, 80, 44, false);
texturePatch(reedPattern, 128, 96, 105, true);

function animateEnvironment(now) {
  environmentFrame = 0;
  if (world.hidden || document.hidden || motionOff()) return;
  const dt = Math.min(50, now - (environmentLast || now));
  environmentLast = now;
  environmentTime += dt;
  const t = environmentTime / 1000;
  waterPattern.setAttribute(
    'patternTransform',
    'translate(' + ((t * 3) % 112) + ' ' + Math.sin(t * 0.7) * 1.4 + ')',
  );
  reedPattern.setAttribute('patternTransform', 'skewX(' + Math.sin(t * 1.6) * 4 + ')');
  if (settings.quality !== 'low' && painted.zoom > 0.4) {
    svg
      .querySelector('.marsh-birds')
      .setAttribute(
        'transform',
        'translate(' + Math.sin(t * 0.17) * 18 + ' ' + Math.cos(t * 0.23) * 7 + ')',
      );
  }
  environmentFrame = requestAnimationFrame(animateEnvironment);
}
function resumeEnvironment() {
  environmentLast = 0;
  if (!environmentFrame && !world.hidden && !document.hidden && !motionOff())
    environmentFrame = requestAnimationFrame(animateEnvironment);
}
new MutationObserver(resumeEnvironment).observe(world, {
  attributes: true,
  attributeFilter: ['hidden'],
});
new MutationObserver(resumeEnvironment).observe(document.body, {
  attributes: true,
  attributeFilter: ['class'],
});
document.addEventListener('visibilitychange', resumeEnvironment);
world.addEventListener('pointermove', (e) => {
  if (pointers.size || painted.zoom < 0.4 || motionOff()) return;
  const r = plane.getBoundingClientRect(),
    x = ((e.clientX - r.x) / r.width) * 1000,
    y = ((e.clientY - r.y) / r.height) * 966;
  for (const patch of svg.querySelectorAll('.water.patch,.reeds.patch')) {
    const box = patch.getBBox();
    patch.classList.toggle(
      'water-hover',
      x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height,
    );
  }
});
world.addEventListener('pointerleave', () =>
  svg.querySelectorAll('.water-hover').forEach((p) => p.classList.remove('water-hover')),
);
world.addEventListener('click', (e) => {
  if (e.target.closest('button') || dragged || motionOff() || painted.zoom < 0.4) return;
  const r = plane.getBoundingClientRect(),
    x = ((e.clientX - r.x) / r.width) * 1000,
    y = ((e.clientY - r.y) / r.height) * 966;
  const ring = document.createElementNS(ns, 'circle');
  ring.setAttribute('cx', x);
  ring.setAttribute('cy', y);
  ring.setAttribute('r', 4);
  ring.setAttribute('fill', 'none');
  ring.setAttribute('stroke', '#e4e6bd');
  ring.setAttribute('stroke-width', '1');
  svg.append(ring);
  playEffect(
    ring,
    [
      { r: '4', opacity: 0.85 },
      { r: '24', opacity: 0 },
    ],
    { duration: 850 },
    true,
  );
});

const bayerOrder = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const seasonMasks = Array.from({ length: 16 }, (_, step) => {
  const squares = bayerOrder
    .map((rank, i) =>
      rank >= step
        ? '<rect x="' + (i % 4) + '" y="' + Math.floor(i / 4) + '" width="1" height="1"/>'
        : '',
    )
    .join('');
  return (
    'url("data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4" fill="#9d8046" fill-opacity=".32">' +
        squares +
        '</svg>',
    ) +
    '")'
  );
});
function seasonTransition() {
  if (motionOff()) return;
  const veil = document.createElement('div');
  veil.className = 'season-veil';
  world.append(veil);
  playEffect(
    veil,
    seasonMasks.map((backgroundImage) => ({ backgroundImage, opacity: 1, easing: 'steps(1,end)' })),
    { duration: 540 },
    true,
  );
}
