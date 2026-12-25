/**
 * Fully procedural WebAudio effects — no audio files.
 * The context is created lazily from the first user gesture (start button),
 * so every method is a safe no-op until init() has run.
 */
// ---------------------------------------------------------------- music score
// A joyous 8-bar flying theme: C - F - C - G / Am - F - G - C, with a skipping
// melody, arpeggio sparkle, string-like pads, and bell doublings.
// MIDI note numbers; null = rest. 8 eighth-notes per bar.
const MUSIC_ROOTS = [48, 41, 48, 43, 45, 41, 43, 48]; // C3 F2 C3 G2 A2 F2 G2 C3
const MUSIC_TRIADS = [
  [60, 64, 67], [57, 60, 65], [60, 64, 67], [59, 62, 67],
  [57, 60, 64], [57, 60, 65], [59, 62, 67], [60, 64, 67],
];
const MUSIC_MELODY: (number | null)[][] = [
  [72, 76, 79, null, 76, 79, 81, null],
  [81, 79, 77, 76, 77, null, 74, null],
  [72, 76, 79, 76, 84, null, 79, null],
  [81, 79, 74, 71, 74, null, 79, null],
  [76, 72, 69, 72, 76, null, 81, null],
  [81, 84, 81, 77, 81, null, 77, null],
  [79, 81, 83, 84, 83, 81, 79, 74],
  [76, null, 74, null, 72, null, null, null],
];
const midiHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/** How a jet sounds: turbine pitch in Hz at full power, whine and roar levels, and afterburner crackle. */
export interface JetVoice { whine: number; hiss: number; roar: number; burner: number }

export class AudioFx {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private sfxMuted = localStorage.getItem('bluemax-mute-sfx') === '1';
  private musicMuted = localStorage.getItem('bluemax-mute-music') === '1';
  private engineGain!: GainNode;
  private engineFilter!: BiquadFilterNode;
  private engineOscA!: OscillatorNode;
  private engineOscB!: OscillatorNode;
  private jet: JetVoice | null = null;
  private jetGain!: GainNode;
  private jetRumble!: BiquadFilterNode;
  private jetRumbleGain!: GainNode;
  private jetBlast!: BiquadFilterNode;
  private jetBlastGain!: GainNode;
  private jetBurner!: GainNode;
  private jetWhine!: { osc: OscillatorNode; gain: GainNode; ratio: number; level: number }[];
  private sirenGain!: GainNode;
  private sirenOsc!: OscillatorNode[];
  private rainGain!: GainNode;
  private noise!: AudioBuffer;
  private muted = false;
  private musicGain!: GainNode;
  private musicOn = false;
  private nextNoteTime = 0;
  private songPos = 0;

  init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(ctx.destination);

    // Separate buses: sound effects vs music, each independently mutable.
    this.sfx = ctx.createGain();
    this.sfx.gain.value = this.sfxMuted ? 0 : 1;
    this.sfx.connect(this.master);

