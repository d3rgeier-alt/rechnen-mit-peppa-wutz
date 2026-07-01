/* ============================================================
   GameEngine
   ------------------------------------------------------------
   Orchestriert das Spiel:
   - lädt eine Stunde und ihre 4 Aufgaben
   - rendert Aufgaben je nach Typ (count / add / sub)
   - prüft Antworten mit "No-Fail"-Logik (kein Game Over)
   - zeigt Belohnungsbildschirm nach 4 richtigen Aufgaben
   Nutzt UIController, AudioController und LevelManager.
   ============================================================ */

/* Baut die Bild-Markup für ein Objekt. Fällt bei fehlender SVG auf Emoji zurück. */
function svgTokenMarkup(object, fallbackEmoji) {
  return `<img class="token-img" src="assets/images/${object}.svg" alt="" draggable="false" ` +
         `onerror="this.replaceWith(document.createTextNode('${fallbackEmoji}'))">`;
}

class GameEngine {
  constructor({ ui, audio, levelManager }) {
    this.ui = ui;
    this.audio = audio;
    this.levels = levelManager;

    this.currentLevel = null;
    this.taskIndex = 0;
    this.locked = false;   // sperrt Eingaben während Feedback/Animation
  }

  /* ---------------- Stunde starten ---------------- */
  startLevel(levelId) {
    const level = this.levels.getLevel(levelId);
    if (!level) return;
    this.currentLevel = level;
    this.taskIndex = 0;
    this.ui.showScreen("game");
    this.audio.startMusic();
    this._renderTask();
  }

  /* Aktuelle Aufgabe erneut vorlesen (Lautsprecher-Button). */
  replayInstruction() {
    const task = this._currentTask();
    if (task) this.audio.speak(task.prompt, task.audio);
  }

  _currentTask() {
    if (!this.currentLevel) return null;
    return this.currentLevel.tasks[this.taskIndex] || null;
  }

  /* ---------------- Aufgabe rendern ---------------- */
  _renderTask() {
    const task = this._currentTask();
    if (!task) return;

    this.locked = false;
    this.ui.buildTaskProgress(this.currentLevel.tasks.length, this.taskIndex);
    this.ui.setInstruction(task.prompt);
    this.ui.clearPlay();
    this.ui.clearAnswers();

    // Erzählerin liest die Aufgabe vor (Audio-First).
    this.audio.speak(task.prompt, task.audio);

    switch (task.type) {
      case "count": this._renderCount(task); break;
      case "add":   this._renderArithmetic(task, "+"); break;
      case "sub":   this._renderArithmetic(task, "−"); break;
      default:      this._renderCount(task);
    }
  }

  /* ----- Typ: Zählen ----- */
  _renderCount(task) {
    const icon = TOKEN_ICONS[task.object] || "❓";
    let counted = 0;

    for (let i = 0; i < task.count; i++) {
      const tok = document.createElement("div");
      tok.className = "token";
      tok.innerHTML = svgTokenMarkup(task.object, icon);
      tok.addEventListener("click", () => {
        if (this.locked || tok.classList.contains("is-counted")) return;
        counted++;
        tok.classList.add("is-counted");
        tok.dataset.count = counted;
        // passender Sound + Zahl mitzählen
        if (task.object === "dino") this.audio.playDino(); else this.audio.playClick();
        this.audio.speakNumber(counted);
      });
      this.ui.el.playArea.appendChild(tok);
    }

    this._renderAnswers(task.count, task.max);
  }

  /* ----- Typ: Addition / Subtraktion ----- */
  _renderArithmetic(task, sign) {
    const icon = TOKEN_ICONS[task.object] || "❓";
    let a, b, answer;

    if (sign === "+") {
      [a, b] = task.addends;
      answer = a + b;
    } else {
      a = task.start;
      b = task.take;
      answer = a - b;
    }

    const wrap = document.createElement("div");
    wrap.className = "group-wrap";

    const groupA = this._makeGroup(task.object, icon, a, false);
    const op = document.createElement("div");
    op.className = "op-sign";
    op.textContent = sign;

    // Bei Subtraktion die "weggenommenen" Objekte abgeschwächt zeigen.
    const groupB = this._makeGroup(task.object, icon, b, sign === "−");

    wrap.appendChild(groupA);
    wrap.appendChild(op);
    wrap.appendChild(groupB);
    this.ui.el.playArea.appendChild(wrap);

    this._renderAnswers(answer, task.max);
  }

