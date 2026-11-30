# SP3c: app desktop Electron

- **Stato:** approvata dall'utente il 2026-11-30, con le scelte del §13.
- **Sostituisce:** le spec SP3 e SP3b (interfaccia Qt, cancellata: D28).
- **Riferimenti:** [spec madre](2026-11-03-fm-x-ray-design.md), [DESIGN.md](../../../DESIGN.md) (stile), [PRODUCT.md](../../../PRODUCT.md), mockup funzionante in [docs/design/mockup](../../design/mockup/index.html).
- **Dopo:** SP3d (installer per Linux e Windows), poi SP4.

## 1. Perché

L'interfaccia Qt era anonima e piena di difetti sfuggiti alla verifica di Claude, che guardava solo screenshot a 1920×1080. L'utente vuole un'app desktop vera e bella, e ha scelto la proposta 2 ("grafica TV"). Il motore Python funziona ed è testato (165 test): resta.

## 2. Cosa deve fare

**Obiettivi**

1. Un'app Electron che si avvia da sviluppo con un comando e avvia da sola il motore Python.
2. La schermata Players del mockup con i **dati veri**: tabellone, mappa, scheda, filtri, Ctrl+K, ricerche salvate, import, cartella seguita, export CSV.
3. Criteri di accettazione della Fase 1 della spec madre, misurati sul save reale.

**Non-obiettivi:** installer e CI degli installer (SP3d); storico, newgen, watchlist (SP4); confronto tra giocatori; nomi delle nazioni; tema chiaro; telefono e finestre sotto 1280×720 su schermi che le permettono.

**Anti-obiettivi (sarebbe un fallimento anche se "funziona")**

- Una tabella grigia e anonima.
- Dati inventati o più certi di quelli del save.
- Pulsanti che non fanno niente.
- Un "fatto" senza aver provato l'app vera (§11).

## 3. Decisioni dell'utente

| Tema | Scelta | Data |
| --- | --- | --- |
| Tecnologia | Electron, con React + TypeScript scelto da Claude su delega | 2026-11-10 |
| Motore | Python dentro l'app, processo figlio sempre acceso (`fmxray engine`), messaggi JSON una riga alla volta su stdin/stdout, nessuna rete | 2026-11-10, 2026-11-16 |
| Design | proposta 2, grafica TV | 2026-11-16 |
| Ordine | prima l'app completa (SP3c), poi gli installer (SP3d) | 2026-11-16 |
| Codice | cartella `app/` in questo repo | 2026-11-16 |
| Test dell'interfaccia | unit test, più **controlli automatici dell'interfaccia nel repo**, da lanciare prima di ogni "fatto" insieme alla prova a mano (cambia la scelta del 2026-11-16, "solo unit test") | 2026-11-30 |
| Tabella | righe alternate, hover su tutta la riga, colore | 2026-11-10 |
| Finestra | si vede bene appena si apre; ricerche salvate chiuse; scheda grande; filtri che si adattano | 2026-11-10 |

## 4. Mockup contro dati veri

Il mockup usa dati inventati. Confronto con `PLAYER_CATALOG` (169 campi), fatto il 2026-11-30. **Vince sempre il dato vero.**

