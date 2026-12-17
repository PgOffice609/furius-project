// ============================================================================
// FURIUS x VOICESTUDIO NAVAL ACOUSTIC DSP & AI TELEMETRY ENGINE
// Integração nativa com debpalash/VoiceStudio (http://localhost:3900/v1/audio/speech)
// + Sintetizador Web Audio Multi-Camadas (Motor Mercury V10, Doppler 3D Flyby,
//   Sonar CHIRP, Pistão Hidráulico das Tampas, Ambiência Oceânica e Voz PT-BR)
// ============================================================================

function makeSaturationCurve(amount = 28) {
  const samples = 512;
  const curve = new Float32Array(samples);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

class FuriusVoiceStudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.fftData = null;
    this.noiseBuffer = null;
    this.satCurve = makeSaturationCurve(34);

    this.enabled = false;
    this.voiceEnabled = true;
    this.engineSfxEnabled = true;
    this.oceanEnabled = true;

    this.voiceStudioUrl = 'http://localhost:3900';
    this.voiceStudioStatus = 'browser-neural'; // 'connected' | 'browser-neural' | 'checking'
    this.lastCaption = '';
    this.isSpeakingFallback = false;

    this.oceanNodes = null;
    this.lastFlybyAt = 0;
    this.lastRevAt = 0;
    this.lastSpeechAt = 0;
    this.currentAudioEl = null;

    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => {
      try {
        fn(snapshot);
      } catch {
        // ignore listener error
      }
    });
  }

  getState() {
    return {
      enabled: this.enabled,
      voiceEnabled: this.voiceEnabled,
      engineSfxEnabled: this.engineSfxEnabled,
      oceanEnabled: this.oceanEnabled,
      voiceStudioUrl: this.voiceStudioUrl,
      voiceStudioStatus: this.voiceStudioStatus,
      lastCaption: this.lastCaption,
    };
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.92;

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 4.5;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.18;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.78;
        this.fftData = new Uint8Array(this.analyser.frequencyBinCount);

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);

        // Buffer de ruído rosa/branco de 2.5s reutilizável para spray de água, ar e hidráulica
        const len = Math.floor(this.ctx.sampleRate * 2.5);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.963 * b1 + white * 0.2965164;
          b2 = 0.57 * b2 + white * 1.0526913;
          data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 0.16));
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  get out() {
    return this.masterGain || this.ctx?.destination;
  }

  async probeVoiceStudio(customUrl) {
    if (customUrl) {
      this.voiceStudioUrl = customUrl.replace(/\/+$/, '');
    }
    if (typeof window === 'undefined' || typeof fetch === 'undefined') return false;

    // Evita mixed-content bloqueado em HTTPS público quando apontando para localhost HTTP
    const isHttpsRemote =
      window.location.protocol === 'https:' &&
      this.voiceStudioUrl.startsWith('http://localhost');
    if (isHttpsRemote) {
      this.voiceStudioStatus = 'browser-neural';
      this.emit();
      return false;
    }

    this.voiceStudioStatus = 'checking';
    this.emit();

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 850);
    try {
      const res = await fetch(`${this.voiceStudioUrl}/.well-known/voicestudio-speech`, {
        method: 'GET',
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        this.voiceStudioStatus = 'connected';
        this.emit();
        return true;
      }
    } catch {
      clearTimeout(timer);
    }

    this.voiceStudioStatus = 'browser-neural';
    this.emit();
    return false;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.init();
      this.playConfirm();
      this.syncOceanAmbience();
      this.probeVoiceStudio();
      this.speakTelemetry(
        'Sistema acústico Furius e telemetria VoiceStudio ativados. Bem-vindo ao estaleiro oficial.'
      );
    } else {
      this.stopOceanAmbience();
      this.stopSpeech();
    }
    this.emit();
    return this.enabled;
  }

  setVoiceEnabled(val) {
    this.voiceEnabled = Boolean(val);
    if (!this.voiceEnabled) this.stopSpeech();
    this.emit();
  }

  setEngineSfxEnabled(val) {
    this.engineSfxEnabled = Boolean(val);
    this.emit();
  }

  setOceanEnabled(val) {
    this.oceanEnabled = Boolean(val);
    this.syncOceanAmbience();
    this.emit();
  }

  // --------------------------------------------------------------------------
  // AMBIÊNCIA CONTÍNUA DE MAR ABERTO & ONDAS NO CASCO
  // --------------------------------------------------------------------------
  syncOceanAmbience() {
    if (this.enabled && this.oceanEnabled) {
      this.startOceanAmbience();
    } else {
      this.stopOceanAmbience();
    }
  }

  startOceanAmbience() {
    if (!this.enabled || this.oceanNodes) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    lp.Q.value = 0.9;

    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.16; // ciclo suave de ondas (~6.2s)

    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.value = 190;
    lfo.connect(lfoDepth);
    lfoDepth.connect(lp.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.032, this.ctx.currentTime + 1.2);

    src.connect(lp);
    lp.connect(gain);
    gain.connect(this.out);

    src.start();
    lfo.start();
    this.oceanNodes = { src, lfo, gain };
  }

  stopOceanAmbience() {
    if (!this.oceanNodes || !this.ctx) return;
    const { src, lfo, gain } = this.oceanNodes;
    this.oceanNodes = null;
    try {
      const now = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      src.stop(now + 0.28);
      lfo.stop(now + 0.28);
    } catch {
      // ignore stopped nodes
    }
  }

  // --------------------------------------------------------------------------
  // 1. CLIQUE TÁTIL CNC BILLET (UI TICK)
  // --------------------------------------------------------------------------
  playTick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1850, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.036);

    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(68, now + 0.042);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    osc.connect(gain);
    sub.connect(gain);
    gain.connect(this.out);

    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.05);
    sub.stop(now + 0.05);
  }

  // --------------------------------------------------------------------------
  // 2. TURBINA AERODINÂMICA & TRANSIÇÃO DE CÂMERA (WHOOSH)
  // --------------------------------------------------------------------------
  playWhoosh() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.13);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.36);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(320, now);
    lp.frequency.exponentialRampToValueAtTime(1650, now + 0.14);
    lp.frequency.exponentialRampToValueAtTime(240, now + 0.36);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.out);
    osc.start(now);
    osc.stop(now + 0.39);

    // Camada de jato de ar filtrado
    if (this.noiseBuffer) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(380, now);
      bp.frequency.exponentialRampToValueAtTime(1950, now + 0.14);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.36);

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.075, now + 0.11);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.37);

      nSrc.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.out);
      nSrc.start(now);
      nSrc.stop(now + 0.38);
    }
  }

  // --------------------------------------------------------------------------
  // 3. ACORDE AEROESPACIAL DE CONFIRMAÇÃO FURIUS
  // --------------------------------------------------------------------------
  playConfirm() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t0 = now + idx * 0.048;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.055, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
  }

  // --------------------------------------------------------------------------
  // 4. PISTÃO HIDRÁULICO A GÁS + TRAVA INOX PERKO DAS TAMPAS 3D
  // --------------------------------------------------------------------------
  playHatchToggle(opening = true) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Estalo metálico da trava Perko em inox
    const latch = this.ctx.createOscillator();
    const latchGain = this.ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(opening ? 1420 : 920, now);
    latch.frequency.exponentialRampToValueAtTime(opening ? 520 : 180, now + 0.065);
    latchGain.gain.setValueAtTime(0.08, now);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    latch.connect(latchGain);
    latchGain.connect(this.out);
    latch.start(now);
    latch.stop(now + 0.08);

    // Sopro pneumático do amortecedor a gás
    if (this.noiseBuffer) {
      const hiss = this.ctx.createBufferSource();
      hiss.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 3.2;
      bp.frequency.setValueAtTime(opening ? 2600 : 1400, now + 0.03);
      bp.frequency.exponentialRampToValueAtTime(opening ? 1150 : 2400, now + 0.28);

      const hGain = this.ctx.createGain();
      hGain.gain.setValueAtTime(0.001, now + 0.03);
      hGain.gain.linearRampToValueAtTime(0.065, now + 0.09);
      hGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);

      hiss.connect(bp);
      bp.connect(hGain);
      hGain.connect(this.out);
      hiss.start(now + 0.03);
      hiss.stop(now + 0.33);
    }
  }

  // --------------------------------------------------------------------------
  // 5. SONAR CHIRP UHD SUBAQUÁTICO COM ECO ESTÉREO (HOTSPOTS & RAIO-X TIG)
  // --------------------------------------------------------------------------
  playSonarPing() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [
      { delay: 0, amp: 0.075, pan: 0 },
      { delay: 0.19, amp: 0.026, pan: -0.45 },
      { delay: 0.38, amp: 0.011, pan: 0.45 },
    ].forEach(({ delay, amp, pan }) => {
      const t0 = now + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1920, t0);
      osc.frequency.exponentialRampToValueAtTime(2460, t0 + 0.055);
      osc.frequency.exponentialRampToValueAtTime(1780, t0 + 0.16);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(amp, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

      if (this.ctx.createStereoPanner) {
        const panner = this.ctx.createStereoPanner();
        panner.pan.setValueAtTime(pan, t0);
        osc.connect(gain);
        gain.connect(panner);
        panner.connect(this.out);
      } else {
        osc.connect(gain);
        gain.connect(this.out);
      }
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  // --------------------------------------------------------------------------
  // 6. PARTIDA A FRIO & RONCO MERCURY RACING V8 / V10 400R
  // --------------------------------------------------------------------------
  playEngineIgnite() {
    if (!this.enabled || !this.engineSfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Fase A (0.00s - 0.18s): Giro do motor de arranque
    [0, 0.09].forEach((offset) => {
      const crank = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      crank.type = 'sawtooth';
      crank.frequency.setValueAtTime(76, now + offset);
      crank.frequency.linearRampToValueAtTime(98, now + offset + 0.075);
      cGain.gain.setValueAtTime(0.05, now + offset);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.082);
      crank.connect(cGain);
      cGain.connect(this.out);
      crank.start(now + offset);
      crank.stop(now + offset + 0.085);
    });

    // Fase B (0.19s - 1.25s): Explosão V10 Sport Master com harmônicos + saturação
    const tBark = now + 0.19;
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.satCurve;
    shaper.oversample = '2x';

    const exhaustFilter = this.ctx.createBiquadFilter();
    exhaustFilter.type = 'lowpass';
    exhaustFilter.Q.value = 3.4;
    exhaustFilter.frequency.setValueAtTime(210, tBark);
    exhaustFilter.frequency.exponentialRampToValueAtTime(1180, tBark + 0.16);
    exhaustFilter.frequency.exponentialRampToValueAtTime(340, tBark + 0.98);

    const masterBarkGain = this.ctx.createGain();
    masterBarkGain.gain.setValueAtTime(0.001, tBark);
    masterBarkGain.gain.linearRampToValueAtTime(0.14, tBark + 0.11);
    masterBarkGain.gain.setValueAtTime(0.11, tBark + 0.34);
    masterBarkGain.gain.exponentialRampToValueAtTime(0.0001, tBark + 1.08);

    shaper.connect(exhaustFilter);
    exhaustFilter.connect(masterBarkGain);
    masterBarkGain.connect(this.out);

    // Harmônicos de ordem V8/V10 (fundamental, 1.5x quinto, 2x oitava, sub)
    [
      { ratio: 0.5, type: 'triangle', amp: 0.55 },
      { ratio: 1.0, type: 'sawtooth', amp: 0.65 },
      { ratio: 1.5, type: 'sawtooth', amp: 0.42 },
      { ratio: 2.5, type: 'square', amp: 0.18 },
    ].forEach(({ ratio, type, amp }) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(64 * ratio, tBark);
      osc.frequency.exponentialRampToValueAtTime(168 * ratio, tBark + 0.17);
      osc.frequency.exponentialRampToValueAtTime(78 * ratio, tBark + 0.95);
      g.gain.value = amp;
      osc.connect(g);
      g.connect(shaper);
      osc.start(tBark);
      osc.stop(tBark + 1.1);
    });

    // Borbulho de escape na água (exhaust water relief)
    if (this.noiseBuffer) {
      const burble = this.ctx.createBufferSource();
      burble.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 260;
      bp.Q.value = 1.8;
      const bGain = this.ctx.createGain();
      bGain.gain.setValueAtTime(0.001, tBark);
      bGain.gain.linearRampToValueAtTime(0.09, tBark + 0.15);
      bGain.gain.exponentialRampToValueAtTime(0.0001, tBark + 1.02);
      burble.connect(bp);
      bp.connect(bGain);
      bGain.connect(this.out);
      burble.start(tBark);
      burble.stop(tBark + 1.05);
    }
  }

  // Pulso curto proporcional à manete de aceleração (0..100%)
  pulseThrottleRev(throttlePct = 50) {
    if (!this.enabled || !this.engineSfxEnabled) return;
    const nowMs = Date.now();
    if (nowMs - this.lastRevAt < 130) return;
    this.lastRevAt = nowMs;

    this.init();
    if (!this.ctx) return;

    const norm = Math.max(0, Math.min(100, throttlePct)) / 100;
    const baseFreq = 58 + norm * 165;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.08);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.75, now + 0.08);

    lp.type = 'lowpass';
    lp.Q.value = 2.8;
    lp.frequency.setValueAtTime(280 + norm * 1250, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045 + norm * 0.055, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(gain);
    gain.connect(this.out);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.24);
    osc2.stop(now + 0.24);
  }

  // --------------------------------------------------------------------------
  // 7. PASSAGEM 3D DOPPLER ESTÉREO NO SCROLL (FLYBY 88 NÓS)
  // --------------------------------------------------------------------------
  playFlybyDoppler(direction = 1, kind = 'boat') {
    if (!this.enabled || !this.engineSfxEnabled) return;
    const nowMs = Date.now();
    if (nowMs - this.lastFlybyAt < 700) return;
    this.lastFlybyAt = nowMs;

    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const dur = 0.72;
    const dir = direction >= 0 ? 1 : -1;

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(-0.92 * dir, now);
      panner.pan.linearRampToValueAtTime(0.92 * dir, now + dur);
      panner.connect(this.out);
    }
    const targetNode = panner || this.out;

    // Perfil de frequência Doppler por tipo de modelo 3D em passagem
    const profile =
      kind === 'prop'
        ? { fStart: 540, fPeak: 780, fEnd: 290, wave: 'triangle', filterMax: 2800 }
        : kind === 'helm'
        ? { fStart: 320, fPeak: 520, fEnd: 210, wave: 'sine', filterMax: 1900 }
        : kind === 'engine'
        ? { fStart: 135, fPeak: 245, fEnd: 92, wave: 'sawtooth', filterMax: 1550 }
        : { fStart: 165, fPeak: 295, fEnd: 108, wave: 'sawtooth', filterMax: 1850 };

    const osc = this.ctx.createOscillator();
    const oscHarm = this.ctx.createOscillator();
    osc.type = profile.wave;
    oscHarm.type = 'triangle';

    osc.frequency.setValueAtTime(profile.fStart, now);
    osc.frequency.exponentialRampToValueAtTime(profile.fPeak, now + dur * 0.42);
    osc.frequency.exponentialRampToValueAtTime(profile.fEnd, now + dur);

    oscHarm.frequency.setValueAtTime(profile.fStart * 1.5, now);
    oscHarm.frequency.exponentialRampToValueAtTime(profile.fPeak * 1.5, now + dur * 0.42);
    oscHarm.frequency.exponentialRampToValueAtTime(profile.fEnd * 1.5, now + dur);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 2.4;
    lp.frequency.setValueAtTime(320, now);
    lp.frequency.exponentialRampToValueAtTime(profile.filterMax, now + dur * 0.45);
    lp.frequency.exponentialRampToValueAtTime(260, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + dur * 0.44);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(lp);
    oscHarm.connect(lp);
    lp.connect(gain);
    gain.connect(targetNode);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + dur + 0.02);
    oscHarm.stop(now + dur + 0.02);

    // Spray hidrodinâmico cortando a tela
    if (this.noiseBuffer) {
      const spray = this.ctx.createBufferSource();
      spray.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.9;
      bp.frequency.setValueAtTime(650, now);
      bp.frequency.exponentialRampToValueAtTime(2400, now + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(480, now + dur);

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, now);
      sGain.gain.linearRampToValueAtTime(0.075, now + dur * 0.46);
      sGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      spray.connect(bp);
      bp.connect(sGain);
      sGain.connect(targetNode);
      spray.start(now);
      spray.stop(now + dur + 0.02);
    }
  }

  // --------------------------------------------------------------------------
  // 8. VOICESTUDIO IA TELEMETRY NARRATOR (OmniVoice :3900 + Neural PT-BR)
  // --------------------------------------------------------------------------
  playCommsChirp() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [1180, 1560].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      g.gain.setValueAtTime(0.03, now + idx * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.055);
      osc.connect(g);
      g.connect(this.out);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.06);
    });
  }

  stopSpeech() {
    this.isSpeakingFallback = false;
    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.pause();
        this.currentAudioEl = null;
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  async speakTelemetry(text, { force = false } = {}) {
    if (!this.enabled || !this.voiceEnabled || !text) return;
    const nowMs = Date.now();
    if (!force && nowMs - this.lastSpeechAt < 2200) return;
    this.lastSpeechAt = nowMs;

    this.init();
    this.playCommsChirp();
    this.lastCaption = text;
    this.emit();

    this.stopSpeech();

    // Caminho 1: debpalash/VoiceStudio Local API (POST /v1/audio/speech)
    if (this.voiceStudioStatus === 'connected') {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3500);
        const res = await fetch(`${this.voiceStudioUrl}/v1/audio/speech`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'omnivoice',
            voice: 'alloy',
            input: text,
            response_format: 'mp3',
          }),
          signal: ctrl.signal,
        });
        clearTimeout(timer);

        if (res.ok && this.ctx) {
          const arrBuf = await res.arrayBuffer();
          const audioBuf = await this.ctx.decodeAudioData(arrBuf);
          const src = this.ctx.createBufferSource();
          src.buffer = audioBuf;
          const vGain = this.ctx.createGain();
          vGain.gain.value = 0.95;
          src.connect(vGain);
          vGain.connect(this.out);
          src.start();
          return;
        }
      } catch {
        this.voiceStudioStatus = 'browser-neural';
        this.emit();
      }
    }

    // Caminho 2: Sintetizador Neural Nativo Português (pt-BR)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'pt-BR';
        utter.rate = 1.06;
        utter.pitch = 0.96;
        utter.volume = 0.92;

        const voices = window.speechSynthesis.getVoices() || [];
        const ptVoices = voices.filter((v) => v.lang?.toLowerCase().startsWith('pt'));
        const preferred =
          ptVoices.find((v) => /natural|neural|online|antonio|francisca|maria|google/i.test(v.name)) ||
          ptVoices[0];
        if (preferred) {
          utter.voice = preferred;
        }

        utter.onstart = () => {
          this.isSpeakingFallback = true;
        };
        utter.onend = () => {
          this.isSpeakingFallback = false;
        };
        utter.onerror = () => {
          this.isSpeakingFallback = false;
        };

        window.speechSynthesis.speak(utter);
      } catch {
        this.isSpeakingFallback = false;
      }
    }
  }

  // --------------------------------------------------------------------------
  // ANALISADOR FFT DE 12 BANDAS EM TEMPO REAL PARA O EQUALIZADOR VOICESTUDIO
  // --------------------------------------------------------------------------
  getSpectrumLevels(barCount = 12) {
    const out = new Array(barCount).fill(0.08);
    if (!this.enabled) return out;

    if (this.analyser && this.fftData) {
      this.analyser.getByteFrequencyData(this.fftData);
      const bins = this.fftData.length;
      for (let i = 0; i < barCount; i++) {
        const binIdx = Math.min(bins - 1, Math.floor((i / barCount) * (bins * 0.72)) + 1);
        let level = this.fftData[binIdx] / 255;
        if (this.isSpeakingFallback) {
          const t = performance.now() * 0.012;
          const speechWave = 0.28 + 0.36 * Math.abs(Math.sin(t + i * 0.85) * Math.cos(t * 0.63 - i));
          level = Math.max(level, speechWave);
        }
        out[i] = Math.max(0.08, Math.min(1, level));
      }
    }
    return out;
  }
}

export const soundFX = new FuriusVoiceStudioEngine();
