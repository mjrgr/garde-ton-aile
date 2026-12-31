// Son : tout est fabriqué ici, aucun fichier audio

// ---------- Son : tout est fabriqué ici, aucun fichier ----------
const snd = (() => {
  let A,
    out,
    wind,
    wf,
    rust,
    noise,
    soft,
    tick = 0;
  const init = () => {
    if (A) return;
    const C = self.AudioContext || self.webkitAudioContext;
    if (!C) return;
    A = new C();
    out = A.createGain();
    out.gain.value = 0.8;
    const lim = A.createDynamicsCompressor();
    out.connect(lim);
    lim.connect(A.destination);
    noise = A.createBuffer(1, A.sampleRate * 3, A.sampleRate);
    const b = noise.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    // Bruit rose (grave et feutré) pour le vent, raccordé en fondu pour boucler sans clic
    {
      const N = A.sampleRate * 6,
        rate = A.sampleRate,
        v = new Float32Array(N + rate);
      let x = 0,
        y = 0,
        z = 0;
      for (let i = 0; i < N + rate; i++) {
        const w = Math.random() * 2 - 1;
        x = 0.99765 * x + w * 0.099;
        y = 0.963 * y + w * 0.2965;
        z = 0.57 * z + w * 1.0527;
        v[i] = (x + y + z + w * 0.1848) * 0.12;
      }
      soft = A.createBuffer(1, N, A.sampleRate);
      const d = soft.getChannelData(0);
      for (let i = 0; i < N; i++) {
        const k = i / rate;
        d[i] = k < 1 ? v[i] * Math.sqrt(k) + v[N + i] * Math.sqrt(1 - k) : v[i];
      }
    }
    const loop = (type, f, q) => {
      const n = A.createBufferSource(),
        F = A.createBiquadFilter(),
        g = A.createGain();
      n.buffer = soft;
      n.loop = true;
      F.type = type;
      F.frequency.value = f;
      F.Q.value = q;
      g.gain.value = 0;
      n.connect(F);
      F.connect(g);
      g.connect(out);
      n.start();
      return [g, F];
    };
    [wind, wf] = loop("lowpass", 320, 0.3);
    [rust] = loop("bandpass", 750, 0.5);
  };
  const ok = () => A && !cfg.mute && A.state != "closed";
  const pan = (p) => {
    if (!A.createStereoPanner) return out;
    const n = A.createStereoPanner();
    n.pan.value = p;
    n.connect(out);
    return n;
  };
  const tone = (f, t, l, v, type = "triangle", to = f) => {
    if (!ok()) return;
    const o = A.createOscillator(),
      g = A.createGain(),
      n = A.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f, n);
    o.frequency.exponentialRampToValueAtTime(to, n + l);
    g.gain.setValueAtTime(0.0001, n);
    g.gain.exponentialRampToValueAtTime(v, n + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, n + l);
    o.connect(g);
    g.connect(out);
    o.start(n);
    o.stop(n + l + 0.02);
  };
  const puff = (f, to, l, v, p = 0, type = "bandpass") => {
    if (!ok()) return;
    const n = A.currentTime,
      o = A.createBufferSource(),
      F = A.createBiquadFilter(),
      g = A.createGain();
    o.buffer = soft;
    F.type = type;
    F.Q.value = 0.8;
    F.frequency.setValueAtTime(f, n);
    F.frequency.exponentialRampToValueAtTime(to, n + l);
    g.gain.setValueAtTime(0.0001, n);
    g.gain.exponentialRampToValueAtTime(v, n + l * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, n + l);
    o.connect(F);
    F.connect(g);
    g.connect(pan(p));
    o.start(n, Math.random() * 2);
    o.stop(n + l + 0.02);
  };
  return {
    on() {
      if (cfg.mute) return;
      init();
      A?.resume?.();
    },
    off() {
      A?.suspend?.();
    },
    amb(w, r) {
      if (!ok()) return;
      const n = A.currentTime;
      wind.gain.setTargetAtTime(0.06 + 0.16 * w, n, 0.4);
      wf.frequency.setTargetAtTime(260 + 260 * w, n, 0.5);
      rust.gain.setTargetAtTime(Math.min(0.09, r), n, 0.12);
    },
    step(s, v = 0.12) {
      puff(240, 90, 0.13, v, s * 0.5, "lowpass");
    },
    brake(s) {
      puff(600, 950, 0.16, 0.16, s * 0.7);
      tone(210, 0, 0.09, 0.07, "sine", 260);
    },
    gust(s) {
      puff(260, 520, 0.8, 0.4, s * 0.9, "lowpass");
    },
    good(n) {
      const b = 523 * 2 ** (Math.min(n, 8) / 12);
      tone(b, 0, 0.16, 0.16);
      tone(b * 1.5, 0.09, 0.26, 0.16);
    },
    bad() {
      tone(170, 0, 0.28, 0.2, "sawtooth", 95);
    },
    fall(s) {
      puff(800, 160, 0.8, 0.5, s * 0.8, "lowpass");
      setTimeout(() => puff(180, 60, 0.3, 0.8, s * 0.6, "lowpass"), 520);
    },
    goal() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.32, 0.17));
    },
    count(l) {
      const c = Math.ceil(l);
      if (c != tick && c <= 3 && c > 0) tone(880, 0, 0.08, 0.1, "sine");
      tick = c;
    },
    end() {
      [784, 659, 523].forEach((f, i) => tone(f, i * 0.13, 0.35, 0.15));
      if (A) {
        const n = A.currentTime;
        wind.gain.setTargetAtTime(0, n, 0.2);
        rust.gain.setTargetAtTime(0, n, 0.1);
      }
    },
  };
})();
