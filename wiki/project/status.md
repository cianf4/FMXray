---
title: Stato del progetto
updated: 2026-11-10
sources:
  - brainstorming 2026-10-31
source_commit: unknown
confidence: medium
---

# Stato del progetto

- **Stato:** SP1 (Fondamenta) chiuso: PR [#1](https://github.com/cianf4/FMXray/pull/1) unita in `main` il 2026-11-03 (merge `95075b9`), CI verde su Linux e Windows.
- **Fatto:** ricerca di contesto online ([fmsave](../reference/fmsave.md), [prior art](../reference/prior-art.md)); decisioni D1–D20; [spec madre](../../docs/superpowers/specs/2026-11-03-fm-x-ray-design.md) scritta il 2026-11-03 ([decisioni](decisions.md)); wiki inizializzata.
- **SP2 (motore di ricerca):** chiuso: PR [#2](https://github.com/cianf4/FMXray/pull/2) (merge `2c6ff65`) e fix del CSV PR [#3](https://github.com/cianf4/FMXray/pull/3) (merge `9bfc8a1`), CI verde.
- **SP3 (interfaccia della Fase 1):** chiuso (PR #5).
- **SP3b (design grafico in Qt):** abbandonato il 2026-11-10 dopo la prova dell'utente (D28); il branch `feat/sp3b-design` resta su origin senza PR.
- **Interfaccia Qt:** cancellata il 2026-11-10 (codice, test, dipendenze). Restano il motore Python e la CLI: `uv run pytest` → 165 passed, save reale incluso.
- **Prossimo passo:** app desktop Electron + React + TypeScript con il motore Python dentro (D28): due proposte di design (taste-skill, impeccable), poi spec e piano; SP4 dopo.
- **In attesa dall'utente:** V1/V4 dopo l'uscita di FM27 (2026-11-10); un nuovo `Roma.fm` per V5/V7 (SP4).

Dettaglio del lavoro: [work tracker](work-tracker.md).
