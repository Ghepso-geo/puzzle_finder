// Logica pura. Un pezzo è una stringa di 4 lati [alto, destra, basso, sinistra], M o F.
const TYPES = ["FFFF","MFFF","MMFF","MFMF","MMMF","MMMM"];
// Tempi in secondi, ricavati da 14 prove reali (regressione) e arrotondati per eccesso:
// first = primo tentativo su un pezzo, extra = ogni rotazione in più, setup = preparazione di una categoria.
// Non sono mostrati né modificabili dall'utente.
const TIMES = { first: 1.9, extra: 1.1, setup: 12 };
const turn = (p, n) => p.slice(n) + p.slice(0, n);
// Tutte e quattro le rotazioni che rispettano i vincoli, ripetizioni comprese.
function placements(type, req) {
  return [0,1,2,3].map(n => turn(type, n)).filter(p => req.every((r, i) => !r || p[i] === r));
}
// Probabilità: ogni rotazione compatibile di ogni pezzo è ugualmente probabile (un pezzo vale m).
// Costo: ogni rotazione compatibile è un tentativo, più la preparazione della categoria.
// Ordine: categorie provate per intero, in ordine di probabilità per secondo speso (regola p/c).
function rank(counts, req, times = TIMES) {
  const rows = TYPES.map((type, i) => {
    const pl = placements(type, req);
    return { type, i, count: counts[i] || 0, pl, m: pl.length };
  }).filter(r => r.m && r.count > 0);
  const weight = rows.reduce((s, r) => s + r.count * r.m, 0);
  rows.forEach(r => {
    r.each = r.m / weight;                            // probabilità di un singolo pezzo
    r.share = r.each * r.count;                       // probabilità dell'intera categoria
    r.cost = times.first + (r.m - 1) * times.extra;   // secondi per provare un pezzo
    r.block = times.setup + r.count * r.cost;         // secondi per provare tutta la categoria
    r.eff = r.share / r.block;
  });
  return rows.sort((a, b) => b.eff - a.eff || b.count - a.count);
}
// Secondi attesi per trovare il pezzo seguendo l'ordine dato.
function expectedTime(rows, times = TIMES) {
  let done = 0, e = 0;
  rows.forEach(r => {
    e += r.share * (done + times.setup) + r.each * r.cost * r.count * (r.count + 1) / 2;
    done += r.block;
  });
  return e;
}
// Secondi nel caso peggiore: il pezzo è nell'ultima categoria e per ultimo.
const worstTime = rows => rows.reduce((s, r) => s + r.block, 0);
const byGroupProbability = rows => [...rows].sort((a, b) => b.share - a.share);

// Tutti i possibili spazi con k lati vincolati (k = 1..4).
const PATTERNS = [[], [], [], [], []];
for (let mask = 1; mask < 16; mask++) {
  const sides = [0,1,2,3].filter(i => mask >> i & 1), k = sides.length;
  for (let bits = 0; bits < 1 << k; bits++) {
    const req = ["","","",""];
    sides.forEach((s, j) => req[s] = bits >> j & 1 ? "M" : "F");
    PATTERNS[k].push(req);
  }
}
// Tempo medio per trovare un pezzo in uno spazio "tipico". hist[k-1] = quante volte hai
// trovato un pezzo con k lati vincolati. Senza storico si ipotizzano spazi con 2 lati vincolati.
function typicalTime(counts, hist = [0,0,0,0], times = TIMES) {
  const total = hist.reduce((a, b) => a + b, 0);
  const w = total >= 5 ? hist : [0, 1, 0, 0];
  let sum = 0, wsum = 0;
  w.forEach((wk, j) => {
    if (!wk) return;
    const ts = PATTERNS[j + 1].map(req => rank(counts, req, times)).filter(r => r.length).map(r => expectedTime(r, times));
    if (ts.length) { sum += wk * ts.reduce((a, b) => a + b, 0) / ts.length; wsum += wk; }
  });
  return wsum ? sum / wsum : 0;
}
// Tempo per completare la sezione: ogni pezzo trovato riduce l'inventario, quindi i tempi calano.
function sectionTime(counts, hist, times = TIMES) {
  const n = counts.reduce((a, b) => a + b, 0);
  if (!n) return 0;
  const steps = Math.min(n, 30);
  let sum = 0;
  for (let s = 0; s < steps; s++) {
    const f = (n * (s + 0.5) / steps) / n;
    sum += typicalTime(counts.map(c => c * f), hist, times);
  }
  return sum * n / steps;
}
if (typeof module !== "undefined") module.exports = { TYPES, TIMES, turn, placements, rank, expectedTime, worstTime, byGroupProbability, typicalTime, sectionTime };
