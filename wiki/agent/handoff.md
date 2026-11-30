---
title: Agent Handoff
updated: 2026-11-10
sources:
  - wiki/agent/activity.md
  - wiki/project/work-tracker.md
  - wiki/project/decisions.md
source_commit: unknown
confidence: medium
---

# Agent Handoff

## Current Work State

- Status: interfaccia Qt cancellata (D28); la nuova sarà un'app desktop Electron + React + TypeScript con il motore Python dentro
- Goal: due proposte di design (una con taste-skill, una con impeccable), scelta dell'utente, poi spec e piano
- Last completed step: rimozione di `ui/`, `tests/ui`, `fmxray-gui`, contratti Qt e passo Qt della CI (165 test verdi)
- Current branch: `feat/electron-app` (creato dall'utente da `feat/sp3b-design`, che resta su origin senza PR)
- Worktree: dirty (rimozione della UI Qt e wiki, da committare; `uv remove pyside6 qtawesome` e `uv remove --dev pytest-qt` li lancia l'utente)

## Baton For Next Coding Agent

| Order | Task | Start files | Done when | Verification command | Notes / blockers |
| --- | --- | --- | --- | --- | --- |
| 1 | Due proposte di design per l'app Electron (taste-skill e impeccable) | [decisioni](../project/decisions.md) D28 | l'utente sceglie | screenshot nel browser | i vecchi mockup di SP3b non si riusano; il design deve essere bello, non solo colorato |
| 2 | Spec e piano dell'app Electron | spec madre, D28 | spec e piano approvati | Not verified - documento | motore Python come processo figlio senza rete; installer Linux e Windows |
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
| `uv run pytest` | repo | 165 passed | save reale incluso, dopo la rimozione della UI Qt (2026-11-10) |
| `uv run fmxray search "finishng>15" --career Roma` | repo | exit 1, suggerisce `finishing` | criterio 3 della spec SP2 |

## Do Not Redo

- Interfaccia in Qt (Widgets o QML) e i mockup HTML di SP3b: abbandonati (D28).
- Mai dire "fatto" su una schermata senza screenshot dell'app vera all'apertura, a 1280×720 e con ogni dialogo aperto: in SP3b i bug sono sfuggiti perché si guardava solo 1920×1040.

- Ricerca online su fmsave, tool esistenti, FM-Arena, FM27: è in [fmsave](../reference/fmsave.md) e [prior art](../reference/prior-art.md).
- Decisione fmsave contro parser proprio: presa (D2–D4).
- Design del motore di ricerca: [spec SP2](../../docs/superpowers/specs/2026-11-04-sp2-ricerca-design.md) e [modulo search](../modules/search.md).

## Evidence Trail

- [Activity log](activity.md)
- [Work tracker](../project/work-tracker.md)
- [Project status](../project/status.md)
- [Decisions](../project/decisions.md)
