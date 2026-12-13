// Logica pura. Un pezzo è una stringa di 4 lati [alto, destra, basso, sinistra], M o F.
const TYPES = ["FFFF","MFFF","MMFF","MFMF","MMMF","MMMM"];
const turn = (p, n) => p.slice(n) + p.slice(0, n);
// Tutte e quattro le rotazioni che rispettano i vincoli, ripetizioni comprese.
function placements(type, req) {
  return [0,1,2,3].map(n => turn(type, n)).filter(p => req.every((r, i) => !r || p[i] === r));
}
// Probabilità: ogni rotazione compatibile di ogni pezzo è ugualmente probabile, quindi un pezzo vale m
// (le rotazioni compatibili, ripetizioni comprese). Costo: si prova ogni rotazione compatibile (m), perché le linguette reali non sono mai identiche.
// Ordine: massima probabilità per secondo speso (regola p/c, ottimale per ricerche in sequenza).
function rank(counts, req, times = { first: 3, extra: 2 }) {
  const rows = TYPES.map((type, i) => {
    const pl = placements(type, req);
    return { type, i, count: counts[i] || 0, pl, m: pl.length };
  }).filter(r => r.m && r.count);
  const weight = rows.reduce((s, r) => s + r.count * r.m, 0);
  rows.forEach(r => {
    r.each = r.m / weight;                       // probabilità di un singolo pezzo
    r.share = r.each * r.count;                  // probabilità dell'intera categoria
    r.cost = times.first + (r.m - 1) * times.extra; // secondi per provarlo in tutte le rotazioni compatibili
    r.eff = r.each / r.cost;
  });
  return rows.sort((a, b) => b.eff - a.eff || b.count - a.count);
}
// Secondi attesi per trovare il pezzo seguendo l'ordine dato.
function expectedTime(rows) {
  let done = 0, e = 0;
  rows.forEach(r => {
    e += r.share * done + r.each * r.cost * r.count * (r.count + 1) / 2;
    done += r.count * r.cost;
  });
  return e;
}
const byGroupProbability = rows => [...rows].sort((a, b) => b.share - a.share);
if (typeof module !== "undefined") module.exports = { TYPES, turn, placements, rank, expectedTime, byGroupProbability };
