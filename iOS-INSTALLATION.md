# 📱 Auf dem iPad/iPhone installieren (PWA)

Das Spiel ist jetzt eine **installierbare Web-App**. Es braucht keinen Mac und keinen
App Store – nur einen kostenlosen Hosting-Link und Safari auf dem iPad.

> Wichtig: Auf iOS funktioniert **kein Doppelklick auf `index.html`** (`file://`).
> Die Dateien müssen über **https** bereitgestellt werden. Deshalb Schritt 1.

---

## Schritt 1 – Ordner kostenlos hochladen (einmalig)

**Einfachste Variante: Netlify Drop**
1. Auf dem PC https://app.netlify.com/drop öffnen.
2. Den kompletten Ordner **`Rechnen-mit-Peppa-Wutz-SVG`** per Drag & Drop auf die Seite ziehen.
3. Nach wenigen Sekunden bekommst du einen **https-Link** (z. B. `https://xyz123.netlify.app`).

*(Alternativen: GitHub Pages, Vercel, oder jeder Webspace. Hauptsache https.)*

---

## Schritt 2 – Auf dem iPad öffnen & installieren

1. Den Link in **Safari** auf dem iPad öffnen (nicht Chrome – „Zum Home-Bildschirm" geht auf iOS nur in Safari).
2. Auf das **Teilen-Symbol** (Quadrat mit Pfeil nach oben) tippen.
3. **„Zum Home-Bildschirm"** wählen → **„Hinzufügen"**.
4. Fertig: Auf dem Home-Bildschirm erscheint das Icon **„Rechnen"**.

Beim Start über dieses Icon läuft das Spiel im **Vollbild ohne Safari-Leiste**,
im Querformat, und dank Offline-Cache auch **ohne Internet**.

---

## Tipps für Kinder-Nutzung

- **Geführter Zugriff** (Einstellungen → Bedienungshilfen → Geführter Zugriff):
  sperrt das iPad auf die App, damit das Kind nicht versehentlich rauskommt.
  Aktivieren mit dreimal Seitentaste drücken.
- **Querformat sperren** im Kontrollzentrum, damit sich der Bildschirm nicht dreht.
- **Ton:** Beim ersten Tippen aktiviert sich der Ton (iOS-Regel). Lautlos-Schalter am
  iPad ausschalten.

---

## App aktualisieren

Wenn du am Spiel etwas änderst:
1. In `sw.js` die Zeile `const CACHE = "peppa-rechnen-v1";` hochzählen (`-v2`, `-v3`, …).
2. Ordner erneut bei Netlify Drop ablegen (bzw. neu hochladen).
3. App auf dem iPad einmal schließen und neu öffnen – die neue Version wird geladen.
