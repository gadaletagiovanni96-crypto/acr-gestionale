# Gestionale ACR · Parrocchia Sant'Achille, Molfetta

Web app per la gestione degli iscritti. Stack: **Express + MongoDB (Mongoose)** per il server, **React (Vite)** per il client.

## Requisiti
- Node.js 18 o superiore
- MongoDB in esecuzione (locale oppure Atlas)

## Avvio in sviluppo
```bash
# 1. server
cd server
cp .env.example .env      # modifica JWT_SECRET, MONGODB_URI e le credenziali admin
npm install
npm run dev               # http://localhost:4000

# 2. client (altro terminale)
cd client
npm install
npm run dev               # http://localhost:5173
```
Al primo avvio il server crea l'account **admin** con le credenziali presenti in `.env`
(`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Accedi come Admin, crea gli educatori dalla pagina *Account*
e i gruppi dalla pagina *Gruppi*.

## Produzione (un solo servizio)
```bash
cd client && npm install && npm run build
cd ../server && npm install && npm start   # serve API e frontend dalla porta 4000
```

## Pubblicazione su Render con schermata di caricamento (consigliata)
Sul piano gratuito il server si mette in pausa e per riaccendersi impiega fino a un minuto, mostrando una pagina nera di Render.
Per mostrare invece il logo e la scritta «Caricamento del server…», la pagina del gestionale va pubblicata a parte come **Static Site** (gratuito, non va mai in pausa):

1. Su Render: **New → Static Site**, stesso repository, branch `main`.
2. **Root Directory:** `client` · **Build Command:** `npm install && npm run build` · **Publish Directory:** `dist`.
3. **Environment:** `VITE_API_URL` = indirizzo del server (es. `https://acrsachille-gestionale.onrender.com`).
4. Dopo la creazione, in **Redirects/Rewrites** aggiungere: Source `/*` · Destination `/index.html` · Action **Rewrite**.
5. Usare il nuovo indirizzo dello Static Site. Il servizio del server resta com'è.

Senza `VITE_API_URL` la pagina parla con il server dello stesso indirizzo, come prima.

## Come funziona
- **Login**: scelta del tipo di account (Educatore / Admin); il server verifica che coincida con quello dell'utente.
- **Educatori**: registrano nuove iscrizioni, consultano l'elenco, collegano i fratelli e possono modificare tutti i dati e le iscrizioni di qualsiasi ragazzo.
- **Admin**: può eliminare iscrizioni, creare gruppi (nome + educatori) e gestire gli account.
- **Parroco**: vede *Ragazzi*, *Nuova iscrizione* (anche quando le iscrizioni sono chiuse), *Gruppi*, *Educatori & Account* e *Contabilità*.
  - Nella pagina Ragazzi non vede il tesseramento né i ragazzi *Non iscritti*. Filtri: Tutti / Iscritti / Da completare e Tutti / Con fratelli / Senza fratelli (una scelta per riga), gruppi come l'admin (senza i trasferiti) e ricerca. I filtri restano quando si torna all'elenco.
  - PDF ed Excel sono quelli dell'admin (anche PDF con fratelli, colonna Tesserato e trasferiti), ma nel PDF non compaiono i non iscritti.
  - Nella scheda del ragazzo non vede il tesseramento e non ha il pulsante *Non si iscrive*; può eliminare l'iscrizione.
  - Crea, modifica ed elimina gruppi. Crea, modifica ed elimina solo account di educatori; può cambiare i propri dati ma non il proprio tipo di account. Solo l'admin crea parroci o admin.
- **Nuovo anno** (solo admin): archivia quota e data di versamento nello storico di ogni ragazzo («Anni precedenti»), registra la chiusura (anno, iscritti, totale incassato) e azzera le iscrizioni. Anagrafica, gruppi e fratelli non cambiano. L'operazione non è annullabile.
- **Passaggio di gruppo** (solo admin, pagina *Nuovo anno*): per ogni gruppo scegli il gruppo di destinazione di tutti i suoi ragazzi. Più passaggi insieme (II → III, III → IV) non si sovrappongono.
- **Trasferimenti**: dalla scheda, un educatore o l'admin scrive il nome della parrocchia e preme *Trasferisci*. Il ragazzo esce dagli elenchi e compare solo agli admin nella sezione *Trasferiti in altre parrocchie*, dove l'admin può anche riportarlo in parrocchia.
- **PDF**: il pulsante *Scarica PDF* nella pagina Ragazzi crea l'elenco, A4 orizzontale, un gruppo per pagina con nome del gruppo ed educatori, cognome, nome, data e luogo di nascita, via e telefono del genitore, rispettando i filtri attivi.
- Nei menu dei gruppi compaiono i nomi degli educatori, ad es. «III elementare - Giovanni e Giorgia».
- **Stato dell'iscrizione** (tre valori, anche nell'Excel):
  - *Iscritto*: quota versata maggiore di zero (con data del versamento).
  - *Da completare*: non ha ancora versato la quota, ma la verserà.
  - *Non iscritto*: non vuole iscriversi (pulsante *Non si iscrive* nella scheda, annullabile). Alla chiusura dell'anno resta *Non iscritto*; se versa la quota torna *Iscritto*.
- **Filtri** della pagina Ragazzi: Tutti / Iscritti / Da completare / Non iscritti · Tutti / Tesserati / Non tesserati (solo admin) · Tutti / Con fratelli / Senza fratelli · gruppi. In ogni riga si possono accendere più scelte insieme (es. *Da completare* + *Non iscritti*, oppure due gruppi). PDF ed Excel rispettano i filtri.
- **Gruppi fuori dal totale**: nella modifica del gruppo, la casella *Conta i ragazzi di questo gruppo nel totale* (attiva di base). Se è spenta, i suoi ragazzi non entrano nei totali in cima alla pagina Ragazzi né nella riga *Totale* del riepilogo Excel.
- **Trasferimento o «Non si iscrive» con fratelli**: se il ragazzo ha fratelli collegati, dopo la conferma viene chiesto se scollegarlo dalla famiglia.
- **Contabilità tessere** (solo admin, sottomenu di *Tesseramento*): una scheda per gruppo con i pulsanti − / + per le tessere pagate ai maggiori (tre prezzi, 16 €, 9,60 € e 25,60 €; la terza conta 2 tessere), le tessere pagate ad altri settori con i cognomi, le richieste e le mancanti. I prezzi si cambiano cliccandoci sopra. In cima i totali: raccolto in €, tessere pagate, tessere da chiedere (pagate + mancanti), richieste, mancanti e la *Situazione parenti* (tessere pagate ad altri settori e coppie di fratelli, cioè le tessere da 25,60 € più quelle da 9,60 €). *Scarica Excel* crea il prospetto con le stesse formule del foglio originale; *Azzera* svuota i numeri (i prezzi restano).
- **Fratelli**: i ragazzi collegati condividono un `familyId`; collegare due famiglie diverse le unisce.
