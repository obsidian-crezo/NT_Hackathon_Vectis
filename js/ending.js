// The film uses elapsed seconds for camera, dissolves, type and dust.
const filmCues = [
  [0, 'The final season'],
  [3, 'This place was never imaginary.'],
  [7, 'Mesopotamian Marshes', 'Southern Iraq'],
  [
    11,
    'In the 1990s, Saddam Hussein’s government deliberately drained large areas of the marshes.',
  ],
  [16, 'Communities were displaced. Habitats were devastated.', 'Reflooding followed after 2003.'],
  [20, 'The headlines ended.', 'The consequences didn’t.'],
];
const plates = [
  ['1972.png', '1–2 August 1972 · Landsat 1 MSS · USGS EROS'],
  ['2002.jpg', '5 February 2002 · NASA Earth Observatory · Simmon & Allen'],
  ['2007.jpg', '8 February 2007 · NASA Earth Observatory · Simmon & Allen'],
];
let filmAssets,
  filmActive = false;
function prepareFilm() {
  if (filmAssets) return;
  const images = plates.map(([file]) => {
    const img = new Image();
    img.alt = '';
    img.src = 'assets/images/marshes-' + file;
    img.onerror = () => (img.hidden = true);
    return img;
  });
  filmAssets = {
    images,
    tracks: ['speech', 'score'].map((id) => new Audio('assets/voices/ending-' + id + '.mp3')),
  };
}
// Rasterise the local serif at a fixed pixel grid. Keep equivalent text in the heading.
function engravedLine(line) {
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  const font = '700 27px Cinzel, serif';
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(line.toUpperCase()).width) + 6;
  canvas.height = 36;
  ctx.font = font;
  ctx.fillStyle = '#f6e8c9';
  ctx.fillText(line.toUpperCase(), 3, 28);
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}
function playFinalFilm() {
  if (filmActive) return;
  prepareFilm();
  stopSpeaker();
  actionAudio?.pause();
  filmActive = true;
  syncMusic();
  const { images, tracks } = filmAssets;
  const root = document.createElement('div');
  root.className = 'last-film';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'The final season');
  root.innerHTML = `<div class="frames"></div><div class="film-shade"></div>
 <canvas class="dust" aria-hidden="true"></canvas>
 <div class="film-title"><small></small><h2 aria-live="polite"></h2></div>
 <aside hidden><h3>Transcript</h3>${filmCues.map(([s, ...lines]) => `<p><b>00:${String(s).padStart(2, '0')}</b> ${lines.join(' ')}</p>`).join('')}</aside>
 <footer><div class="plate-note"></div><div class="film-track"><i></i></div>
 <div class="film-controls">${['Pause', 'Replay', 'Transcript', 'Mute', 'Reduce motion', 'Skip', 'Continue'].map((l, i) => `<button data-film="${i}">${l}</button>`).join('')}</div></footer>`;
  const find = (s) => root.querySelector(s);
  find('.frames').append(...images);
  const [pause, replay, script, mute, reduce, skip, next] = root.querySelectorAll('button');
  const hud = app.querySelector('#hud'),
    transcript = find('aside'),
    title = find('h2');
  const dust = find('canvas'),
    ctx = dust.getContext('2d');
  dust.width = 480;
  dust.height = 270;
  if (!hud) root.classList.add('film-replay');
  root.setAttribute('aria-modal', 'true');
  root.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key === 'Tab') {
      const keys = [...root.querySelectorAll('button:not([hidden])')];
      if (event.shiftKey && event.target === keys[0]) {
        event.preventDefault();
        keys.at(-1).focus();
      } else if (!event.shiftKey && event.target === keys.at(-1)) {
        event.preventDefault();
        keys[0].focus();
      }
    }
  });
  document.body.append(root);
  app.inert = true;
  world.inert = true;
  let t = 0,
    start = performance.now(),
    paused = false,
    still = motionOff(),
    muted = !settings.sound,
    frame,
    cue = -1;
  const [speech, score] = tracks;
  let followSpeech = false;
  let playbackId = 0;
  function releaseNarration() {
    followSpeech = false;
    speech.pause();
    start = performance.now() - t * 1000;
  }
  function audio() {
    const id = ++playbackId;
    start = performance.now() - t * 1000;
    followSpeech = !paused && !muted && settings.voices && settings.volume > 0 && t < 25;
    tracks.forEach((track, i) => {
      track.volume = (settings.volume / 100) * (i ? 0.64 : 1);
      if (
        document.hidden ||
        paused ||
        t >= 25 ||
        muted ||
        !settings.volume ||
        !(i ? settings.music : settings.voices)
      ) {
        track.pause();
        return;
      }
      if (track === score && followSpeech && t === 0) {
        score.pause();
        return;
      }
      track.currentTime = t;
      track.play().catch(() => {
        if (id === playbackId && track === speech) releaseNarration();
      });
    });
  }
  function paint() {
    const index = filmCues.findLastIndex(([s]) => s <= t);
    const [at, ...lines] = filmCues[index],
      age = t - at;
    const p = t < 3 ? -1 : t < 11 ? 0 : t < 16 ? 1 : 2;
    const ramp = (x) => Math.max(0, Math.min(1, x / 0.65));
    if (index !== cue) {
      cue = index;
      find('small').textContent = [
        'VIII',
        'The landscape',
        'The landscape',
        'State drainage',
        'Partial recovery',
        'After the Headlines',
      ][index];
      title.className = [0, 2, 5].includes(index) ? 'engraved' : '';
      title.setAttribute('aria-label', lines.join(' '));
      title.replaceChildren(
        ...lines.map((line) => {
          const span = document.createElement('span');
          if (title.className) span.append(engravedLine(line));
          else span.textContent = line;
          return span;
        }),
      );
    }
    const end = filmCues[index + 1]?.[0] ?? 27;
    Array.from(title.children).forEach((span, i) => {
      span.style.opacity = still ? 1 : Math.min(index === 0 ? 1 : ramp(age - i * 0.29), ramp(end - t));
    });
    const note =
      p < 0
        ? 'Campaign simulation · August 2004 base · NASA GIBS'
        : plates[p][1] +
          (images[p].complete && !images[p].naturalWidth ? ' · Image unavailable' : '');
    if (find('.plate-note').textContent !== note) find('.plate-note').textContent = note;
    const edge = t - [0, 3, 11, 16][p + 1];
    find('.frames').style.opacity = t < 3 ? 0 : still ? 1 : ramp(t - 3);
    images.forEach((img, j) => {
      const outgoing = !still && j === p - 1 && edge < 0.65 && images[p]?.naturalWidth;
      img.style.display = j === p || outgoing ? 'block' : 'none';
      img.style.opacity = still || outgoing || p === 0 ? 1 : ramp(edge);
      if (j === p)
        img.style.transform = still
          ? 'none'
          : 'scale(' + (1.02 + (0.07 * (t - [3, 11, 16][p])) / [8, 5, 9][p]) + ')';
    });
    if (hud) {
      hud.style.opacity = still ? 0 : 1 - ramp(t);
      hud.style.transform = still ? 'none' : 'scale(' + (1 - 0.055 * ramp(t)) + ')';
    }
    find('.film-shade').style.backgroundColor =
      'rgba(9,17,13,' +
      (p < 0
        ? 0.38 + 0.56 * ramp(t - 2.32)
        : 0.24 + 0.46 * (1 - (still ? 1 : ramp(edge))) + 0.38 * ramp(t - 20)) +
      ')';
    ctx.clearRect(0, 0, 480, 270);
    if (!still) {
      ctx.fillStyle = '#e1c59275';
      for (let j = 1; j < 65; j++)
        ctx.fillRect(
          Math.floor((j * 113 + t * 1.3) % 480),
          Math.floor((j * 197 - t * (1 + (j % 4)) + 270) % 270),
          1,
          1,
        );
      if (p >= 0 && edge >= 0 && edge < 0.65) {
        ctx.fillStyle = '#141a1638';
        for (let y = 0; y < 270; y += 5)
          for (let x = 0; x < 480; x += 5)
            if (Math.sin(x * 43 + y * 37) * 0.5 + 0.5 > ramp(edge)) ctx.fillRect(x, y, 5, 5);
      }
    }
    find('.film-track i').style.width = t * 4 + '%';
    pause.textContent = paused ? 'Resume' : 'Pause';
    mute.textContent = muted ? 'Unmute' : 'Mute';
    reduce.textContent = still ? 'Enable motion' : 'Reduce motion';
    next.hidden = t < 25;
    skip.hidden = pause.hidden = !next.hidden;
  }
  function tick(now) {
    // Keep the pictures on the narrator's clock, including during buffering.
    // Hold the opening title until narration starts. If playback fails,
    // finish silently and prevent a late voice from starting on another slide.
    if (followSpeech && (speech.error || speech.ended || now - start - t * 1000 > 12000)) {
      releaseNarration();
    }
    if (followSpeech) {
      const previous = t;
      t = Math.min(25, speech.currentTime);
      if (previous === 0 && t > 0 && settings.music) {
        score.currentTime = t;
        score.play().catch(() => {});
      }
      if (speech.currentTime > previous) start = now - t * 1000;
      if (!score.paused && Math.abs(score.currentTime - t) > 0.25) {
        score.currentTime = t;
      }
    } else {
      t = Math.min(25, Math.max(t, (now - start) / 1000));
    }
    paint();
    if (t < 25) frame = requestAnimationFrame(tick);
    else {
      audio();
      if (transcript.hidden) next.focus();
    }
  }
  function setTime(seconds, hold) {
    cancelAnimationFrame(frame);
    paused = hold;
    t = seconds;
    paint();
    audio();
    if (!hold && t < 25) frame = requestAnimationFrame(tick);
  }
  function closeScript() {
    transcript.hidden = true;
    find('.film-title').hidden = false;
    script.textContent = 'Transcript';
  }
  pause.onclick = () => {
    closeScript();
    setTime(t, !paused);
  };
  const finishFilm = () => {
    cancelAnimationFrame(frame);
    playbackId++;
    tracks.forEach((a) => a.pause());
    document.removeEventListener('visibilitychange', hide);
    root.remove();
    app.inert = world.inert = false;
    filmActive = false;
    run.filmSeen = true;
    save();
    render();
    window.scrollTo(0, 0);
  };
  skip.onclick = finishFilm;
  replay.onclick = () => {
    closeScript();
    setTime(0, false);
    pause.focus();
  };
  script.onclick = () => {
    transcript.hidden = !transcript.hidden;
    find('.film-title').hidden = !transcript.hidden;
    script.textContent = transcript.hidden ? 'Transcript' : 'Close transcript';
    if (!transcript.hidden) {
      setTime(t, true);
      transcript.tabIndex = 0;
      transcript.focus();
    }
  };
  mute.onclick = () => {
    muted = !muted;
    audio();
    paint();
  };
  reduce.onclick = () => {
    still = !still;
    paint();
  };
  const hide = () => {
    if (document.hidden && t < 25) setTime(t, true);
  };
  document.addEventListener('visibilitychange', hide);
  next.onclick = finishFilm;
  setTime(0, false);
  pause.focus({ preventScroll: true });
}

