---
title: Architettura
updated: 2026-11-10
sources:
  - pyproject.toml
  - src/fmxray/bootstrap.py
  - wiki/project/decisions.md
source_commit: 2025c37
confidence: high
---

# Architettura

Esagonale (porte e adattatori), un processo Python. Regole di import verificate da `uv run lint-imports` (5 contratti in `pyproject.toml`).

```mermaid
flowchart LR
  cli[cli] --> app[application]
  boot[bootstrap] --> cli
  boot --> fs[adapters.fmsave_source]
  boot --> pq[adapters.parquet_store]
  boot --> sq[adapters.sqlite_catalog]
  app --> dom[domain]
  fs -.implementa SaveSource.-> app
  pq -.implementa SnapshotStore.-> app
  sq -.implementa CatalogStore.-> app
  fs --> fmsave[(fmsave)]
```

| Contratto | Regola |
| --- | --- |
| 1 | `domain` non importa altri pacchetti del progetto |
| 2 | `application` importa solo `domain` |
| 3 | `cli` non importa adattatori né `bootstrap` |
| 4 | solo `adapters.fmsave_source` importa `fmsave` |
| 5 | gli adattatori sono indipendenti tra loro |

L'interfaccia Qt è stata cancellata il 2026-11-10 (D28): la nuova app Electron userà questo motore Python come processo figlio. Lettura dalla RAM (SP9) come nuovo adattatore senza toccare `domain` e `application` (D11, D6). Moduli: [indice](../modules/README.md).
