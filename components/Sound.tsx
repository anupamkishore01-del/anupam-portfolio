import { useEffect, useRef, useState } from "react";

// All sound is synthesized on demand. No network requests or automatic playback.
function score() {
  const ctx = new AudioContext();
  const bus = ctx.createGain(),
    filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 480;
  filter.connect(bus).connect(ctx.destination);
  bus.gain.value = 0;
  bus.gain.setTargetAtTime(0.18, ctx.currentTime, 0.48);
  const hum = [55, 110.08, 164.9, 220, 329.63, 440.25].map((hz, i) => {
    const tone = ctx.createOscillator(),
      envelope = ctx.createGain();
    tone.type = i < 3 ? "triangle" : "sine";
    tone.frequency.value = hz;
    const breath = ctx.createOscillator(),
      range = ctx.createGain();
    breath.frequency.value = 0.046 + 0.013 * i;
    envelope.gain.value = 0.17 / (1 + i * 0.5);
    range.gain.value = envelope.gain.value * 0.72;
    breath.connect(range).connect(envelope.gain);
    breath.start();
    tone.connect(envelope).connect(filter);
    tone.start();
    return tone;
  });
  let last = -1;
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>(
      "#home,#about,.deckItem,#skills,#credentials,#contact",
    ),
  );
  const notes = [
    440, 659.26, 554.37, 493.88, 659.26, 739.99, 587.33, 493.88, 659.26, 880,
  ];
  function chime(hz: number) {
    for (const [mult, delay, level] of [
      [1, 0, 0.29],
      [1.5, 0.21, 0.12],
      [2, 0.42, 0.07],
    ]) {
      const bell = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime + delay;
      bell.frequency.value = hz * mult;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.9);
      bell.connect(gain).connect(bus);
      bell.start(t);
      bell.stop(t + 3);
    }
  }
  let frame = 0;
  const change = () => {
    frame = 0;
    let active = 0;
    sections.forEach((s, i) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.5) active = i;
    });
    const lift = Math.min((scrollY / innerHeight) * 1.5, 1);
    filter.frequency.setTargetAtTime(340 + lift * 580, ctx.currentTime, 0.25);
    if (active === last) return;
    last = active;
    const n = notes[active];
    hum[3].frequency.setTargetAtTime(n / 2, ctx.currentTime, 0.55);
    hum[5].frequency.setTargetAtTime(n, ctx.currentTime, 0.8);
    chime(n);
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(change);
  };
  const visibility = () => {
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  };
  change();
  window.addEventListener("scroll", schedule, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  return {
    ctx,
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", visibility);
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.055);
      setTimeout(() => void ctx.close(), 320);
    },
  };
}
export default function Sound() {
  const sound = useRef<ReturnType<typeof score>>();
  const [on, set] = useState(false);
  const [failed, fail] = useState(false);
  function off() {
    sound.current?.stop();
    sound.current = undefined;
    set(false);
  }
  useEffect(() => () => sound.current?.stop(), []);
  async function toggle() {
    if (sound.current) {
      off();
      return;
    }
    try {
      const player = score();
      sound.current = player;
      await player.ctx.resume();
      if (sound.current === player) set(true);
    } catch {
      off();
      fail(true);
    }
  }
  const title = failed
    ? "Sound unavailable"
    : on
      ? "Mute sound"
      : "Enable sound";
  return (
    <button
      type="button"
      className="sound"
      title={title}
      aria-label={title}
      aria-pressed={on}
      disabled={failed}
      onClick={toggle}
    >
      {[5, 12, 19, 9, 15, 6].map((n, i) => (
        <i key={n} style={{ height: n, animationDelay: -i * 0.19 + "s" }} />
      ))}
    </button>
  );
}