const historyLinks = [
  'https://eros.usgs.gov/earthshots/mesopotamian-marshes-iraq',
  'https://science.nasa.gov/earth/earth-observatory/reclaiming-mesopotamias-marshes-38409/',
  'https://iraq.un.org/en/308406-mesopotamian-marshes-world-heritage-brink',
  'https://whc.unesco.org/en/decisions/8575/',
];
const archiveEvents = [
  [
    '1972',
    'Landsat recorded an extensive wetland across the Hammar, Central and Hawizeh marshes.',
    0,
  ],
  [
    '1990s',
    'Saddam Hussein’s government deliberately drained wetlands in part to punish Marsh Arabs after uprisings. Habitat was lost and families were displaced.',
    1,
  ],
  ['2002', 'NASA’s February image shows extensive dry areas before reflooding.', 1],
  [
    'After 2003',
    'Residents breached banks to bring water back. Reopening channels was only a beginning.',
    1,
  ],
  [
    '2007',
    'Satellite imagery showed water returning to parts of the marshes. A photograph cannot tell us which families could return.',
    1,
  ],
  [
    '2024–26',
    'Unreliable flows still threaten habitat. Fishers and buffalo herders face shortages of fresh water.',
    2,
  ],
];

// One record per completed campaign. Only the two existing save phases persist.
const reportNames = ['Water', 'Budget', 'Habitat', 'Wellbeing'];
const chapters = ['Legacy', 'Decisions', 'History', 'After the Headlines'];
const inks = ['#91d8e5', '#f3c274', '#bad88d', '#ffa993'];
const strokes = ['', '9 5', '3 4', '12 4 2 4'];
function analyseCampaign(state) {
  const { history, rules } = state;
  const { rows, metrics } = campaignLedger(history, rules ?? 1);
  const turns = history.map(({ choice, after }, i) => {
    const delta = after.map((v, k) => v - rows[i][k]);
    const hi = Math.max(...delta),
      lo = Math.min(...delta);
    const list = (n) => reportNames.filter((_, k) => delta[k] === n).join(' and ');
    return {
      i,
      delta,
      label: campaign[i].choices[choice].label,
      spread: hi > 0 && lo < 0 ? hi - lo : 0,
      exchange:
        hi > 0 && lo < 0
          ? list(hi) + ' ' + sign(hi) + ' · ' + list(lo) + ' ' + sign(lo)
          : 'No simultaneous gain and loss',
    };
  });
  const pivot = turns.reduce((a, b) => (b.spread > a.spread ? b : a));
  const find = (key, op) => {
    const v = op(...metrics.filter((m) => m.target !== null).map((m) => m[key]));
    return [
      reportNames
        .filter((_, i) => metrics[i].target !== null && metrics[i][key] === v)
        .join(' and '),
      v,
    ];
  };
  const [best, gain] = find('change', Math.max),
    [weak, gap] = find('gap', Math.min);
  const summary =
    (gain > 0
      ? 'Largest gain · ' + best + ' ' + sign(gain) + '. '
      : gain === 0
        ? best + ' held steady. No recovery index rose. '
        : 'All recovery indices fell. ') +
    (gap < 0
      ? weak + ' finished ' + -gap + ' below target.'
      : weak + ' finished ' + (gap ? 'closest to target, ' + gap + ' above it.' : 'on target.'));
  return { rows, metrics, turns, pivot, summary };
}
function seasonName(i) {
  return 'Season ' + (i + 1) + ' · ' + campaign[i].season + ' ' + campaign[i].year;
}
function recordTable(head, rows) {
  return (
    '<table><thead><tr>' +
    head.map((t) => '<th scope="col">' + t + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows
      .map(
        ([h, ...values]) =>
          '<tr><th scope="row">' +
          h +
          '</th>' +
          values.map((v) => '<td>' + v + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
  );
}
function plot(rows) {
  const lines = reportNames
    .map(
      (name, k) =>
        `<polyline stroke="${inks[k]}" stroke-dasharray="${strokes[k] || 'none'}" points="${rows.map((r, i) => i * 80 + ',' + (200 - 2 * r[k])).join(' ')}"/>`,
    )
    .join('');
  return `<div class="plot-key">${reportNames.map((n, i) => `<button data-line="${i}" aria-pressed="true" style="--ink:${inks[i]}"><svg width="22" height="8" aria-hidden="true"><path d="M0 4H22" stroke="currentColor" stroke-width="3" stroke-dasharray="${strokes[i] || 'none'}"/></svg>${n}</button>`).join('')}</div>
 <div class="plot" aria-hidden="true"><svg viewBox="0 0 640 200" preserveAspectRatio="none">
 ${[0, 50, 100, 150, 200].map((y) => `<path d="M0 ${y}h640" stroke="#eee4c635"/>`).join('')}
 <path stroke="#d8bb80" stroke-dasharray="2 5" d="M0 ${200 - 2 * recoveryTarget}h640"/>${lines}<g class="probe"></g></svg>
 ${[100, 75, 50, 25, 0].map((n) => `<span style="top:${100 - n}%">${n}</span>`).join('')}
 ${rows.map((_, i) => `<b style="left:${i * 12.5}%">${i || 'Start'}</b>`).join('')}</div>
 <label class="scrub">Season<input aria-label="Inspect season" type="range" min="1" max="8"></label>
 <details><summary>All season values</summary>${recordTable(
   ['Season', ...reportNames],
   rows.map((r, i) => [i || 'Start', ...r]),
 )}</details>`;
}
function campaignDesk(state) {
  const data = analyseCampaign(state),
    { metrics, rows, pivot, turns, summary } = data;
  const { history, rules } = state;
  const title = ending(state.resources, rules ?? 1);
  let chapter = state.phase === 'outcome' ? 0 : (state.chapter ?? 0);
  if (!Number.isInteger(chapter) || chapter < 0 || chapter > 3) chapter = 0;
  let i = pivot.i,
    date = 1,
    lens = 0;
  const gold = (t) => `<span class="cut-type">${t}</span>`;
  const labels = (items, key, active) =>
    items
      .map((n, j) => `<button data-${key}="${j}" aria-pressed="${j === active}">${n}</button>`)
      .join('');
  const seasonPicker = () =>
    `<div class="seasons" role="group" aria-label="Campaign season">${labels(
      turns.map((t) => '0' + (t.i + 1)),
      'turn',
      i,
    )}</div>`;
  const frame = (j) =>
    `<figure><img src="assets/images/marshes-${plates[j][0]}" alt="Mesopotamian Marshes, ${j ? 'natural colour' : 'false colour'}"><figcaption>${plates[j][1]}</figcaption></figure>`;
  const legacy =
    () => `<section class="legacy"><div class="horizon"><div><small>Eight seasons in office</small><h2>${gold(title)}</h2><p>${summary}</p></div></div>
 <div class="totals">${metrics.map((m, k) => `<section style="--ink:${inks[k]}"><small>${resourceGlyph(k)} ${reportNames[k]}</small><div><strong data-score="${k}">${m.value}</strong> <b>${sign(m.change)}</b></div>Start ${m.start} · ${m.gap === null ? 'No target' : 'Gap ' + sign(m.gap)}</section>`).join('')}</div>
 <div class="deck"><section><h3>${gold('Seasonal trends')}</h3><small>Index / 100 · Recovery target ${recoveryTarget} excludes budget</small>${plot(rows)}</section>
 <aside><small>${pivot.spread ? 'Largest trade-off · S' + (pivot.i + 1) : 'Eight seasons'}</small><p>${pivot.exchange}</p><div class="selected" aria-live="polite"></div><button data-go="1">View decision record ›</button> <button data-go="2">History ›</button></aside></div></section>`;
  const decisions =
    () => `<small>Field office / orders</small><h2>${gold('Your decisions')}</h2>${seasonPicker()}<div class="selected" aria-live="polite"></div>
 <details><summary>Complete ledger · eight orders</summary>${recordTable(
   ['Order', ...reportNames],
   turns.map((t) => [t.i + 1 + ' · ' + t.label, ...rows[t.i + 1]]),
 )}</details><button data-go="2">Compare with history ›</button>`;
  const past =
    () => `<h2>${gold('The historical record')}</h2><div class="lenses">${labels(['Water & habitat', 'Communities & livelihoods', 'Recovery'], 'lens', lens)}</div>
 <div class="deck"><section><small>Fictional administrator · select season</small>${seasonPicker()}<div class="selected" aria-live="polite"></div><details><summary>Illustrated field map</summary>${map()}</details></section>
 <section><small>Southern Iraq · independent dates</small><div class="dates">${labels(
   archiveEvents.map((e) => e[0]),
   'date',
   date,
 )}</div><div class="archive-view" aria-live="polite"></div></section></div>
 <details class="compare-plates"><summary>Compare NASA photographs · not spatially aligned</summary><p>Drag across the photographs or use the slider. Each image keeps its own frame.</p><div class="plates">${frame(1) + frame(2)}</div><label>Divider<input type="range" min="25" max="75" value="50" aria-label="Photo divider"></label><button data-even>Equal side-by-side view</button></details>
 <button data-go="3">After the Headlines ›</button>`;
  const close =
    () => `<section class="farewell"><small>The Marshes Remember — After the Headlines</small><h2>${gold('History has already happened.')}<br>${gold('Recovery is still being written.')}</h2>
 <p>${['Hassan · “The boat made it home. Tomorrow we take the same route again.”', 'Mariam · “Keep the names on that list. Some families are still waiting.”', 'Omar · “Leave the map here. The next crew needs to know where we stopped.”'][['A foundation for recovery', 'A fragile recovery', 'Unfinished work'].indexOf(title)]}</p>
 <h3>${gold('The headlines ended.')} ${gold('The consequences didn’t.')}</h3>
 <p>Unreliable flows threaten the wetlands. Fishers and buffalo herders still face water shortages. <a href="${historyLinks[2]}">UN Iraq</a> · <a href="${historyLinks[3]}">UNESCO</a></p>
 <p>For the families who depend on these waters, recovery is still a daily decision. We made this game for After the Headlines to bring those decisions back into view.</p>
 <div class="nav"><a href="classroom.html">Classroom guide</a><a href="classroom.html#post">Learning check</a>${button('Share this lesson', 'share-lesson')}${button('Explore history', 'archive')}${button('Restoration laboratory', 'lab', 'primary')}${button('Replay', 'replay')}${button('Main menu', 'menu')}</div><p class="share-status" role="status"></p><details><summary>Film transcript</summary>${filmCues.map(([, ...lines]) => '<p>' + lines.join(' ') + '</p>').join('')}</details></section>`;
  app.innerHTML = `<div class="command"><div class="landscape" aria-hidden="true"><img src="assets/images/marshes-2007.jpg" alt=""><i></i></div>
 <header><strong>◆ The Marshes Remember</strong><small>Campaign complete</small>${button('Replay film', 'watch-film')}${button('Settings', 'settings')}${button('Menu', 'menu')}</header>
 <nav aria-label="Ending chapters">${labels(
   chapters.map((n, j) => gold('0' + (j + 1) + '   ' + n)),
   'chapter',
   chapter,
 )}</nav>
 <div class="workspace"></div><footer>Campaign indices are illustrative, not measured historical conditions or real-world predictions. <span>8 Feb 2007 · NASA / Simmon & Allen</span><a href="SOURCES.md">Sources</a></footer></div>`;
  const root = app.querySelector('.command'),
    area = root.querySelector('.workspace');
  const q = (s) => root.querySelector(s);
  function selectSeason(n) {
    i = n;
    const t = turns[i],
      before = rows[i],
      after = rows[i + 1],
      turn = campaign[i];
    const prior = history.slice(0, i),
      due = backlog(prior);
    const lead = `<small>${seasonName(i)}</small><h3>${t.label}</h3>`;
    const table = recordTable(
      ['Index', 'Before', 'After', 'Change'],
      reportNames.map((name, k) => [name, before[k], after[k], sign(t.delta[k])]),
    );
    let content;
    if (chapter === 0) {
      const slider = q('.scrub input');
      slider.value = i + 1;
      slider.setAttribute('aria-valuetext', seasonName(i));
      const x = (i + 1) * 80;
      q('.probe').innerHTML =
        `<path stroke="#fff3ca" d="M${x} 0v200"/>` +
        after
          .map(
            (v, k) =>
              `<circle cx="${x}" cy="${200 - v * 2}" r="5" fill="${inks[k]}" stroke="#141a16"/>`,
          )
          .join('');
      content =
        lead +
        `<p>${after.map((v, k) => `<span style="color:${inks[k]}">${reportNames[k]} ${v} (${sign(t.delta[k])})</span>`).join(' · ')}</p>`;
    }
    if (chapter === 1) {
      const pressure = rules >= 2 ? revisedSeasons[i % 4] : seasons[turn.season];
      content = `<div class="deck"><section>${lead}<p>${turn.speaker} · “${turn.report}”</p><p>${turn.choices[history[i].choice].result}</p></section><section>${table}
   <p>Season alone · ${describe([0, 0, 0, 0], pressure).replace('Biodiversity', 'Habitat')}</p>${rules >= 2 ? delayed(turn, prior).text : ''}
   <p>${rules === 3 ? `Repairs due at start: ${due}. Each costs one water and one habitat point this season. Still due: ${backlog(history.slice(0, i + 1))}.` : 'This save predates repair tracking.'}</p></section></div>`;
    }
    if (chapter === 2) {
      const works = history.filter((h, j) => h.choice === worksChoice[j]).length,
        wait = history.filter((h) => h.choice === 2).length;
      const count = (n) => (n === 1 ? 'once' : n + ' times');
      const readings = [
        `Across eight seasons you funded restoration work ${count(works)}. Water changed by ${sign(metrics[0].change)} and habitat by ${sign(metrics[2].change)}. Your orders managed water for a living wetland. Saddam Hussein’s government deliberately diverted water away, destroying habitat and displacing households.`,
        `You chose community support ${count(8 - works - wait)}. Wellbeing changed by ${sign(metrics[3].change)}. This index cannot capture what it meant for Marsh Arab families to lose homes and fishing grounds.`,
        `You deferred work ${count(wait)} and finished with ${metrics[1].value} budget points. ${rules === 3 ? 'Repairs still due: ' + backlog(history) + '.' : ''} Local people reopened waterways after 2003. Reflooding alone could not guarantee lasting recovery.`,
      ];
      content =
        lead +
        '<p>' +
        turn.choices[history[i].choice].result +
        '</p>' +
        table +
        '<p>' +
        readings[lens] +
        '</p><small>Seasons do not correspond to historical years.</small>';
    }
    q('.selected').innerHTML = content;
    root
      .querySelectorAll('[data-turn]')
      .forEach((el, j) => el.setAttribute('aria-pressed', j === i));
  }
  function selectDate(n) {
    date = n;
    const [year, fact, source] = archiveEvents[n];
    q('.archive-view').innerHTML =
      `<h3>${year}</h3><p>${fact} <a href="${historyLinks[source]}">${['USGS', 'NASA', 'UN Iraq'][source]}</a> ${n === 1 ? '<a href="https://www.hrw.org/legacy/backgrounder/mena/marsharabs1.htm">Human Rights Watch</a>' : ''}</p>${frame([0, 1, 1, 2, 2, 2][n])}<small>Reference imagery · campaign map uses August 2004 NASA GIBS</small>`;
    root
      .querySelectorAll('[data-date]')
      .forEach((el, j) => el.setAttribute('aria-pressed', j === n));
  }
  function show(j, focus = false) {
    chapter = j;
    root.dataset.page = j;
    root
      .querySelectorAll('[data-chapter]')
      .forEach((el, k) => el.setAttribute('aria-pressed', j === k));
    area.innerHTML = [legacy, decisions, past, close][j]();
    if (j !== 3) selectSeason(i);
    if (j === 2) {
      selectDate(date);
      const split = q('.compare-plates input'),
        plates = q('.plates');
      plates.onpointerdown = (e) => {
        plates.setPointerCapture(e.pointerId);
        resize(e);
      };
      plates.onpointermove = (e) => {
        if (plates.hasPointerCapture(e.pointerId)) resize(e);
      };
      plates.ondragstart = () => false;
      function resize(e) {
        const rect = plates.getBoundingClientRect();
        split.value = Math.round(((e.clientX - rect.left) * 100) / rect.width);
        split.oninput();
      }
      split.oninput = () => q('.plates').style.setProperty('--split', split.value + '%');
      q('[data-even]').onclick = () => {
        split.value = 50;
        split.oninput();
      };
    }
    if (!j) {
      q('.scrub input').oninput = (e) => selectSeason(+e.target.value - 1);
      const plot = q('.plot');
      plot.onpointerdown = plot.onpointermove = (e) => {
        if (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons) return;
        const r = plot.getBoundingClientRect();
        const n = Math.max(0, Math.min(7, Math.round(((e.clientX - r.left) * 8) / r.width) - 1));
        if (n !== i) selectSeason(n);
      };
      if (!motionOff())
        root.querySelectorAll('[data-score]').forEach((el) => {
          const m = metrics[+el.dataset.score],
            start = performance.now();
          function tick(now) {
            if (!el.isConnected) return;
            const f = Math.min(1, Math.max(0, (now - start) / 500));
            el.textContent = Math.round(m.start + m.change * (1 - (1 - f) ** 3));
            if (f < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
    }
    if (focus) {
      state.chapter = j;
      state.phase = j ? 'reveal' : 'outcome';
      document.body.dataset.screen = state.phase;
      save();
      q('[data-chapter="' + j + '"]').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    document.fonts.load('700 27px Cinzel').then(
      () =>
        area.parentNode &&
        root.querySelectorAll('.cut-type:not(:has(canvas))').forEach((el) => {
          const words = el.textContent,
            live = document.createElement('span');
          live.className = 'sr-only';
          live.textContent = words;
          el.replaceChildren(live);
          for (const part of words.split(/ +/)) {
            const canvas = engravedLine(part);
            canvas.style.width = (canvas.width - 2) / 27 + 'em';
            el.append(canvas);
          }
        }),
    );
  }
  root.onclick = (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if ('chapter' in d || 'go' in d) show(+(d.chapter ?? d.go), true);
    if ('turn' in d) selectSeason(+d.turn);
    if ('date' in d) selectDate(+d.date);
    if ('lens' in d) {
      lens = +d.lens;
      root
        .querySelectorAll('[data-lens]')
        .forEach((a, k) => a.setAttribute('aria-pressed', k === lens));
      selectSeason(i);
    }
    if ('line' in d) {
      const hide = el.getAttribute('aria-pressed') === 'true';
      el.setAttribute('aria-pressed', !hide);
      q('.plot').classList.toggle('hide' + d.line, hide);
    }
  };
  root.onkeydown = (e) => {
    const tab = e.target.closest('[data-chapter]');
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    show(
      e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (chapter + (e.key === 'ArrowLeft' ? 3 : 1)) % 4,
      true,
    );
  };
  root.onpointermove = (e) => {
    if (!motionOff() && e.pointerType === 'mouse')
      q('.landscape').style.translate =
        (0.5 - e.clientX / innerWidth) * 14 + 'px ' + (0.5 - e.clientY / innerHeight) * 10 + 'px';
  };
  root.addEventListener(
    'error',
    (e) => {
      if (e.target.matches('img')) {
        e.target.hidden = true;
        e.target.closest('figure')?.classList.add('unavailable');
      }
    },
    true,
  );
  show(chapter);
  window.scrollTo(0, 0);
}