| Nel mockup | Nel save | Cosa fa l'app |
| --- | --- | --- |
| Nazionalità "NGA" | solo `nation_id`, un numero | **non la mostra** finché non c'è una tabella dei nomi; l'etichetta sparisce dalla scheda |
| Piede "Right" | `left_foot` e `right_foot`, voti 1-20 | due valori con la barra: "Left 8", "Right 18" |
| 14 posizioni | 15, con il libero (`pos_sw`); l'attaccante è `stc` | 15 posizioni nei filtri e nella scheda; `stc` si legge "ST" |
| Stipendio "a settimana" | `contract_wage` senza periodo né valuta | solo il numero compatto; il tooltip dice "save's internal unit, not a currency" (V4) |
| Club sempre presente | manca per 16.255 giocatori su 126.427 | "–", senza striscia di colore |
| Nome ed età sempre presenti | mancano per 2 giocatori | "–"; iniziali e cognome vuoti non rompono la scheda |
| NEW = "non c'era nel save di prima" | il motore conosce solo "corrisponde ora, prima no", e solo per le ricerche salvate | la regola del motore, per **qualunque** ricerca (S1) |
| Colore del club | non esiste | colore fisso calcolato da `club_uid`, che **non è quello vero** (S2) |
| `pa>=170 Marco` in Ctrl+K | oggi il parser dà errore sulle parole libere | le parole libere cercano nel nome o nel club, ovunque (S3) |
| Filtri: 6 schede scritte a mano | `FILTER_TABS` copre tutti i campi filtrabili | il cassetto si costruisce da `FILTER_TABS`: nessun filtro si perde |
| 7 viste | `BUILTIN_VIEWS` ha anche "Hidden by FM", più le viste dell'utente | menu "More" (S4) |
| Righe da 40 px, senza densità | SP3b aveva anche la densità compatta | 40 px, oppure 32 px con "Compact rows" (S5) |
| Colonna "Room" | non esiste | nuovo campo calcolato `room` = PA − CA, che si può anche ordinare e filtrare |
| "Careers and saves" e "Settings" nel binario | non esistono schermate da aprire | icone **tolte**; carriere e snapshot si scelgono dal blocco della carriera in alto |
| LIVE sempre acceso | vero solo se una cartella è seguita | se non si segue niente, al suo posto c'è "Watch folder…" |

**Etichette.** Oggi sono sbagliate in 24: le 15 posizioni ("Pos Dc" invece di "DC") e nove campi con sigle o unità ("Ca", "Pa", "Uid", "Height Cm", "Second Nation Ids"…). Le etichette si fanno in un solo posto, `field_label` nel dominio, usato da tabella, scheda, filtri e chip: "CA", "UID", "Height (cm)", "DC", "ST". Un test controlla **tutti** i campi.

## 5. Architettura

```mermaid
flowchart LR
  subgraph Electron
    R[renderer: React] -- API tipizzata --> P[preload]
    P -- IPC --> M[main]
  end
  M -- "JSON, una riga per messaggio (stdin/stdout)" --> E[fmxray engine]
  subgraph Python
    E --> A[application] --> D[domain]
    B[bootstrap] --> E
    B --> AD[adapters]
  end
```

**Lato Python**

- Nuovo pacchetto `fmxray.engine`, un'interfaccia come `cli`: riceve la dataclass `App` e chiama i casi d'uso. Non contiene regole di business.
- `fmxray engine` è un sottocomando della CLI; `bootstrap` resta l'unico posto che collega gli adattatori.
- Contratti `lint-imports`: `engine` non importa adattatori, `bootstrap`, `cli` né `fmsave`; `domain` e `application` non importano `engine`.
- Torna la logica di SP3 senza Qt, in Python puro e con l'orologio iniettabile nei test:
  - il **controllo della cartella** ogni 500 ms: un save è pronto quando dimensione e data restano uguali per 3 s;
  - l'**import in un thread** con adattatori propri (`import_factory`, D25): uno alla volta e, se ne arrivano altri, si tiene solo l'ultimo in attesa.

**Lato Electron (`app/`)**

| Parte | Compito | Non fa |
| --- | --- | --- |
| `main` | finestra, avvio e riavvio del motore, finestre di dialogo del sistema per scegliere i file | regole sui giocatori |
| `preload` | espone poche funzioni tipizzate | dare al renderer l'accesso a Node |
| `renderer` | schermate React, disegno della mappa, formattazione | filtrare o ordinare giocatori: lo fa il motore |
| `shared` | tipi del protocollo, usati da tutti e tre | logica |

