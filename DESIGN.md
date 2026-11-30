---
name: FM X-Ray
description: Scouting desk per Football Manager 27 vestito come un pacchetto grafico da diretta TV
colors:
  studio-black: "#07090d"
  panel: "#10151c"
  panel-raised: "#161c25"
  row-alt: "#0c1016"
  row-hover: "#1a222d"
  row-selected: "#0f2b2a"
  line: "#1e2632"
  line-strong: "#2a3442"
  ink: "#f3f6f9"
  ink-muted: "#a9b3c1"
  ink-faint: "#8591a1"
  broadcast-teal: "#19d3c5"
  teal-ink: "#03201e"
  teal-deep: "#0f6f69"
  teal-mid: "#2f9f97"
  live-red: "#d92b3a"
  star-gold: "#ffc23d"
  bar-slate: "#4b5767"
  pitch-green: "#0b1f1d"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "46px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.005em"
  figure:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "48px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.04em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.06em"
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  action:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "20px"
rounded:
  sm: "4px"
  md: "6px"
  lg: "10px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.broadcast-teal}"
    textColor: "{colors.teal-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  filter-segment:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
  tab-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.studio-black}"
    typography: "{typography.title}"
    height: "30px"
  pa-block:
    backgroundColor: "{colors.broadcast-teal}"
    textColor: "{colors.teal-ink}"
    typography: "{typography.title}"
    width: "46px"
    height: "26px"
  new-tag:
    backgroundColor: "{colors.live-red}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "20px"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.lg}"
---

# Design System: FM X-Ray

## Overview

**Creative North Star: "Il pacchetto grafico della serata di calcio"**

FM X-Ray sta sul secondo monitor mentre FM gira sul primo, e si veste come la grafica di una diretta: formazioni, card statistiche del giocatore, sottopancia con il club, il bollino LIVE. Ogni giocatore è una card da TV, la lista è il tabellone della formazione, i filtri sono la striscia che scorre sotto. Il fondo è lo studio buio; il colore pieno arriva in blocchi decisi, mai a pioggia.

La densità resta quella di uno strumento: 126.000 giocatori, righe da 40px, numeri tabulari. Il carattere sta nelle forme (blocchi inclinati, maiuscole condensate) e nei momenti di movimento (la tendina che scopre il giocatore nuovo), non in ornamenti. Respinto dall'utente: la tabella grigia e anonima della versione Qt.

**Key Characteristics:**
- Blocchi pieni inclinati per etichette, linguette, club e PA.
- Maiuscole condensate per nomi, cifre e titoli; testo d'interfaccia in Barlow normale.
- Colore sui dati e sullo stato, non sulla cornice.
- Movimento come in regia: tendine e scorrimenti brevi, mai animazioni continue.

## Colors

Studio quasi nero con un solo colore di marca, il teal da diretta, più due colori di segnale riservati.

### Primary
- **Teal da diretta** (broadcast-teal): la linguetta attiva Board/Map, il sottopancia del club, i blocchi PA da 170 in su, il riquadro della PA nella card, il pulsante primario, la selezione sulla mappa.