  _makeGroup(object, icon, n, faded) {
    const g = document.createElement("div");
    g.className = "group";
    for (let i = 0; i < n; i++) {
      const tok = document.createElement("div");
      tok.className = "token";
      tok.innerHTML = svgTokenMarkup(object, icon);
      if (faded) { tok.style.opacity = ".35"; tok.style.filter = "grayscale(.7)"; }
      // Antippen gibt spielerisches Sound-Feedback, ist aber nicht nötig.
      tok.addEventListener("click", () => {
        if (this.locked) return;
        this.audio.playClick();
      });
      g.appendChild(tok);
    }
    return g;
  }

  /* ----- Antwort-Buttons erzeugen ----- */
  _renderAnswers(correct, max) {
    const options = this._buildOptions(correct, max);
    options.forEach(val => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.textContent = val;
      btn.addEventListener("click", () => this._checkAnswer(val, correct, btn));
      this.ui.el.answerArea.appendChild(btn);
    });
  }

  /* Erzeugt 3–4 plausible Antwortoptionen inkl. der richtigen. */
  _buildOptions(correct, max) {
    const set = new Set([correct]);
    const lo = Math.max(0, correct - 3);
    const hi = Math.min(max, correct + 3);
    // Nachbarzahlen bevorzugen (typische Verwechslungen für Kinder).
    const pool = [];
    for (let n = lo; n <= hi; n++) if (n !== correct) pool.push(n);
    this._shuffle(pool);
    const target = Math.min(4, hi - lo + 1 >= 4 ? 4 : 3);
    while (set.size < target && pool.length) set.add(pool.pop());
    const arr = [...set];
    this._shuffle(arr);
    return arr;
  }

  _shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ---------------- Antwort prüfen (No-Fail) ---------------- */
  _checkAnswer(value, correct, btn) {
    if (this.locked) return;
    this.locked = true;

    if (value === correct) {
      btn.classList.add("is-right");
      this.audio.playSuccess();
      const praise = this._randomPraise();
      this.audio.speak(praise);
      this.ui.showFeedback("correct", praise, () => this._advance());
    } else {
      // Kein Game Over, kein Punktabzug – nur freundliche Ermutigung.
      btn.classList.add("is-wrong");
      this.audio.playTryAgain();
      const msg = "Oh, das war noch nicht ganz richtig. Lass es uns nochmal probieren, oink!";
      this.audio.speak(msg);
      this.ui.showFeedback("retry", msg, () => {
        // Aufgabe zurücksetzen (neu rendern), damit das Kind neu tippen kann.
        this._renderTask();
      });
    }
  }

  _randomPraise() {
    const list = [
      "Super gemacht! Oink oink!",
      "Richtig! Peppa ist stolz auf dich!",
      "Toll! Genau richtig!",
      "Klasse! Weiter so!",
      "Prima! Das war goldrichtig!"
    ];
    return list[Math.floor(Math.random() * list.length)];
  }

  /* ---------------- Nächste Aufgabe / Belohnung ---------------- */
  _advance() {
    this.taskIndex++;
    if (this.taskIndex >= this.currentLevel.tasks.length) {
      this._finishLevel();
    } else {
      this._renderTask();
    }
  }

  _finishLevel() {
    this.levels.markCompleted(this.currentLevel.id);
    this.ui.showScreen("reward");
    this.audio.stopMusic();
    this.audio.playSuccess();
    setTimeout(() => this.audio.speak(
      "Wunderbar! Du hast die ganze Stunde geschafft. Zeit zum Matschpfützen-Springen!"
    ), 400);
  }
}

window.GameEngine = GameEngine;