**Sicurezza:** `contextIsolation` e `sandbox` attivi, `nodeIntegration` spento. CSP senza origini remote, navigazione e nuove finestre bloccate, **nessuna richiesta di rete**. I font (Barlow e Barlow Condensed, licenza OFL) stanno dentro l'app. Il renderer non conosce mai un percorso: `main` apre le finestre di dialogo del sistema e gli passa solo un codice usa e getta con il nome del file. `main` accetta messaggi solo dalla pagina dell'app e solo per i metodi consentiti. In produzione la pagina arriva da un protocollo interno (`app://`), non da `file://`, come consiglia la checklist di sicurezza di Electron.

## 6. Protocollo tra app e motore

- **Formato:** UTF-8, un oggetto JSON per riga, anche su Windows (flussi binari, mai in modalità testo).
  - Richiesta: `{"id": 7, "method": "search.run", "params": {…}}`
  - Risposta: `{"id": 7, "result": {…}}` oppure `{"id": 7, "error": {"code": "…", "message": "…"}}`
  - Evento, senza `id`: `{"event": "import.finished", "data": {…}}`
- **Stdout è solo del protocollo.** All'avvio il motore tiene per sé il flusso vero e manda su stderr qualunque `print`, anche delle librerie: una riga estranea romperebbe i messaggi. Stderr diventa il log.
- **Un solo thread** legge le richieste e usa SQLite. Import e controllo della cartella scrivono solo eventi, con un lock sull'uscita.
- **Avvio:** la prima richiesta è `hello` e restituisce la versione del protocollo. Se non combacia, l'app lo dice e si ferma.
- **Chiusura:** quando stdin si chiude il motore esce, così non resta acceso se Electron cade.
- **Codici:** `uid` viaggia come numero JSON. Nel save reale sta sotto 2^53 (verificato); se uno lo superasse, il motore dà errore invece di arrotondarlo.

| Metodo | A cosa serve |
| --- | --- |
| `hello` | versione del protocollo e dell'app |
| `catalog.describe` | campi con etichetta, gruppo, unità e limiti; schede dei filtri con tipo di controllo; viste |
| `careers.list` | carriere con i loro snapshot: data di gioco, data di import, numero di giocatori |
| `search.run` | applica filtri, testo, ordine e "solo nuovi"; restituisce `queryId`, totale, prima pagina, chip e, se la mappa è aperta, i bit delle corrispondenze |
| `search.page` | altre righe dello stesso `queryId` |
| `search.new` | quanti e quali giocatori sono NEW in quel risultato; è una richiesta a parte per non rallentare la prima pagina |
| `search.preview` | per Ctrl+K: totale e i 7 migliori per PA, **senza cambiare** la ricerca in corso |
| `filters.options`, `filters.removeChip` | i valori possibili di un campo a scelta; i filtri che restano togliendo una chip |
| `player.get` | dalla tabella in memoria (rileggere il file costa 42-66 ms, la memoria al massimo 1): tutti i campi di un giocatore, la provenienza di ognuno e le 6 aree del radar (`domain.profile`) |
| `map.points` | età e PA di tutti, nell'ordine delle righe dello snapshot, come byte in base64; una volta per snapshot |
| `map.player` | i dati per il tooltip di un punto |
| `saved.list`, `saved.save`, `saved.delete` | ricerche salvate, con il numero di NEW nell'ultimo snapshot |
| `views.list`, `views.save`, `views.delete` | viste pronte e personali |
| `export.csv` | esporta **tutte** le righe del risultato in corso, con le colonne della vista aperta, come prima |
| `import.start` | avvia un import; il risultato arriva come evento |
| `watch.get`, `watch.set`, `watch.clear`, `watch.suggest` | cartella seguita per carriera e cartelle di FM27 trovate; si può seguire una cartella oppure **un solo save**, utile se nella stessa cartella ci sono più carriere |

**Eventi:** `import.started`, `import.finished` (con "già importato" se è lo stesso file), `import.failed`.

