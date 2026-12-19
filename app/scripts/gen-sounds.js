#!/usr/bin/env node
/**
 * Synthesises every sound effect the app uses into assets/sounds/*.wav.
 * All audio is generated procedurally, so the app ships with no third-party
 * (copyrighted) sound files. Re-run with: npm run gen:sounds
 */
const fs = require('fs');
const path = require('path');

const RATE = 44100;
const OUT = path.join(__dirname, '..', 'assets', 'sounds');

// Deterministic PRNG so the generated files are reproducible.
let seed = 1337;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rand() * 2 - 1;

function writeWav(name, samples) {
  const data = Buffer.alloc(samples.length * 2);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.9 / peak : 1;
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s * gain));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  });
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name), Buffer.concat([header, data]));
  console.log('wrote', name, (samples.length / RATE).toFixed(2) + 's');
}

const buf = (seconds) => new Float64Array(Math.floor(seconds * RATE));

/** Glass shattering: an impact thump, a burst of bright noise and tinkling shards. */
function glass() {
  const out = buf(1.6);
  // Low impact thump.
  for (let i = 0; i < 0.12 * RATE; i++) {
    const t = i / RATE;
    out[i] += Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t * 35) * 0.9;
  }
  // Bright crack: high-passed noise burst.
  let prev = 0;
  for (let i = 0; i < 0.5 * RATE; i++) {
    const t = i / RATE;
    const n = noise();
    const hp = n - prev;
    prev = n;
    out[i] += hp * Math.exp(-t * 9) * 0.8;
  }
  // Falling shards: many short high sine pings.
  for (let k = 0; k < 45; k++) {
    const start = Math.floor((0.02 + rand() * 1.2) * RATE);
    const f = 2500 + rand() * 6000;
    const len = Math.floor((0.04 + rand() * 0.12) * RATE);
    const amp = 0.15 + rand() * 0.35;
    for (let i = 0; i < len && start + i < out.length; i++) {
      const t = i / RATE;
      out[start + i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 45) * amp;
    }
  }
  return out;
}

/** Two-tone siren sweep, loops seamlessly (exactly 2 cycles). */
function alarm() {
  const out = buf(2.0);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const f = 700 + 500 * (0.5 - 0.5 * Math.cos(2 * Math.PI * t));
    phase += (2 * Math.PI * f) / RATE;
    // Square-ish wave for a harsh alarm feel.
    out[i] = Math.tanh(Math.sin(phase) * 3) * 0.7;
  }
  return out;
}

/** Short terminal blip. */
function beep() {
  const out = buf(0.07);
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, t * 400) * Math.exp(-t * 30);
    out[i] = (Math.sin(2 * Math.PI * 1500 * t) > 0 ? 1 : -1) * env * 0.5;
  }
  return out;
}

/** One second of TV static, loopable. */
function staticNoise() {
  const out = buf(1.0);
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    lp = lp * 0.6 + noise() * 0.4;
    out[i] = lp * (0.8 + 0.2 * Math.sin(2 * Math.PI * 50 * (i / RATE)));
  }
  return out;
}

/** Squish: short downward pitch blob. */
function squish() {
  const out = buf(0.18);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const f = 380 * Math.exp(-t * 12) + 60;
    phase += (2 * Math.PI * f) / RATE;
    out[i] = (Math.sin(phase) * 0.7 + noise() * 0.3) * Math.exp(-t * 18);
  }
  return out;
}

/** Cheerful "ta-da!" reveal jingle followed by a cartoon wobble. */
function reveal() {
  const notes = [
    [523.25, 0.0, 0.12],
    [659.25, 0.12, 0.12],
    [783.99, 0.24, 0.12],
    [1046.5, 0.36, 0.45],
  ];
  const out = buf(1.5);
  for (const [f, start, dur] of notes) {
    const s = Math.floor(start * RATE);
    const len = Math.floor(dur * RATE);
    for (let i = 0; i < len; i++) {
      const t = i / RATE;
      const env = Math.min(1, t * 200) * Math.exp(-t * 4);
      const v =
        Math.sin(2 * Math.PI * f * t) * 0.6 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.2 +
        Math.sin(2 * Math.PI * f * 3 * t) * 0.1;
      out[s + i] += v * env;
    }
  }
  // Wobble "boing" at the end.
  let phase = 0;
  const s = Math.floor(0.85 * RATE);
  for (let i = 0; s + i < out.length; i++) {
    const t = i / RATE;
    const f = 300 + 120 * Math.sin(2 * Math.PI * 9 * t);
    phase += (2 * Math.PI * f) / RATE;
    out[s + i] += Math.sin(phase) * Math.exp(-t * 5) * 0.5;
  }
  return out;
}

fs.mkdirSync(OUT, { recursive: true });
writeWav('glass.wav', glass());
writeWav('alarm.wav', alarm());
writeWav('beep.wav', beep());
writeWav('static.wav', staticNoise());
writeWav('squish.wav', squish());
writeWav('reveal.wav', reveal());
