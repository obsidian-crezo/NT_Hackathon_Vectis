const app = document.querySelector('#app'),
  dialog = document.querySelector('#panel');
const names = ['Water', 'Budget', 'Biodiversity', 'Wellbeing'],
  roles = {
    Hassan: 'Fisher',
    Mariam: 'Community representative',
    Noor: 'Ecologist',
    Omar: 'Water engineer',
  };
const key = 'marshes:v1:';
let screen = 'menu',
  slot = 0,
  run = null,
  selected = -1,
  warning = '',
  compare = null,
  inputs = [45, 40, 50, 30],
  coefficients = [0.18, 0.12, 0.1, 0.12, 0.06, 0.04];
function read(name, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key + name)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(name, value) {
  try {
    localStorage.setItem(key + name, JSON.stringify(value));
  } catch {
    warning = 'Browser storage is unavailable. You can still play this session.';
  }
}
const bounded = (a) =>
  Array.isArray(a) && a.length === 4 && a.every((n) => Number.isFinite(n) && n >= 0 && n <= 100);
function load(i) {
  const s = read('slot' + i, null);
  if (
    !s ||
    s.version !== 1 ||
    !Array.isArray(s.history) ||
    s.history.length > 8 ||
    !Array.isArray(s.clues) ||
    !s.clues.every((n) => Number.isInteger(n) && n >= 0 && n < 8) ||
    !['letter', 'report', 'effect', 'reveal', 'outcome'].includes(s.phase)
  )
    return null;
  let before = initial;
  for (const [j, h] of s.history.entries()) {
    const choice = campaign[j].choices[h?.choice];
    const after =
      choice && project(before, campaign[j], choice, s.history.slice(0, j), s.rules ?? 1);
    if (!after || !bounded(h.after) || after.some((n, k) => n !== h.after[k])) return null;
    h.before = before.slice();
    before = after;
  }
  if (
    (['reveal', 'outcome'].includes(s.phase) && s.history.length !== 8) ||
    (s.phase === 'report' && s.history.length === 8) ||
    (s.phase === 'effect' && !s.history.length) ||
    (s.phase === 'letter' && s.history.length)
  )
    return null;
  s.resources = before;
  return s;
}
const save = () => write('slot' + slot, run);
const savedSettings = read('settings', {});
const settings = {
  motion: savedSettings.motion === true,
  quality: 'high',
  liveCaptions: savedSettings.liveCaptions !== false,
  text: ['instant', 'standard'].includes(savedSettings.text) ? savedSettings.text : 'standard',
  sound: savedSettings.sound !== false,
  voices: savedSettings.voices !== false,
  volume: Number.isFinite(savedSettings.volume) ? clamp(savedSettings.volume) : 50,
  music: savedSettings.music !== false,
};
let audioContext;
let intro = '',
  officeVisit = false,
  mapEntry = false,
  officeFocusTimer = 0,
  introTimer = 0;
let labInitial = [60, 60, 60];
const visitors = {
  2: { id: 'camel', speaker: 'Dates', role: 'Camel', report: 'Grrrrooooh.' },
  3: {
    id: 'layla',
    speaker: 'Layla',
    role: 'Reed weaver',
    report:
      'I weave the reeds into mats. Give me a good harvest, and I’ll cover this whole office.',
  },
  5: { id: 'sheep', speaker: 'Hani', role: 'Sheep', report: 'Baaa-aa-aa!' },
  6: { id: 'cow', speaker: 'Mina', role: 'Cow', report: 'Moooo!' },
  7: {
    id: 'sami',
    speaker: 'Sami',
    role: 'Boatman',
    report: 'I’ve been rowing this route for thirty years. Even the ducks ask me for directions.',
  },
};
let speakerScene, actionAudio, speechEndPause;
function stopSpeaker() {
  if (!speakerScene) return;
  const { card, audio, target } = speakerScene;
  speakerScene.write?.(speakerScene.report);
  speakerScene = null;
  clearTimeout(speechEndPause);
  window.removeEventListener('resize', card.placeSpeaker);
  audio.pause();
  syncMusic();
  card.remove();
  target.style.opacity = '';
}
const queuedVoices = new Map();
function preloadVoice(turn) {
  if (!turn || !settings.voices || !settings.sound || !settings.volume || queuedVoices.has(turn.id))
    return;
  const url = 'assets/voices/' + turn.id + '.wav';
  const entry = { url };
  queuedVoices.set(turn.id, entry);
  if (!audioContext || location.protocol === 'file:') {
    entry.clip = new Audio(url);
    return;
  }
  fetch(url)
    .then((response) => response.arrayBuffer())
    .then((bytes) => audioContext.decodeAudioData(bytes))
    .then((buffer) => (entry.buffer = buffer))
    .catch(() => (entry.clip = new Audio(url)));
}

