/* ============================================================
   main.js  –  Bootstrap / Verdrahtung
   ------------------------------------------------------------
   Erzeugt die Controller, verbindet Buttons und startet das Spiel
   auf dem Startbildschirm. Läuft nach allen anderen Skripten.
   ============================================================ */

// Service Worker registrieren (nur über http(s), z. B. auf dem Hosting).
// Über file:// wird das übersprungen – das Spiel läuft trotzdem.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const audio        = new AudioController();
  const ui           = new UIController();
  const levelManager = new LevelManager(window.LEVELS);
  const game         = new GameEngine({ ui, audio, levelManager });

  // Audio muss durch eine echte Nutzergeste "entsperrt" werden (Autoplay-Regeln).
  const unlockOnce = () => {
    audio.unlock();
    document.removeEventListener("pointerdown", unlockOnce);
  };
  document.addEventListener("pointerdown", unlockOnce, { once: true });

  /* ---------- Startbildschirm / Lektions-Karte ---------- */
  function refreshMap() {
    ui.buildLessonMap(levelManager.getAllLevels(), levelManager, (levelId) => {
      game.startLevel(levelId);
    });
  }
  refreshMap();
  ui.showScreen("start");

  /* ---------- Spielbildschirm-Buttons ---------- */
  document.getElementById("btn-home").addEventListener("click", () => {
    audio.stopSpeech();
    audio.stopMusic();
    refreshMap();
    ui.showScreen("start");
  });

  document.getElementById("btn-replay").addEventListener("click", () => {
    game.replayInstruction();
  });

  /* ---------- Belohnungsbildschirm-Buttons ---------- */
  document.getElementById("btn-reward-home").addEventListener("click", () => {
    audio.stopSpeech();
    refreshMap();
    ui.showScreen("start");
  });

  document.getElementById("btn-reward-next").addEventListener("click", () => {
    audio.stopSpeech();
    const next = levelManager.getNextLevel(game.currentLevel.id);
    if (next && levelManager.isUnlocked(next.id)) {
      game.startLevel(next.id);
    } else {
      refreshMap();
      ui.showScreen("start");
    }
  });

  // Belohnungs-Video-Platzhalter: nur Hinweis, echtes Video später einlegen.
  document.getElementById("reward-video-placeholder").addEventListener("click", () => {
    audio.speak("Hier kommt später ein Peppa-Wutz-Video als Belohnung!");
  });

  /* ---------- Fortschritt zurücksetzen ---------- */
  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    levelManager.resetProgress();
    refreshMap();
    audio.speak("Der Fortschritt wurde zurückgesetzt.");
  });

  // Für schnelles Debuggen in der Konsole verfügbar machen.
  window.PeppaGame = { audio, ui, levelManager, game };
});
