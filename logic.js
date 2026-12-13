// Logica pura. Un pezzo è una stringa di 4 lati [alto, destra, basso, sinistra], M o F.
const TYPES = ["FFFF","MFFF","MMFF","MFMF","MMMF","MMMM"];
const turn = (p, n) => p.slice(n) + p.slice(0, n);
// Tutti gli orientamenti fisici, anche quelli che hanno lo stesso profilo schematico.
function placements(type, req) {
  return [0,1,2,3].map(n => turn(type, n)).filter(p => req.every((r, i) => !r || p[i] === r));
}
// Ipotesi: ogni coppia (pezzo, orientamento) compatibile è ugualmente probabile.
function rank(counts, req) {
  const rows = TYPES.map((type, i) => {
    const pl = placements(type, req);
    return { type, i, count: counts[i] || 0, pl, m: pl.length };
  }).filter(r => r.m && r.count);
  const weight = rows.reduce((s, r) => s + r.count * r.m, 0);
  rows.forEach(r => { r.share = r.count * r.m / weight; r.each = r.m / weight; });
  return rows.sort((a, b) => b.m - a.m || b.count - a.count);
}
if (typeof module !== "undefined") module.exports = { TYPES, turn, placements, rank };