    // One second of white noise, reused by guns and explosions.
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // Engine drone: two detuned oscillators through a lowpass.
    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 400;
    this.engineOscA = ctx.createOscillator();
    this.engineOscA.type = 'sawtooth';
    this.engineOscA.frequency.value = 55;
    this.engineOscB = ctx.createOscillator();
    this.engineOscB.type = 'square';
    this.engineOscB.frequency.value = 27;
    this.engineOscA.connect(this.engineFilter);
    this.engineOscB.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfx);
    this.engineOscA.start();
    this.engineOscB.start();

    this.buildJet(ctx);
    this.buildSiren(ctx);

    // Rain: looped noise through a lowpass, silent until weather calls for it.
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.noise;
    rainSrc.loop = true;
    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 950;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;
    rainSrc.connect(rainLp).connect(this.rainGain).connect(this.sfx);
    rainSrc.start();
  }

  /** Jet engine: low rumble, broadband blast, turbine whine and afterburner crackle. */
  private buildJet(ctx: AudioContext): void {
    this.jetGain = ctx.createGain();
    this.jetGain.gain.value = 0;
    this.jetGain.connect(this.sfx);

    // Four seconds of noise: long enough that the loop has no audible beat.
    const n = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // Crackle: the same length of noise, broken into short irregular bursts.
    const pops = ctx.createBuffer(1, n, ctx.sampleRate);
    const c = pops.getChannelData(0);
    let env = 0;
    for (let i = 0; i < n; i++) {
      if (Math.random() < 55 / ctx.sampleRate) env = 0.4 + Math.random() * 0.6;
      env *= 1 - 70 / ctx.sampleRate;
      c[i] = d[i] * env;
    }
    const noise = (buffer: AudioBuffer, type: BiquadFilterType, freq: number, q: number, out: AudioNode): BiquadFilterNode => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      src.connect(f).connect(out);
      src.start();
      return f;
    };
    const gain = (): GainNode => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(this.jetGain);
      return g;
    };
    this.jetRumbleGain = gain();
    this.jetRumble = noise(buf, 'lowpass', 160, 0.8, this.jetRumbleGain);
    this.jetBlastGain = gain();
    this.jetBlast = noise(buf, 'bandpass', 600, 0.5, this.jetBlastGain);
    this.jetBurner = gain();
    noise(pops, 'lowpass', 900, 0.6, this.jetBurner);

    // Compressor and turbine tones, slightly out of tune with each other.
    this.jetWhine = [[1, 1], [1.013, 0.7], [1.52, 0.35]].map(([ratio, level]) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const g = gain();
      osc.connect(g);
      osc.start();
      return { osc, gain: g, ratio, level };
    });
  }

  /** Dive siren: two rough tones a fifth apart, silent until the dive. */
  private buildSiren(ctx: AudioContext): void {
    this.sirenGain = ctx.createGain();
    this.sirenGain.gain.value = 0;
    const body = ctx.createBiquadFilter();
    body.type = 'bandpass';
    body.frequency.value = 950;
    body.Q.value = 0.7;
    body.connect(this.sirenGain).connect(this.sfx);
    this.sirenOsc = [1, 1.5].map((ratio) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 300 * ratio;
      o.connect(body);
      o.start();
      return o;
    });
  }

  /** Wail of a dive siren: 0 is silent, 1 a full-speed dive. */
  setSiren(dive: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sirenOsc.forEach((o, i) => o.frequency.setTargetAtTime((300 + dive * 560) * (i ? 1.5 : 1), t, 0.12));
    this.sirenGain.gain.setTargetAtTime(dive < 0.03 ? 0 : 0.05 + dive * 0.13, t, 0.1);
  }

  /** Choose the engine: a jet voice, or null for a propeller. Works before the audio has started. */
  setJet(voice: JetVoice | null): void {
    this.jet = voice;
  }

  // ------------------------------------------------------------- music

  /** Start the looping adventure theme (safe to call repeatedly). */
  startMusic(): void {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicMuted ? 0 : 0.5;
    this.musicGain.connect(this.master);
    this.nextNoteTime = this.ctx.currentTime + 0.15;
    window.setInterval(() => this.scheduleMusic(), 200);
  }

  private scheduleMusic(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const beat = 60 / 126; // 126 BPM — brighter step
    const eighth = beat / 2;
    while (this.nextNoteTime < ctx.currentTime + 0.6) {
      const bar = Math.floor(this.songPos / 8) % 8;
      const step = this.songPos % 8;
      const t = this.nextNoteTime;
      const triad = MUSIC_TRIADS[bar];

      // Bouncing bass: root on the strong beats, the fifth answering.
      if (step % 2 === 0) {
        const note = step % 4 === 0 ? MUSIC_ROOTS[bar] : MUSIC_ROOTS[bar] + 7;
        this.tone(note, t, beat * 0.8, 'sawtooth', 0.07, 340);
      }
      // String-like pad swelling in at each bar line.
      if (step === 0) {
        for (const n of triad) this.tone(n, t, beat * 3.9, 'sawtooth', 0.016, 750, 4, 0.3);
      }
      // Harp-like arpeggio sparkle on the off-eighths.
      if (step % 2 === 1) {
        const arpNote = triad[((this.songPos >> 1) % 3)] + 12;
        this.tone(arpNote, t, eighth * 0.85, 'triangle', 0.024, 2600);
      }
      // Skipping lead.
      const m = MUSIC_MELODY[bar][step];
      if (m !== null) {
        this.tone(m, t, eighth * 0.92, 'square', 0.038, 2200, 6);
        // Bell doubling an octave up on the strong beats.
        if (step === 0 || step === 4) this.tone(m + 12, t, beat * 1.2, 'sine', 0.022, 6000);
      }
      // Light percussion: thump on the strong beats, brushed hat between.
      if (step % 4 === 0) this.thump(t);
      else if (step % 2 === 1) this.hat(t);
      this.songPos++;
      this.nextNoteTime += eighth;
    }
  }

  private tone(
    midi: number, t: number, dur: number,
    type: OscillatorType, vol: number, cutoff: number, detune = 0, attack = 0.015,
  ): void {
    const ctx = this.ctx!;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.setValueAtTime(vol * 0.8, t + Math.max(attack, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.06);
    lp.connect(g).connect(this.musicGain);
    for (const d of detune ? [-detune, detune] : [0]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = midiHz(midi);
      o.detune.value = d;
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
  }

  private thump(t: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(105, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g).connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.16);
  }

  private hat(t: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.035, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(hp).connect(g).connect(this.musicGain);
    src.start(t, Math.random() * 0.8);
    src.stop(t + 0.06);
  }

  /** Rain bed volume; intensity 0..1. */
  setRain(intensity: number): void {
    if (!this.ctx) return;
    this.rainGain.gain.setTargetAtTime(intensity * 0.13, this.ctx.currentTime, 0.6);
  }

  /** Rolling thunder, delayed like a distant strike. */
  thunder(delaySec = 0.8): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delaySec;

    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.playbackRate.value = 0.32; // deep and slow
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, t);
    lp.frequency.exponentialRampToValueAtTime(55, t + 2.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.14, t + 1.0);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.8);
    src.connect(lp).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 3);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(52, t);
    sub.frequency.exponentialRampToValueAtTime(28, t + 0.9);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.38, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
    sub.connect(sg).connect(this.sfx);
    sub.start(t);
    sub.stop(t + 1.4);
  }

  /** Drive the engine sound; intensity 0..1 maps to rpm pitch and volume. */
  setEngine(intensity: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const jet = this.jet;
    this.jetGain.gain.setTargetAtTime(jet && intensity > 0 ? 1.3 + intensity * 0.6 : 0, t, 0.15);
    if (jet) {
      this.engineGain.gain.setTargetAtTime(0, t, 0.08);
      const spool = 0.35; // turbines take a moment to follow the throttle
      this.jetRumble.frequency.setTargetAtTime(120 + intensity * 260, t, spool);
      this.jetRumbleGain.gain.setTargetAtTime(jet.roar * (0.2 + intensity * 0.5), t, spool);
      this.jetBlast.frequency.setTargetAtTime(420 + intensity * 1100, t, spool);
      this.jetBlastGain.gain.setTargetAtTime(jet.hiss * (0.05 + intensity * 0.2), t, spool);
      this.jetBurner.gain.setTargetAtTime(jet.burner * Math.max(0, intensity - 0.55) * 1.1, t, 0.12);
      for (const w of this.jetWhine) {
        w.osc.frequency.setTargetAtTime(jet.whine * w.ratio * (0.5 + intensity * 0.5), t, spool);
        w.gain.gain.setTargetAtTime(0.011 * w.level * (1 - intensity * 0.45), t, spool);
      }
      return;
    }
    this.engineOscA.frequency.setTargetAtTime(45 + intensity * 52, t, 0.08);
    this.engineOscB.frequency.setTargetAtTime(22 + intensity * 26, t, 0.08);
    this.engineFilter.frequency.setTargetAtTime(250 + intensity * 720, t, 0.08);
    this.engineGain.gain.setTargetAtTime(0.05 + intensity * 0.12, t, 0.08);
  }

  gun(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1500 + Math.random() * 500;
    bp.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    src.connect(bp).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 0.8);
    src.stop(t + 0.1);
  }

  /** A rocket motor lighting and rushing away. */
  rocket(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.7;
    bp.frequency.setValueAtTime(500, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.12);
    bp.frequency.exponentialRampToValueAtTime(420, t + 0.75);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    src.connect(bp).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 0.85);
  }

  /** A short run of notes: pickups, sleigh bells, warnings. */
  chime(notes: number[], step = 0.09, type: OscillatorType = 'triangle', level = 0.16): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    notes.forEach((m, i) => {
      const t = ctx.currentTime + i * step;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = midiHz(m);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + step * 2.6);
      osc.connect(g).connect(this.sfx);
      osc.start(t);
      osc.stop(t + step * 2.7);
    });
  }

  explosion(big = false): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(big ? 1000 : 700, t);
    lp.frequency.exponentialRampToValueAtTime(80, t + (big ? 0.7 : 0.45));
    const g = ctx.createGain();
    g.gain.setValueAtTime(big ? 0.65 : 0.38, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (big ? 0.8 : 0.5));
    src.connect(lp).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 1);

    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(big ? 110 : 90, t);
    thump.frequency.exponentialRampToValueAtTime(35, t + 0.35);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(big ? 0.55 : 0.32, t);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    thump.connect(tg).connect(this.sfx);
    thump.start(t);
    thump.stop(t + 0.45);
  }

  bombWhistle(dur: number): void {
    if (!this.ctx || dur <= 0.1) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(1250, t);
    o.frequency.exponentialRampToValueAtTime(380, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + Math.min(0.15, dur * 0.3));
    g.gain.setValueAtTime(0.09, t + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  /** Toggle just the sound effects; returns the new muted state. */
  toggleSfx(): boolean {
    this.sfxMuted = !this.sfxMuted;
    localStorage.setItem('bluemax-mute-sfx', this.sfxMuted ? '1' : '0');
    if (this.ctx && this.sfx) this.sfx.gain.value = this.sfxMuted ? 0 : 1;
    return this.sfxMuted;
  }

  /** Toggle just the music; returns the new muted state. */
  toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    localStorage.setItem('bluemax-mute-music', this.musicMuted ? '1' : '0');
    if (this.musicGain) this.musicGain.gain.value = this.musicMuted ? 0 : 0.5;
    return this.musicMuted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
