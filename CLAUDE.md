# Hafenrattensaga Website — Kontext für Claude

## Projekt
- **Domain:** hafenratten.de
- **Stack:** Reines HTML/CSS/JS, eine Datei: `index.html`
- **Hosting:** GitHub Pages (server: GitHub.com, CNAME-Datei im Repo) — auto-deploy bei `git push origin main`
- **Achtung:** `_headers`-Datei wird von GitHub Pages IGNORIERT (Cloudflare-Format). Security-Header erst nach Umzug auf Cloudflare Pages aktiv.
- **Repo:** https://github.com/kittball-agentbuffler/hafenrattensaga.git
- **Lokaler Pfad:** `~/Downloads/Organized/Dokumente/hafenrattensaga` (Mac von Arndt, Stand Dezember 2026)
- **Domain-Registrar:** INWX (nur DNS, nie anfassen)

## Deploy-Workflow
```bash
git add <files> && git commit -m "..." && git push
```
Live in ~1 Minute. Kein SSH, kein Server, kein INWX-Login.

## KRITISCHE REGEL
**NIEMALS lange Bindestriche (—) in Texten verwenden.** Immer Kurzstrich (-) oder Punkt.

## Look „Tharvos“ (seit Dezember 2026): dunkel, Leder, Schiffsholz, Messing, Gold
- **Arndts Vorgabe (10.12.2026):** dunkler Grund, goldgelbe Titel, helle Schrift, Bilder auf Braun. Kein heller Pergament-Look. Texturen abgenutzt, mittelalterlich, Hafen-Fantasy, nicht „brav“.
- **Keine 1-px-Linien, keine flachen Kästen.** Trenner sind goldene Federstriche (SVG), Kästen sind Holztafeln oder Lederrahmen.
- **Texturen** in `assets/img/textures/` (je unter 300 KB):
  - `leder.webp`: Seitengrund, feste Ebene `body::before`
  - `planken.webp`: nahtlose Plankenfläche für `.section-inner`, `.hero-body`, `.page-content`
  - `holzrand.webp`: geschnitzter Tau-Rand mit Messingkappen, `border-image: … 110 / var(--tafel-rand) round`, innen durchsichtig, damit die Planken durchlaufen
  - `lederrahmen.webp`: Lederrahmen mit Messingkappen für Figuren, Karten, Stimmen, Trailer, `border-image: … 132 fill / 18px round`
  - `gold-strich.svg` (über Rubrik-Titeln), `gold-schnoerkel.svg` (`.divider-ornament`)
- **Quellen der Texturen:** `~/Projekte/hafenratten-texturen/` (leder.jpg, holztafel-tau.jpg, lederrahmen-dunkel.jpg; ElevenLabs Nano Banana 3, Flow rySBgmXZcX21vNv4krOT). Die Kantenstücke sind so ausgeschnitten, dass sich Tau und Prägung ohne Naht wiederholen.
- **Farben** (gegen die hellsten Stellen von Holz und Leder auf WCAG AA geprüft, mindestens 4,7:1): `--schrift #efe3c8`, `--schrift-weich #dccdab`, `--schrift-blass #c4b28e`, `--gold #dcb767` (Titel, Namen), `--gold-matt #cfab66` (Etiketten, Helden-Rollen), `--rost #eb9a7d` (Gegner), `--schiefer #bdb5ab` (Verborgene).
- **Knöpfe:** Messingbeschlag mit Nieten (`.btn`, `.hero-cta`), Wachs für Erscheinungsdatum und Trailer-Start. Kein Neon, kein Glas, keine Pillen.
- **Fonts:** **Cinzel** (Überschriften/Nav), **EB Garamond** (Fließtext). Sonst keine.

## Sektionen (Reihenfolge)
1. **Hero** — Banner + Geschwister-Einleitung (Yara & Tovi)
2. **Sehen & Hören** (`#hoeren`) — Trailer-Zwei-Klick-Fassade (youtube-nocookie, `TRAILER_VIDEO_ID` in main.js) + "Stimmen aus Tharvos": 4 Audio-Player (MP3s in `assets/audio/`, Daten im `STIMMEN`-Array in main.js). Alle vier Medaillons haben Bilder (brukk.jpg seit Juli 2026); logo-siegel.png ist nur Rückfall, falls ein Bild fehlt.
3. **Unsere Helden** (`#figuren`) — 8 Charakterkarten, gold-dark Rollen
4. **Verborgene Absichten** (`#verborgene`) — 4 Karten, grauer Titel + graue Rollen
5. **Gegner und Fieslinge** (`#antagonisten`) — 4 Karten, roter Titel + rote Tags
6. **Die Welt** (`#welt`) — Locations + Karten
7. **Buch** (`#buch`) — Klappentext + Release-Badge
8. **Späher** (`#newsletter`) — "Kommt bald" Placeholder
9. **Footer** — Social Links

## Charaktere

### Unsere Helden (Reihenfolge: m/f abwechselnd)
| Name | Rolle | Bild |
|------|-------|------|
| Tovi | Ein Funkenkind | tovi.jpg |
| Yara | Hafenratte und Schwester | yara.jpg |
| Grymm | Ausbilder der Hafenratten | grymm.jpg |
| Grooba | Meisterin der Mondküche | grooba.png |
| Cian Al Taki | Küchenjunge aus Asharu | cian.jpg |
| Prinzessin Nimara | Prinzessin von Velmaris | nimara.png |
| Vynn | Dunkelelf Meisterdieb | vynn.jpg |
| Bruppo | Ein Gobbo aus den Rostklippen | bruppo-gobbo.jpg |

### Verborgene Absichten (grau, zwischen Fronten)
| Name | Rolle | Bild |
|------|-------|------|
| Panjim Faro | Schmugglerkapitan | panjim.jpg |
| Tsu | Die Beste der Ratten | tsu.jpg |
| Brom | Gildenboss | brom.png |
| Maren | Novizin der Barmherzigen Schwestern | maren.jpg |

### Gegner und Fieslinge (rot)
| Name | Rolle | Bild |
|------|-------|------|
| Sorath Arrys | Erzinquisitor des Ordens der Reinen Flamme | sorath.jpg |
| Grafin van Zabor | Herrin des Hafenviertels | zabor.jpg |
| Lysara Varanth | Kriegsfurstin von Dornburg | lysara.jpg |
| Kale | Der Bully der Hafenratten | kale.jpg |

## Nav
- Links: Hören, Figuren, Welt, Buch, Späher
- Rechts: Instagram/TikTok/YouTube SVG-Icons (18px)
- Social URLs: `instagram.com/hafenrattensaga`, `tiktok.com/@hafenrattensaga`, `youtube.com/@hafenrattensaga`

## Lightbox
Alle Bilder klickbar via `openLightbox(this.src)` — bereits implementiert.

## Impressum
Email: tube@kittball.com (seit 10.12.2026)
