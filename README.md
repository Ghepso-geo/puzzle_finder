# Puzzle Finder

Applicazione web per cercare più in fretta i pezzi di un puzzle nelle zone di colore uniforme, dove il disegno non aiuta.

## Uso
1. Inserisci quanti pezzi hai per ogni categoria.
2. Tocca i lati dello spazio vuoto.
3. Prova le categorie nell'ordine proposto.
4. Premi **Trovato** quando un pezzo entra.

I dati restano nel browser del dispositivo. Non vengono sincronizzati.

## Calcolo
L'app ordina i pezzi per probabilità di entrare per ogni secondo speso, con tempi di prova prefissati (3 secondi il primo tentativo, 2 per ogni rotazione in più).

L'app considera ugualmente probabile ogni combinazione compatibile di pezzo e orientamento. La probabilità di un singolo pezzo cresce quindi con il numero dei suoi orientamenti compatibili. La quantità disponibile incide solo sulla probabilità dell'intero gruppo.

## Limiti
L'app riguarda i pezzi interni e non gestisce i lati piatti. Le sagome sono schematiche.
