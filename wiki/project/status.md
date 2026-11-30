---
title: Stato del progetto
updated: 2026-11-30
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
- **Design dell'app Electron:** scelta la proposta 2 (D29). Il 2026-11-30 il mockup è stato provato in un browser vero e corretto (contrasto, Ctrl+K, scorrimento, riordino, finestre piccole, puntini di Barlow).
- **Prossimo passo:** approvazione del [piano SP3c](../../docs/superpowers/plans/2026-11-30-sp3c-app-electron.md) (la spec è approvata, D31), poi l'esecuzione in 4 tappe; dopo SP3d (installer) e SP4.
- **In attesa dall'utente:** V1/V4 dopo l'uscita di FM27 (2026-11-10); un nuovo `Roma.fm` per V5/V7 (SP4).

Dettaglio del lavoro: [work tracker](work-tracker.md).