**Errori:** quelli di `application.errors`, più gli errori di scrittura nella ricerca con posizione e suggerimento, diventano codici stabili con un messaggio pronto da mostrare. `stale_query` indica un `queryId` superato: l'interfaccia rilancia la ricerca e non mostra nulla. Un errore imprevisto diventa `internal`, finisce nel log con il traceback e **non spegne il motore**. Una riga che non è JSON valido riceve un errore senza `id`.

## 7. Comportamento dell'interfaccia

L'aspetto è quello di `DESIGN.md` e del mockup; qui c'è solo come si comporta.

**Finestra.** Al primo avvio si apre massimizzata, poi ricorda dimensione e posizione. Se la posizione salvata non è più su uno schermo collegato (secondo monitor staccato), torna sullo schermo principale. Il minimo è 1280×720; se lo schermo è più piccolo, per esempio con lo zoom di sistema al 150%, usa lo spazio disponibile e la pagina scorre senza tagliare nulla.

**Barra in alto.** Il blocco della carriera apre l'elenco di carriere e snapshot. Poi ci sono Ctrl+K, LIVE (o "Watch folder…") con l'ora vera dell'ultimo import, e "Import save". Durante un import si vede che è in corso e si può continuare a lavorare.

**Striscia dei filtri.** Ci sono filtri rapidi per età, CA, PA, posizioni, nome o club, e una chip per ogni filtro attivo. Un filtro scritto che i controlli non sanno mostrare diventa la chip "Advanced filter" e blocca il cassetto finché non la si toglie. L'attesa dopo l'ultimo tasto è di 120 ms. Una risposta superata da una richiesta più recente si scarta.

**Tabellone.**

- Disegna solo le righe visibili e carica pagine da 100; mentre arrivano mostra righe segnaposto della stessa altezza.
- Ha `overflow-anchor: none`. Senza, nel mockup **otto scatti di rotellina da 100 px portavano a 35.520 px invece di 800**.
- Lo scorrimento ridisegna solo se cambia l'intervallo di righe: altrimenti cancella l'animazione del riordino.
- Un nuovo ordine o filtro riporta in cima. Il giocatore selezionato resta se è ancora nel risultato, altrimenti si seleziona il primo.
- Si usa anche da tastiera: frecce, Pag↑/Pag↓, Inizio e Fine.
- "General" mostra nome, età, posizioni, club, PA, CA e `room`. L'ordine di partenza è per PA; a parità conta il CA, poi `uid`, così l'ordine è sempre lo stesso. Valore e scadenza restano in "Contract".

**Menu "More"**, dopo le sette linguette. Contiene "Hidden by FM", le viste personali (eliminabili dopo conferma), "Choose columns…", "Save view…" e "Compact rows", che si ricorda tra un avvio e l'altro. "Choose columns…" apre nel cassetto l'elenco dei campi per gruppo, con una ricerca. "Player" resta sempre la prima colonna.

**Mappa.** Mostra tutti i giocatori per età e PA, con i risultati accesi. Trascinare un riquadro imposta i filtri di età e PA; un clic su un punto apre la scheda. Chi non ha età non compare, e la legenda dice quanti sono. Riga e giocatore selezionato sono gli stessi del tabellone.

**Scheda.** È quella del mockup con le correzioni del §4. Le linguette sono Attributes, Hidden, Contract (contratto, valore, prestito) e Positions (posizioni e piedi). "Copy name" copia il nome per la ricerca di FM. Se uno dei valori mostrati è `unconfirmed` c'è la nota in fondo; il tooltip di ogni valore ne dice la provenienza.

**Filtri.** È un cassetto che copre esattamente la scheda, mentre il tabellone si aggiorna dietro. Si chiude con Close, Done o Esc. Il campo delle posizioni si vede per intero anche a 720 px di altezza.

**Ctrl+K.** Accetta filtri scritti, nomi e ricerche salvate. La riga "Apply filter" mostra il numero **esatto** di giocatori che si otterranno. Gli errori di scrittura si vedono lì, con il suggerimento del motore.

