---
title: Decisioni
updated: 2026-11-30
sources:
  - docs/superpowers/specs/2026-11-03-fm-x-ray-design.md
  - https://github.com/rhiever/fmsave
  - https://rhiever.github.io/fmsave/changelog.html
source_commit: unknown
confidence: medium
---

# Decisioni

Prese dall'utente durante il brainstorming (2026-10-31 → 2026-11-03). Dettagli nella
[spec madre](../../docs/superpowers/specs/2026-11-03-fm-x-ray-design.md).

| ID | Decisione | Perché | Fonte |
| --- | --- | --- | --- |
| D1 | Uso personale, single player, **sola lettura**: niente editing, niente overlay nel gioco. Si distribuisce solo codice, mai dati SI/SEGA | perimetro voluto dall'utente; i dati del gioco non sono nostri | brainstorming |
| D2 | Fonte dati delle Fasi 1 e 2 = **fmsave** (MIT), **versione bloccata**, aggiornata solo dopo aver letto il changelog | partire subito su un parser che già funziona | brainstorming, [fmsave](../reference/fmsave.md) |
| D3 | **Un solo modulo adattatore** parla con fmsave e traduce i suoi record nel nostro modello; nessun altro modulo importa fmsave | isolarsi dai cambi di API (26 release in 6 settimane); poter sostituire la fonte (copia nostra di fmsave o lettura da RAM) | brainstorming |
| D4 | **Niente parser del save scritto da noi** | formato binario compresso, non documentato, cambia tra build: costo e manutenzione troppo alti | brainstorming, [fmsave](../reference/fmsave.md) |
| D5 | Contributi a fmsave **solo tramite issue**, con prove verificate nel gioco, mai allegando save | il maintainer non fa merge di PR esterne e dà credito a chi apre la issue | [README fmsave](https://github.com/rhiever/fmsave) |
| D6 | **Fase 3** (lettura dalla RAM con plugin BepInEx 6 IL2CPP) solo dopo, come seconda fonte degli stessi dati, per **Windows e Linux via Proton**. Niente reverse engineering manuale di offset | robustezza agli aggiornamenti; serve anche a verificare i campi che fmsave segna come non confermati | brainstorming, [prior art](../reference/prior-art.md) |
| D7 | ~~FM26 obiettivo principale~~ → **FM27 obiettivo principale** (2026-11-03), build di riferimento `27.0.0+2493426`; FM26 nei limiti di fmsave | l'utente ha installato e gioca solo FM27; fmsave 0.9.3 legge `players()` del suo save | brainstorming, [verifiche](../reference/fmsave.md) |
| D8 | Processo: skill superpowers **inline, senza multi-agente**: brainstorming → spec madre → per ogni SP spec → piano → esecuzione con TDD. Documentazione in italiano, codice in inglese; i commit li fa l'utente | stesso schema che funziona in Quizard | brainstorming |
| D9 | Qualità del codice da senior: design pattern dove servono, estendibilità, SOLID/GRASP, niente astrazioni inutili | richiesta esplicita dell'utente | brainstorming |
| D10 | ~~**App desktop** per Linux e Windows in **PySide6 + Qt Widgets**~~ → superata da D28 (2026-11-10); pensata per stare sul secondo schermo mentre FM è aperto sul primo | l'utente non vuole l'aspetto da sito web; la tabella model/view di Qt disegna solo le righe visibili (600k giocatori); un solo linguaggio e un solo processo | brainstorming |
| D11 | **Logica separata dalla UI:** lettura, storage, filtri, rating e proiezioni in moduli Python che non importano Qt; la UI è uno strato sostituibile (QML o web in futuro). Mockup e stile grafico si decidono nel sottoprogetto dell'interfaccia | testabilità senza finestre; Qt Widgets ha uno stile meno flessibile del web | brainstorming |
| D12 | Storico per tutti i giocatori, **sfoltito**: ultimi 30 giorni di gioco completi, poi uno al mese, poi uno a stagione; il primo snapshot della carriera non si cancella | curva fitta sul recente senza GB di dati | spec madre §5 |
| D13 | Storage: **Parquet** per snapshot + **Polars** per le query + **SQLite** per lo stato dell'utente; DuckDB e delta solo se servono | snapshot immutabili = file; filtri in ms su 600k righe | spec madre §5 |
| D14 | Pesi dei ruoli in **TOML** (`tomllib` in lettura, `tomlkit` dall'editor), pesi tutti visibili | editabile a mano, commenti, stdlib | spec madre §9 |
| D15 | Test su tre livelli: factory sintetiche, adattatore con oggetti finti, integrazione su save in `local/` saltata se assente | niente dati di gioco nel repo | spec madre §11 |
| D16 | uv, **Python 3.14** (deciso in SP1: tutte le dipendenze la supportano), Ruff, mypy strict, pytest, Hypothesis (pytest-qt tolto con D28); CI GitHub Actions Linux + Windows | qualità e due sistemi operativi | spec madre §11 |
| D17 | Architettura esagonale (domain, application, adapters, ui, cli, bootstrap) con regole di import verificate in CI; Strategy, Repository, Specification, Observer | sostituibilità di fonti, storage e UI | spec madre §3 |
| D18 | Newgen: confronto con il primo snapshot della carriera, più save del giorno 1 opzionale | nessun flag diretto nel save | spec madre §9 |
| D19 | Distribuzione: `uv run` fino a SP8, poi PyInstaller | uso personale | spec madre §11 |
| D20 | Ordine dei sottoprogetti SP1–SP9 della spec madre §12 | | spec madre §12 |
| D21 | Interfaccia in **inglese**, testi pronti per la traduzione (`tr()`) | scelta dell'utente | spec madre §8 |
| D22 | Repository **pubblico** su GitHub, licenza **MIT** | scelta dell'utente | spec madre §11 |
| D23 | Filtri **da UI** come via principale (popup a schede in stile FMRTE, campo dei ruoli, filtri rapidi); la barra a testo resta facoltativa e sincronizzata | l'utente non vuole imparare una sintassi | spec SP3 |
| D24 | Design grafico in un sottoprogetto a parte, **SP3b**: tre proposte (Claude, impeccable, taste-skill) sui token di `ui/theme.py` | prima la struttura, poi lo stile | spec madre §12 |
| D26 | Stile **A "Pitch-side"** con l'accento blu `#4a8ad6`; QtAwesome (Phosphor) e font Figtree/JetBrains Mono inclusi; animazioni col motore di Qt | scelta dell'utente tra tre proposte (Claude, impeccable, taste-skill) | spec SP3b |
| D27 | Dopo la prova: fondo nero neutro e accento **`#3ea6ff`**, **Inter 11pt** al posto di Figtree, **scheda del giocatore in Qt Quick (QML)** dentro la finestra a widget, con l'**esagono delle 6 aree** (medie degli attributi, calcolate in `domain/profile.py`) | il blu sembrava spento sul fondo blu-ardesia, il testo sgranato (Qt ignora il 115% di GNOME), le animazioni dei widget scattavano; QML anima sulla GPU | spec rifinitura visiva SP3b (2026-11-08) |
| D25 | `App` in `application`; l'import gira in un thread con adattatori propri (`import_factory`); il watcher interroga la cartella ogni 500 ms | SQLite non condivide connessioni tra thread; stesso comportamento su Windows, Linux e Proton | piano SP3 |
| D28 | (2026-11-10) **Interfaccia Qt abbandonata e cancellata** (`src/fmxray/ui`, `tests/ui`, `fmxray-gui`, PySide6, QtAwesome, pytest-qt); il branch `feat/sp3b-design` non diventa una PR. Nuova interfaccia: **app desktop Electron con React + TypeScript**. Il **motore Python** attuale (domain, application, adapters) sta dentro l'app: Electron lo avvia come processo figlio e gli parla senza rete. Supera D10, D24, D26, D27 | dopo SP3b l'app restava anonima e con bug che l'utente ha trovato in pochi minuti (apertura a 1211×359, finestra dei filtri non ridimensionabile con etichette "Ca"/"Pa", hover solo sulla cella, niente righe alternate); Qt Widgets non rende quello che i mockup HTML mostravano, mentre Electron usa lo stesso motore dei mockup | scelta dell'utente, 2026-11-10 |
| D29 | (2026-11-16) Design dell'app Electron: **proposta 2, "grafica TV"** (impeccable). Stile in [DESIGN.md](../../DESIGN.md), mockup funzionante in [docs/design/mockup](../../docs/design/mockup/index.html), che è l'unica copia valida | scelta dell'utente tra due proposte (taste-skill, impeccable) | [spec SP3c](../../docs/superpowers/specs/2026-11-30-sp3c-app-electron-design.md) |
| D30 | (2026-11-16) **SP3c = app completa**, poi **SP3d = installer**. Codice in `app/`, nello stesso repo. `fmxray engine` sempre acceso, messaggi JSON una riga alla volta su stdin/stdout, senza rete. Per l'interfaccia **solo unit test**; prima di ogni "fatto" Claude prova l'app vera a mano | scelte dell'utente da opzioni con pro e contro | [spec SP3c](../../docs/superpowers/specs/2026-11-30-sp3c-app-electron-design.md) |
| D31 | (2026-11-30) [Spec SP3c](../../docs/superpowers/specs/2026-11-30-sp3c-app-electron-design.md) approvata, con queste scelte: **S1** NEW = corrisponde ora e non corrispondeva nello snapshot importato prima, per qualunque ricerca; **S2** striscia del club con un colore fisso calcolato, che non è quello vero; **S3** le parole libere cercano nel nome o nel club, anche da CLI (cambia la grammatica di SP2); **S4** menu "More" con viste personali; **S5** righe compatte da 32 px; **S6** controlli automatici dell'interfaccia nel repo, da lanciare prima di ogni "fatto" (cambia la parte sui test di D30). Dipendenze npm solo con almeno 14 giorni di vita, versioni esatte | scelte dell'utente da opzioni con pro e contro | spec SP3c §10 e §13 |

## Ancora da decidere

- Approvazione del [piano SP3c](../../docs/superpowers/plans/2026-11-30-sp3c-app-electron.md).
- Se su Wayland la finestra non può ricordare la posizione sul secondo schermo, l'utente sceglie cosa fare (piano, Task 8).
