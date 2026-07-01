/* ============================================================
   LevelManager
   ------------------------------------------------------------
   Speichert und verwaltet den Fortschritt des Kindes:
   - welche Stunden abgeschlossen sind
   - welche Stunden freigeschaltet sind (sequenziell)
   Persistenz über localStorage (überlebt Neuladen / Browser-Neustart).
   ============================================================ */

class LevelManager {
  constructor(levels) {
    this.levels = levels;
    this.storageKey = "peppa-rechnen-progress-v1";
    this.completed = this._load();   // Set der abgeschlossenen Level-IDs
  }

  _load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) return new Set(JSON.parse(raw));
    } catch (e) { /* localStorage evtl. nicht verfügbar */ }
    return new Set();
  }

  _save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify([...this.completed]));
    } catch (e) { /* still weiter, nur ohne Persistenz */ }
  }

  getLevel(id)   { return this.levels.find(l => l.id === id) || null; }
  getAllLevels() { return this.levels; }

  isCompleted(id) { return this.completed.has(id); }

  /** Erste Stunde ist immer offen; danach jeweils die nächste nach Abschluss. */
  isUnlocked(id) {
    if (id === this.levels[0].id) return true;
    const idx = this.levels.findIndex(l => l.id === id);
    if (idx <= 0) return false;
    const prev = this.levels[idx - 1];
    return this.completed.has(prev.id);
  }

  markCompleted(id) {
    this.completed.add(id);
    this._save();
  }

  /** Nächste Stunde nach der angegebenen (oder null, wenn es die letzte war). */
  getNextLevel(id) {
    const idx = this.levels.findIndex(l => l.id === id);
    return idx >= 0 && idx < this.levels.length - 1 ? this.levels[idx + 1] : null;
  }

  resetProgress() {
    this.completed = new Set();
    this._save();
  }
}

window.LevelManager = LevelManager;