**Ricerche salvate.** Stanno in un pannello che **parte sempre chiuso**; il pallino rosso conta i giocatori NEW. Si possono salvare, sostituire (dopo conferma) ed eliminare (dopo conferma).

**Stati da progettare tutti**

| Stato | Cosa si vede |
| --- | --- |
| Motore in avvio | struttura della schermata con righe segnaposto |
| Nessuna carriera | "Import save…" e "Watch folder…"; se trova una cartella di FM27 la propone |
| Nessun risultato | cosa allentare e "Reset all" |
| Un solo snapshot | nessun NEW: non c'è un save precedente con cui confrontare |
| Import fallito | il motivo e il nome del file; i dati di prima restano |
| Motore caduto | riparte da solo **una** volta e ripristina carriera, filtri e selezione; se cade ancora entro 30 s mostra l'errore, "Restart" e dove si trova il log |

**Movimento.** Fascia sulla scheda, riordino, passaggio Board/Map e numeri che scorrono, come nel mockup. Con "riduci animazioni" attivo nel sistema non si muove niente. Nessuna animazione continua: LIVE pulsa tre volte e si ferma.

**Lingua:** testi in inglese (D21), raccolti in un solo file per poterli tradurre.

## 8. Leggibilità e layout (difetti già trovati nel mockup)

Corretti nel mockup il 2026-11-30, tranne dove è scritto: l'app non deve riportarli.

| Difetto | Regola |
| --- | --- |
| "1 NEW" grigio su rosso, 2,27:1 | ogni testo almeno 4,5:1 (3:1 se grande) |
| "fIlters" e "RIght": Barlow semigrassetto perde i puntini a 13-14 px | Barlow 500-600 mai sotto i 15 px |
| Vista "Contract" tagliata fino a 1400 px, e a 1280 impossibile da cliccare | tutte le viste visibili per intero e cliccabili a ogni larghezza |
| Campo dei filtri tagliato a 720 px (portiere da cercare scorrendo) | si vede intero |
| Linguette della scheda sotto il bordo a 720 px | sempre visibili |
| Scritte piccolissime: nel mockup alcune sono ancora a 10-11 px (pallino delle ricerche salvate e tasti) | nell'app nessun testo sotto i 12 px |
| Radar rimpicciolito con testo a circa 9 px | cambia la disposizione, mai la dimensione del testo (almeno 13 px) |
| Cassetto più stretto della scheda | la copre esattamente |
| Ctrl+K ignorava il nome e non proponeva il migliore | il filtro applicato è quello scritto; i suggerimenti sono ordinati per PA |

## 9. Prestazioni

Misure del motore sul save reale (126.427 giocatori, 171 colonne compresi i campi calcolati), il 2026-11-30:

| Operazione | Misura |
| --- | --- |
| primo caricamento dello snapshot | 905 ms |
| ricerca senza filtri, poi | 21-34 ms |
| `pa>=100` (63.634 risultati) | 19-23 ms |
| `age<20 pa>=170` (27 risultati) | 1-2 ms |
| pagina da 100 righe | 7 KB, circa 1 ms |
| tutte le righe in JSON | 9 MB, 215 ms: **per questo si pagina** |
| punti della mappa | 329 KB, 4 ms |
| bit delle corrispondenze | 20 KB |

**Obiettivi per l'app, ancora da misurare:** tabellone utilizzabile entro 3 s dall'avvio da sviluppo; risultati visibili entro 100 ms dalla fine dell'attesa, con lo snapshot già caricato; scorrimento senza righe vuote visibili. `search.new` può costare un secondo caricamento, di circa 0,9 s: arriva dopo e non blocca niente.

## 10. Dipendenze nuove