### Secondary
- **Rosso LIVE** (live-red): solo il bollino LIVE (la cartella dei save è seguita) e i tag NEW (giocatore nuovo dall'ultimo save). Bianco sopra, contrasto 4,8:1.
- **Oro stella** (star-gold): solo i valori 18-20 nelle barre degli attributi.

### Neutral
- **Nero studio** (studio-black): fondo della finestra, binario laterale.
- **Pannello** (panel) e **pannello rialzato** (panel-raised): superfici di lavoro, segmenti dei filtri, riquadri della card.
- **Righe** (row-alt, row-hover, row-selected): righe alternate, hover su tutta la riga, riga selezionata tinta di teal.
- **Linee** (line, line-strong): divisori da 1px e bordi dei controlli.
- **Inchiostri** (ink, ink-muted, ink-faint): testo primario, secondario, etichette; tutti sopra 4,5:1 sul pannello.
- **Verde campo** (pitch-green): i campi disegnati (posizioni nella card e nei filtri).

### Named Rules
**La regola del segnale.** Il rosso dice solo "nuovo" o "in diretta". Non diventa mai un errore, un valore basso o una decorazione.

**La regola del blocco.** Il teal arriva in blocchi pieni (linguetta, sottopancia, PA), non in sottili bordi colorati.

## Typography

**Display Font:** Barlow Condensed (con Arial Narrow)
**Body Font:** Barlow (con system-ui)

**Character:** la condensata in maiuscolo è la voce della grafica TV; Barlow normale porta le etichette, le celle di testo e i campi, dove serve leggere a lungo.

### Hierarchy
- **Display** (700, 46px, 1): il cognome nella card del giocatore, in maiuscolo.
- **Figure** (700, 48px, 1, cifre tabulari): CA e PA nella card.
- **Headline** (700, 22px, 1, 0.04em): marchio, carriera, conteggio dei risultati.
- **Title** (700, 18px, 1, 0.06em): linguette, nomi nel tabellone (nome in 500, cognome in 700 maiuscolo), blocchi PA.
- **Label** (600, 13px, 0.08em, maiuscolo): intestazioni di colonna, etichette dei filtri, tag NEW e posizioni.
- **Body** (400, 14px, 20px): testo d'interfaccia, club, campi.
- **Action** (500-600, 15px, 20px): pulsanti e valori in evidenza scritti in Barlow.

### Named Rules
**La regola delle cifre in fila.** Ogni numero che si confronta in colonna usa cifre tabulari ed è allineato a destra.

**La regola dei puntini.** Barlow in peso 500 o 600 non scende mai sotto i 15px: a 13-14px i puntini delle "i" si fondono con l'asta ("fIlters", "RIght"). In peso 400 resta leggibile anche a 13px. Nell'app nessun testo scende sotto i 12px, e nel radar sotto i 13px.

## Layout

Finestra desktop da 1280×720 in su. Binario laterale da 56px (Players, Saved searches, Careers, Settings), barra in alto da 56px, striscia dei filtri da 56px, poi l'area di lavoro con margine di 16px: il tabellone a sinistra (il resto) e la card a destra (40%, minimo 440px), separati da 12px. Il tabellone ha due modi, Board e Map, nello stesso pannello. I filtri completi scorrono come cassetto sopra la card e lasciano il tabellone vivo. Le ricerche salvate scorrono dal binario e partono chiuse. Sotto 1440px si stringono le linguette, così tutte e sette le viste restano raggiungibili; sotto 1360px spariscono i testi secondari della barra e del conteggio. Sotto 800px di altezza si accorcia il radar, così le linguette della card restano visibili, e il campo dei filtri si vede sempre per intero. Il cassetto dei filtri copre esattamente la card. Il layout non cambia struttura fino a 1100px. Un nuovo ordine o un nuovo filtro riporta il tabellone in cima.

## Elevation & Depth

Piatto per scelta: la profondità viene dai passi di tono (studio, pannello, pannello rialzato). Le ombre esistono solo su ciò che scorre sopra il resto.

### Shadow Vocabulary
- **Cassetto** (`box-shadow: -18px 0 40px rgba(0,0,0,.45)`): il pannello dei filtri sopra la card.
- **Scorrevole** (`box-shadow: 18px 0 40px rgba(0,0,0,.45)`): il pannello delle ricerche salvate.
- **Finestra** (`box-shadow: 0 30px 80px rgba(0,0,0,.6)`): la barra Ctrl+K.

## Shapes

Due linguaggi che convivono. Contenitori con angoli morbidi e piccoli (4/6/10px). Etichette, linguette, blocchi PA e riquadri della card tagliati in diagonale (`clip-path` a parallelogramma, inclinazione di 4-16px secondo l'altezza). Le diagonali vanno tutte nello stesso verso.

## Components

### Buttons
- **Shape:** angoli da 6px, altezza 36px.
- **Primary:** teal pieno con inchiostro teal scuro, peso 600 (Save search, Done).
- **Secondary:** trasparente con bordo line-strong; all'hover fondo panel-raised.

### Filter segments
- Segmento panel con etichetta condensata maiuscola e campi da 26px su panel-raised; bordo che si accende all'hover e al focus.

### Tabs
- Linguette inclinate condensate: attiva invertita (inchiostro su nero studio), le altre in ink-faint. Board/Map: blocchi grandi, l'attivo in teal.

### Board rows
- Righe da 40px alternate, hover su tutta la riga, selezione tinta teal con il cognome in teal. Nome in due pesi, posizioni in piccoli blocchi inclinati, club con una striscia del suo colore, PA in blocco (teal da 170, teal scuro da 140, neutro sotto), barra CA/PA.

### Stat bars
- Barre orizzontali per gli attributi 1-20: ardesia fino a 9, teal medio 10-13, teal 14-17, oro 18-20.

### Player stat card (signature)
- Sottopancia (club in teal, nazionalità), nome sopra e cognome display, sigla della posizione enorme in filigrana, riquadri CA e PA, barra "room to grow" a tacche, radar delle 6 aree, linguette Attributes / Hidden / Contract / Positions. Al cambio di giocatore una fascia teal attraversa la card e la scopre (0,5s).

## Do's and Don'ts

### Do:
- **Do** tenere il rosso solo per LIVE e NEW.
- **Do** usare cifre tabulari allineate a destra in ogni colonna numerica.
- **Do** verificare ogni schermata alla finestra d'apertura, a 1280×720 e con ogni pannello aperto.
- **Do** includere i font (Barlow, Barlow Condensed, licenza OFL) nell'app: niente caricamento dalla rete.

### Don't:
- **Don't** tornare alla tabella grigia senza colore.
- **Don't** usare finestre modali per i filtri: il cassetto lascia il tabellone vivo.
- **Don't** animare all'infinito: il bollino LIVE pulsa tre volte e si ferma.
- **Don't** mettere bordi colorati laterali sulle righe: il colore del club è una striscia nella sua cella.