// Use the running game audio clock for both playback and mouth movement.
function reportVoice(turn, volume) {
  preloadVoice(turn);
  const entry = queuedVoices.get(turn.id);
  if (!entry.buffer || audioContext.state !== 'running') {
    const clip = entry.clip || new Audio(entry.url);
    entry.clip = null;
    clip.volume = volume;
    return clip;
  }
  const source = audioContext.createBufferSource();
  source.buffer = entry.buffer;
  const gain = audioContext.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(audioContext.destination);
  const start = audioContext.currentTime;
  const voice = {
    duration: entry.buffer.duration,
    paused: false,
    ended: false,
    get currentTime() {
      return Math.min(this.duration, audioContext.currentTime - start);
    },
    pause() {
      if (!this.paused) source.stop();
      this.paused = true;
    },
  };
  source.onended = () => {
    gain.disconnect();
    if (voice.paused) return;
    voice.ended = voice.paused = true;
    voice.onended?.();
  };
  source.start();
  return voice;
}
function introduce(turn) {
  const target = app.querySelector('.report-brief .portrait');
  if (!target || !settings.voices || !settings.sound || !settings.volume || document.hidden) return;
  const audio = reportVoice(turn, Math.pow(settings.volume / 100, 0.19));
  const playback = audio.play?.();
  const card = document.createElement('button');
  card.className = 'speaker-card';
  card.title = 'Skip speech';
  const face = document.createElement('canvas');
  const art = document.createElement('canvas');
  portrait(turn.speaker, false, art);
  face.width = face.height = art.width;
  const ctx = face.getContext('2d');
  ctx.drawImage(art, 0, 0);
  const caption = document.createElement('span');
  caption.className = 'spoken-line';
  const name = document.createElement('strong'),
    words = document.createElement('span');
  name.textContent = turn.speaker;
  caption.append(name, words);
  card.append(face, caption);
  const animal = ['cow', 'camel', 'sheep'].includes(turn.id);
  const frames = mouthLevels[turn.id];
  // Count voiced frames so the caption waits through pauses.
  const progress = [0];
  for (const value of frames) progress.push(progress.at(-1) + (value === '0' ? 0 : 1));
  const typing = settings.liveCaptions;
  if (!typing) words.textContent = turn.report;
  card.setAttribute('aria-label', 'Skip ' + turn.speaker + '’s report');
  document.body.append(card);
  const scene = (speakerScene = { target, audio, card, report: turn.report });
  if (typing) {
    words.className = 'speaking-now';
    scene.write = (line) => {
      scene.line = line;
      words.textContent = line;
      const writing = line.length < turn.report.length;
      words.classList.toggle('typing-live', writing);
      const report = app.querySelector('.report-brief .dialogue-line');
      if (!report || report.classList.contains('instant')) return;
      report.setAttribute('aria-label', turn.report);
      const tail = document.createElement('span');
      tail.style.visibility = 'hidden';
      tail.textContent = turn.report.slice(line.length) + '”';
      const typed = document.createElement('span');
      typed.classList.toggle('typing-live', writing);
      typed.textContent = '“' + line;
      report.replaceChildren(typed, tail);
    };
    scene.write(turn.report.slice(0, 1));
  }
  card.placeSpeaker = () => {
    const box = scene.target.getBoundingClientRect();
    const edge = scene.target.closest('.field-report').getBoundingClientRect().top;
    card.style.setProperty('--speaker-left', Math.max(6, box.left - 12) + 'px');
    card.style.setProperty('--speaker-bottom', innerHeight - edge + 6 + 'px');
    card.style.setProperty('--speaker-space', Math.max(80, edge - 76) + 'px');
  };
  card.placeSpeaker();
  window.addEventListener('resize', card.placeSpeaker);
  target.style.opacity = '0';
  const finish = (skip = false) => {
    if (speakerScene !== scene || scene.returning) return;
    if (!skip) {
      clearTimeout(speechEndPause);
      speechEndPause = setTimeout(() => finish(true), 620);
      return;
    }
    caption.style.opacity = '0';
    scene.write?.(scene.report);
    scene.returning = true;
    clearTimeout(speechEndPause);
    audio.pause();
    ctx.drawImage(art, 0, 0);
    if (motionOff() || !scene.target.offsetWidth) return stopSpeaker();
    const start = face.getBoundingClientRect(),
      opacity = getComputedStyle(card).opacity;
    face.style.transform = '';
    card.getAnimations().forEach((a) => a.cancel());
    const from = face.getBoundingClientRect(),
      to = scene.target.getBoundingClientRect();
    const fit = (rect) =>
      'translate(' +
      (rect.left - from.left) +
      'px,' +
      (rect.top - from.top) +
      'px) scale(' +
      rect.width / from.width +
      ',' +
      rect.height / from.height +
      ')';
    card.style.pointerEvents = 'none';
    const arc = {
      left: start.left + (to.left - start.left) * 0.35 + start.width * 0.075,
      top: start.top + (to.top - start.top) * 0.35,
      width: start.width * 0.69 + to.width * 0.31,
    };
    face.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 360,
      easing: 'ease-out',
      fill: 'forwards',
    });
    const travel = card.animate(
      [
        { transform: fit(start), opacity: opacity },
        { transform: fit(arc) + ' rotate(2deg)', offset: 0.4 },
        { transform: fit(to), filter: 'none', opacity: opacity },
      ],
      { delay: 520, duration: 900, easing: 'cubic-bezier(.42,0,.18,1)', fill: 'forwards' },
    );
    travel.onfinish = () => {
      if (scene === speakerScene) stopSpeaker();
    };
    function crossfade() {
      if (scene !== speakerScene) return;
      const t = Math.min(1, Math.max(0, (travel.currentTime - 260) / 640));
      scene.fade = t * t * (3 - 2 * t);
      card.style.opacity = opacity * (1 - scene.fade);
      scene.target.style.opacity = scene.fade;
      if (t < 1) requestAnimationFrame(crossfade);
    }
    crossfade();
  };
  card.onclick = () => finish(true);
  audio.onended = () => {
    if (scene.line && scene.line.length < scene.report.length && typing) scene.write(scene.report);
    finish(false);
  };
  audio.onerror = () => finish(true);
  if (!motionOff()) {
    card.animate(
      [
        { opacity: 0, transform: 'translate(-12%,22%) scale(.84) rotate(-3deg)' },
        { opacity: 1, transform: 'translate(1%,-1%) scale(1.015) rotate(.6deg)', offset: 0.76 },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 320, easing: 'cubic-bezier(.22,.68,.32,1)' },
    );
    caption.animate(
      [
        { opacity: 0, transform: 'translateX(-14px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 140, fill: 'backwards', easing: 'ease-out' },
    );
  }
  const tempo = animal
    ? 1.4
    : { Hassan: 0.84, Noor: 1.18, Mariam: 1.04, Omar: 0.92, Layla: 1.25, Sami: 1.1 }[
        turn.speaker
      ] || 1;
  let opening = 0;
  const started = performance.now();
  const duration = frames.length / 30;
  function speakFrame() {
    if (scene !== speakerScene || scene.returning) return;
    const seconds = (performance.now() - started) / 1000;
    // Bound the wait if the browser never starts or finishes a clip.
    if (seconds > duration + 1.5 && !audio.ended) return finish(true);
    const t = audio.currentTime * 30,
      k = Math.floor(t);
    if (scene.write) {
      // Blend elapsed speech with voiced frames so pauses slow the cursor without bursts.
      const j = Math.min(k, frames.length);
      const voiced =
        progress[j] + (j < frames.length ? (progress[j + 1] - progress[j]) * (t - k) : 0);
      const elapsed = audio.currentTime / (audio.duration || frames.length / 30);
      // Keep typing during buffering, without moving backwards when audio starts.
      const synced = 0.65 * elapsed + (0.35 * voiced) / (progress.at(-1) || 1);
      const fraction = Math.max(synced, seconds / duration);
      const n = Math.min(turn.report.length, Math.floor(turn.report.length * fraction * 1.035) + 1);
      if (scene.line.length < n) scene.write(turn.report.slice(0, n));
    }
    if (audio.ended) return;
    requestAnimationFrame(speakFrame);
    if (motionOff() || !audio.currentTime) return;
    const sample = (i) => parseInt(frames[i] || '0', 16) / 15;
    opening += (sample(k) * (1 - t + k) + sample(k + 1) * (t - k) - opening) * 0.46;
    ctx.clearRect(0, 0, face.width, face.height);
    ctx.drawImage(art, 0, 0);
    const phase = audio.currentTime * tempo;
    if (animal) opening *= 0.72 + 0.28 * Math.sin(t * 0.82);
    const tilt = Math.sin(phase * 2.4) * (animal ? 2.6 : 1.3) - opening * (animal ? 4 : 1.2);
    const lift = Math.sin(phase * 3.2) * 0.8 + opening * (animal ? 2 : 1.1);
    face.style.transform = 'translateY(' + -lift + '%) rotate(' + tilt + 'deg)';
    const blink = Math.max(0, 1 - Math.abs((phase % 2.85) - 1.18) / 0.095);
    if (blink) {
      const y = animal ? 34 : 42;
      ctx.save();
      ctx.scale(6, 6);
      for (const x of animal ? [35, 61] : [39, 60]) {
        const r = animal ? 6 : 5,
          h = animal ? 6 : 2.5;
        ctx.fillStyle = animal ? '#9b7459' : '#aa795b';
        ctx.beginPath();
        ctx.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
        ctx.fill();
        const lid = Math.max(0.38, h * (1 - blink));
        ctx.drawImage(
          art,
          (x - r) * 6,
          (y - h) * 6,
          r * 12,
          h * 12,
          x - r,
          y - lid,
          r * 2,
          lid * 2,
        );
      }
      ctx.restore();
    }
    if (opening > 0.05) {
      ctx.save();
      ctx.scale(6, 6);
      ctx.fillStyle = '#492524';
      ctx.beginPath();
      const jaw = opening * (animal ? 8 : 5);
      ctx.ellipse(48, 61 + jaw * 0.4, (animal ? 9 : 7) - opening * 2, jaw, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = '#cc7769';
      ctx.beginPath();
      ctx.ellipse(48, 61 + jaw * 1.3, 5, jaw * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!animal) {
        ctx.fillStyle = '#f6dec1';
        ctx.fillRect(42, 60 - jaw * 0.5, 12, 1.3);
      }
      ctx.restore();
    }
  }
  speakFrame();
  syncMusic();
  playback?.catch(() => {
    if (scene === speakerScene) stopSpeaker();
  });
}
// A slow air bed with sparse, distant reed bird calls.
let windBus, birdTimer;
function startWind() {
  const ctx = audioContext,
    rate = ctx.sampleRate;
  const noise = ctx.createBuffer(1, rate * 20, rate),
    samples = noise.getChannelData(0);
  let low = 0;
  for (let i = 0; i < samples.length; i++) {
    low = 0.985 * low + 0.015 * (Math.random() * 2 - 1);
    samples[i] =
      low *
      (0.68 +
        0.12 * Math.sin((Math.PI * i) / (rate * 5)) +
        0.08 * Math.sin((Math.PI * i) / (rate * 10)));
  }
  const breeze = ctx.createBufferSource(),
    air = ctx.createBiquadFilter();
  breeze.buffer = noise;
  breeze.loop = true;
  air.type = 'highpass';
  air.frequency.value = 105;
  windBus = ctx.createGain();
  windBus.gain.value = 0;
  breeze.connect(air).connect(windBus).connect(ctx.destination);
  breeze.start();
}
function scoreTone(bus, hz, delay, length, volume, attack, wave = 'sine', end = hz) {
  const start = audioContext.currentTime + delay;
  const osc = audioContext.createOscillator(),
    env = audioContext.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(end, start + length);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(volume, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(env).connect(bus);
  osc.start(start);
  osc.stop(start + length);
}
function syncMusic() {
  if (!audioContext) return;
  const audible =
    !filmActive && settings.music && settings.sound && settings.volume > 0 && !document.hidden;
  const speaking = speakerScene && !speakerScene.audio.paused;
  if (audible && !windBus) startWind();
  windBus?.gain.setTargetAtTime(
    audible ? (settings.volume / 100) * (speaking ? 0.085 : 0.26) : 0,
    audioContext.currentTime,
    audible ? 0.65 : 0.035,
  );
  if (!audible) {
    clearTimeout(birdTimer);
    birdTimer = null;
    return;
  }
  if (birdTimer) return;
  function birds() {
    if (!speakerScene && audioContext.state === 'running') {
      const f = 1500 + Math.random() * 500;
      scoreTone(windBus, f, 0, 0.24, 0.042, 0.055, 'sine', f * 1.25);
      scoreTone(windBus, f * 1.17, 0.29, 0.4, 0.034, 0.06, 'sine', f * 0.83);
    }
    birdTimer = setTimeout(birds, 12500 + Math.random() * 14000);
  }
  birdTimer = setTimeout(birds, 5500);
}
function syncAudio() {
  syncMusic();
  if (document.hidden || !settings.sound || !settings.volume || !settings.voices) stopSpeaker();
  if (document.hidden || !settings.sound || !settings.volume) actionAudio?.pause();
}
document.addEventListener('visibilitychange', syncAudio);
function sound(kind = 'click') {
  if (!settings.sound || settings.volume === 0) return;
  try {
    if (kind === 'crowd') {
      actionAudio = new Audio('assets/voices/crowd.wav');
      actionAudio.volume = Math.sqrt(settings.volume / 100);
      actionAudio.play().catch(() => {});
      return;
    }
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume();
    syncMusic();
    const t = audioContext.currentTime,
      gain = audioContext.createGain();
    gain.connect(audioContext.destination);
    if (kind === 'season' || kind === 'complete') {
      const final = kind === 'complete';
      const notes = final ? [146.83, 220, 293.66, 369.99, 440, 587.33] : [293.66, 349.23, 440];
      gain.gain.value = settings.volume / 100;
      scoreTone(gain, 128, 0, final ? 1.6 : 0.6, 0.36, 0.012, 'sine', 48);
      notes.forEach((f, i) => {
        const onset = i * (final ? 0.21 : 0.13);
        scoreTone(gain, f, onset, final ? 2.8 : 1.1, 0.23, 0.028, 'triangle');
        scoreTone(gain, f * 2, onset, 1, 0.064, 0.01);
      });
      if (final) scoreTone(gain, 146.83, 1, 3, 0.32, 0.24);
      return;
    }
    if (kind === 'repair' || kind === 'build' || kind === 'water') {
      const motor = kind === 'repair' || kind === 'build';
      const construction = kind === 'build';
      for (let i = 0; i < (motor ? (construction ? 11 : 7) : 18); i++) {
        const node = audioContext.createOscillator(),
          env = audioContext.createGain();
        const start = t + (motor ? (construction ? i * 0.065 : i * 0.09) : i * 0.028),
          hz = motor
            ? i % 2
              ? construction
                ? 205
                : 155
              : construction
                ? 108
                : 82
            : 240 + Math.random() * 490;
        node.type = motor ? (construction ? 'square' : 'triangle') : 'sine';
        node.frequency.setValueAtTime(hz, start);
        node.frequency.exponentialRampToValueAtTime(hz * (motor ? 0.48 : 1.7), start + 0.085);
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(
          ((motor ? (construction ? 0.17 : 0.32) : 0.075) * settings.volume) / 100,
          start + 0.004,
        );
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
        node.connect(env).connect(gain);
        node.start(start);
        node.stop(start + 0.15);
      }
      if (motor) {
        const engine = audioContext.createOscillator(),
          filter = audioContext.createBiquadFilter();
        engine.type = 'sawtooth';
        engine.frequency.setValueAtTime(construction ? 52 : 68, t);
        engine.frequency.linearRampToValueAtTime(construction ? 94 : 148, t + 0.21);
        engine.frequency.exponentialRampToValueAtTime(construction ? 38 : 48, t + 0.72);
        filter.frequency.value = 680;
        const level = audioContext.createGain();
        level.gain.setValueAtTime(0, t);
        level.gain.linearRampToValueAtTime(
          ((construction ? 0.12 : 0.22) * settings.volume) / 100,
          t + 0.09,
        );
        level.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
        engine.connect(filter).connect(level).connect(gain);
        engine.start(t);
        engine.stop(t + 0.76);
        return;
      }
    }
    if (kind === 'paper') {
      const noiseGain = audioContext.createGain();
      noiseGain.connect(gain);
      const duration = 0.35,
        buffer = audioContext.createBuffer(
          1,
          audioContext.sampleRate * duration,
          audioContext.sampleRate,
        );
      const samples = buffer.getChannelData(0);
      let seed = 1972;
      for (let i = 0; i < samples.length; i++) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        samples[i] = ((seed / 4294967296) * 2 - 1) * Math.sin(i * 0.0018);
      }
      const source = audioContext.createBufferSource(),
        filter = audioContext.createBiquadFilter();
      source.buffer = buffer;
      filter.type = 'lowpass';
      filter.frequency.value = 3800;
      source.connect(filter).connect(noiseGain);
      noiseGain.gain.setValueAtTime(0.001, t);
      noiseGain.gain.linearRampToValueAtTime((0.46 * settings.volume) / 100, t + 0.035);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      source.start();
      source.stop(t + duration);
    } else {
      const osc = audioContext.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kind === 'warning' ? 140 : 280, t);
      osc.frequency.exponentialRampToValueAtTime(kind === 'warning' ? 90 : 220, t + 0.1);
      gain.gain.setValueAtTime((0.08 * settings.volume) / 100, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(gain);
      osc.start();
      osc.stop(t + 0.14);
    }
  } catch {}
}
const button = (text, action, cls = '') =>
  `<button class="${cls}" data-action="${action}">${text}</button>`;
const glyphs = {
  letter: ['11111', '10001', '11011', '10101', '11111'],
  map: ['11011', '10101', '10101', '10101', '11011'],
  journal: ['11111', '10101', '11111', '10101', '11111'],
  archive: ['11111', '10001', '11111', '10101', '11111'],
  Water: ['00100', '01110', '01110', '11111', '01110'],
  Budget: ['01110', '11011', '11011', '11011', '01110'],
  Biodiversity: ['00011', '01111', '11110', '11100', '10000'],
  Wellbeing: ['01010', '11111', '11111', '01110', '00100'],
};
function icon(id) {
  return (
    '<svg class="pixel-icon" viewBox="0 0 5 5" aria-hidden="true">' +
    glyphs[id]
      .flatMap((row, y) =>
        Array.from(row, (n, x) =>
          n === '1' ? '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>' : '',
        ),
      )
      .join('') +
    '</svg>'
  );
}
const nav = (...buttons) => `<div class="nav">${buttons.join('')}</div>`;
const sign = (n) => (n > 0 ? '+' + n : String(n));
const describe = (a, b) => b.map((n, i) => names[i] + ' ' + sign(n - a[i])).join(' · ');
const resourcePaths = [
  'M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12Z',
  'M4 7h16v11H4zM7 11h10m-10 4h5',
  'M5 19c1-8 6-13 14-14 0 8-6 14-14 14Zm0 0 9-9',
  'M12 20 4 12a4 4 0 0 1 8-3 4 4 0 0 1 8 3Z',
];
function resourceGlyph(i) {
  return (
    '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="' +
    resourcePaths[i] +
    '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
  );
}
const stats = (values) =>
  values
    .map(
      (n, i) =>
        `<div class="readout resource-chip" title="${names[i]} · illustrative index out of 100"><span class="resource-icon resource-${i}">${resourceGlyph(i)}</span><small>${names[i]}</small><span class="resource-value" data-resource="${i}">${n}</span><span class="resource-meter resource-${i}" style="--level:${n}%"></span></div>`,
    )
    .join('');
function choiceMetrics(before, after) {
  return (
    '<span class="choice-metrics">' +
    after
      .map((n, i) => {
        const delta = n - before[i];
        return `<span class="choice-metric resource-${i}" data-direction="${Math.sign(delta)}" title="${names[i]} ${sign(delta)}"><span class="sr-only">${names[i]} </span>${resourceGlyph(i)}<b>${sign(delta)}</b></span>`;
      })
      .join('') +
    '</span>'
  );
}

const scene = (hero = false) =>
  `<canvas class="land" width="320" height="180" role="img" aria-label="Illustrated wetland with ${(run?.resources[0] ?? 62) < 35 ? 'low water' : (run?.resources[0] ?? 62) < 65 ? 'patches of open water' : 'broad open water'}"></canvas>`;
const letter =
  '<p>The river communities are waiting for your first decision.</p><p>Their reports are on the desk. Listen to them before you decide what comes next.</p><p class="signature">— N.</p>';
const evidence =
  '<div class="evidence">' +
  [2002, 2007]
    .map(
      (year) =>
        '<figure><img src="assets/images/marshes-' +
        year +
        '.jpg" alt="NASA satellite view of the Mesopotamian Marshes in ' +
        year +
        '" width="880" loading="lazy"><figcaption>' +
        (year === 2002 ? '5 February 2002' : '8 February 2007') +
        ' · NASA Earth Observatory</figcaption></figure>',
    )
    .join('') +
  '</div><p class="evidence-credit">Images by Robert Simmon and Jesse Allen. Data from NASA Goddard LAADS.</p>';
const historical = `<p>This landscape was inspired by the Mesopotamian Marshes of southern Iraq.</p><p><strong>1990s.</strong> Saddam Hussein’s government deliberately drained large areas of the marshes as part of repression of their inhabitants. The drainage displaced communities and devastated wetland habitats. <a href="https://science.nasa.gov/earth/earth-observatory/reclaiming-mesopotamias-marshes-38409/">NASA Earth Observatory · H1</a></p><p><strong>After 2003.</strong> Reflooding led to a partial recovery. <a href="https://eros.usgs.gov/earthshots/mesopotamian-marshes-iraq">USGS Landsat record · H2</a></p><p><strong>Continuing recovery.</strong> Water scarcity still puts fishing, herding and other livelihoods under pressure. <a href="https://iraq.un.org/en/308406-mesopotamian-marshes-world-heritage-brink">United Nations in Iraq</a></p><p>Your choices and characters were fictional. The work of recovery continues.</p>`;
function office() {
  const objects = [
    ['Chair', 'chair'],
    ['Letter', 'open-letter'],
    ['Window', 'office-map'],
    ['Journal', 'office-journal'],
  ];
  const waking = intro === 'entering' || intro === 'awakening';
  const art =
    '<div class="office-stage ' +
    (intro === 'entering' ? 'entering' : '') +
    '"><div class="office-picture">' +
    (!waking
      ? objects.map(([name, id]) => button(name, id, 'office-object object-' + id)).join('')
      : '') +
    '</div><div class="office-dust" aria-hidden="true"></div></div>';
  const copy =
    intro === 'entering' ? 'I don’t recognise this room.' : 'A letter. Someone was expecting me.';
  return (
    art +
    `<div class="office-caption ${waking ? 'wake' : ''}"><h2>${officeVisit ? 'The office' : 'Field office'}</h2><p class="dialogue-line" ${waking ? 'data-typing' : ''}>${waking ? copy : 'A letter rests on the desk.'}</p>${waking ? nav(button('Continue', 'wake', 'primary'), button('Skip intro', 'skip-intro')) : nav(...objects.map(([name, id]) => button(name, id)), ...(officeVisit ? [button('Return to world', 'return-world', 'primary')] : []))}</div>` +
    (waking
      ? '<div class="eyelids" aria-hidden="true"></div><div class="cinema-matte" aria-hidden="true"></div>'
      : '')
  );
}
function mapTool(action, label, path) {
  return (
    '<button data-action="' +
    action +
    '" title="' +
    label +
    '" aria-label="' +
    label +
    '"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="' +
    path +
    '" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"/></svg></button>'
  );
}
function officeObservation(title, copy) {
  const note = document.createElement('section');
  note.className = 'office-observation';
  note.innerHTML =
    '<h2>' + title + '</h2><p>' + copy + '</p>' + button('Back', 'close-observation');
  app.append(note);
  note.querySelector('button').focus();
}
function regionPanel() {
  const region = worldRegions[activeRegion];
  return `<aside class="region-panel"><details ${''}><summary>Region ${activeRegion + 1} · ${region.name}</summary><p>${region.detail}</p><small>Illustrated region · indices cover the campaign</small><div class="region-select" aria-label="Regions">${worldRegions.map((zone, i) => `<button aria-label="Inspect ${zone.name}" aria-pressed="${i === activeRegion}" data-action="inspect${i}">${i + 1}</button>`).join('')}</div></details>${nav(button('Journal', 'journal'), button('Office', 'visit-office'), button('Archive', 'archive'))}</aside>`;
}
const continuingEvidence = `<section class="crisis-record">
 <h3>The story is not over</h3>
 <p><strong>Fishing and herding remain under pressure.</strong> The UN Resident Coordinator describes families losing livelihoods and herders changing how they keep livestock as water becomes scarce. <a href="https://iraq.un.org/en/308406-mesopotamian-marshes-world-heritage-brink">UN Iraq · 15 January 2026 · C1</a></p>
 <p><strong>Water flows remain a conservation concern.</strong> The World Heritage Committee warned that water scarcity and fluctuations in flows could threaten the Iraqi Ahwar property. <a href="https://whc.unesco.org/en/decisions/8575/">UNESCO · 2024 · C2</a></p>
 <nav class="nav"><a href="classroom.html">Classroom guide and knowledge check</a><a href="SOURCES.md">Sources and credits</a></nav>
 </section>`;
async function awaitShare(url, status) {
  try {
    await navigator.clipboard.writeText(url.href);
    status.textContent = 'Classroom link copied.';
  } catch {
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = url.href;
    status.replaceChildren(link);
  }
}
function activateSeasonReadout(root, season = 0) {
  const outcome = root.querySelector('.result-analysis');
  const chart = root.querySelector('.chart'),
    table = outcome?.querySelector('details table') ?? root.querySelector('table');
  if (!chart || !table) return;
  const rows = [...table.querySelectorAll('tbody tr')].slice(0, 9);
  if (rows.length < 9) return;
  const control = document.createElement('div');
  control.className = 'chart-console';
  control.innerHTML =
    '<label>Inspect season <input type="range" min="0" max="8" value="0" aria-label="Inspect season"></label><output aria-live="polite"></output>';
  chart.before(control);
  const slider = control.querySelector('input'),
    readout = control.querySelector('output');
  slider.value = season;
  const cursor = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  cursor.setAttribute('class', 'chart-cursor');
  chart.append(cursor);
  const update = () => {
    const step = Number(slider.value),
      x = outcome ? 32 + step * 38 : 26 + step * 36;
    cursor.setAttribute('d', 'M' + x + ' 12V112');
    const values = [...rows[step].querySelectorAll('td')].map((cell) => cell.textContent);
    readout.textContent =
      (step ? 'Season ' + step : 'Starting values') + ' · ' + values.join(' / ');
  };
  slider.addEventListener('input', update);
  update();
}
function render(focus = true) {
  if (filmActive) return;
  if (screen === 'campaign' && run.phase === 'effect' && run.history.length === 8) prepareFilm();
  syncAudio();
  document.body.classList.toggle('still', settings.motion);
  document.body.classList.toggle('instant-text', settings.text === 'instant');
  const isOffice = screen === 'campaign' && (officeVisit || run.phase === 'letter');
  const isWorld = screen === 'campaign' && ['effect', 'report'].includes(run.phase) && !officeVisit;
  const nextScreen = isOffice ? 'office' : screen === 'campaign' ? run.phase : screen;
  const changedScene = document.body.dataset.screen !== nextScreen;
  if (changedScene) {
    stopSpeaker();
    actionAudio?.pause();
  }
  document.body.dataset.screen = nextScreen;
  syncWorld(isWorld, run?.resources ?? initial);
  if (screen === 'menu')
    app.innerHTML = `<section class="hero"><div class="title-console"><span class="title-rule" aria-hidden="true"></span><h1>The Marshes<br>Remember</h1><p>The water returned. What comes next?</p>${nav(button('New Game', 'new', 'primary'), button('Continue', 'continue'), button('Archive', 'archive'), button('Past runs', 'runs'), button('Settings', 'settings'), button('Credits', 'credits'))}</div><a class="classroom-entry" href="classroom.html">Classroom mode</a><div class="title-frame" aria-hidden="true"></div></section>${warning ? '<p class="quiet">' + warning + '</p>' : ''}`;
  clearTimeout(introTimer);
  if (isOffice) {
    preloadVoice(campaign[run.history.length]);
    if (changedScene) {
      campaign.forEach(preloadVoice);
      Object.values(visitors).forEach(preloadVoice);
    }
    app.innerHTML = office();
    typeOpeningLine();
    if (intro && !motionOff()) {
      const phase = intro;
      introTimer = setTimeout(
        () => {
          if (screen === 'campaign' && run.phase === 'letter' && intro === phase) {
            intro = phase === 'entering' ? 'awakening' : '';
            render();
          }
        },
        phase === 'entering' ? 650 : 2850,
      );
    }
  } else if (screen === 'campaign') {
    const effect = run.phase === 'effect',
      index = run.history.length - (effect ? 1 : 0),
      turn = campaign[index],
      last = run.history.at(-1);
    const base = `<header class="strip"><div class="season-block"><strong>${turn ? 'Year ' + turn.year + ' / ' + turn.season + ' · ' + (index + 1) + '/8' : 'Campaign complete'}</strong><span class="season-ticks" aria-hidden="true">${Array.from({ length: 8 }, (_, step) => '<i class="' + (step <= index ? 'filled' : '') + '"></i>').join('')}</span></div>${stats(run.resources)}${nav(button('Settings', 'settings'), button('Menu', 'menu'))}</header>`;
    if (['reveal', 'outcome'].includes(run.phase)) campaignDesk(run);
    else {
      const draft = turn.choices[selected],
        forecast = draft && project(run.resources, turn, draft, run.history, run.rules ?? 1);
      const choices = turn.choices
        .map((choice, i) => {
          const next = project(run.resources, turn, choice, run.history, run.rules ?? 1);
          const kind =
            i === 2
              ? 'Deferred maintenance'
              : i === worksChoice[index]
                ? 'Restoration work'
                : 'Community support';
          return `<button class="order-tile" data-action="choice${i}" aria-pressed="${selected === i}" ${next ? '' : 'disabled'}>
     <span class="order-kind"><kbd>${i + 1}</kbd>${kind}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="${selected === i ? 'M3 12l6 6L21 5' : i === 2 ? 'M5 3h14M5 21h14M7 3v5l10 8v5M17 3v5L7 16v5' : i === worksChoice[index] ? 'M3 18q4-4 9 0t9 0M5 14V5h14v9M9 14V8h6v6M2 5h20' : 'M2 12l10-8 10 8M5 10v10h14V10M10 20v-6h4v6'}"/></svg></span><strong>${choice.label}</strong>
     ${next ? choiceMetrics(run.resources, next) : '<span class="order-unavailable">Insufficient budget</span>'}
    </button>`;
        })
        .join('');
      const memory = run.rules >= 2 ? delayed(turn, run.history).text : '';
      if (!effect) preloadVoice(visitors[turn.id]);
      preloadVoice(campaign[index + 1]);
      const guest = effect && visitors[turn.id],
        speaker = guest || turn;
      const content = `<section class="report-brief">
    <span class="eyebrow">Report ${index + 1} of 8</span><h2>${turn.title}</h2>
    <div class="report"><canvas class="portrait" width="96" height="96" aria-hidden="true"></canvas><div><strong>${speaker.speaker}</strong> <small>${speaker.role || roles[speaker.speaker]}</small><p class="dialogue-line">“${speaker.report}”</p></div></div>
   </section><section class="report-orders">
    ${effect ? `<div class="effect" role="status"><strong>${turn.choices[last.choice].result}</strong>${choiceMetrics(last.before, last.after)}</div>` : `<div class="choices">${choices}</div>`}
    <div class="order-footer">
     <p id="forecast" aria-live="polite">${memory ? memory + ' ' : ''}${run.rules === 3 ? 'Overdue repairs: ' + backlog(run.history) + ' · −1 water and −1 habitat per repair each season. ' : ''}${effect ? '' : forecast ? 'Includes seasonal effects. Dashed lines show habitat changes.' : 'Select an order to see its forecast.'}</p>
     ${effect ? button(index === 7 ? 'Open the historical record' : 'Next season', 'next', 'primary') : `<button class="primary" data-action="confirm" ${forecast ? '' : 'disabled'}>Confirm decision</button>`}
    </div>
   </section>`;
      showHabitatForecast(run.resources, effect ? null : forecast);
      app.innerHTML = `<div id="hud">${base}${regionPanel()}<div class="camera-tools">${nav(mapTool('zoom-out', 'Zoom out', 'M5 12h14'), mapTool('zoom-in', 'Zoom in', 'M5 12h14M12 5v14'), mapTool('atlas', 'Fit country', 'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5'), mapTool('reset-camera', 'Focus wetlands', 'M3 15q3-3 6 0t6 0t6 0M7 12l-2-6m4 6 2-8m5 8 2-5'), mapTool('layers', 'Toggle habitat layers', 'M2 9l10-5 10 5-10 5zM3 13l9 5 9-5M3 17l9 5 9-5'), mapTool('hide-hud', 'Hide interface', 'M2 12q10-14 20 0-10 14-20 0zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'))}</div><article class="paper field-report"><button class="report-tab" data-action="fold-report" aria-expanded="true">${forecast && !effect ? 'View map forecast' : 'Season report'}</button>${content}${warning ? '<p>' + warning + '</p>' : ''}</article></div>`;
      app.querySelector('[data-action="zoom-out"]').setAttribute('aria-label', 'Zoom out');
      app.querySelector('[data-action="zoom-in"]').setAttribute('aria-label', 'Zoom in');
      applyHud();
      app.querySelector('.field-report').addEventListener('click', (e) => {
        const line = e.target.closest('.dialogue-line');
        if (line) {
          line.textContent = '“' + speaker.report + '”';
          line.classList.add('instant');
        }
      });
      if (mapEntry) {
        world.classList.remove('map-entry');
        void world.offsetWidth;
        world.classList.add('map-entry');
        app.querySelector('#hud').classList.add('arrive');
        mapEntry = false;
      }

      portrait(speaker.speaker, effect);
      if ((!effect || guest) && changedScene) introduce(speaker);
      else if (speakerScene) {
        speakerScene.target = app.querySelector('.report-brief .portrait');
        speakerScene.write?.(speakerScene.line);
        speakerScene.target.style.opacity = speakerScene.fade ?? '0';
        speakerScene.card.placeSpeaker();
      }
      if (effect) animateCounters(last.before, last.after);
    }
  }
  if (screen === 'lab') {
    renderLab();
    activateSeasonReadout(app);
  }

  draw();
  if (changedScene && !motionOff() && ['office', 'reveal', 'lab'].includes(nextScreen)) {
    const accent = document.createElement('div');
    accent.className = 'scene-sweep';
    document.body.append(accent);
    playEffect(
      accent,
      [
        { opacity: 0.48, transform: 'translateY(-100%)' },
        { opacity: 0, transform: 'translateY(100%)' },
      ],
      { duration: 720, easing: 'steps(20,end)' },
      true,
    );
  }
  if (focus) {
    const target = app.querySelector('h2,h1');
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
}
function typeOpeningLine() {
  const line = app.querySelector('[data-typing]');
  if (!line || motionOff() || settings.text === 'instant') return;
  const text = line.textContent;
  const reserve = document.createElement('span'),
    writing = document.createElement('span');
  reserve.textContent = text;
  reserve.className = 'typing-reserve';
  reserve.setAttribute('aria-hidden', 'true');
  writing.setAttribute('aria-hidden', 'true');
  line.setAttribute('aria-label', text);
  line.classList.add('typing-opening', 'instant');
  line.replaceChildren(reserve, writing);
  const start = performance.now();
  function step(now) {
    if (!line.isConnected) return;
    const count = Math.floor((now - start) / 25);
    writing.textContent = text.slice(0, count);
    if (count < text.length && !line.dataset.finished) requestAnimationFrame(step);
    else writing.textContent = text;
  }
  line.addEventListener(
    'click',
    () => {
      line.dataset.finished = 'true';
      writing.textContent = text;
    },
    { once: true },
  );
  requestAnimationFrame(step);
}
function animateCounters(before, after) {
  if (settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const counters = [...app.querySelectorAll('[data-resource]')],
    start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / 620);
    if (!counters[0]?.isConnected) return;
    counters.forEach((el, i) => {
      const n = Math.round(before[i] + t * (after[i] - before[i]));
      el.textContent = n;
      el.nextElementSibling?.style.setProperty('--level', n + '%');
    });
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function focusOffice(object, show) {
  const picture = app.querySelector('.office-picture');
  const stage = app.querySelector('.office-stage');
  const hotspot = picture?.querySelector('.object-' + object);
  if (!picture || !stage || !hotspot || motionOff()) {
    show();
    return;
  }
  clearTimeout(officeFocusTimer);
  const bounds = stage.getBoundingClientRect(),
    point = hotspot.getBoundingClientRect(),
    art = picture.getBoundingClientRect();
  const zoom = 1.19;
  const x = Math.max(
    -(art.width * zoom - bounds.width) / 2,
    Math.min((art.width * zoom - bounds.width) / 2, bounds.width / 2 - (point.x + point.width / 2)),
  );
  const y = Math.max(
    -(art.height * zoom - bounds.height) / 2,
    Math.min(
      (art.height * zoom - bounds.height) / 2,
      bounds.height / 2 - (point.y + point.height / 2),
    ),
  );
  picture.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + zoom + ')';
  officeFocusTimer = setTimeout(() => {
    if (picture.isConnected) show();
  }, 410);
}
dialog.addEventListener('close', () => {
  const picture = app.querySelector('.office-picture');
  if (picture) picture.style.transform = '';
});

function modal(title, body, appearance = '') {
  stopSpeaker();
  if (dialog.open) dialog.close();
  dialog.className = appearance;
  dialog.innerHTML = `<h2 id="panel-title">${title}</h2>${body}<form class="panel-dismiss" method="dialog"><button>${appearance === 'casefile-board' ? 'Return to campaign' : 'Close'}</button></form>`;

  dialog.showModal();
}
const clues = [
  'Two rivers on a sketch',
  'Evaporation in hot weather',
  'A reed house sketch',
  'Maintenance ledger',
  'Bird habitat notes',
  'Illustrative rainfall chart',
  'Letter on shared rivers',
  'Open recovery plan',
];
const notes = [
  'Two channels converge downstream. The sketch has no scale.',
  'Noor notes that heat can increase the amount of water lost to the air.',
  'A fictional drawing shows reeds woven into a curved shelter.',
  'Omar lists sluices that need checking before winter.',
  'Noor notes that habitat recovery depends on water quality as well as water supply.',
  'The bars are invented seasonal illustrations.',
  'Several fictional settlements propose a joint monitoring schedule.',
  'The next administrator will inherit the decisions recorded here.',
];
const fileCategories = ['Geography', 'Livelihoods', 'Water'];
const fileCategory = [0, 2, 1, 2, 1, 2, 0, 1];
function fileSketch(category) {
  const marks = [
    '<path d="M8 19q25 6 41 37t60 18q20-9 43 6M13 45q28 2 42 17t54 12"/><path d="M29 26l10 2m33 28 11 4m35 12 12 2" stroke-dasharray="2 3"/>',
    '<path d="M27 77h105M35 77Q73 3 114 77M47 77Q73 18 102 77M59 77V58h24v19M23 85h110"/><path d="M45 62h61M53 49h43M64 35h20"/>',
    '<path d="M28 74h106M35 73V24m0 37h17m-17-13h12m-12-13h17M43 59q18-9 32 0t30 0 26 0M43 69q18-9 32 0t30 0 26 0"/>',
  ][category];
  return `<svg class="file-sketch" viewBox="0 0 160 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path stroke-width=".6" opacity=".55" d="M8 8h144v84H8zM13 12v76m134-76v76M18 84h20m-10-3v6"/><path d="M132 30V14l-4 8 4-2 4 2z"/>${marks}</g></svg>`;
}
function investigationBoard(openFile = null) {
  const current = Math.min(7, Math.max(0, run.history.length - (run.phase === 'effect' ? 1 : 0)));
  const available = [...new Set([...run.clues, current])].sort((a, b) => a - b);
  const index = fileCategories
    .map((category, i) => {
      const files = available.filter((n) => fileCategory[n] === i);
      return `<section><h3>${category}</h3>${files.map((n) => `<button data-action="clue${n}" aria-pressed="${openFile === n}" class="casefile-tab"><span class="file-number">${String(n + 1).padStart(2, '0')}</span><span>${clues[n]}</span>${run.clues.includes(n) ? '' : '<span class="file-new" aria-label="Unread"></span>'}</button>`).join('') || '<small>No files yet</small>'}</section>`;
    })
    .join('');
  const sheet =
    openFile === null
      ? '<span class="file-stamp">Field index</span><h3>Open a file</h3><p>Read a field note from your current season or revisit one you have filed.</p>'
      : `<span class="file-stamp">Field note / ${String(openFile + 1).padStart(2, '0')}</span><h3 tabindex="-1">${clues[openFile]}</h3><p>${notes[openFile]}</p><small>Fictional campaign record</small>${fileSketch(fileCategory[openFile])}`;
  const bonus =
    run.clues.length >= 3
      ? '<details><summary>Letter from N.</summary><p>Keep a record of the choices you could not afford. The next person will need to understand those too.</p></details>'
      : '';
  const history = run.history.length
    ? `<details><summary>Orders on record · ${run.history.length}</summary><ol>${run.history.map((entry, i) => '<li>' + campaign[i].choices[entry.choice].label + '</li>').join('')}</ol></details>`
    : '';
  const content = `<div class="casefile-layout"><nav class="casefile-index" aria-label="File index">${index}</nav><article class="casefile-sheet">${sheet}<footer>${bonus}${history}</footer></article></div>`;
  if (dialog.open && dialog.classList.contains('casefile-board')) {
    dialog.querySelector('.casefile-layout').outerHTML = content;
    dialog.querySelector('.casefile-sheet h3')?.focus({ preventScroll: true });
  } else modal('Investigation board', content, 'casefile-board');
}
const fieldRegions = [
  {
    name: 'Hawizeh',
    x: 217,
    y: 37,
    note: 'Explore the eastern marshes along the Iraq–Iran border.',
  },
  {
    name: 'Central',
    x: 110,
    y: 70,
    note: 'Explore the reed beds between the Tigris and Euphrates.',
  },
  {
    name: 'Hammar',
    x: 167,
    y: 111,
    note: 'Explore the southern marshes along the lower Euphrates.',
  },
];
function map(real = true) {
  return `<figure class="field-map" data-historical="${real}">
 <div class="field-map-scene"><canvas width="288" height="144" aria-hidden="true"></canvas>
 <span class="field-compass" aria-hidden="true">↑ N</span>
 ${fieldRegions.map((region, i) => `<button type="button" data-field-region="${i}" aria-pressed="false" style="--east:${region.x / 2.88}%;--south:${region.y / 1.44}%">${real ? region.name : worldRegions[i].name}</button>`).join('')}
 </div>
 <figcaption><span class="field-note" aria-live="polite">Select a marsh to trace its waterways.</span><small>Illustrated field map · No geographic scale</small></figcaption></figure>`;
}
function paintFieldMap(figure, time) {
  const canvas = figure.querySelector('canvas'),
    g = canvas.getContext('2d');
  const selected = Number(figure.dataset.selected ?? -1);
  const activeChannel = [2, 0, 1][selected];
  g.fillStyle = '#242e29';
  g.fillRect(0, 0, 288, 144);
  const channels = [
    [
      [0, 20],
      [40, 32],
      [76, 30],
      [107, 51],
      [161, 52],
      [202, 68],
      [230, 68],
      [288, 106],
    ],
    [
      [0, 69],
      [43, 66],
      [78, 83],
      [118, 90],
      [149, 111],
      [200, 120],
      [252, 111],
      [288, 106],
    ],
    [
      [288, 14],
      [253, 23],
      [219, 36],
      [202, 68],
      [225, 94],
      [252, 111],
    ],
  ];
  const line = (points, colour, width) => {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  for (let i = 0; i < 650; i++) {
    const x = (i * 83) % 288,
      y = (i * 53 + Math.floor(i / 288) * 39) % 144;
    g.fillStyle = ['#2d392e', '#394534', '#45513a', '#4d513b'][i % 4];
    g.fillRect(x, y, 2 + (i % 4), 1 + (i % 3));
  }
  fieldRegions.forEach(({ x, y }, i) => {
    const radius = selected === i ? 1.15 : 1;
    for (let j = 0; j < 22; j++) {
      const dx = Math.round(Math.sin(j * 2.399) * ((j % 7) * 4 + 9) * radius);
      const dy = Math.round(Math.cos(j * 2.399) * ((j % 7) * 2 + 5) * radius);
      g.fillStyle = ['#4f6950', '#62754b', '#6c804d', '#3f6155'][j % 4];
      g.fillRect(x + dx - 5, y + dy - 3, 13 + (j % 9), 6 + (j % 4));
    }
  });
  channels.forEach((path, i) => {
    line(path, '#192822', 14);
    line(path, '#355e5b', 10);
    line(path, '#508982', 5);
    if (activeChannel === i) line(path, '#8ac2a7', 2);
    for (let j = 1; j < path.length; j++) {
      const [x, y] = path[j - 1],
        [nx, ny] = path[j];
      for (let k = 0; k < 3; k++) {
        const f = (k / 3 + time * (activeChannel === i ? 0.48 : 0.21) + j * 0.17) % 1;
        g.fillStyle = k === 1 ? '#c3d6a2' : '#78aaa0';
        g.fillRect(
          Math.round(x + (nx - x) * f),
          Math.round(y + (ny - y) * f) + (k - 1) * 2,
          3 + k,
          1,
        );
      }
    }
  });
  if (selected >= 0) {
    const { x, y } = fieldRegions[selected];
    const phase = ((((time - (Number(figure.dataset.pulse) || 0)) % 1.5) + 1.5) % 1.5) / 1.5;
    const radius = Math.round(10 + phase * 22);
    g.globalAlpha = (1 - phase) * 0.75;
    g.fillStyle = '#f5d788';
    for (let ray = 0; ray < 16; ray++) {
      const angle = (ray * Math.PI) / 8;
      g.fillRect(
        Math.round(x + Math.cos(angle) * radius),
        Math.round(y + Math.sin(angle) * radius * 0.62),
        2,
        2,
      );
    }
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.round((i * 97 + time * (4 + (i % 5))) % 288),
      y = (i * 43) % 144;
    g.fillStyle = i % 3 ? '#b6b37855' : '#f2d98a99';
    g.fillRect(x, y, i % 4 ? 1 : 2, 1);
  }
}
const fieldMaps = new Map();
function syncFieldMaps() {
  for (const [figure, frame] of fieldMaps)
    if (!figure.isConnected) {
      cancelAnimationFrame(frame);
      fieldMaps.delete(figure);
    }
  for (const figure of document.querySelectorAll('.field-map')) {
    if (fieldMaps.has(figure)) continue;
    paintFieldMap(figure, 0);
    let last = -Infinity,
      lastStatic = null;
    const tick = (now) => {
      if (!figure.isConnected) {
        fieldMaps.delete(figure);
        return;
      }
      if (now - last >= 32 && !document.hidden) {
        const bounds = figure.getBoundingClientRect();
        const still = motionOff();
        const key = figure.dataset.selected ?? 'none';
        if (bounds.bottom > 0 && bounds.top < innerHeight && (!still || lastStatic !== key)) {
          paintFieldMap(figure, still ? 0 : now / 1000);
          lastStatic = still ? key : null;
        }
        last = now;
      }
      fieldMaps.set(figure, requestAnimationFrame(tick));
    };
    tick(0);
  }
}
new MutationObserver(syncFieldMaps).observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', (event) => {
  const marker = event.target.closest('[data-field-region]');
  if (!marker) return;
  const figure = marker.closest('.field-map'),
    index = Number(marker.dataset.fieldRegion);
  figure.dataset.selected = index;
  figure.dataset.pulse = performance.now() / 1000;
  for (const button of figure.querySelectorAll('button'))
    button.setAttribute('aria-pressed', String(button === marker));
  figure.querySelector('.field-note').textContent =
    figure.dataset.historical === 'true' ? fieldRegions[index].note : worldRegions[index].detail;
  if (!motionOff()) {
    playEffect(
      marker,
      [{ outlineOffset: '1px' }, { outlineOffset: '8px' }, { outlineOffset: '2px' }],
      { duration: 500 },
    );
    playEffect(
      figure.querySelector('.field-note'),
      [
        { opacity: 0.25, translate: '0 5px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 280 },
    );
  }
  sound('click');
});
function draw() {
  const canvas = app.querySelector('.land');
  if (!canvas) return;
  const g = canvas.getContext('2d'),
    w = run?.resources[0] ?? 62,
    b = run?.resources[2] ?? 65;
  g.fillStyle = '#b99271';
  g.fillRect(0, 0, 320, 180);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = ['#d5ab7f', '#e1ba8c', '#bc9979'][i % 3];
    g.fillRect(i * 39 - 10, 22 + (i % 4) * 8, 55, 3);
  }
  g.fillStyle = '#f2c887';
  g.fillRect(237, 28, 25, 22);
  g.fillStyle = '#5f6c55';
  g.fillRect(0, 73, 320, 20);
  const edge = w < 35 ? 112 : w < 65 ? 98 : 85;
  g.fillStyle = '#898267';
  g.fillRect(0, 85, 320, 80);
  g.fillStyle = '#536f70';
  g.fillRect(0, edge, 320, 161 - edge);
  for (let i = 0; i < 75; i++) {
    g.fillStyle = ['#819291', '#a6a48a', '#435e60'][i % 3];
    g.fillRect((i * 83) % 320, edge + ((i * 13) % (160 - edge)), 4 + (i % 21), 1);
  }
  for (let i = 0; i < (b < 35 ? 30 : b < 65 ? 75 : 130); i++) {
    const x = (i * 73) % 320,
      y = 79 + ((i * 29) % 79);
    g.fillStyle = ['#374c3b', '#879477', '#62664c'][i % 3];
    g.fillRect(x, y - (i % 9), 1 + (i % 2), 4 + (i % 13));
  }
  g.fillStyle = '#302820';
  g.fillRect(0, 0, 320, 9);
  g.fillRect(0, 0, 18, 180);
  g.fillRect(308, 0, 12, 180);
  g.fillRect(0, 152, 320, 28);
  g.fillRect(178, 0, 5, 152);
  g.fillStyle = '#66513c';
  g.fillRect(0, 154, 320, 3);
  g.fillRect(181, 0, 2, 152);
  const background = new Image();
  background.onload = () => {
    if (canvas.closest('.hero') || run?.phase === 'letter') g.drawImage(background, 0, 0, 320, 180);
  };
  if (canvas.closest('.hero') || run?.phase === 'letter')
    background.src = 'assets/images/office.png';
}
function portrait(speaker, effect, cutout) {
  const canvas = cutout || app.querySelector('.portrait');
  if (!canvas) return;
  canvas.width = canvas.height = cutout ? 576 : 288;
  const g = canvas.getContext('2d'),
    i = speaker === 'Layla' ? 1 : speaker === 'Sami' ? 0 : Object.keys(roles).indexOf(speaker);
  g.scale(cutout ? 6 : 3, cutout ? 6 : 3);
  const skin = ['#b48a68', '#be9677', '#a77857', '#b68d6d'][i];
  const coat = ['#596d70', '#855c4e', '#5e7163', '#8c8566'][i];
  const oval = (x, y, rx, ry, colour) => {
    g.fillStyle = colour;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  if (!cutout) {
    g.fillStyle = '#39443c';
    g.fillRect(0, 0, 96, 96);
    const light = g.createLinearGradient(0, 0, 96, 96);
    light.addColorStop(0, '#a8ae8966');
    light.addColorStop(1, '#17282099');
    g.fillStyle = light;
    g.fillRect(0, 0, 96, 96);
  }
  if (speaker === 'Dates' || speaker === 'Hani' || speaker === 'Mina') {
    const cow = speaker === 'Mina',
      sheep = speaker === 'Hani',
      fur = cow ? '#efe2ca' : sheep ? '#f2e3c2' : '#c88c4e';
    oval(54, 98, 29, 46, fur);
    if (cow) {
      oval(63, 84, 13, 15, '#41312b');
      for (const x of [28, 68]) oval(x, 17, 5, 12, '#e9cc91');
    }
    if (sheep)
      for (let j = 0; j < 15; j++)
        oval(
          48 + 26 * Math.cos(j * 0.42),
          39 + 28 * Math.sin(j * 0.42),
          12,
          12,
          j % 2 ? '#e1cda8' : fur,
        );
    for (const side of [-1, 1]) {
      g.save();
      g.translate(48 + side * 28, 28);
      g.rotate(side * (sheep ? 1.9 : 1));
      oval(0, -6, 7, 15, fur);
      oval(0, -8, 4, 9, '#935240');
      g.restore();
    }
    oval(48, 40, 24, 32, sheep ? '#705143' : fur);
    if (cow) oval(36, 32, 11, 16, '#41312b');
    for (const x of [35, 61]) {
      oval(x, 34, 6, 6, '#fff1ca');
      oval(x - 1, 35, 3.8, 4.8, '#261e19');
      oval(x - 2, 33, 1.2, 1.2, 'white');
    }
    oval(48, 57, sheep ? 17 : 24, 15, cow ? '#d69280' : sheep ? '#b58b76' : '#e9b979');
    for (const x of [41, 55]) oval(x, 52, 3, 2, '#583328');
    oval(48, 61, 8, 1, '#492524');
    return;
  }
  oval(49, 101, 40, 31, speaker === 'Layla' ? '#26726d' : speaker === 'Sami' ? '#8c6439' : coat);
  g.fillStyle = skin;
  g.fillRect(39, 60, 19, 23);
  if (i === 1) {
    oval(48, 45, 29, 39, speaker === 'Layla' ? '#23605b' : '#66574a');
    oval(48, 42, 21, 29, skin);
  } else {
    oval(48, 43, 22, 30, skin);
    oval(48, 23, 24, 16, i === 3 ? '#66634f' : '#403a30');
  }
  const plane = (colour, ...pts) => {
    g.fillStyle = colour;
    g.beginPath();
    for (let k = 0; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]);
    g.closePath();
    g.fill();
  };
  if (i !== 1) {
    oval(27, 44, 4, 8, skin);
    oval(69, 44, 4, 8, skin);
    plane(
      i === 3 ? '#746e58' : '#403a30',
      25,
      28,
      30,
      19,
      66,
      19,
      70,
      44,
      62,
      31,
      51,
      29,
      34,
      33,
      28,
      44,
    );
    plane('#edc79055', 28, 23, 39, 12, 55, 11, 43, 15);
  } else {
    plane(
      speaker === 'Layla' ? '#348882' : '#8f6752',
      18,
      80,
      22,
      34,
      32,
      20,
      27,
      46,
      36,
      66,
      64,
      85,
      47,
      95,
    );
    plane('#c8966d', 22, 66, 27, 55, 42, 74, 70, 82, 43, 80);
  }
  plane('#502d2266', 59, 32, 68, 38, 65, 57, 55, 69, 47, 70, 57, 60, 54, 51, 63, 47);
  plane('#ffd79b66', 31, 46, 43, 46, 39, 51, 33, 52);
  plane('#ffdfab88', 48, 40, 45, 52, 49, 51);
  plane('#23342f99', 15, 94, 32, 73, 44, 92, 59, 77, 77, 94);
  if (i !== 1) {
    plane('#dfd5b0', 30, 74, 38, 70, 47, 86, 36, 81);
    plane('#b5ae94', 48, 86, 58, 70, 65, 74, 58, 81);
  }
  if (i === 3) plane('#514c3f', 33, 58, 46, 54, 58, 56, 64, 61, 49, 58);
  g.strokeStyle = '#4b3d30';
  g.lineWidth = 2;
  for (const x of [34, 55]) {
    g.beginPath();
    g.moveTo(x, 38);
    g.quadraticCurveTo(x + 5, 35, x + 10, 38);
    g.stroke();
    oval(x + 5, 42, 5, 1.8, '#e0c197');
    oval(x + 5, 42, 2, 2, '#302d26');
    oval(x + 4, 41, 0.65, 0.65, '#fff6ce');
  }
  g.strokeStyle = '#8c644b';
  g.beginPath();
  g.moveTo(49, 42);
  g.lineTo(46, 53);
  g.lineTo(51, 54);
  g.stroke();
  if (i === 0) {
    oval(48, 62, 17, 10, '#625344');
    oval(48, 57, 12, 5, skin);
  }
  g.strokeStyle = '#694934';
  g.beginPath();
  g.moveTo(41, 61);
  g.quadraticCurveTo(48, effect ? 65 : 62, 55, 61);
  g.stroke();
  if (speaker === 'Sami') {
    oval(48, 20, 30, 10, '#aa8653');
    oval(48, 25, 39, 4, '#e7c184');
  }
  if (i === 2) {
    g.strokeStyle = '#c5c4aa';
    g.strokeRect(31, 37, 15, 11);
    g.strokeRect(51, 37, 15, 11);
    g.beginPath();
    g.moveTo(46, 41);
    g.lineTo(51, 41);
    g.stroke();
  }
  if (i === 3) {
    g.fillStyle = '#b4ac8e';
    g.fillRect(23, 18, 50, 9);
  }
  if (!cutout)
    for (let y = 0; y < 96; y += 3) {
      g.fillStyle = '#11170d0a';
      g.fillRect(0, y, 96, 1);
    }
}
function slots(mode) {
  modal(
    mode === 'new' ? 'Choose a save slot' : 'Resume a campaign',
    [0, 1, 2]
      .map((i) => {
        const s = load(i);
        return `<p>${mode === 'new' || s ? button('Slot ' + (i + 1) + ' · ' + (s ? s.history.length + ' of 8 decisions' : 'empty'), mode + i) : 'Slot ' + (i + 1) + ' · empty or unreadable'}</p>`;
      })
      .join(''),
  );
}
function start(i, overwrite = false) {
  if (load(i) && !overwrite) {
    modal('Replace this save?', button('Replace slot ' + (i + 1), 'overwrite' + i, 'primary'));
    return;
  }
  intro = 'entering';
  officeVisit = false;
  activeRegion = 0;
  hudHidden = false;
  resetCamera();
  slot = i;
  run = {
    version: 1,
    rules: 3,
    slotId: i,
    phase: 'letter',
    resources: initial.slice(),
    history: [],
    clues: [],
  };
  selected = -1;
  screen = 'campaign';
  save();
  render();
}
function advanced() {
  return document.querySelector('#advanced')?.open ?? false;
}
const presets = [
  [45, 40, 50, 30],
  [25, 75, 65, 20],
  [55, 35, 40, 75],
];
function strategyComparison() {
  const low = scenario([...inputs.slice(0, 3), 20], coefficients, labInitial).at(-1);
  const high = scenario([...inputs.slice(0, 3), 80], coefficients, labInitial).at(-1);
  const names = ['Water', 'Biodiversity', 'Wellbeing'];
  return `<section class="strategy-comparison"><h3>Compare restoration effort</h3><p>Both strategies use the same inflow, evaporation, demand, starting values and coefficients. Effort changes habitat and wellbeing directly in this model, while water stays the same.</p><table><caption>Season 8 illustrative indices</caption><thead><tr><th>Index</th><th>Effort 20</th><th>Effort 80</th></tr></thead><tbody>${names.map((name, i) => `<tr><th>${name}</th><td>${low[i].toFixed(1)}</td><td>${high[i].toFixed(1)}</td></tr>`).join('')}</tbody></table></section>`;
}
function renderLab(target = app) {
  const labels = ['Inflow', 'Evaporation', 'Community demand', 'Restoration effort'];
  const rows = scenario(inputs, coefficients, labInitial);
  const series = compare ? [rows, compare.rows] : [rows];
  const colours = ['#8ec1c6', '#b3c694', '#f0cd8b'];
  const chart = series
    .map((set, j) =>
      colours
        .map(
          (colour, i) =>
            `<polyline fill="none" stroke="${colour}" stroke-width="2" ${j ? 'stroke-dasharray="5 4"' : ''} points="${set.map((row, k) => `${26 + k * 36},${112 - row[i]}`).join(' ')}"/>`,
        )
        .join(''),
    )
    .join('');
  target.innerHTML = `<article class="shell"><span class="eyebrow">Illustrative sandbox</span><h2>Restoration laboratory</h2><p>Starting indices (water, biodiversity, wellbeing): ${labInitial.join(' / ')}. Inputs and coefficients are invented indices. The model omits salinity, upstream operations, local differences, uncertainty and economic constraints.</p>${nav(button('Baseline', 'preset0'), button('Dry season', 'preset1'), button('Recovery effort', 'preset2'), ...(run?.history.length === 8 ? [button('Use campaign values', 'lab-campaign')] : []))}<div class="lab-grid">${labels.map((l, i) => `<label>${l} <output id="val${i}">${inputs[i]}</output>/100<input type="range" aria-label="${l}" min="0" max="100" value="${inputs[i]}" data-input="${i}"></label>`).join('')}</div><details id="advanced"><summary>Advanced model</summary><p>Water = clamp(W + a × inflow − b × evaporation − c × demand). Habitat = clamp(B + d × (new water − B) + e × effort). Wellbeing = clamp(C + 0.10 × (new water − C) + f × effort). One step represents an illustrative season. This model uses no physical flow or storage units.</p>${coefficients.map((v, i) => `<label>Coefficient ${'abcdef'[i]} <input type="number" min="0" max="1" step=".01" value="${v}" data-coefficient="${i}"></label>`).join('')}</details>${nav(button('Run eight seasons', 'calculate', 'primary'), button('Pin comparison', 'compare'), button('Reset', 'reset'), button('Export CSV', 'csv'), button('Return', 'lab-back'))}<p>Water (blue), biodiversity (green), wellbeing (sand).${compare ? ' Dashed lines show the pinned scenario.' : ''}</p><svg class="chart" viewBox="0 0 340 130" aria-label="Eight season index trends. Exact values follow in the table." role="img"><g fill="#e8dcc0" font-size="8"><text x="2" y="15">100</text><text x="7" y="64">50</text><text x="12" y="114">0</text><text x="25" y="124">0</text><text x="148" y="124">Season</text><text x="310" y="124">8</text></g><path d="M25 10V112H320 M25 62H320" fill="none" stroke="#cabfa7" stroke-opacity=".55"/>${chart}</svg><table><caption>Scenario indices out of 100</caption><thead><tr><th>Step</th><th>Water</th><th>Biodiversity</th><th>Wellbeing</th></tr></thead><tbody>${series.map((set, j) => set.map((row, i) => `<tr><th>${j ? 'Pinned' : 'Current'} ${i}</th>${row.map((n) => '<td>' + n.toFixed(1) + '</td>').join('')}</tr>`).join('')).join('')}</tbody></table>${strategyComparison()}</article>`;
}
let labFrom = 'menu';
function refreshPlot() {
  const previousControl = app.querySelector('.chart-console');
  const season = previousControl?.querySelector('input').value ?? 0;
  previousControl?.remove();
  const preview = document.createElement('div');
  renderLab(preview);
  for (const selector of ['.chart', 'table', '.strategy-comparison'])
    app.querySelector(selector)?.replaceWith(preview.querySelector(selector));
  activateSeasonReadout(app, season);
}
document.addEventListener('input', (event) => {
  const e = event.target;
  if (e.dataset.input !== undefined) {
    inputs[+e.dataset.input] = +e.value;
    document.querySelector('#val' + e.dataset.input).textContent = e.value;
    refreshPlot();
  }
  if (e.dataset.coefficient !== undefined && e.value !== '') {
    coefficients[+e.dataset.coefficient] = Math.max(0, Math.min(1, +e.value));
    refreshPlot();
  }
  if (e.dataset.setting) {
    settings[e.dataset.setting] =
      e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value;
    if (e.dataset.setting === 'liveCaptions' && !settings.liveCaptions)
      speakerScene?.write?.(speakerScene.report);
    write('settings', settings);
    syncAudio();
    document.body.classList.toggle('still', settings.motion);
    document.body.classList.toggle('instant-text', settings.text === 'instant');
  }
});
document.addEventListener('click', (event) => {
  const a = event.target.closest('button[data-action]')?.dataset.action;
  if (!a) {
    event.target.closest('.dialogue-line')?.classList.add('instant');
    return;
  }
  if (!['confirm', 'open-letter', 'next', 'outcome'].includes(a)) sound();
  if (/^choice[0-2]$/.test(a) && run?.phase === 'report') {
    selected = +a.at(-1);
    render(false);
    app.querySelector('[data-action="' + a + '"]').focus();
    return;
  }
  if (/^(new|continue|overwrite)[0-2]$/.test(a)) {
    const i = +a.at(-1);
    dialog.close();
    if (a.startsWith('continue')) {
      const saved = load(i);
      if (saved) {
        run = saved;
        slot = i;
        screen = 'campaign';
        intro = '';
        officeVisit = false;
        hudHidden = false;
        activeRegion = 0;
        resetCamera();
        selected = -1;
        render();
        if (run.phase === 'reveal' && run.filmSeen === false) playFinalFilm();
      }
    } else start(i, a.startsWith('overwrite'));
    return;
  }
  switch (a) {
    case 'new':
    case 'continue':
      slots(a);
      return;
    case 'menu':
      screen = 'menu';
      officeVisit = false;
      hudHidden = false;
      break;
    case 'wake':
      intro = intro === 'entering' ? 'awakening' : '';
      break;
    case 'skip-intro':
      intro = '';
      break;
    case 'close-observation':
      app.querySelector('.office-observation')?.remove();
      if (app.querySelector('.office-picture'))
        app.querySelector('.office-picture').style.transform = '';
      return;
    case 'chair':
      focusOffice('chair', () => officeObservation('The chair', 'Someone was here before me.'));
      return;
    case 'open-letter':
      sound('paper');
      intro = '';
      focusOffice('open-letter', () => {
        if (app.querySelector('.desk-letter')) return;
        const sheet = document.createElement('section');
        sheet.className = 'desk-letter';
        const desk = app.querySelector('.object-open-letter').getBoundingClientRect();
        sheet.style.setProperty('--desk-x', desk.left + desk.width / 2 + 'px');
        sheet.style.setProperty('--desk-y', desk.top + desk.height / 2 + 'px');
        sheet.innerHTML =
          '<div class="desk-envelope" aria-hidden="true"><span class="envelope-flap"></span></div><div class="letter-spark" aria-hidden="true"></div><article><div class="paper-emblem" aria-hidden="true"></div><h2>On your desk</h2><p>The river communities are waiting for your first decision. Their reports are on the desk. Listen to them before you decide what comes next.</p><p class="signature">— N.</p>' +
          nav(button('Open the reports', 'report', 'primary'), button('Back', 'fold-letter')) +
          '</article>';
        for (const child of app.children) child.inert = true;
        app.append(sheet);
        sheet.querySelector('button').focus();
        sheet.addEventListener(
          'click',
          () => sheet.getAnimations({ subtree: true }).forEach((a) => a.finish()),
          { once: true },
        );
      });
      return;
    case 'fold-letter': {
      const sheet = app.querySelector('.desk-letter');
      if (!sheet || sheet.inert) return;
      const picture = app.querySelector('.office-picture');
      if (picture) picture.style.transform = '';
      const finish = () => {
        sheet.remove();
        for (const child of app.children) child.inert = false;
        app.querySelector('.object-open-letter')?.focus();
      };
      if (motionOff()) {
        finish();
        return;
      }
      sheet.inert = true;
      const close = sheet.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(10px)' }], {
        duration: 210,
        easing: 'ease-in',
      });
      close.finished.then(finish, finish);
      return;
    }
    case 'office-map':
      focusOffice('office-map', () =>
        officeObservation('The window', 'Beyond the glass, the river is already moving.'),
      );
      return;
    case 'office-journal':
      focusOffice('office-journal', () =>
        officeObservation('Desk journal', 'N. left the journal for the next administrator.'),
      );
      return;
    case 'credits':
      modal(
        'Credits',
        '<p>The campaign and characters are fictional. The game uses historical satellite imagery with illustrative environmental overlays.</p><p><a href="SOURCES.md">Sources and credits</a></p>',
      );
      return;
    case 'visit-office':
      officeVisit = true;
      intro = '';
      break;
    case 'return-world':
      officeVisit = false;
      break;
    case 'atlas':
      fitCountry();
      return;
    case 'layers':
      rawImagery = !rawImagery;
      world.classList.toggle('raw', rawImagery);
      updateWorldStatus();
      return;
    case 'fold-report': {
      const report = app.querySelector('.field-report');
      const folded = report.classList.toggle('folded');
      const tab = report.querySelector('.report-tab');
      tab.setAttribute('aria-expanded', String(!folded));
      tab.textContent = folded
        ? 'Back to season report'
        : selected >= 0
          ? 'View map forecast'
          : 'Season report';
      return;
    }
    case 'zoom-out':
      zoomAt(0.8);
      return;
    case 'zoom-in':
      zoomAt(1.25);
      return;

    case 'reset-camera':
      resetCamera();
      return;
    case 'hide-hud':
    case 'restore-hud':
      toggleHud();
      return;
    case 'inspect0':
    case 'inspect1':
    case 'inspect2': {
      activeRegion = +a.at(-1);
      const panel = app.querySelector('.region-panel');
      panel.outerHTML = regionPanel();
      app.querySelector('.region-panel details').open = true;
      app.querySelector('.region-panel [data-action="' + a + '"]').focus({ preventScroll: true });
      syncWorld(true, run.resources);
      surveyRegion(activeRegion);
      return;
    }

    case 'settings':
      modal(
        'Settings',
        `<div class="preferences">
  <fieldset><legend>Audio</legend><label><input data-setting="sound" type="checkbox" ${settings.sound ? 'checked' : ''}> Sound</label><label><input data-setting="voices" type="checkbox" ${settings.voices ? 'checked' : ''}> Character voices</label><label><input data-setting="liveCaptions" type="checkbox" ${settings.liveCaptions ? 'checked' : ''}> Type dialogue as characters speak</label><label><input data-setting="music" type="checkbox" ${settings.music ? 'checked' : ''}> Ambience and film score</label><label>Volume <input data-setting="volume" type="range" min="0" max="100" value="${settings.volume}"></label></fieldset>
  <fieldset><legend>Motion</legend><label><input data-setting="motion" type="checkbox" ${settings.motion ? 'checked' : ''}> Reduce motion</label><label>Map effects <select data-setting="quality"><option value="high" ${settings.quality === 'high' ? 'selected' : ''}>Full</option><option value="low" ${settings.quality === 'low' ? 'selected' : ''}>Low</option></select></label></fieldset>
  <fieldset><legend>Text</legend><label>Dialogue speed <select data-setting="text"><option value="standard" ${settings.text === 'standard' ? 'selected' : ''}>Standard</option><option value="instant" ${settings.text === 'instant' ? 'selected' : ''}>Instant</option></select></label></fieldset>
  <fieldset><legend>Controls</legend><p>Drag to pan. Scroll or pinch to zoom. Press / to toggle the HUD and 1–3 to select an order.</p>${button('Reset camera', 'reset-camera')}</fieldset>
 </div>`,
      );
      return;
    case 'letter':
      modal('Fictional letter', letter);
      return;
    case 'map':
      modal('Wetland map', map(false));
      return;
    case 'region0':
    case 'region1':
    case 'region2':
      modal(
        'Schematic region',
        [
          'River channels and seasonal reed beds.',
          'Open water beside settlements.',
          'Shallow pools and reed habitat.',
        ][+a.at(-1)] +
          '<p>Indices describe the whole fictional region.</p>' +
          stats(run.resources) +
          button('Back to map', 'map'),
      );
      return;
    case 'archive': {
      const unlocked = run?.history.length === 8 || read('unlocked', false);
      modal(
        'Archive',
        `<p>N. is the fictional former administrator. The office records are invented for the campaign.</p><p>${unlocked ? 'The historical record is available below.' : 'The historical record opens at the end of any campaign.'}</p>${unlocked ? evidence + map() + historical + continuingEvidence : ''}${button('Restoration laboratory', 'lab')}`,
      );
      return;
    }
    case 'runs': {
      const list = read('runs', []);
      const valid = Array.isArray(list)
        ? list.filter(
            (h) =>
              Array.isArray(h) &&
              h.length === 8 &&
              h.every(
                (e) =>
                  e &&
                  Number.isInteger(e.choice) &&
                  e.choice >= 0 &&
                  e.choice < 3 &&
                  bounded(e.after),
              ),
          )
        : [];
      modal(
        'Past campaigns',
        valid
          .map(
            (h, i) =>
              '<details><summary>Campaign ' +
              (i + 1) +
              ' · ' +
              h
                .at(-1)
                .after.map((n, j) => names[j] + ' ' + n)
                .join(' / ') +
              '</summary><ol>' +
              h.map((e, j) => '<li>' + campaign[j].choices[e.choice].label + '</li>').join('') +
              '</ol></details>',
          )
          .join('') || '<p>Finish a campaign to add it here.</p>',
      );
      return;
    }
    case 'journal':
      if (run) investigationBoard();
      return;
    case 'report':
      if (dialog.open) dialog.close();
      if (run.phase === 'letter') {
        run.phase = 'report';
        intro = '';
        officeVisit = false;
        mapEntry = true;
        resetCamera();
        if (!motionOff()) painted.tilt = 0;
        save();
      }
      break;
    case 'confirm': {
      if (run.phase !== 'report' || selected < 0) return;
      const i = run.history.length,
        t = campaign[i],
        before = run.resources,
        after = project(before, t, t.choices[selected], run.history, run.rules ?? 1);
      if (!after) return;
      const label = t.choices[selected].label;
      const cue =
        selected === worksChoice[i]
          ? /canal|channel|levee|bank|infrastructure|repair|restore/i.test(label)
            ? 'build'
            : 'repair'
          : /meeting|community|cooperatives|monitor|survey/i.test(label)
            ? 'crowd'
            : /water/i.test(label)
              ? 'water'
              : 'paper';
      run.history.push({
        turnId: t.id,
        choiceId: t.choices[selected].id,
        choice: selected,
        before,
        after,
        actualDelta: after.map((n, i) => n - before[i]),
      });
      run.resources = after;
      run.phase = 'effect';
      selected = -1;
      save();
      render();
      app.querySelector('.field-report')?.classList.add('decision-landed');
      sound(cue);
      commitFeedback(before, after);
      return;
    }
    case 'next':
      if (run.phase === 'effect' && run.history.length < 8) sound('season');
      if (run.phase === 'effect' && run.history.length < 8) seasonTransition();
      if (run.phase !== 'effect') return;
      run.phase = run.history.length === 8 ? 'reveal' : 'report';
      if (run.phase === 'reveal') {
        run.filmSeen = false;
        write('unlocked', true);
        const old = read('runs', []);
        write('runs', [run.history, ...(Array.isArray(old) ? old : [])].slice(0, 10));
      }
      save();
      if (run.phase === 'reveal') {
        playFinalFilm();
        return;
      }
      break;
    case 'watch-film':
      playFinalFilm();
      return;
    case 'share-lesson': {
      const local =
        location.protocol === 'file:' ||
        ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
      const url = local
        ? new URL('https://github.com/obsidian-crezo/NT_Hackathon_Vectis')
        : new URL('classroom.html', location.href);
      const status = app.querySelector('.share-status');
      awaitShare(url, status);
      return;
    }
    case 'replay':
      slots('new');
      return;
    case 'lab':
      labFrom = screen;
      screen = 'lab';
      if (dialog.open) dialog.close();
      break;
    case 'lab-back':
      screen = labFrom;
      break;
    case 'compare':
      compare = {
        rows: scenario(inputs, coefficients, labInitial),
        inputs: inputs.slice(),
        coefficients: coefficients.slice(),
      };
      break;
    case 'lab-campaign':
      labInitial = [run.resources[0], run.resources[2], run.resources[3]];
      compare = null;
      break;
    case 'reset':
      labInitial = [60, 60, 60];
      compare = null;
      inputs = [45, 40, 50, 30];
      coefficients = [0.18, 0.12, 0.1, 0.12, 0.06, 0.04];
      break;
    case 'preset0':
    case 'preset1':
    case 'preset2':
      inputs = presets[+a.at(-1)].slice();
      break;
    case 'calculate':
      break;
    case 'csv': {
      const open = advanced();
      render(false);
      document.querySelector('#advanced').open = open;
      app.querySelector('[data-action="csv"]').focus();
      const sets = [
        { rows: scenario(inputs, coefficients, labInitial), inputs, coefficients },
        ...(compare ? [compare] : []),
      ];
      const csv =
        'scenario,step,water_index,biodiversity_index,wellbeing_index,inflow_index,evaporation_index,demand_index,restoration_index,water_inflow_coefficient,water_evaporation_coefficient,water_demand_coefficient,habitat_water_coefficient,habitat_restoration_coefficient,wellbeing_water_coefficient,wellbeing_restoration_coefficient\n' +
        sets
          .flatMap((s, j) =>
            s.rows.map((row, i) =>
              [
                j ? 'pinned' : 'current',
                i,
                ...row,
                ...s.inputs,
                ...s.coefficients.slice(0, 5),
                0.1,
                s.coefficients[5],
              ].join(','),
            ),
          )
          .join('\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'restoration-scenarios.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    default:
      if (/^clue[0-7]$/.test(a)) {
        const n = +a.at(-1);
        if (!run.clues.includes(n)) {
          run.clues.push(n);
          save();
        }
        investigationBoard(n);
        return;
      }
      return;
  }
  const open = advanced();
  render();
  if (open && advanced() === false && document.querySelector('#advanced'))
    document.querySelector('#advanced').open = true;
});
render(false);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || dialog.open || event.defaultPrevented) return;
  clearTimeout(officeFocusTimer);
  const picture = app.querySelector('.office-picture');
  if (picture) picture.style.transform = '';
  app
    .querySelector('.desk-letter [data-action=fold-letter], [data-action=close-observation]')
    ?.click();
});

document.addEventListener('keydown', (event) => {
  if (
    event.repeat ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    dialog.open ||
    world.hidden ||
    hudHidden ||
    run?.phase !== 'report' ||
    event.target.closest('input,select,textarea,[contenteditable]')
  )
    return;
  if (/^[123]$/.test(event.key)) {
    const choice = app.querySelector('[data-action="choice' + (Number(event.key) - 1) + '"]');
    if (choice && !choice.disabled) {
      event.preventDefault();
      choice.click();
    }
  }
  if (
    event.key === 'Enter' &&
    event.target.closest('.order-tile')?.getAttribute('aria-pressed') === 'true'
  ) {
    event.preventDefault();
    app.querySelector('[data-action="confirm"]')?.click();
  }
});
