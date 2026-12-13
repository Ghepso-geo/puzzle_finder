# Puzzle Finder

Applicazione web per cercare più in fretta i pezzi di un puzzle nelle zone di colore uniforme, dove il disegno non aiuta.

## Uso
1. Inserisci quanti pezzi hai per ogni categoria.
2. Tocca i lati dello spazio vuoto.
3. Prova le categorie nell'ordine proposto.
4. Premi **Trovato** quando un pezzo entra.

I dati restano nel browser del dispositivo. Non vengono sincronizzati.

## Calcolo
L'app ordina le categorie per probabilità di entrare per ogni secondo speso. I tempi di prova (1,9 secondi il primo tentativo, 1,1 per ogni rotazione in più, 12 di preparazione per categoria) derivano da misure reali e si trovano in `logic.js`.

Il pulsante **Aggiorna app** scarica l'ultima versione pubblicata su GitHub Pages. Dopo una modifica serve qualche minuto prima che il sito la renda disponibile. I dati salvati restano.

L'app considera ugualmente probabile ogni combinazione compatibile di pezzo e orientamento. La probabilità di un singolo pezzo cresce quindi con il numero dei suoi orientamenti compatibili. La quantità disponibile incide solo sulla probabilità dell'intero gruppo.

## Limiti
L'app riguarda i pezzi interni e non gestisce i lati piatti. Le sagome sono schematiche.
