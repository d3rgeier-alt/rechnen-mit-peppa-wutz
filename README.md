# 🐷 Rechnen mit Peppa Wutz

Interaktives Lernspiel für Kinder von 5–7 Jahren (Vorschule / 1. Klasse).
Nachbau der Didaktik von „Rechnen mit TOM", adaptiert auf das Peppa-Wutz-Universum.

> ⚠️ **Rechtlicher Hinweis:** Dies ist ein technischer Prototyp. Peppa Wutz / Peppa Pig
> ist eine geschützte Marke (Hasbro / Entertainment One). Als Grafiken werden hier nur
> neutrale Emoji-/CSS-Platzhalter verwendet. Für eine echte Veröffentlichung ist eine
> Lizenz erforderlich.

## Öffnen

Einfach **`index.html` per Doppelklick im Edge-Browser** öffnen – es wird kein Server
benötigt (alle Skripte laufen über `file://`).

## Projektstruktur

```
Rechnen-mit-Peppa-Wutz/
├─ index.html            # Grundgerüst: Start-, Spiel-, Belohnungsbildschirm
├─ css/
│  └─ style.css          # Kindgerechtes UI: Pastellfarben, große Touch-Flächen, Querformat
├─ js/
│  ├─ AudioController.js  # Erzählerin (Browser-Sprachausgabe) + Sound-Effekte + MP3-Fallback
│  ├─ UIController.js     # Screens, Lektions-Menü, Overlays, Fortschritts-Sternchen
│  ├─ LevelManager.js     # Fortschritt speichern/freischalten (localStorage)
│  ├─ levels.js           # Daten aller 8 Unterrichtsstunden (kein JSON -> file://-tauglich)
│  ├─ GameEngine.js       # Spiel-Logik: Aufgaben rendern, prüfen, Belohnung
│  └─ main.js             # Verdrahtung / Bootstrap
├─ assets/
│  ├─ audio/             # (optional) echte MP3s hier einlegen -> werden automatisch genutzt
│  ├─ images/            # (optional) echte Grafiken
│  └─ video/             # (optional) Belohnungs-Videos
└─ components/           # (reserviert für spätere UI-Komponenten)
```

## Umgesetzte Anforderungen

- **Audio-First:** Alle Aufgaben werden vorgelesen. Der Prototyp nutzt die
  Sprachausgabe des Browsers (Deutsch), damit sofort Ton da ist. Legt man echte
  Dateien wie `assets/audio/instruction_01_01.mp3` ab, werden diese automatisch
  bevorzugt.
- **8 Unterrichtsstunden** mit steigendem Schwierigkeitsgrad (Zahlenraum 1–5 bis 1–20),
  je **4 Aufgaben**.
- **No-Fail-Logik:** kein Game Over, keine rote Fehleranzeige, kein Punktabzug –
  bei Fehlern gibt es freundliche Ermutigung und die Aufgabe wird zurückgesetzt.
- **Belohnungssystem:** nach 4 richtigen Aufgaben Matschpfützen-Belohnungsszene +
  Video-Platzhalter; nächste Stunde wird freigeschaltet.
- **LevelManager** speichert Fortschritt, **UIController** verwaltet Oberfläche,
  **AudioController** synchronisiert Sprache/Sounds.

## Aufgabentypen

| Typ     | Beschreibung                                   | Beispiel (Stunde) |
|---------|------------------------------------------------|-------------------|
| `count` | Objekte antippen/zählen, richtige Zahl wählen  | Stunde 1 (Stiefel)|
| `add`   | Zwei Mengen zusammenzählen                     | Stunde 3/4        |
| `sub`   | Von einer Menge etwas wegnehmen                | Stunde 5          |

## Eigene Assets ergänzen

- **Sprache:** MP3 unter dem in `levels.js` genannten Namen in `assets/audio/` ablegen
  (z. B. `instruction_01_01.mp3`).
- **Sounds:** `oink.mp3`, `dino.mp3`, `success.mp3`, `tryagain.mp3`, `click.mp3`.
- **Musik:** `assets/audio/music_loop.mp3`.
- **Video:** in `assets/video/` (z. B. `reward_episode_01.mp4`) – Verknüpfung im
  Belohnungsbildschirm ist als nächster Schritt vorgesehen.
