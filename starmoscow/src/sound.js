// A small, locally synthesized jazz trio. Audio is created only on a user gesture.
import { s } from './core.js';
export function soundtrack(button) {
  let ctx,
    bus,
    timer,
    tick = 0,
    next,
    enabled = false,
    grinder,
    stream,
    room,
    phase = 0;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  function envelope(target, at, level, duration, attack = 0.011) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + attack);
    g.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    g.connect(target);
    return g;
  }
  function tone(type, freq, at, g, duration, end) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, at + duration);
    osc.connect(g);
    osc.start(at);
    osc.stop(at + duration + 0.01);
  }
  function piano(n, at, amp, d) {
    const f = hz(n);
    tone('sine', f, at, envelope(room, at, amp, d, 0.016), d);
    tone('sine', f * 2.002, at, envelope(room, at, amp * 0.31, d * 0.45), d * 0.45);
    tone('sine', f * 3.995, at, envelope(room, at, amp * 0.135, 0.27, 0.005), 0.28);
  }
  let noise;
  function air(target, freq, Q, at, d) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = Q;
    src.buffer = noise;
    src.loop = true;
    src.connect(filter);
    filter.connect(target);
    src.start(at, Math.random() * 1.5);
    if (d) src.stop(at + d);
  }
  function layer(...bands) {
    let g = ctx.createGain();
    g.gain.value = 0;
    g.connect(bus);
    bands.forEach(([f, q]) => air(g, f, q, ctx.currentTime));
    return g;
  }
  function init() {
    ctx = new AudioContext();
    bus = ctx.createGain();
    bus.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    bus.connect(limiter);
    limiter.connect(ctx.destination);
    room = ctx.createGain();
    room.connect(bus);
    let delay = ctx.createDelay(),
      send = ctx.createGain();
    delay.delayTime.value = 0.21;
    send.gain.value = 0.14;
    room.connect(delay);
    delay.connect(send);
    send.connect(bus);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    let values = noise.getChannelData(0);
    for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1;
    grinder = layer([215, 1.3], [590, 5], [1350, 3]);
    tone('triangle', 109, ctx.currentTime, grinder, 3600);
    stream = layer([630, 1.25], [2600, 1.1]);
  }
  // Roots, four-note piano voicings and a sparse top line in swung eighths.
  const bars = [
    [38, [53, 60, 64, 69], [0, 0, 76, 0, 0, 72, 69, 0]],
    [43, [53, 59, 64, 69], [71, 0, 0, 0, 69, 67, 0, 0]],
    [36, [52, 59, 62, 67], [0, 67, 71, 0, 74, 0, 0, 71]],
    [45, [55, 61, 64, 70], [69, 0, 0, 0, 0, 0, 64, 0]],
    [38, [53, 57, 60, 64], [65, 0, 0, 69, 72, 0, 76, 0]],
    [43, [53, 58, 59, 63], [75, 0, 0, 0, 0, 74, 71, 0]],
    [36, [52, 57, 62, 67], [72, 0, 0, 0, 67, 0, 0, 0]],
    [40, [50, 56, 60, 64], [0, 0, 64, 0, 68, 0, 69, 0]],
  ];
  const beat = 60 / 76;
  function schedule() {
    if (!enabled || document.hidden) return;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.04;
    while (next < ctx.currentTime + 0.23) {
      const slot = tick % 8,
        bar = Math.floor(tick / 8) % 8,
        [root, chord, melody] = bars[bar];
      if (slot === 0 || slot === 4) {
        const f = hz(root + (slot ? 7 : 0));
        tone('sine', f * 1.04, next, envelope(bus, next, 0.32, 1.65), 1.65, f * 0.96);
        tone('triangle', f * 2, next, envelope(bus, next, 0.055, 0.65), 0.65);
      }
      if (slot === 0 || slot === (bar % 2 ? 5 : 3))
        chord.forEach((n, j) => piano(n, next + j * 0.014, slot ? 0.04 : 0.066, slot ? 1.75 : 3.75));
      if (melody[slot]) piano(melody[slot], next + 0.026, 0.092, 2.4);
      if (slot % 2 === 0) air(envelope(bus, next, 0.036, slot % 4 ? 0.4 : 0.18), 6500, 0.5, next, 0.42);
      if (slot % 4 === 2) air(envelope(bus, next, 0.044, 0.48, 0.06), 2600, 0.76, next, 0.49);
      if (phase > 0.21 && phase < 2.57) {
        for (let i = 0; i < 8; i++) {
          const at = next + i * 0.032 + Math.random() * 0.018,
            f = 640 + Math.random() * 1600;
          const g = envelope(bus, at, 0.019 + Math.random() * 0.04, 0.071, 0.001);
          air(g, f, 1.3, at, 0.075);
          tone('sine', f * 0.46, at, g, 0.038, f * 0.29);
        }
      }
      if (phase > 3.64 && phase < 4.4)
        for (let i = 0; i < 5; i++) {
          const at = next + i * 0.043,
            f = 315 + Math.random() * 330;
          tone('sine', f, at, envelope(bus, at, 0.023, 0.1), 0.1, f * 1.93);
        }
      next += beat * (slot % 2 ? 0.37 : 0.63);
      tick++;
    }
  }
  function update(t) {
    const previous = phase;
    phase = t;
    if (!enabled) return;
    const now = ctx.currentTime;
    // A soft contact and short brush as the loose edge settles.
    if (previous < 5.28 && t >= 5.28 && t < 5.52 && t - previous < 0.26) {
      air(envelope(bus, now, 0.14, 0.12, 0.004), 920, 0.84, now, 0.13);
      tone('sine', 234, now, envelope(bus, now, 0.1, 0.095, 0.003), 0.1, 112);
      air(envelope(bus, now, 0.068, 0.36, 0.15), 3800, 0.74, now, 0.37);
    }
    grinder.gain.setTargetAtTime(0.097 * s(1.33, 1.86, t) * (1 - s(2.07, 2.58, t)), now, 0.11);
    stream.gain.setTargetAtTime(0.112 * s(3.54, 3.83, t) * (1 - s(4.09, 4.41, t)), now, 0.12);
  }
  async function toggle() {
    try {
      if (!ctx) init();
      const on = enabled && !document.hidden;
      clearInterval(timer);
      if (on) {
        await ctx.resume();
        next = ctx.currentTime + 0.045;
        update(phase);
        schedule();
        timer = setInterval(schedule, 64);
      }
      bus.gain.setTargetAtTime(on ? 0.55 : 0, ctx.currentTime, 0.046);
      if (!on)
        setTimeout(() => {
          if (!enabled || document.hidden) ctx.suspend();
        }, 320);
    } catch {
      enabled = false;
      button.title = 'Звук недоступен';
      button.disabled = true;
    }
    button.setAttribute('aria-pressed', String(enabled));
    if (!button.disabled) button.title = enabled ? 'Выключить звук' : 'Включить джаз и звуки кофе';
    button.setAttribute('aria-label', button.title);
  }
  button.onclick = () => {
    enabled = !enabled;
    toggle();
  };
  document.addEventListener('visibilitychange', () => {
    if (enabled) toggle();
  });
  return update;
}
