import { opt } from "./kit";
let ctx: AudioContext;
export function sound(on: boolean) {
  if (!ctx) {
    ctx = new AudioContext();
    const a = ctx,
      b = a.createBuffer(1, a.sampleRate * 6, a.sampleRate);
    let data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    let src = a.createBufferSource(),
      filter = a.createBiquadFilter(),
      gain = a.createGain();
    src.buffer = b;
    src.loop = true;
    src.connect(filter).connect(gain).connect(a.destination);
    src.start();
    gain.gain.value = 0.105;
    setInterval(() => {
      if (a.state !== "running") return;
      filter.frequency.setTargetAtTime(
        (opt.theme === 2 ? 3850 : 640) +
          Math.sin(a.currentTime) * opt.wind * 240,
        a.currentTime,
        0.5,
      );
    }, 300);
    for (let f of [196, 293.66, 392.4, 493.88]) {
      let osc = a.createOscillator(),
        level = a.createGain();
      osc.frequency.value = f;
      level.gain.value = 0.008;
      osc.connect(level).connect(a.destination);
      osc.start();
    }
  }
  if (on) ctx.resume();
  else ctx.suspend();
}