Le installa l'utente. Verificate il 2026-11-30 **senza installare niente**. Si usano solo versioni pubblicate da almeno 14 giorni, anche per le dipendenze indirette (`--before=2026-11-16`). Risultato: 201 pacchetti compatibili tra loro e con Node 22.23.3, 0 vulnerabilità note, tutti dal registro ufficiale e con impronta di integrità. Su Linux e Windows nessuno ha script di installazione. Dalla versione 42 Electron **non** scarica più la sua app con `npm ci`: serve `npx install-electron --no`.

| Pacchetto | Perché serve |
| --- | --- |
| `electron` 45.3.2 | la finestra e l'app desktop |
| `electron-vite` 6.0.0, `vite` 8.3.8, `@vitejs/plugin-react` 6.3.0 | costruiscono main, preload e renderer con un comando |
| `react` e `react-dom` 19.3.1, `@types/react` e `@types/react-dom` 19.3.0, `@types/node` 22.20.5 | l'interfaccia e i tipi |
| `typescript` 7.0.2 | controllo dei tipi |
| `vitest` 5.1.0, `@testing-library/react` 16.3.3, `@testing-library/dom` 10.4.2, `jsdom` 31.0.1 | unit test |
| `@biomejs/biome` 2.6.8 | lint e formato in un solo strumento, come Ruff; non dipende dalla versione di TypeScript |
| `@fontsource/barlow` e `@fontsource/barlow-condensed` 5.3.0 (OFL-1.1) | i font dentro l'app |

**Non servono:** librerie di animazione (bastano CSS e Web Animations, come nel mockup), di grafici (mappa e radar sono già disegnati), di tabelle (il tabellone virtuale è già scritto), di gestione dello stato o per pilotare il browser (Node 22 sa già parlare con Electron). Lato Python **nessuna dipendenza nuova**.

La CI aggiunge Node e, in `app/`, i passi di lint, tipi, test e build, su Linux e Windows.

## 11. Test e verifica

**Automatici**

- **Python (pytest):** ogni metodo del protocollo su un `App` con dati sintetici. E anche: flusso vero come processo figlio; `print` estranei che non sporcano stdout; caratteri non ASCII; riga non valida; `stale_query`; un errore interno che non spegne il motore; chiusura di stdin; controllo della cartella e import con orologio finto. Con il marker `real_save`: la ricerca via motore dà gli stessi giocatori della CLI.
- **TypeScript (vitest):** client del motore (risposte fuori ordine, scartate, errori, riavvio), calcolo delle righe visibili, formattazione, geometria di radar e mappa, componenti principali con un motore finto.
- **Contratto:** esempi JSON condivisi, letti sia da pytest sia da vitest, così i due lati non possono divergere in silenzio.

**Controlli dell'interfaccia, nel repo** (S6). `npm run check:ui` apre l'app Electron **vera** e ripete i controlli del 2026-11-30: rotellina e righe vuote, riordino a lista scorsa, Ctrl+K, contrasto, puntini e dimensione minima del testo, viste e pannelli a ogni larghezza da 1280 a 1920, errori in console. Alla fine non deve restare aperto nessun processo.

- Di norma usa un save **sintetico** con due snapshot, l'unico modo per provare NEW oggi. Con `--real` usa quello vero, e gli screenshot vanno solo in `local/`.
- `--self-test` inserisce di proposito dei difetti noti e fallisce se i controlli **non** li trovano.
- Si lanciano a mano prima di ogni "fatto", non nella CI. Un controllo saltato si legge "saltato", mai "superato".

**A mano, prima di ogni "fatto" sull'interfaccia** (decisione dell'utente). I controlli automatici non la sostituiscono: gli screenshot vanno **aperti e guardati**. Claude prova l'app Electron vera con il save reale e manda gli screenshot all'utente. Gli screenshot con dati veri stanno solo in `local/`, mai nel repo.

