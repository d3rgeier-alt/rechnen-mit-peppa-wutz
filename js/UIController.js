/* ============================================================
   UIController
   ------------------------------------------------------------
   Kümmert sich um alles Sichtbare, das NICHT die Spiel-Logik ist:
   - Umschalten zwischen den Screens (Start / Spiel / Belohnung)
   - Aufbau der Lektions-Karte (Menü)
   - Aufgaben-Fortschritt (Sternchen)
   - Feedback-Overlay (richtig / nochmal probieren)
   - Instruktions-Text
   Kennt die GameEngine nicht direkt – kommuniziert über Callbacks.
   ============================================================ */

class UIController {
  constructor() {
    this.screens = {
      start:  document.getElementById("screen-start"),
      game:   document.getElementById("screen-game"),
      reward: document.getElementById("screen-reward")
    };
    this.el = {
      lessonMap:       document.getElementById("lesson-map"),
      instruction:     document.getElementById("instruction-text"),
      playArea:        document.getElementById("play-area"),
      answerArea:      document.getElementById("answer-area"),
      taskProgress:    document.getElementById("task-progress"),
      feedback:        document.getElementById("feedback-overlay"),
      feedbackEmoji:   document.getElementById("feedback-emoji"),
      feedbackText:    document.getElementById("feedback-text")
    };
  }

  /* ---------------- Screens ---------------- */
  showScreen(name) {
    Object.values(this.screens).forEach(s => s.classList.remove("is-active"));
    if (this.screens[name]) this.screens[name].classList.add("is-active");
  }

  /* ---------------- Lektions-Karte ---------------- */
  /**
   * @param {Array}  levels     – alle Level
   * @param {object} manager    – LevelManager (für done/locked-Status)
   * @param {function} onSelect – (levelId) => void
   */
  buildLessonMap(levels, manager, onSelect) {
    const map = this.el.lessonMap;
    map.innerHTML = "";
    levels.forEach(level => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "lesson-card";

      const done     = manager.isCompleted(level.id);
      const unlocked = manager.isUnlocked(level.id);
      if (done) card.classList.add("is-done");
      if (!unlocked) card.classList.add("is-locked");

      card.innerHTML =
        `<span class="lesson-emoji">${level.emoji}</span>` +
        `<span class="lesson-num">Stunde ${level.id}</span>` +
        `<span class="lesson-name">${level.name}</span>`;

      if (unlocked) {
        card.addEventListener("click", () => onSelect(level.id));
      }
      map.appendChild(card);
    });
  }

  /* ---------------- Aufgaben-Fortschritt (Sternchen) ---------------- */
  buildTaskProgress(total, current) {
    const wrap = this.el.taskProgress;
    wrap.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const pip = document.createElement("span");
      pip.className = "pip" + (i < current ? " is-filled" : "");
      pip.textContent = "⭐";
      wrap.appendChild(pip);
    }
  }

  /* ---------------- Instruktion ---------------- */
  setInstruction(text) { this.el.instruction.textContent = text; }

  /* ---------------- Feedback-Overlay ---------------- */
  showFeedback(kind, text, done) {
    const emoji = kind === "correct" ? "🌟" : "🐷";
    this.el.feedbackEmoji.textContent = emoji;
    this.el.feedbackText.textContent = text;
    this.el.feedback.classList.add("is-active");
    const delay = kind === "correct" ? 1600 : 1900;
    clearTimeout(this._fbTimer);
    this._fbTimer = setTimeout(() => {
      this.el.feedback.classList.remove("is-active");
      if (done) done();
    }, delay);
  }

  /* ---------------- Play-/Answer-Bereich leeren ---------------- */
  clearPlay()   { this.el.playArea.innerHTML = ""; }
  clearAnswers(){ this.el.answerArea.innerHTML = ""; }
}

window.UIController = UIController;
