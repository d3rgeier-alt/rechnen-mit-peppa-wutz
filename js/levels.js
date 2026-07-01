/* ============================================================
   levels.js  –  Daten aller Unterrichtsstunden
   ------------------------------------------------------------
   Als reine JS-Datei (kein JSON/fetch), damit die App auch per
   Doppelklick über file:// im Edge-Browser läuft.

   Aufgabentypen (task.type):
     "count" – Objekte anklicken/zählen, dann richtige Zahl wählen
     "add"   – zwei Mengen zusammenzählen
     "sub"   – von einer Menge etwas wegnehmen

   Objekt-Tokens (task.object) -> Emoji-Platzhalter (siehe TOKEN_ICONS):
     boot, dino, puddle, apple, star, ball, cake, umbrella
   ============================================================ */

const TOKEN_ICONS = {
  boot:     "👢",
  dino:     "🦕",
  puddle:   "💧",
  apple:    "🍎",
  star:     "⭐",
  ball:     "⚽",
  cake:     "🧁",
  umbrella: "☂️",
  duck:     "🦆",
  flower:   "🌼"
};

/* Jede Stunde: id, Name, Emoji fürs Menü, 4 Aufgaben. */
const LEVELS = [
  {
    id: 1,
    name: "Zählen bis 5",
    emoji: "👢",
    tasks: [
      { type: "count", object: "boot",   count: 3, max: 5,
        prompt: "Hilf Peppa, ihre Gummistiefel zu zählen. Tippe jeden Stiefel an!",
        audio: "instruction_01_01.mp3" },
      { type: "count", object: "puddle", count: 2, max: 5,
        prompt: "Wie viele Matschpfützen siehst du? Tippe sie an!",
        audio: "instruction_01_02.mp3" },
      { type: "count", object: "apple",  count: 5, max: 5,
        prompt: "Zähle die Äpfel für Mama Wutz.",
        audio: "instruction_01_03.mp3" },
      { type: "count", object: "duck",   count: 4, max: 5,
        prompt: "Wie viele Entchen schwimmen im Teich?",
        audio: "instruction_01_04.mp3" }
    ]
  },
  {
    id: 2,
    name: "Zählen & Menge bis 10",
    emoji: "🦕",
    tasks: [
      { type: "count", object: "dino",   count: 6, max: 10,
        prompt: "Schorsch sucht seine Dinosaurier. Zähle sie!",
        audio: "instruction_02_01.mp3" },
      { type: "count", object: "star",   count: 8, max: 10,
        prompt: "Wie viele Sterne leuchten am Himmel?",
        audio: "instruction_02_02.mp3" },
      { type: "count", object: "cake",   count: 5, max: 10,
        prompt: "Zähle die Muffins für die Party.",
        audio: "instruction_02_03.mp3" },
      { type: "count", object: "ball",   count: 10, max: 10,
        prompt: "Wie viele Bälle liegen im Garten?",
        audio: "instruction_02_04.mp3" }
    ]
  },
  {
    id: 3,
    name: "Plus bis 5",
    emoji: "🍎",
    tasks: [
      { type: "add", object: "apple", addends: [2, 1], max: 5,
        prompt: "Peppa hat zwei Äpfel und bekommt einen dazu. Wie viele sind es?",
        audio: "instruction_03_01.mp3" },
      { type: "add", object: "boot",  addends: [1, 3], max: 5,
        prompt: "Ein Stiefel und drei Stiefel. Wie viele zusammen?",
        audio: "instruction_03_02.mp3" },
      { type: "add", object: "duck",  addends: [2, 2], max: 5,
        prompt: "Zwei Entchen und zwei Entchen. Zähle alle!",
        audio: "instruction_03_03.mp3" },
      { type: "add", object: "star",  addends: [3, 2], max: 5,
        prompt: "Drei Sterne und zwei Sterne zusammen?",
        audio: "instruction_03_04.mp3" }
    ]
  },
  {
    id: 4,
    name: "Plus bis 10",
    emoji: "⭐",
    tasks: [
      { type: "add", object: "dino",  addends: [4, 3], max: 10,
        prompt: "Vier Dinos und drei Dinos. Wie viele zusammen?",
        audio: "instruction_04_01.mp3" },
      { type: "add", object: "cake",  addends: [5, 2], max: 10,
        prompt: "Fünf Muffins und zwei Muffins. Zähle alle!",
        audio: "instruction_04_02.mp3" },
      { type: "add", object: "ball",  addends: [6, 3], max: 10,
        prompt: "Sechs Bälle und drei Bälle zusammen?",
        audio: "instruction_04_03.mp3" },
      { type: "add", object: "apple", addends: [5, 5], max: 10,
        prompt: "Fünf Äpfel und fünf Äpfel. Wie viele sind das?",
        audio: "instruction_04_04.mp3" }
    ]
  },
  {
    id: 5,
    name: "Minus bis 10",
    emoji: "💧",
    tasks: [
      { type: "sub", object: "puddle", start: 5, take: 2, max: 10,
        prompt: "Fünf Pfützen. Zwei trocknen aus. Wie viele bleiben?",
        audio: "instruction_05_01.mp3" },
      { type: "sub", object: "apple",  start: 7, take: 3, max: 10,
        prompt: "Peppa isst drei von sieben Äpfeln. Wie viele bleiben?",
        audio: "instruction_05_02.mp3" },
      { type: "sub", object: "ball",   start: 8, take: 4, max: 10,
        prompt: "Acht Bälle, vier rollen weg. Wie viele bleiben?",
        audio: "instruction_05_03.mp3" },
      { type: "sub", object: "cake",   start: 6, take: 1, max: 10,
        prompt: "Sechs Muffins, einen isst Schorsch. Wie viele bleiben?",
        audio: "instruction_05_04.mp3" }
    ]
  },
  {
    id: 6,
    name: "Zählen bis 15",
    emoji: "🌼",
    tasks: [
      { type: "count", object: "flower", count: 12, max: 15,
        prompt: "Zähle die Blumen auf der Wiese.",
        audio: "instruction_06_01.mp3" },
      { type: "count", object: "star",   count: 15, max: 15,
        prompt: "Wie viele Sterne funkeln heute Nacht?",
        audio: "instruction_06_02.mp3" },
      { type: "add",   object: "dino",   addends: [8, 5], max: 15,
        prompt: "Acht Dinos und fünf Dinos zusammen?",
        audio: "instruction_06_03.mp3" },
      { type: "sub",   object: "apple",  start: 14, take: 4, max: 15,
        prompt: "Vierzehn Äpfel, vier fallen herunter. Wie viele bleiben?",
        audio: "instruction_06_04.mp3" }
    ]
  },
  {
    id: 7,
    name: "Plus bis 20",
    emoji: "🧁",
    tasks: [
      { type: "add", object: "cake",  addends: [9, 6], max: 20,
        prompt: "Neun Muffins und sechs Muffins. Wie viele zusammen?",
        audio: "instruction_07_01.mp3" },
      { type: "add", object: "ball",  addends: [12, 5], max: 20,
        prompt: "Zwölf Bälle und fünf Bälle zusammen?",
        audio: "instruction_07_02.mp3" },
      { type: "add", object: "dino",  addends: [10, 8], max: 20,
        prompt: "Zehn Dinos und acht Dinos. Zähle alle!",
        audio: "instruction_07_03.mp3" },
      { type: "add", object: "star",  addends: [14, 6], max: 20,
        prompt: "Vierzehn Sterne und sechs Sterne zusammen?",
        audio: "instruction_07_04.mp3" }
    ]
  },
  {
    id: 8,
    name: "Alles bis 20",
    emoji: "🏆",
    tasks: [
      { type: "count", object: "flower", count: 17, max: 20,
        prompt: "Zähle alle Blumen im großen Garten.",
        audio: "instruction_08_01.mp3" },
      { type: "add",   object: "apple",  addends: [11, 7], max: 20,
        prompt: "Elf Äpfel und sieben Äpfel zusammen?",
        audio: "instruction_08_02.mp3" },
      { type: "sub",   object: "ball",   start: 20, take: 8, max: 20,
        prompt: "Zwanzig Bälle, acht rollen weg. Wie viele bleiben?",
        audio: "instruction_08_03.mp3" },
      { type: "sub",   object: "cake",   start: 15, take: 9, max: 20,
        prompt: "Fünfzehn Muffins, neun werden gegessen. Wie viele bleiben?",
        audio: "instruction_08_04.mp3" }
    ]
  }
];

window.TOKEN_ICONS = TOKEN_ICONS;
window.LEVELS = LEVELS;
