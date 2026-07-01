/* ============================================================
   AudioController
   ------------------------------------------------------------
   Verantwortlich für:
   - Voiceover der Erzählerin (Madame Gazelle) -> liest Aufgaben vor
   - Klick-/Zähl-/Erfolgs-Sounds ("Oink", "Dino-Brüllen", Jubel)
   - Hintergrundmusik (optional, via Datei)

   Strategie für den Prototyp:
   - Erzählerin nutzt die Sprachausgabe des Browsers (SpeechSynthesis),
     deutsch. So funktioniert Audio-First SOFORT, ganz ohne mp3-Dateien.
   - Sound-Effekte werden mit der Web Audio API erzeugt (kein Asset nötig).
   - LEGT MAN ECHTE DATEIEN in assets/audio/ ab (z. B. instruction_01.mp3
     oder oink.mp3), werden diese automatisch bevorzugt abgespielt.
   ============================================================ */

class AudioController {
  constructor() {
    this.enabled = true;
    this.voice = null;
    this.audioCtx = null;
    this.bgMusic = null;
    this._fileCache = {};           // key -> HTMLAudioElement (oder false, wenn fehlt)
    this._speech = window.speechSynthesis || null;

    this._initVoice();
  }

  /* Passende deutsche Stimme aussuchen, sobald verfügbar. */
  _initVoice() {
    if (!this._speech) return;
    const pick = () => {
      const voices = this._speech.getVoices();
      // Bevorzugt eine deutsche, möglichst weibliche Stimme (Erzählerin).
      this.voice =
        voices.find(v => /de/i.test(v.lang) && /female|frau|weiblich|katja|hedda|marlene/i.test(v.name)) ||
        voices.find(v => /de/i.test(v.lang)) ||
        voices[0] || null;
    };
    pick();
    // Stimmen laden teils asynchron nach.
    this._speech.onvoiceschanged = pick;
  }

