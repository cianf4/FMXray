---
title: Work Tracker
updated: 2026-11-30
sources:
  - wiki/agent/activity.md
  - wiki/agent/handoff.md
  - brainstorming 2026-10-31
source_commit: unknown
confidence: medium
---

# Work Tracker

## Active Work

| Priority | Work item | Status | Owner | Evidence | Next verification |
| --- | --- | --- | --- | --- | --- |
| P0 | SP3c, app desktop Electron (D28–D31): spec approvata, piano in attesa di approvazione | in progress | utente + agent | branch `feat/electron-app`, [spec](../../docs/superpowers/specs/2026-11-30-sp3c-app-electron-design.md), [piano](../../docs/superpowers/plans/2026-11-30-sp3c-app-electron.md) | l'utente approva il piano; poi tappa A |

## Planned Work

| Priority | Work item | Why it matters | Start files | Done when |
| --- | --- | --- | --- | --- |
| P2 | SP4 storico e newgen | crescita, progress rate, newgen, watchlist | spec madre §9, §12 | spec e piano approvati |

## Recently Completed

| Date | Work item | Verification | Evidence |
| --- | --- | --- | --- |
| 2026-11-30 | Mockup della proposta 2 provato e corretto; spec SP3c scritta | browser pilotato (rotellina e tastiera vere, animazioni a metà, 162 dimensioni di finestra, contrasto): nessun problema rimasto; motore misurato sul save reale | spec SP3c §8–§9 |
| 2026-11-30 | Dipendenze Qt rimosse (`pyside6`, `qtawesome`, `pytest-qt`) | `uv run pytest` → 165 passed senza Qt installato; ruff, format, mypy, lint-imports puliti | commit `2239a7c` |
| 2026-11-10 | Interfaccia Qt cancellata (`ui/`, `tests/ui`, `fmxray-gui`, contratti import-linter su Qt, passo Qt della CI, test GUI sul save reale) | `uv run pytest` → 165 passed; ruff, mypy, lint-imports (5 contratti) puliti | D28 |
| 2026-11-08 | SP3b rifinitura visiva: fondo nero e accento `#3ea6ff`, Inter 11pt, tabella a tutta larghezza con pillole e soldi compatti, filtri "CA ≥"/"PA ≥", hover nel foglio di stile, barra laterale sovrapposta, scheda QML con esagono delle 6 aree | `uv run pytest` → 275 passed | [ui](../modules/ui.md) |
| 2026-11-07 | SP3b: tre proposte (Claude, impeccable, taste-skill), scelta A con accento blu; riordino (2 righe, chip, linguette, barra laterale, testo a Ctrl+K, scheda compatta), icone, font, densità, animazioni | `uv run pytest` → 247 passed | [ui](../modules/ui.md) |
| 2026-11-07 | SP3 unito in `main` (PR #5) | CI verde | merge `1939639` |
| 2026-11-06 | SP3 Task 1–10: scheletro PySide6, `to_text`, `FilterState`, viste e cartelle (SQLite v3), tabella, scheda, popup dei filtri, finestra principale, watcher e import in background | `uv run pytest` → 209 passed (save reale incluso); ruff, mypy, lint-imports puliti | [ui](../modules/ui.md) |
| 2026-11-04 | Fix export CSV: testi che sembrano formule (`= + - @`) prefissati con `'` (PR #3) | test RED→GREEN, CI verde | merge `9bfc8a1` |
| 2026-11-04 | SP2 unito in `main` (PR #2) | CI verde Linux + Windows | merge `2c6ff65` |
| 2026-11-04 | SP2 Task 1–8: albero dei filtri, parser, campi calcolati, SearchPlayers, CSV, ricerche salvate (SQLite v2), comandi `search`/`searches` | `uv run pytest` → 117 passed (save reale incluso); ruff, mypy, lint-imports puliti | [search](../modules/search.md) |
| 2026-11-03 | SP1 unito in `main` (PR #1) | CI verde Linux + Windows, 56 test | merge `95075b9` |
| 2026-11-03 | SP1 Task 1–8: scheletro, catalogo campi, snapshot, ImportSave, Parquet, SQLite, adattatore fmsave, CLI | `uv run pytest` → 55 passed | commit `568c2d7..2025c37` |
| 2026-11-03 | Spec madre, spec e piano SP1 | approvati dall'utente | `docs/superpowers/` |
| 2026-10-31 | Ricerca di contesto online (fmsave, tool esistenti, FM-Arena, FM27) | Not verified - ricerca documentale | [fmsave](../reference/fmsave.md), [prior art](../reference/prior-art.md) |
| 2026-10-31 | Inizializzazione della wiki | file presenti in `wiki/` | [log](../log.md) |

## Blocked / Waiting

| Work item | Blocker | Needed from | Next check |
| --- | --- | --- | --- |
| V1, V4 | rimandate dall'utente (2026-11-03): confronto con il gioco e con un tool esterno dopo l'uscita ufficiale di FM27 | utente | dopo il 2026-11-10 |
| V5, V7 | nuovo `Roma.fm` dopo una sessione; spostate in SP4 (storico e newgen) | utente | inizio SP4 |
