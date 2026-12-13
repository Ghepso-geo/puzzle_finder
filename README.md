# Puzzle Finder

Piccola applicazione web statica per aiutare a cercare i pezzi mancanti di un puzzle in base alla geometria degli incastri e all'inventario residuo.

## Avvio rapido

Non serve installare nulla.

1. Scarica o clona questa cartella.
2. Apri `index.html` con un browser.
3. Usa il selettore dei lati e aggiorna le quantità.

I dati vengono salvati automaticamente nel `localStorage` del browser/dispositivo. Se cancelli i dati del browser o cambi dispositivo, i contatori non vengono trasferiti automaticamente.

## Pubblicazione su GitHub Pages

1. Accedi a GitHub e crea un nuovo repository, ad esempio `puzzle-finder`.
2. Scegli **Public** (oppure Private se il tuo account consente GitHub Pages per repository privati).
3. Nella pagina del repository scegli **Add file → Upload files**.
4. Trascina dentro tutti i file di questa cartella (`index.html`, `style.css`, `app.js`, `README.md`).
5. Premi **Commit changes**.
6. Vai in **Settings → Pages**.
7. In **Build and deployment**, seleziona **Deploy from a branch**.
8. Seleziona branch `main` e cartella `/ (root)`, poi premi **Save**.
9. Dopo qualche minuto GitHub mostrerà il link pubblico della tua applicazione nella stessa sezione Pages.

Non devi compilare o installare nulla: è un sito statico.

## Come funziona la classificazione

Le sei categorie rappresentano le sei disposizioni di quattro lati maschio/femmina a meno di rotazione:

- `FFFF`: quattro femmine
- `MFFF`: un maschio
- `MMFF`: due maschi adiacenti
- `MFMF`: due maschi opposti
- `MMMF`: tre maschi
- `MMMM`: quattro maschi

Le rotazioni di 90°, 180° e 270° sono considerate automaticamente.

## Limiti da conoscere

- Le sagome sono illustrazioni schematiche dei profili maschio/femmina, non misure esatte della fustella Clementoni.
- Il programma presume pezzi interni con quattro lati sagomati. I pezzi di bordo con lati piatti non sono inclusi nella classificazione.
- L'applicazione ordina le categorie compatibili in base al numero di pezzi censiti. La percentuale mostrata è la quota di ciascuna categoria sul totale delle categorie compatibili: non è una probabilità calibrata che un singolo pezzo sia quello corretto.
- Il conteggio presuppone che i pezzi di una categoria siano equivalenti a meno di rotazione. Differenze specifiche di fustella, tolleranze e deformazioni non sono modellate.

## File

- `index.html`: struttura della pagina
- `style.css`: grafica responsive
- `app.js`: classificazione, rotazioni, compatibilità, inventario e salvataggio locale