  /* Web Audio Context erst nach erster Nutzergeste starten (Autoplay-Regeln). */
  _ctx() {
    if (!this.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.audioCtx = new AC();
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /* Muss einmal nach einem echten Klick/Tap aufgerufen werden. */
  unlock() {
    this._ctx();
    // Ein stummer Sprech-Trigger "weckt" die SpeechSynthesis auf iOS/Edge.
    if (this._speech) {
      try {
        const u = new SpeechSynthesisUtterance("");
        this._speech.speak(u);
      } catch (e) { /* egal */ }
    }
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on) this.stopSpeech();
  }

  /* ---------------- Voiceover ---------------- */

  /**
   * Liest einen Text vor.
   * @param {string} text      – der zu sprechende Text
   * @param {string} [file]    – optionaler Dateiname in assets/audio/ (Vorrang)
   * @param {function} [onEnd] – Callback, wenn fertig gesprochen
   */
  speak(text, file, onEnd) {
    if (!this.enabled) { if (onEnd) onEnd(); return; }

    // 1) Echte Datei bevorzugen, falls vorhanden.
    if (file) {
      this._tryFile("audio/" + file, played => {
        if (played) { if (onEnd) played.addEventListener("ended", onEnd, { once: true }); }
        else this._speakTTS(text, onEnd);   // Fallback auf Sprachausgabe
      });
      return;
    }
    // 2) Sonst Browser-Sprachausgabe.
    this._speakTTS(text, onEnd);
  }

  _speakTTS(text, onEnd) {
    if (!this._speech || !text) { if (onEnd) onEnd(); return; }
    this.stopSpeech();
    const u = new SpeechSynthesisUtterance(text);
    if (this.voice) u.voice = this.voice;
    u.lang = (this.voice && this.voice.lang) || "de-DE";
    u.rate = 0.92;   // etwas langsamer für Kinder
    u.pitch = 1.15;  // freundlich/hoch
    if (onEnd) u.onend = onEnd;
    this._speech.speak(u);
  }

  stopSpeech() {
    if (this._speech) this._speech.cancel();
  }

  /** Zählt eine Zahl laut mit ("eins", "zwei", …). */
  speakNumber(n) {
    const words = ["null","eins","zwei","drei","vier","fünf","sechs","sieben",
                   "acht","neun","zehn","elf","zwölf","dreizehn","vierzehn",
                   "fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn","zwanzig"];
    this._speakTTS(words[n] || String(n));
  }

  /* ---------------- Sound-Effekte ---------------- */

  playClick()   { this._sfxOrFile("click.mp3",  () => this._blip(660, 0.08)); }
  playOink()    { this._sfxOrFile("oink.mp3",   () => this._oink()); }
  playDino()    { this._sfxOrFile("dino.mp3",   () => this._growl()); }
  playSuccess() { this._sfxOrFile("success.mp3",() => this._fanfare()); }
  playTryAgain(){ this._sfxOrFile("tryagain.mp3",() => this._boing()); }

  _sfxOrFile(file, synthFn) {
    if (!this.enabled) return;
    this._tryFile("audio/" + file, played => { if (!played) synthFn(); });
  }

  /* Kurzer Ton. */
  _blip(freq, dur, type = "sine") {
    const ctx = this._ctx(); if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
  }

  /* "Oink" – zwei fallende Töne. */
  _oink() {
    this._blip(520, 0.12, "triangle");
    setTimeout(() => this._blip(300, 0.16, "triangle"), 110);
  }

  /* Dino-Brüllen – tiefes Sägezahn-Grollen. */
  _growl() {
    const ctx = this._ctx(); if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.5);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.62);
  }

  /* Erfolgs-Fanfare – kleine aufsteigende Melodie. */
  _fanfare() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => this._blip(f, 0.16, "triangle"), i * 130));
  }

  /* "Nochmal probieren" – freundliches Boing (kein negativer Sound!). */
  _boing() {
    const ctx = this._ctx(); if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(500, ctx.currentTime + 0.15);
    osc.frequency.linearRampToValueAtTime(360, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.37);
  }

  /* ---------------- Hintergrundmusik ---------------- */
  startMusic(file = "music_loop.mp3", volume = 0.25) {
    if (!this.enabled) return;
    this._tryFile("audio/" + file, el => {
      if (el) {
        el.loop = true; el.volume = volume;
        this.bgMusic = el;
        el.play().catch(() => {});
      } else {
        // Keine echte Datei -> sanfte, erzeugte Melodie als Fallback.
        this._startSynthMusic();
      }
    });
  }

  stopMusic() {
    if (this.bgMusic) { this.bgMusic.pause(); this.bgMusic.currentTime = 0; }
    this._musicOn = false;
    clearTimeout(this._musicTimer);
    if (this._musicGain) { try { this._musicGain.disconnect(); } catch (e) {} this._musicGain = null; }
  }

  /* Erzeugt eine leise, fröhliche Endlos-Melodie mit der Web Audio API. */
  _startSynthMusic() {
    const ctx = this._ctx();
    if (!ctx || this._musicOn) return;
    this._musicOn = true;

    const master = ctx.createGain();
    master.gain.value = 0.06;         // dezent im Hintergrund
    master.connect(ctx.destination);
    this._musicGain = master;

    // Fröhliche kleine Melodie in C-Dur: [Frequenz Hz, Dauer Sek.]
    const seq = [
      [523, 0.28], [587, 0.28], [659, 0.28], [523, 0.28],
      [659, 0.28], [698, 0.5 ], [587, 0.28], [523, 0.28],
      [659, 0.28], [784, 0.5 ], [698, 0.28], [659, 0.28],
      [587, 0.5 ], [523, 0.55]
    ];
    const total = seq.reduce((s, n) => s + n[1], 0);

    const playLoop = () => {
      if (!this._musicOn || !this._musicGain) return;
      let t = ctx.currentTime + 0.05;
      seq.forEach(([f, d]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.9, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.9);
        osc.connect(g).connect(master);
        osc.start(t);
        osc.stop(t + d);
        t += d;
      });
      this._musicTimer = setTimeout(playLoop, total * 1000);
    };
    playLoop();
  }

  /* ---------------- Datei-Helfer ---------------- */
  /**
   * Versucht eine Audiodatei zu laden/abzuspielen.
   * Ruft cb(elementOderNull) auf. Ergebnis wird gecached, damit
   * fehlende Dateien nicht wiederholt Netzwerkfehler erzeugen.
   */
  _tryFile(path, cb) {
    const cached = this._fileCache[path];
    if (cached === false) { cb(null); return; }        // bekannt: fehlt
    if (cached) { cached.currentTime = 0; cached.play().catch(() => {}); cb(cached); return; }

    const audio = new Audio(path);
    let settled = false;
    const ok = () => {
      if (settled) return; settled = true;
      this._fileCache[path] = audio;
      audio.play().catch(() => {});
      cb(audio);
    };
    const fail = () => {
      if (settled) return; settled = true;
      this._fileCache[path] = false;
      cb(null);
    };
    audio.addEventListener("canplaythrough", ok, { once: true });
    audio.addEventListener("error", fail, { once: true });
    // Falls weder Event feuert (z. B. file://), nach kurzer Zeit als "fehlt" werten.
    setTimeout(() => { if (!settled) fail(); }, 400);
  }
}

window.AudioController = AudioController;
