# SP3c: app desktop Electron — piano di implementazione

> **Per chi esegue:** SKILL RICHIESTA: `superpowers:executing-plans`, **inline e senza sotto-agenti** (decisione dell'utente). I passi usano le caselle (`- [ ]`).

**Obiettivo:** un'app desktop Electron con la schermata Players del mockup, dati veri e il motore Python attuale sempre acceso al suo interno.

**Architettura:** `fmxray.engine` è una nuova interfaccia, come `cli`: traduce messaggi JSON (uno per riga, su stdin/stdout) in chiamate ai casi d'uso. Il processo `main` di Electron avvia il motore e gli passa le richieste di React attraverso un `preload` tipizzato. Il motore filtra, ordina e divide in pagine; il renderer disegna.

**Tecnologie:** Python 3.14, Polars, pytest; Electron 45, electron-vite 6, React 19, TypeScript 7, Vitest 5, Biome 2; CSS e Web Animations senza librerie.

**Spec:** [2026-11-30-sp3c-app-electron-design.md](../specs/2026-11-30-sp3c-app-electron-design.md). Aspetto: [DESIGN.md](../../../DESIGN.md) e [mockup](../../design/mockup/index.html). **In caso di conflitto vince la spec, poi `DESIGN.md`, poi il mockup.**

## Vincoli globali

- Tutto quello che c'è in spec §4 (dati veri), §7 (comportamento) e §8 (difetti da non riportare) vale per ogni task.
- **Versioni esatte** della spec §10, niente `^` o `~`. `app/package-lock.json` si genera con `--package-lock-only --ignore-scripts --before=2026-11-16`. Nessun'altra dipendenza, né npm né Python.
- **Installazioni, commit e push li lancia l'utente.** Nei task "Commit" vuol dire preparare file e messaggio; i comandi si danno tutti insieme a ogni tappa. Mai attribuzioni a Claude.
- Codice, identificatori e testi dell'app in inglese; documentazione in italiano. I testi dell'app stanno solo in `app/src/renderer/strings.ts`.
- Solo `adapters.fmsave_source` importa fmsave; solo `bootstrap` collega gli adattatori; gli entrypoint non hanno logica.
- Nessuna richiesta di rete dall'app, nessun percorso di file nel renderer, stdout del motore solo per il protocollo.
- Mai valori o nomi di giocatori veri in repo, wiki, test, log o chat: con il save reale solo conteggi e tempi. Gli screenshot con dati veri stanno solo in `local/`.
- Ogni task finisce con **tutta** la suite che lo riguarda. Python: `uv run ruff check && uv run ruff format --check && uv run mypy src tests && uv run lint-imports && uv run pytest`. App, da `app/`: `npm run lint && npm run typecheck && npm test && npm run build`.
- Un controllo non eseguito si scrive "non eseguito". Uno screenshot conta solo dopo averlo aperto.

## Casi da coprire oltre la spec (Review Focus)

1. **FM salva mentre l'utente guarda uno snapshot vecchio.** La schermata non deve cambiare: compare un avviso con "View it". Se guarda l'ultimo, i dati si aggiornano e filtri e selezione restano (Task 11).
2. **Su Windows FM tiene ancora bloccato il save quando parte l'import.** Si riprova da solo: senza, quel salvataggio non comparirebbe mai (Task 7).
3. **Si importa un save più vecchio dopo uno più nuovo.** "Precedente" vuol dire importato prima, non con una data di gioco precedente: il tooltip di NEW mostra la data del save di confronto (Task 5).
4. **Virgolette `"` nel filtro per nome.** La ricerca funziona, ma quel testo non si può salvare come ricerca scritta: il salvataggio spiega perché invece di rompersi (Task 5 e 6).
5. **Nella cartella seguita c'è il save di un'altra carriera.** Seguendo un solo file, gli altri non si importano mai (Task 7).

## Mappa dei file

| File | Responsabilità |
| --- | --- |
| `src/fmxray/domain/labels.py` (nuovo) | l'etichetta leggibile di un campo |
| `src/fmxray/engine/protocol.py` (nuovo) | formato dei messaggi, codici d'errore, versione |
| `src/fmxray/engine/codec.py` (nuovo) | filtri, ordini, righe e metadati da e verso JSON |
| `src/fmxray/engine/service.py` (nuovo) | un metodo del protocollo = un gestore che chiama i casi d'uso |
| `src/fmxray/engine/jobs.py` (nuovo) | import in un thread |
| `src/fmxray/engine/watcher.py` (nuovo) | controllo della cartella o del file seguito |
| `src/fmxray/engine/server.py` (nuovo) | ciclo di lettura e scrittura, protezione di stdout |
| `tests/contract/*.json` (nuovi) | esempi del protocollo letti da pytest e da vitest |
| `app/src/shared/` | tipi del protocollo e dell'API del preload |
| `app/src/main/` | `index.ts` (solo avvio), `engine.ts`, `engine-command.ts`, `window.ts`, `security.ts`, `files.ts`, `ipc.ts` |
| `app/src/preload/index.ts` | `window.fmxray` |
| `app/src/renderer/` | `controller.ts` (stato e richieste), `strings.ts`, `format.ts`, `styles/` e una cartella per zona: `shell`, `board`, `card`, `filters`, `map`, `command`, `saved`, `views` |
| `app/checks/` | `npm run check:ui`: avvio dell'app, controlli, self-test |
| `tests/synthetic_career.py` (nuovo) | crea una cartella dati sintetica con due snapshot |

---

## Tappa A — Il motore

### Task 1: etichette giuste e campo `room`

**File:** nuovo `src/fmxray/domain/labels.py`; modifiche a `domain/search/derived.py`, `application/filter_layout.py`, `application/filters.py`, `application/column_views.py`; test in `tests/domain/test_labels.py`, `tests/domain/search/test_derived.py`, `tests/application/test_filters.py`, `tests/application/test_column_views.py`.

**Produce:** `field_label(name: str) -> str`; il campo calcolato `room` (`pl.Int16`, `pa - ca`, nullo se manca uno dei due).

- [ ] **Test che falliscono.** In `test_labels.py`, parametrizzato:

```python
CASES = [
    ("ca", "CA"), ("pa", "PA"), ("uid", "UID"), ("unique_id", "Unique ID"),
    ("nation_id", "Nation ID"), ("second_nation_ids", "Second Nation IDs"),
    ("height_cm", "Height (cm)"), ("club_uid", "Club UID"),
    ("loan_parent_club_uid", "Loan Parent Club UID"), ("pos_dc", "DC"), ("pos_stc", "ST"),
    ("off_the_ball", "Off the Ball"), ("finishing_raw", "Finishing Raw"), ("room", "Room"),
]

def test_every_searchable_field_has_a_clean_unique_label() -> None:
    labels = {name: field_label(name) for name in SEARCH_SCHEMA}
    bad = {"Ca", "Pa", "Uid", "Id", "Ids", "Cm", "Pos"}
    assert not [n for n, label in labels.items() if "_" in label or bad & set(label.split())]
    assert len(set(labels.values())) == len(labels)
```

  In `test_derived.py`: `room == [80, 0, None]` con `pa=[180, 120, 150]`, `ca=[100, 120, None]`. In `test_filters.py`: la chip di `pa >= 180` è `"PA ≥ 180"`, e un test controlla che `FILTER_TABS` copra **esattamente** i campi di `SEARCH_SCHEMA`. In `test_column_views.py`: "General" è `("name", "age", "natural_positions", "club_name", "pa", "ca", "room")`.
- [ ] `uv run pytest tests/domain/test_labels.py tests/domain/search/test_derived.py tests/application -q` → falliscono i test nuovi.
- [ ] Implementare. `field_label` gestisce prima `pos_*`, poi sigle e unità, e per il resto usa `humanize`. `room` va in `DERIVED_FIELDS`, in `prepare_frame` e nel blocco Ability (`extra=("room",)`). Le chip usano `field_label`, anche per le posizioni, e `_position_label` sparisce. `humanize` resta solo per i valori.
- [ ] Suite Python completa: verde. **Commit:** `feat(domain): etichette leggibili per tutti i campi e margine di crescita`.

### Task 2: parole libere nella ricerca (S3)

**File:** `src/fmxray/domain/search/parser.py`, `tests/domain/search/test_parser.py`, `wiki/modules/search.md`.

**Produce:** `parse` accetta parole libere e testi tra virgolette e li traduce in `Or((TextContains("name", t), TextContains("club_name", t)))`, la stessa forma che `to_spec` usa per `name_or_club`.

- [ ] **Test che falliscono:**

```python
def _free(text: str) -> Or:
    return Or((TextContains("name", text), TextContains("club_name", text)))

def test_free_words() -> None:
    assert parse("Marco") == _free("marco")
    assert parse("Çelik O'Neil") == _free("celik o'neil")      # parole vicine, un testo solo
    assert parse("pa>=170 Marco") == And((Comparison("pa", Op.GE, 170), _free("marco")))
    assert parse("Marco age<20") == And((_free("marco"), Comparison("age", Op.LT, 20)))
    assert parse('"Pace"') == _free("pace")
    assert parse("not Marco") == Not(_free("marco"))
    state = from_spec(parse("pa>=170 Marco"))
    assert state is not None and state.name_or_club == "marco"
    assert parse(to_text(parse("pa>=170 Marco"))) == parse("pa>=170 Marco")

@pytest.mark.parametrize("text", ["age 20", "Pace", "pos", "pa>=170 ca"])
def test_field_name_without_operator_is_an_error(text: str) -> None:
    with pytest.raises(QueryParseError, match="quote it"):
        parse(text)

def test_empty_quotes_are_an_error() -> None:
    with pytest.raises(QueryParseError, match="expected some text"):
        parse('""')
```

- [ ] Vederli fallire, poi implementare in `_term`. Una parola è un campo se compare in `SEARCH_SCHEMA` o in `ALIASES`, oppure è `pos`, `natural` o `trait`, senza distinguere maiuscole e minuscole. Le parole libere continuano finché non arriva un campo, una parola seguita da un operatore o da `:`, `and`, `or`, `not`, una parentesi o la fine. Anche `_and` deve accettare un testo tra virgolette dopo un altro filtro. Un testo tra virgolette fa sempre gruppo a sé. Messaggio: `expected an operator or ':' after 'age'; to search names and clubs, quote it: "age"`.
- [ ] Aggiornare i test esistenti che si aspettavano un errore sulle parole libere **solo** se la spec (S3) lo richiede, ed elencarli nel registro. Grammatica nuova in `wiki/modules/search.md`.
- [ ] Suite Python completa: verde. **Commit:** `feat(search): le parole libere cercano nel nome e nel club`.

### Task 3: casi d'uso per l'app (scheda veloce, mappa, NEW per ogni ricerca)

**File:** `src/fmxray/application/search.py`, `application/saved_search.py`, `application/session.py` (solo la docstring che cita Qt); test in `tests/application/test_search.py` e `test_saved_search.py`.

**Produce**, in `SearchPlayers`:

```python
def snapshot_rows(self, meta: SnapshotMeta) -> pl.DataFrame            # ordine dello snapshot, senza colonne interne
def mask(self, meta: SnapshotMeta, spec: Spec) -> pl.Series            # Boolean, stesso ordine, mai null
def player(self, career_name: str, uid: int, snapshot_id: str | None = None) -> tuple[SnapshotMeta, dict[str, object]]
def new_uids(self, meta: SnapshotMeta, spec: Spec) -> NewPlayers | None  # None = nessuno snapshot precedente

@dataclass(frozen=True)
class NewPlayers:
    uids: frozenset[int]
    previous: SnapshotMeta
```

- [ ] **Test che falliscono:**
  - `player` usa i campi calcolati (`room`), **non** rilegge il Parquet (uno store che conta le letture ne vede una sola per 10 giocatori) e con un `uid` assente solleva `FmxrayError`;
  - `mask` ha la stessa lunghezza dello snapshot, e un valore mancante è `False`;
  - `new_uids` trova chi entra nella ricerca e chi non esisteva, **senza** una ricerca salvata; con un solo snapshot dà `None`; se si importa prima il save di settembre e poi quello di agosto, `previous` è quello di settembre;
  - a parità di ordine vince il CA più alto, poi l'`uid` più basso, e il risultato non cambia tra due esecuzioni;
  - i test esistenti di `RunSavedSearch` restano verdi.
- [ ] Vederli fallire, poi implementare. `RunSavedSearch` usa `new_uids` e non ricalcola la regola. `execute` aggiunge `ca` decrescente e `uid` crescente solo se c'è già un ordine e quelle chiavi mancano.
- [ ] Suite Python completa: verde. **Commit:** `feat(search): scheda dalla memoria, maschera per la mappa e NEW per ogni ricerca`.

### Task 4: protocollo e server

**File:** nuovi `engine/__init__.py`, `engine/protocol.py`, `engine/codec.py`, `engine/service.py`, `engine/server.py`; modifiche a `cli/commands.py` (sottocomando `engine`) e ai contratti in `pyproject.toml`; test in `tests/engine/test_protocol.py`, `test_codec.py`, `test_server.py`, `test_process.py` e `tests/contract/`.

**Produce:**

```python
PROTOCOL_VERSION = 1
class ProtocolError(Exception):                        # con .code, .data
    def __init__(self, code: str, message: str, data: Mapping[str, object] | None = None) -> None: ...
def decode(line: bytes) -> Request                     # Request(id: int, method: str, params: dict[str, object])
def encode(message: Mapping[str, object]) -> bytes     # una riga, UTF-8 senza escape, niente NaN, finisce con b"\n"
def error_from(exc: Exception) -> dict[str, object]    # {"code", "message", "data"?}

class EngineService:
    def __init__(self, app: App, emit: Callable[[str, Mapping[str, object]], None]) -> None: ...
    def handle(self, method: str, params: Mapping[str, object]) -> object: ...
    def close(self) -> None: ...

def serve(app: App, stdin: BinaryIO, stdout: BinaryIO) -> int
def claim_stdout() -> BinaryIO    # duplica il flusso vero e manda tutto il resto su stderr
```

Codici d'errore: `bad_request`, `unknown_method`, `bad_params`, `unsafe_integer`, `career_not_found`, `saved_search_exists`, `saved_search_not_found`, `unreadable_save`, `unsupported_save`, `search_error` (con `position` e `suggestions`), `unprintable_text`, `stale_query`, `io_error`, `error` (gli altri `FmxrayError`), `internal`.

Metodi di questo task:

| Metodo | Parametri | Risultato |
| --- | --- | --- |
| `hello` | – | `{protocol: 1, version}` |
| `catalog.describe` | – | `{fields: [{name, label, group, unit, kind, bounds}], tabs: [{title, blocks: [{title, fields}]}], positions: [{field, label}]}` |
| `careers.list` | – | `[{name, snapshots: [{id, gameDate, importedAt, game, players}]}]`, snapshot in ordine di import |

Un filtro in JSON è `{"text": "…"}` oppure `{"state": {ranges, positions, positionsMode, choices, choiceModes, flags, texts, nameOrClub}}`, con le date in formato ISO.

- [ ] **Test che falliscono:**
  - `decode`: JSON non valido, una riga che non è un oggetto, `id` mancante o non intero, `params` che non è un oggetto → `bad_request`;
  - `encode`: `"Ünal Çelik"` resta leggibile, niente `\r\n`, date in ISO, intero oltre `2**53 - 1` → `unsafe_integer`;
  - `codec`: ogni `FilterState` generato da Hypothesis resta uguale dopo andata e ritorno; un campo sconosciuto o un tipo sbagliato danno `bad_params`;
  - `serve` con `BytesIO`: una riga rotta riceve `id: null` e la richiesta dopo funziona; un gestore che solleva `RuntimeError` dà `internal` e scrive il traceback su stderr **senza** spegnere il motore; a fine input ritorna 0;
  - `test_process.py`, con un processo vero (`sys.executable -m fmxray engine` e `FMXRAY_DATA_DIR` in `tmp_path`): `hello` risponde, chiudendo stdin il processo esce entro 5 s con codice 0, e un processo di prova che chiama `claim_stdout()`, poi `print("rumore")` e `os.write(1, b"rumore")`, lascia su stdout **solo** righe JSON;
  - `catalog.describe` contiene tutti i campi di `SEARCH_SCHEMA` e le 15 posizioni;
  - `tests/contract/*.json`: ogni file ha `request` e `response`, e il servizio su dati sintetici dà quella risposta. Rigenerarli richiede un comando esplicito, mai automatico nei test.
- [ ] Vederli fallire, poi implementare. `cli` chiama `serve`; `claim_stdout()` è la prima cosa eseguita in quel ramo, prima di costruire `App`. Nessuna regola di business in `service.py`.
- [ ] Contratti `lint-imports`: `engine` non importa adattatori, `bootstrap` o `cli`; `domain` e `application` non importano `engine`; `fmxray.engine` entra tra i moduli che non possono importare `fmsave`. Con un import proibito temporaneo si verifica che il contratto **fallisca**, poi lo si toglie.
- [ ] Suite Python completa: verde. **Commit:** `feat(engine): protocollo JSON e comando fmxray engine`.

### Task 5: ricerca, giocatore e mappa nel protocollo

**File:** `engine/service.py`, `engine/codec.py`; test in `tests/engine/test_queries.py`, `tests/integration/test_real_save.py`, `tests/contract/`.

**Usa:** Task 3 e 4. **Produce:**

| Metodo | Parametri | Risultato |
| --- | --- | --- |
| `search.run` | `career, snapshotId\|null, filter, sort: [{field, descending}], onlyNew, columns, limit ≤ 500, mask` | `{queryId, snapshotId, gameDate, total, rows: [[uid, …columns]], state\|null, text\|null, chips: [{key, label}], mask\|null}` |
| `search.page` | `queryId, offset, limit ≤ 500, columns` | `{rows}` |
| `search.new` | `queryId` | `{previous: {id, gameDate}\|null, uids}` |
| `search.preview` | `career, snapshotId\|null, filter, limit ≤ 20` | `{total, rows: [{uid, name, age, club, ca, pa}]}`, ordinati per PA |
| `filters.options` | `career, snapshotId\|null, field` | `{values}` |
| `filters.removeChip` | `state, key` | `{state}` |
| `player.get` | `career, snapshotId\|null, uid` | `{uid, values, provenance, areas: [{name, value\|null}], goalkeeper}` |
| `map.points` | `career, snapshotId\|null` | `{snapshotId, count, points}`: base64 di `count` byte di età e poi `count` byte di PA, 0 = manca |
| `map.player` | `snapshotId, row, career` | `{uid, name, age, club, ca, pa}` |

`mask` è in base64, un bit per riga dello snapshot, dal meno significativo. Il motore tiene solo l'ultimo risultato: un altro `queryId` dà `stale_query`.

- [ ] **Test che falliscono:**
  - le pagine rimesse insieme danno tutto il risultato una volta sola e nello stesso ordine; `limit` fuori da 1-500, `offset` negativo e colonne sconosciute danno `bad_params`;
  - `search.preview` **non** rende vecchio il `queryId` in corso, e il suo `total` è uguale a quello di `search.run` con lo stesso filtro, anche per `pa>=170 Marco`;
  - un errore di scrittura contiene `position` e, per `finishng>15`, il suggerimento `finishing`;
  - `onlyNew` limita righe, totale e maschera; senza uno snapshot precedente dà zero risultati e `search.new` restituisce `previous: null`;
  - un nome con `"` nei filtri: la ricerca funziona e `text` è `null`;
  - la maschera decodificata coincide con `SearchPlayers.mask` con 0, 1, 7, 8, 9 e 1000 righe;
  - età o PA mancanti diventano 0 in `points`; nome, club ed età mancanti restano `null`;
  - `areas` per un giocatore di movimento e per un portiere; la provenienza di **tutti** i valori, e `derived` per `room`, `contract_left` e `free_agent`;
  - marker `real_save`: "age<22 pa>180" dà gli stessi `uid` della CLI (il test stampa solo conteggi).
- [ ] Vederli fallire, poi implementare. I bit si impacchettano senza numpy, che non è installato: `int(bits[::-1], 2).to_bytes(n, "little")`, con il caso di 0 righe gestito a parte.
- [ ] Suite Python completa: verde. **Commit:** `feat(engine): ricerca a pagine, NEW, giocatore e mappa`.

### Task 6: ricerche salvate, viste ed export nel protocollo

**File:** `engine/service.py`; test in `tests/engine/test_library.py`; `tests/contract/`.

| Metodo | Parametri | Risultato |
| --- | --- | --- |
| `saved.list` | `career` | `[{name, text, new}]`, con i NEW contati sull'ultimo snapshot |
| `saved.save` | `name, filter, replace` | `{name, text}` |
| `saved.delete` | `name` | `{deleted}` |
| `views.list` | – | `[{name, columns, builtin}]` |
| `views.save` | `name, columns, replace` | `{name, columns}`; `name` è sempre la prima colonna |
| `views.delete` | `name` | `{deleted}` |
| `export.csv` | `queryId, path, columns` | `{rows}` |

- [ ] **Test che falliscono:** un nome vuoto o di soli spazi dà `bad_params`; una ricerca con lo stesso nome dà `saved_search_exists` senza `replace` e viene sostituita con `replace`; una vista non può avere il nome di una vista pronta, e una vista personale esistente richiede `replace`; una colonna sconosciuta dà `bad_params`; un filtro con `"` dà `unprintable_text` e **non** salva niente; l'export scrive tutte le righe oltre la prima pagina, nell'ordine della ricerca e con le colonne richieste; una cartella senza permessi dà `io_error` (saltato dove i permessi non contano).
- [ ] Vederli fallire, implementare, suite Python completa verde. **Commit:** `feat(engine): ricerche salvate, viste ed export CSV`.

### Task 7: import e cartella seguita

**File:** nuovi `engine/watcher.py` e `engine/jobs.py`; modifiche a `engine/service.py` e `engine/server.py`; test in `tests/engine/test_watcher.py`, `test_jobs.py`, `test_imports.py`.

**Produce:**

```python
class SaveWatcher:
    def __init__(self, stable_for: float = 3.0) -> None: ...
    def watch(self, target: Path) -> None: ...          # i save già presenti non vengono segnalati
    def stop(self) -> None: ...
    def poll(self, now: float) -> list[Path]: ...       # save pronti

class ImportRunner:
    def __init__(self, factory: Callable[[], ImportSave], emit: Emit,
                 retry_delays: Sequence[float] = (2.0, 5.0, 10.0)) -> None: ...
    def start(self, path: Path, career: str) -> None: ...
    def close(self) -> None: ...                        # finisce quello in corso, scarta quello in attesa
```

| Metodo | Parametri | Risultato |
| --- | --- | --- |
| `import.start` | `path, career` | `{accepted: true}` |
| `watch.get` | `career` | `{path\|null, file: bool}` |
| `watch.clear` | `career` | `{cleared: true}` |
| `watch.set` | `career, path` | `{path, file}` e import immediato del save più recente |
| `watch.suggest` | – | `[{path}]`, da `default_save_folders` |

Eventi: `import.started {career, file}`, `import.finished {career, file, status, snapshotId, gameDate}`, `import.failed {career, file, code, message}`.

`watch.clear` richiede di poter togliere una sorgente salvata: si aggiunge `CareerSourceStore.clear(career_id: int) -> None` alla porta, all'adattatore SQLite e al fake, con un test su tutti e due.

- [ ] **Test che falliscono:**
  - watcher, con file veri in `tmp_path` e un `now` passato dal test: un save che continua a cambiare non è mai pronto; fermo da 3 s viene segnalato **una volta**; riscritto viene segnalato di nuovo; cancellato durante l'attesa non rompe niente; i file non `.fm` si ignorano; seguendo **un solo file** gli altri `.fm` della cartella non vengono mai segnalati;
  - runner: un import alla volta e, se ne arrivano tre durante il primo, parte solo l'ultimo; con un `PermissionError` riprova con i ritardi indicati, poi emette `import.failed` con `io_error`; `UnreadableSaveError` **non** viene ritentato; `close()` aspetta quello in corso;
  - servizio: import di un save già presente → `already_imported`; dopo `import.finished`, `careers.list` e `search.run` vedono subito lo snapshot nuovo dal thread principale; all'avvio la cartella di ogni carriera torna seguita; la chiusura di stdin durante un import non lascia un Parquet senza riga nel catalogo;
  - le scritture contemporanee di eventi e risposte producono solo righe JSON intere (200 eventi da 4 thread).
- [ ] Vederli fallire, poi implementare. Un solo thread controlla ogni 0,5 s. Emettere un evento prende sempre il lock dell'uscita. I `sleep` dei tentativi si interrompono con `close()`.
- [ ] Suite Python completa: verde. **Commit:** `feat(engine): import in sottofondo e cartella seguita`.

### ◆ Tappa A

Misure del motore sul save reale **attraverso il processo vero**: avvio fino a `hello`, primo `search.run`, filtri, `player.get`, pagina e `map.points`. Solo tempi e conteggi, confrontati con la spec §9. Poi comandi di commit per l'utente e resoconto.

---

## Tappa B — La prima finestra vera

### Task 8: progetto, finestra e sicurezza

**File:** `app/package.json`, `package-lock.json`, `electron.vite.config.ts`, `tsconfig.json`, `biome.json`, `vitest.config.ts`; `app/src/main/{index,window,security}.ts`, `app/src/preload/index.ts`, `app/src/renderer/{index.html,main.tsx,App.tsx}`; `.gitignore` (`app/node_modules/`, `app/out/`); `.github/workflows/ci.yml`; test `app/src/main/*.test.ts`.

**Produce:**

```ts
type Rect = { x: number; y: number; width: number; height: number };
type SavedWindow = { bounds: Rect; maximized: boolean };
function chooseWindow(saved: SavedWindow | null, workAreas: Rect[]): // workAreas[0] = schermo principale
  { bounds: Rect; maximized: boolean; minWidth: number; minHeight: number };
function isAllowedUrl(url: string, devOrigin: string | null): boolean;
function resolveAppFile(root: string, url: string): string | null;   // null se esce dalla cartella
const APP_ORIGIN = "app://fmxray";
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'";
```

Script npm: `dev`, `build`, `start` (build e avvio), `typecheck` (`tsc --noEmit`), `lint` (`biome ci .`), `format`, `test` (`vitest run`), `check:ui`. `package.json` **non** ha `"type": "module"`: il preload in sandbox deve essere CommonJS.

- [ ] Generare il lock senza installare e ricontrollare: versioni esatte, 0 vulnerabilità note, registro ufficiale, nessuno script di installazione su Linux e Windows. Se il risultato è diverso dalla spec §10, **fermarsi e dirlo all'utente**.
- [ ] **L'utente installa** (da dare una sola volta, poi aspettare "fatto"): `npm --prefix app ci --ignore-scripts`, poi `cd app && npx install-electron --no && cd ..`. Il secondo scarica l'app di Electron dalle release ufficiali su GitHub (sulle 100 MB): dirlo prima.
- [ ] Verificare **sui pacchetti installati** le API usate, cioè i tipi di `electron` e la configurazione di `electron-vite` 6. Documentazione e tipi diversi: vincono i tipi installati.
- [ ] **Test che falliscono** per `chooseWindow`: primo avvio massimizzato; dimensione e posizione ripristinate su un secondo schermo; schermo scollegato → schermo principale; finestra quasi del tutto fuori → rientra; schermo da 1280×650 (zoom al 150%) → minimo uguale all'area disponibile, mai più grande. Per `isAllowedUrl`: rifiuta `https://…`, `file://…` e `app://fmxray.evil`. Per `resolveAppFile`: rifiuta `..`, `%2e%2e` e percorsi assoluti.
- [ ] Implementare. `BrowserWindow` con `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, `show: false` fino a `ready-to-show` e fondo `#07090d`. Finestre nuove e navigazioni negate, permessi negati, richieste verso origini non consentite annullate. Nel `main` di produzione non ci sono indirizzi di sviluppo.
- [ ] `npm run lint && npm run typecheck && npm test && npm run build`: verde. Controllare che `out/preload/index.js` sia CommonJS e importi solo `electron`.
- [ ] CI: Node 22, `npm ci --ignore-scripts`, poi lint, tipi, test e build da `app/`, su Linux e Windows.
- [ ] **Provare davvero su Wayland** se la finestra ricorda la posizione. Lo fa il sistema grafico, non l'app: se non si può, scriverlo nel resoconto e dare all'utente le opzioni, senza cambiare piattaforma grafica di nascosto.
- [ ] **Commit:** `feat(app): finestra Electron sicura e CI`.

### Task 9: collegamento tra app e motore

**File:** `app/src/shared/{protocol,api}.ts`, `app/src/main/{engine,engine-command,files,ipc}.ts`, `app/src/preload/index.ts`; test in `app/src/main/engine.test.ts`, `files.test.ts`, `ipc.test.ts`, `app/src/shared/contract.test.ts`.

**Produce:**

```ts
interface Transport { send(line: string): void; onLine(cb: (line: string) => void): void;
  onExit(cb: (reason: string) => void): void; close(): void }
class EngineError extends Error { code: string; data?: unknown }
class EngineClient {
  constructor(connect: () => Transport, options?: { now?: () => number; restartWindowMs?: number }) // 30_000
  call<M extends Method>(method: M, params: Params<M>): Promise<Result<M>>;
  onEvent(cb: (event: EngineEvent) => void): () => void;
  onStatus(cb: (status: EngineStatus) => void): () => void;  // starting | ready | restarting | failed {message}
  restart(): void; close(): Promise<void>;
}
function engineCommand(repoRoot: string, platform: NodeJS.Platform): { command: string; args: string[] };

interface FmxrayApi {                       // window.fmxray
  call<M extends RendererMethod>(method: M, params: Params<M>): Promise<Result<M>>;
  onEvent(cb: (event: EngineEvent) => void): () => void;
  onStatus(cb: (status: EngineStatus) => void): () => void;
  restartEngine(): void;
  chooseSave(): Promise<Choice | null>; chooseWatch(kind: "folder" | "file"): Promise<Choice | null>;
  suggestFolders(): Promise<Choice[]>;      // Choice = { token: string; label: string }
  watchState(career: string): Promise<{ label: string; file: boolean } | null>;   // solo il nome
  importChoice(token: string, career: string): Promise<void>;
  watchChoice(token: string, career: string): Promise<void>;
  exportCsv(queryId: number, columns: string[]): Promise<{ rows: number; file: string } | null>;
  copyText(text: string): void;
}
```

`RendererMethod` esclude `import.start`, `watch.set`, `watch.suggest`, `watch.get` ed `export.csv`, perché contengono percorsi. `watchState` dà al renderer solo il nome di ciò che si segue, mai il percorso. `engineCommand` usa direttamente il Python di `.venv` (`bin/python` o `Scripts\python.exe`) con `-m fmxray engine`: niente `uv run` in mezzo, così non c'è un processo intermedio che può lasciarne un altro acceso.

- [ ] **Test che falliscono:**
  - righe spezzate a metà, anche **dentro un carattere UTF-8**, e più righe in un blocco; risposte fuori ordine; riga non valida → finisce nel log e il client continua;
  - versione del protocollo diversa → `failed`, senza riavvii;
  - uscita imprevista → le richieste in sospeso falliscono con `engine_stopped` e parte **un** riavvio; una seconda uscita entro 30 s → `failed`; dopo 30 s può riavviarsi ancora; una chiusura voluta non riavvia;
  - `.venv` mancante → `failed` con "Run uv sync first";
  - IPC: mittente con un'altra origine, metodo non consentito, token sconosciuto o già usato → rifiutati; nessuna risposta al renderer contiene un percorso;
  - `contract.test.ts` legge gli stessi `tests/contract/*.json` di pytest e ne controlla i tipi.
- [ ] Vederli fallire, poi implementare. Alla chiusura dell'app si chiude stdin e si aspettano 5 s; se un import è in corso si aspetta che finisca (massimo 60 s, con la finestra già nascosta), poi si termina il processo e lo si scrive nel log. Il log va in `app.getPath("logs")` e contiene solo metodi, tempi ed errori, **mai** nomi, testi cercati o percorsi.
- [ ] Schermata provvisoria: stato del motore e numero di giocatori dell'ultimo snapshot.
- [ ] Suite app e suite Python: verdi. Prova vera: avvio, chiusura, `kill` del motore due volte. Verificare che non resti **nessun** processo. **Commit:** `feat(app): collegamento al motore con riavvio automatico`.

### Task 10: `npm run check:ui` e dati sintetici

**File:** `tests/synthetic_career.py` e il suo test; `app/checks/{run,electron,audit,checks,defects}.mjs`.

**Produce:** `uv run python -m tests.synthetic_career DIR [--players 20000]`, che crea la carriera "Demo" con due snapshot (seme fisso, nomi inventati) e cambia abbastanza dati da avere almeno 10 NEW in "age<20 pa>=170". Dentro ci sono giocatori senza nome, età o club, portieri, nomi con caratteri accentati e non latini, nomi molto lunghi e un giocatore con 5 posizioni. `npm run check:ui [-- --real] [-- --self-test] [-- --only NOME]`; codice d'uscita 0 solo se tutto è superato.

- [ ] **Prima di tutto, verificare sull'Electron installato** che si possa pilotare con `--remote-debugging-port=0` e `--user-data-dir` temporanea. Provare se parte senza finestra visibile; altrimenti i controlli avvisano prima di aprirla. Se non si può pilotare, fermarsi e dirlo all'utente. La porta di debug si apre **solo** su 127.0.0.1 e solo qui: l'app normale non la apre mai, e un test lo verifica.
- [ ] Test di `synthetic_career`: due esecuzioni danno gli stessi dati, gli snapshot sono due, i NEW sono almeno 10, i casi limite ci sono tutti.
- [ ] Controlli di questo task: avvio e motore pronto, `window.fmxray` presente e senza accesso a Node, nessun errore in console, nessuna richiesta di rete, contrasto, testo di almeno 12 px (13 nel radar), Barlow 500-600 di almeno 15 px, scansione delle larghezze da 1280 a 1920 (passo 8, altezze 720 e 1080), pannelli dentro la finestra e testi non tagliati, "riduci animazioni" senza animazioni, **nessun processo rimasto**, anche dopo un errore. Ogni task successivo aggiunge i suoi. Chiudere sempre con `Browser.close`, aspettare l'uscita e cercare i processi rimasti dal percorso della cartella temporanea: il 2026-11-30 `kill()` da solo ne aveva lasciati aperti 325.
- [ ] `--self-test`: per ogni difetto di `defects.mjs` (testo a 2,3:1, Barlow 600 a 13 px, pulsante fuori dalla finestra, errore in console) il controllo corrispondente **deve** fallire; se passa, il self-test fallisce.
- [ ] `npm run check:ui` e `npm run check:ui -- --self-test`: codice 0. Aprire gli screenshot. **Commit:** `test(app): controlli dell'interfaccia sull'app vera`.

### ◆ Tappa B

Screenshot della prima finestra, resoconto (compresa la posizione su Wayland) e comandi di commit. L'utente la apre con `npm --prefix app run dev`.

---

## Tappa C — Tabellone e scheda

### Task 11: base dell'interfaccia, barra in alto, filtri rapidi e stati

**File:** `app/src/renderer/{controller,format,strings}.ts`, `App.tsx`, `styles/{tokens,base}.css`, `shell/{Scorebug,CareerMenu,Ticker,Rail,EmptyCareer,EngineProblem,Notice}.tsx` e i loro test.

**Produce:** `AppController`, senza React, collegato con `useSyncExternalStore`:

```ts
class AppController {
  constructor(api: FmxrayApi, options?: { debounceMs?: number });   // 120
  subscribe(cb: () => void): () => void; getState(): AppState;
  start(): Promise<void>; openSnapshot(career: string, snapshotId: string | null): void; // null = ultimo
  setFilter(filter: Filter): void; removeChip(key: string): void; setOnlyNew(on: boolean): void;
  setSort(field: string): void; setView(name: string): void; select(uid: number | null): void;
  needRows(first: number, last: number): void;                      // pagine da 100
}
// format.ts
formatMoney(v: number | null): string; formatValue(field: FieldInfo, v: unknown): string;
formatDate(iso: string | null): string; provenanceTitle(p: Provenance): string;
```

- [ ] **Test che falliscono** per il controller, con un'API finta e timer finti:
  - dieci tasti entro 120 ms fanno **una** ricerca; la risposta di una ricerca superata si scarta; con `stale_query` la ricerca riparte e non si vede nessun errore;
  - la selezione resta se il giocatore è nel nuovo risultato **anche oltre la prima pagina**, altrimenti passa al primo; `needRows` non chiede due volte la stessa pagina;
  - `import.finished` sull'ultimo snapshot → aggiorna e conserva filtri, vista e selezione; su uno snapshot vecchio → non cambia niente e mostra l'avviso;
  - dopo il riavvio del motore tornano carriera, snapshot, filtri, ordine e selezione;
  - un filtro scritto troppo complesso per i controlli diventa la chip "Advanced filter" e blocca il cassetto.
- [ ] Per `format.ts`: 999 → "999", 1500 → "1.5k", 999950 → "1M", 187061600 → "187.1M", `null` → "–"; i soldi non hanno mai valuta né periodo; `stc` → "ST".
- [ ] Per i componenti: LIVE **solo** se si segue qualcosa, altrimenti "Watch folder…"; ogni stato della tabella della spec §7; il binario ha solo Players e Saved searches.
- [ ] Implementare. `styles/tokens.css` contiene **solo** i valori di `DESIGN.md`, e un test ne confronta i colori con l'intestazione di `DESIGN.md`. I font vengono da `@fontsource`, pesi 400, 500 e 600 (Barlow) e 500, 600 e 700 (Condensed), con i sottoinsiemi latin e latin-ext.
- [ ] Controlli UI: i font si caricano davvero dall'app, ogni stato viene fotografato e le righe segnaposto hanno la stessa altezza di quelle vere. Suite verdi, screenshot aperti. **Commit:** `feat(app): base dell'interfaccia, filtri rapidi e stati`.

### Task 12: tabellone

**File:** `app/src/renderer/board/{Board.tsx,Row.tsx,cells.tsx,rows.ts,rerank.ts,board.css}` e i loro test.

**Produce:** `visibleRange(v: { scrollTop: number; height: number; rowHeight: number; headerHeight: number; total: number; buffer?: number }): { first: number; last: number }`, `clubHue(clubUid: number): number`.

- [ ] **Test che falliscono:** `visibleRange` all'inizio, a metà, alla fine, con 0 righe, 1 riga e 126.427 righe, a 40 e a 32 px; `clubHue` è stabile tra 0 e 360, e un club mancante non ha la striscia; le celle di ogni tipo con valori mancanti; PA in tre livelli (da 170, da 140, sotto); frecce, Pag↑/Pag↓, Inizio e Fine (Fine porta all'**ultima** riga e ne carica la pagina); un clic sull'intestazione ordina e il secondo inverte (nome e club partono crescenti, gli altri decrescenti); le intestazioni usano `field_label`, e "NEW" mostra nel tooltip la data del save di confronto; righe con `role="row"` e `aria-selected`.
- [ ] Implementare dal mockup: righe alternate, hover su tutta la riga, prima colonna fissa, riordino animato con Web Animations solo sulle righe visibili, barre degli attributi. Vanno rispettati `overflow-anchor: none`, il ridisegno solo quando cambia l'intervallo e il ritorno in cima a ogni nuovo ordine o filtro.
- [ ] Controlli UI, a 40 e a 32 px:
  - 8 scatti di rotellina da 100 px portano **esattamente** a 800;
  - nessun fotogramma con righe vuote a 0, 37, 400, 1300, 5000, 20000, 60000 px e alla fine (dopo una pagina non ancora caricata si vedono le segnaposto, mai il vuoto);
  - con la lista scorsa, il riordino ha ancora le animazioni tre fotogrammi dopo e alla fine le righe sono nell'ordine giusto e nessuna è spostata;
  - tutte le viste si vedono intere e si cliccano a ogni larghezza; la riga selezionata corrisponde alla scheda.
  - Difetto in più per il self-test: togliere `overflow-anchor: none`.
- [ ] Suite verdi, screenshot aperti (anche a metà riordino). **Commit:** `feat(app): tabellone virtuale`.

### Task 13: scheda del giocatore

**File:** `app/src/renderer/card/{PlayerCard,Ability,Radar,CardTabs,PositionsPitch}.tsx`, `radar.ts`, `card.css` e i loro test.

**Produce:** `radarLayout(height: number): { compact: boolean; cx: number; cy: number; radius: number }` (compatto sotto i 240 px) e `areaPoint(index: number, value: number, layout: RadarLayout): { x: number; y: number }`.

- [ ] **Test che falliscono:** niente nazionalità; piedi come "Left 8" e "Right 18" con la barra; 15 posizioni, compreso SW; soldi senza valuta né periodo; nome, età, club o area mancanti → "–" senza errori; le linguette contengono **tutti** i campi dei gruppi previsti dalla spec; nota `unconfirmed` quando serve e provenienza nel tooltip di ogni valore; cambiando in fretta tre giocatori resta solo l'ultimo, anche se le risposte arrivano in ordine inverso; "Copy name" copia il nome completo.
- [ ] Implementare dal mockup, con la fascia animata al cambio di giocatore, i numeri che scorrono e il radar che si trasforma. Un'animazione nuova interrompe la precedente.
- [ ] Controlli UI a 1280×720 e 1920×1080, con un giocatore di movimento e un portiere: linguette visibili senza scorrere, testo del radar di almeno 13 px e niente fuori posto o sovrapposto, nessun testo tagliato con il nome più lungo, fascia fotografata a metà, 20 cambi rapidi che lasciano la scheda giusta.
- [ ] Suite verdi, screenshot aperti. **Commit:** `feat(app): scheda del giocatore`.

### ◆ Tappa C

Prova con il **save reale** (`npm run check:ui -- --real`, screenshot solo in `local/`). Si misurano avvio e filtri e si confrontano con la spec §9: se un obiettivo non è raggiunto, si dice e si cerca la causa. All'utente vanno gli screenshot sintetici, con i comandi per aprire l'app e per i commit. **Si aspetta il suo parere prima della tappa D.**

---

## Tappa D — Tutto il resto

### Task 14: cassetto dei filtri, posizioni e Ctrl+K

**File:** `app/src/renderer/filters/{FilterDrawer,Field,Pitch,Chips}.tsx`, `command/CommandBar.tsx`, i loro CSS e test.

- [ ] **Test che falliscono:**
  - il cassetto viene generato da `catalog.describe`, quindi ogni campo c'è **una sola volta** con il controllo giusto (intervallo, testo, scelta, sì/no, posizione); gli estremi vuoti non filtrano e un minimo maggiore del massimo si segnala senza cercare;
  - campo con 15 posizioni e scelta Any/All; Esc chiude solo l'elemento più in alto; chiudendo, il focus torna al pulsante che aveva aperto il cassetto;
  - Ctrl+K: totale e suggerimenti vengono da `search.preview`, e quello che si applica dà **lo stesso totale**; un errore mostra posizione e suggerimento e disattiva "Apply"; frecce, Invio ed Esc; l'elemento scelto resta visibile scorrendo; le risposte superate si scartano;
  - un nome contenente HTML compare come testo.
- [ ] Implementare dal mockup. Il cassetto copre esattamente la scheda e lascia usabile il tabellone.
- [ ] Controlli UI a 1280×720, 1366×768, 1440×900 e 1920×1080: **ogni** scheda del cassetto, campo intero e GK cliccabile, scheda coperta, tabellone aggiornato dietro, Ctrl+K con tastiera vera e numero promesso uguale a quello ottenuto. Difetto in più per il self-test: cassetto più stretto di 10 px.
- [ ] Suite verdi, screenshot aperti. **Commit:** `feat(app): filtri completi e barra Ctrl+K`.

### Task 15: mappa dei talenti

**File:** `app/src/renderer/map/{TalentMap.tsx,geometry.ts,decode.ts,draw.ts,map.css}` e i loro test.

**Produce:** `decodePoints(base64: string, count: number): { age: Uint8Array; pa: Uint8Array }`, `decodeMask(base64: string, count: number): (row: number) => boolean`, `createScale(width: number, height: number): Scale` (con `x`, `y`, `ageAt`, `paAt`), `nearest(x: number, y: number, …): number | null`, `brushToRange(rect: Rect, scale: Scale): { ageMin: number; ageMax: number; paMin: number; paMax: number }`.

- [ ] **Test che falliscono:** decodifica con 0, 7, 8, 9 e 1000 righe (gli stessi casi di Python, dai file di contratto); `ageAt(x(v))` e `paAt(y(v))` restituiscono il valore di partenza; i punti senza età o PA si contano ma non si disegnano; il riquadro funziona trascinando in **tutte e quattro** le direzioni e non esce dai limiti; un clic non crea un riquadro; una maschera di un altro snapshot non si usa mai.
- [ ] Implementare dal mockup su canvas: fondo disegnato una volta per dimensione e snapshot, nitidezza adattata allo zoom del sistema (`devicePixelRatio`), tooltip con `map.player` e risposte superate scartate. Il canvas ha una descrizione testuale; le stesse informazioni si raggiungono da tastiera nel tabellone.
- [ ] Controlli UI: passaggio Board/Map e ritorno, riquadro che aggiorna filtri e totale, clic che apre la scheda giusta, ridimensionamento e zoom al 125% e al 150% senza sfocature o punti fuori. Si misura il tempo di disegno con 126.427 punti sintetici.
- [ ] Suite verdi, screenshot aperti. **Commit:** `feat(app): mappa dei talenti`.

### Task 16: ricerche salvate, menu More, export, import e cartella seguita

**File:** `app/src/renderer/saved/{SavedFlyout,SaveSearchDialog}.tsx`, `views/{MoreMenu,ColumnPicker}.tsx`, `shell/{ImportDialog,WatchDialog}.tsx`; modifiche a `Board.tsx` e `controller.ts`, con i loro test.

- [ ] **Test che falliscono:**
  - il pannello delle ricerche parte **sempre** chiuso, anche se prima era aperto; il pallino è la somma dei NEW; sostituire ed eliminare chiedono conferma; `unprintable_text` spiega cosa togliere;
  - menu More: "Hidden by FM", viste personali, scelta delle colonne con ricerca, "Player" che non si può togliere, "Save view" con conferma se esiste già, "Compact rows" ricordata e scroll che resta sulla stessa riga quando si cambia;
  - import: il nome della carriera parte dal nome del file, non può essere vuoto e, se la carriera esiste già, lo dice; il nome del file si vede, il percorso no;
  - seguire una cartella o **un solo save**, con la spiegazione della differenza, cambiare o smettere; le cartelle di FM27 trovate vengono proposte;
  - export: disattivato senza risultati, annullabile, con conferma del numero di righe e del nome del file.
- [ ] Implementare. Il menu More e la scelta delle colonne **non sono nel mockup**: si disegnano con le regole di `DESIGN.md` e se ne manda uno screenshot all'utente prima della verifica finale.
- [ ] Controlli UI: ogni menu e finestra di dialogo a 1280×720, anche con 30 viste e nomi lunghi; "Compact rows" dopo un riavvio; un save sintetico nuovo nella cartella seguita aggiorna l'app **senza toccare niente**.
- [ ] Suite verdi, screenshot aperti. **Commit:** `feat(app): ricerche salvate, viste, export e import`.

### Task 17: verifica completa e chiusura

**File:** `README.md`, `CLAUDE.md` (comandi e architettura), wiki con `codebase-wiki-llm:wiki-ingest` (pagine nuove per app e motore; `modules/ui.md` resta storico), `DESIGN.md` solo se l'app costruita è diversa, `local/pr-sp3c.md`.

- [ ] Tutte le suite, `check:ui`, `check:ui -- --self-test` e `check:ui -- --real`. I risultati si riportano per intero, anche se falliscono.
- [ ] **Tutta** la verifica a mano della spec §11, punto per punto, con una tabella: fatto, non fatto o fallito, e la prova. Gli screenshot si aprono **uno per uno**.
- [ ] Criteri 1-5 della Fase 1 (spec madre) e punti 1-7 della spec §12, ognuno con la sua prova. Windows e NEW sul save reale restano "non verificati" finché non si possono provare.
- [ ] Autorevisione di tutto il branch, senza sotto-agenti e dichiarandolo: sicurezza di Electron, processi rimasti, dati veri nei file tracciati, ogni riga della spec. Ogni difetto si corregge partendo da un test che fallisce.
- [ ] `git diff main --stat` e ricerca di percorsi personali, dati veri e file di gioco nei file tracciati.
- [ ] **Commit:** `docs: wiki e istruzioni dell'app Electron`. La PR si apre **solo** quando lo chiede l'utente.

### ◆ Tappa D

Screenshot all'utente, tabella della verifica, decisioni prese durante i lavori con il costo se sbagliate, difetti rimandati. **"Fatto" lo dice l'utente dopo averla usata.** Poi SP3d.

---

## Autorevisione del piano (2026-11-30)

| Spec | Task |
| --- | --- |
| §4 dati veri ed etichette | 1, 5, 11, 12, 13 |
| §5 architettura e sicurezza | 4, 8, 9 |
| §6 protocollo | 4, 5, 6, 7, 9 |
| §7 finestra | 8 |
| §7 barra, filtri rapidi, stati, riavvio del motore | 9, 11 |
| §7 tabellone, scheda, filtri, Ctrl+K, mappa, ricerche e viste | 12, 13, 14, 15, 16 |
| §8 difetti da non riportare | 10, 12, 13, 14 |
| §9 prestazioni | tappe A e C, 15 |
| §10 dipendenze | 8 |
| §11 test, controlli e prova a mano | tutti; 10 e 17 |
| §13 S1 · S2 · S3 · S4 · S5 · S6 | 3 e 5 · 12 · 2 e 14 · 6 e 16 · 12 e 16 · 10 |
| Review Focus 1 · 2 · 3 · 4 · 5 | 11 · 7 · 3, 5 e 12 · 5, 6 e 16 · 7 e 16 |