1. Primo avvio senza finestra salvata; poi riavvio con la posizione ricordata.
2. 1280×720, 1366×768, 1440×900 e 1920×1080, più una scansione delle larghezze da 1280 a 1920.
3. **Ogni** pannello aperto a 1280×720: filtri (tutte le schede), ricerche salvate, Ctrl+K, menu della carriera, mappa, ogni vista e ogni linguetta della scheda.
4. **In movimento, non solo da fermo:** rotellina vera, tastiera, riordino a lista scorsa, cambio rapido di giocatore, animazioni fotografate a metà.
5. Contrasto, dimensione minima del testo, testi tagliati o sovrapposti, errori in console.
6. Save nuovo nella cartella seguita; import di un file rovinato; motore terminato a forza.

Se un punto non è stato provato, Claude lo scrive invece di dire "fatto". Su Windows la prova a mano la fa l'utente; fino ad allora resta "non verificata".

## 12. Fatto quando

1. Su Linux un solo comando apre l'app, che avvia il motore; chiudendola non resta nessun processo. Windows resta "non verificato" finché l'utente non lo prova.
2. Con il save reale l'app mostra tutti i giocatori entro i tempi del §9, misurati.
3. "Età < 22 e PA > 180" dà nell'app gli stessi giocatori della CLI.
4. Quando FM salva nella cartella seguita, i dati si aggiornano senza fare niente.
5. Nessun valore inventato: ogni riga del §4 è rispettata e i campi `unconfirmed` si riconoscono.
6. La verifica a mano del §11 è completa, con gli screenshot mandati all'utente, che approva.
7. La CI è verde su Linux e Windows, nessun file di gioco è tracciato e la wiki è aggiornata.

## 13. Scelte confermate dall'utente (2026-11-30)

| N. | Tema | Scelta |
| --- | --- | --- |
| S1 | NEW | corrisponde alla ricerca di adesso e non corrispondeva nello snapshot importato prima, per qualunque ricerca. Limite accettato: con un'età minima nei filtri, un giocatore può diventare NEW solo perché ha compiuto gli anni |
| S2 | Striscia del club | colore fisso calcolato da `club_uid`. Limite accettato: non è il colore vero |
| S3 | Parole libere | cercano nel nome o nel club in tutto il programma, anche da CLI. Parole vicine formano un testo solo. Una parola che è il nome di un campo o un suo alias dà errore, così un operatore dimenticato non diventa una ricerca a vuoto. Le virgolette la trasformano in testo: `"Pace"` trova chi si chiama Pace, e l'errore lo suggerisce |
| S4 | Viste | menu "More" con "Hidden by FM", viste personali e scelta delle colonne |
| S5 | Densità compatta | sì, con righe da 32 px |
| S6 | Controlli automatici dell'interfaccia | nel repo, da lanciare prima di ogni "fatto" |

## 14. Rischi

| Rischio | Cosa facciamo |
| --- | --- |
| `uid` non stabile tra save (V5): NEW sbagliati. Oggi nella carriera c'è **un solo snapshot**, quindi NEW non si può ancora provare sul vero | test su dati sintetici; verifica appena c'è un secondo save; calcolo in un solo punto del motore |
| Due linguaggi che divergono | esempi JSON condivisi (§11) e versione del protocollo |
| Le versioni di Electron, Vite e TypeScript non vanno d'accordo | si risolvono insieme senza conflitti (§10); che costruiscano davvero l'app si prova nel primo task dell'app |
| La cartella seguita contiene save di più carriere: finirebbero tutti nella stessa | si può seguire un solo save; la finestra di scelta lo spiega |
| Su Wayland non c'è uno schermo virtuale: i controlli potrebbero aprire una finestra visibile | si prova prima la modalità senza finestra di Electron; se non basta, i controlli lo dicono prima di aprirla |
| Barlow reso in modo diverso nella finestra vera o su Windows | regola dei 15 px, e controllo sull'app vera, non solo nel browser di prova |
| Windows non provato da Claude | la CI copre build e test; la prova a mano la fa l'utente |
| Impacchettare Python nell'installer | è in SP3d; in SP3c il comando che avvia il motore sta in un solo punto di `main` |
