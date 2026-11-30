---
title: Agent Handoff
updated: 2026-11-30
sources:
  - wiki/agent/activity.md
  - wiki/project/work-tracker.md
  - wiki/project/decisions.md
source_commit: unknown
confidence: medium
---

# Agent Handoff

## Current Work State

- Status: spec SP3c (app Electron) scritta, **in attesa di approvazione dell'utente**; niente codice in `app/`
- Goal: approvazione della spec e scelte S1–S5, poi il piano con `writing-plans`
- Last completed step: mockup della proposta 2 provato e corretto, [spec SP3c](../../docs/superpowers/specs/2026-11-30-sp3c-app-electron-design.md) (2026-11-30)
- Current branch: `feat/electron-app`, pubblicato su origin, senza PR
- Worktree: controllare con `git status`; `.claude/launch.json` è locale e resta fuori dai commit

## Baton For Next Coding Agent

| Order | Task | Start files | Done when | Verification command | Notes / blockers |
| --- | --- | --- | --- | --- | --- |
| 1 | Approvazione della spec SP3c e scelte S1–S5 | [spec](../../docs/superpowers/specs/2026-11-30-sp3c-app-electron-design.md) §13 | l'utente approva | Not verified - documento | S3-A cambia la grammatica di SP2 |
| 2 | Piano SP3c (`writing-plans`) | spec SP3c, [DESIGN.md](../../DESIGN.md), [mockup](../../docs/design/mockup/index.html) | piano approvato | Not verified - documento | verificare le versioni npm **prima** di chiedere installazioni |
| 3 | SP4 storico e newgen | spec madre §9, §12 | spec SP4 approvata | Not verified - documento | V5/V7 servono un nuovo `Roma.fm` |

## Blockers

| Blocker | Type | Needed from | Current workaround |
| --- | --- | --- | --- |
| Nuovo `Roma.fm` per V5/V7 | external | utente | i "nuovi risultati" usano `uid` finché V5 non dice altro |

## Known Risks

| Risk | Impact | Mitigation | Evidence |
| --- | --- | --- | --- |
| fmsave cambia API spesso | alto | versione bloccata + adattatore | K1 in [rischi](../project/risks.md) |
| `uid` non stabile tra save | medio | confronto in un solo punto (`RunSavedSearch`) | V5 in [requisiti](../project/requirements.md) |

## Commands Already Run

| Command | Directory | Result | Evidence / notes |
| --- | --- | --- | --- |
| `uv run pytest` | repo | 165 passed | save reale incluso, senza pacchetti Qt installati (2026-11-30) |
| `uv run fmxray search "finishng>15" --career Roma` | repo | exit 1, suggerisce `finishing` | criterio 3 della spec SP2 |

## Do Not Redo

- Interfaccia in Qt (Widgets o QML) e i mockup HTML di SP3b: abbandonati (D28).
- Mai dire "fatto" su una schermata senza screenshot dell'app vera all'apertura, a 1280×720 e con ogni dialogo aperto: in SP3b i bug sono sfuggiti perché si guardava solo 1920×1040.
- Mai dichiarare un controllo non fatto: uno screenshot generato ma non aperto **non è** un controllo. Gli screenshot fermi non bastano: servono rotellina, tastiera e animazioni vere (nel mockup la lista scappava via scorrendo, e da fermo non si vedeva).
- Il mockup in `.superpowers/design-electron/` è vecchio: vale solo quello in `docs/design/mockup/`. Usa dati inventati; le differenze dal save sono nella spec SP3c §4.

- Ricerca online su fmsave, tool esistenti, FM-Arena, FM27: è in [fmsave](../reference/fmsave.md) e [prior art](../reference/prior-art.md).
- Decisione fmsave contro parser proprio: presa (D2–D4).
- Design del motore di ricerca: [spec SP2](../../docs/superpowers/specs/2026-11-04-sp2-ricerca-design.md) e [modulo search](../modules/search.md).

## Evidence Trail

- [Activity log](activity.md)
- [Work tracker](../project/work-tracker.md)
- [Project status](../project/status.md)
- [Decisions](../project/decisions.md)
