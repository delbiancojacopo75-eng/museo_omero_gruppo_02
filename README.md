# Museo Tattile Statale Omero — sito web

Sito del Museo Tattile Statale Omero di Ancona (Mole Vanvitelliana).
Laboratorio di web design, prof. Loschi — Design UniRSM, a.a. 2026-27, **Gruppo 02**.

## Struttura delle cartelle

```
index.html            home
*.html                una pagina per file (30 in tutto)
css/
  bootstrap-grid.css  griglia a 12 colonne (non modificare)
  main_css/main.css   colori, font, componenti, animazioni
js/
  main_js/main.js     menu, animazioni, carosello, moduli, carrello
img/                  foto in WebP
assets/               logo, favicon e icone in SVG
```

## Regole per lavorare

**Griglia.** Ogni pagina usa la stessa struttura: `section > .container > .row > .col-*`. Le pagine dello stesso tipo usano gli stessi schemi di colonne, documentati in `main.css`, sezione 7.

**Colori e font.** Si cambiano solo dalle variabili in `:root` dentro `main.css`. Non si scrivono colori nuovi a mano nelle pagine.
- Titoli: Funnel Display
- Testi: Inter
- Modalità "alta leggibilità": Atkinson Hyperlegible Next

**Regole del tool del prof (da rispettare in ogni pagina).**
- `<link rel="icon">` presente: è `assets/favicon.svg`.
- `<title>` tra 30 e 60 caratteri.
- `<meta name="description">` tra 70 e 160 caratteri.
- Viewport `width=device-width, initial-scale=1`, senza bloccare lo zoom.
- Un solo `<h1>` per pagina, non vuoto.
- Immagini in WebP o JPG (gli SVG vanno bene, PNG/GIF/BMP no), larghe al massimo 1200 px, sotto i 900 KB e sempre con `alt`.
- Contrasto testo 4.5:1 (3:1 per i testi grandi).

**Animazioni.** Gli elementi entrano quando arrivano a schermo: lo gestisce `main.js` con le classi `.rivela` / `.visibile`. Per far entrare una foto da destra si usa la classe `da-destra`.

## Come collaborare

1. Prima di iniziare: **Pull** (GitHub Desktop → *Fetch origin*) per avere l'ultima versione.
2. Modifiche piccole, un commit per argomento, con un messaggio chiaro (es. `Orari: aggiornati i festivi`).
3. Poi **Push**.
4. Se due persone devono lavorare sulla stessa pagina, avvisatevi prima, così evitate i conflitti.

## Crediti foto

Foto della Mole (CC BY-SA, Wikimedia Commons):
- `mole_tramonto.webp`: Vittoriacecamore, CC BY-SA 3.0
- `mole_sera.webp`: Claudio.stanco, CC BY-SA 3.0
- `mole_notte.webp`: Vittoriacecamore, CC BY-SA 4.0
