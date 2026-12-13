const KEY = "puzzle-finder-v2", OLD = "puzzle-finder-v1";
const $ = id => document.getElementById(id);
const zeros = () => Array(6).fill(0);
const newGroup = name => ({ name, counts: zeros(), found: 0 });
let undo = [];
let state = load();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.groups && s.groups[s.current]) return s;
  } catch (_) {}
  const s = { current: 0, sides: ["","","",""], groups: [newGroup("Sezione 1")] };
  try { // recupera i contatori della prima versione
    const o = JSON.parse(localStorage.getItem(OLD));
    if (o) o.counts.forEach((n, i) => s.groups[0].counts[i] = n);
  } catch (_) {}
  return s;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
function change(fn) {
  undo.push(JSON.stringify(state)); if (undo.length > 50) undo.shift();
  fn(); save(); render();
}
const group = () => state.groups[state.current];
const counts = () => group().counts;
// Profilo con curve: linguetta tonda con collo stretto.
function path(p, w, h) {
  const c = [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]], k = Math.min(w,h);
  let d = `M${c[0]}`;
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i+1)%4], len = Math.hypot(b[0]-a[0], b[1]-a[1]);
    const t = [(b[0]-a[0])/len, (b[1]-a[1])/len], n = [t[1], -t[0]];
    const s = p[i] === "M" ? 1 : p[i] === "F" ? -1 : 0;
    const at = (u, v) => [0,1].map(j => (a[j] + t[j]*(len/2 + u*k) + n[j]*v*k*s).toFixed(1)).join(",");
    if (s) d += ` L${at(-.11,0)} C${at(-.06,.04)} ${at(-.09,.07)} ${at(-.13,.11)}`
      + ` C${at(-.19,.21)} ${at(-.09,.27)} ${at(0,.27)} C${at(.09,.27)} ${at(.19,.21)} ${at(.13,.11)}`
      + ` C${at(.09,.07)} ${at(.06,.04)} ${at(.11,0)}`;
    d += ` L${b}`;
  }
  return d + "Z";
}
const icon = (p, cls = "") =>
  `<svg class="piece ${cls}" viewBox="-55 -55 110 110" aria-hidden="true"><path d="${path(p,60,60)}"/></svg>`;
const NAMES = { FFFF:"4 femmine", MFFF:"1 maschio", MMFF:"2 maschi vicini", MFMF:"2 maschi opposti", MMMF:"3 maschi", MMMM:"4 maschi" };
const label = type => NAMES[type];
// Arrotonda sempre per eccesso.
function fmt(sec) {
  sec = Math.ceil(sec);
  if (sec < 60) return `${sec} s`;
  const min = Math.ceil(sec / 60);
  if (sec < 600) return sec % 60 ? `${Math.floor(sec/60)} min ${sec % 60} s` : `${min} min`;
  if (min < 60) return `${min} min`;
  return `${Math.floor(min/60)} h ${min % 60} min`;
}
const hist = () => group().kHist = group().kHist || [0,0,0,0];
const num = x => (x*100).toFixed(1).replace(".", ",") + "%";

function render() {
  const g = group(), names = ["Alto","Destra","Basso","Sinistra"];
  $("group").innerHTML = state.groups.map((x,i) => `<option value="${i}">${x.name.replace(/[<&"]/g,"")}</option>`).join("");
  $("group").value = state.current;
  $("undo").disabled = !undo.length;

  $("targetPath").setAttribute("d", path(state.sides.map(x => x || "*").join(""), 102, 102));
  document.querySelectorAll("[data-side]").forEach(b => {
    const v = state.sides[b.dataset.side];
    b.dataset.value = v;
    b.innerHTML = `<small>${names[b.dataset.side]}</small><b>${v === "M" ? "Maschio" : v === "F" ? "Femmina" : "Libero"}</b>`;
  });

  $("inventory").innerHTML = TYPES.map((t,i) => `
    <article class="card">${icon(t)}<div class="name">${label(t)}</div>
      <div class="counter">
        <button data-i="${i}" data-d="-1" aria-label="Togli" ${counts()[i] ? "" : "disabled"}>−</button>
        <input data-i="${i}" type="number" min="0" inputmode="numeric" value="${counts()[i]}" aria-label="${label(t)}">
        <button data-i="${i}" data-d="1" aria-label="Aggiungi">+</button>
      </div></article>`).join("");
  const total = TYPES.reduce((s,_,i) => s + counts()[i], 0);
  $("total").textContent = `${total} pezzi rimasti · ${g.found} trovati`;

  const rows = rank(counts(), state.sides);
  const cand = rows.reduce((s,r) => s + r.count, 0);
  $("summary").innerHTML = rows.length
    ? `<b>Tempo medio per trovarlo: circa ${fmt(expectedTime(rows))}</b> (al massimo ${fmt(worstTime(rows))}) · ${cand} candidati su ${total} pezzi`
    : "";
  $("sectionTime").textContent = total
    ? `Per completare questa sezione servono circa ${fmt(sectionTime(counts(), hist()))} (${total} pezzi, ${hist().reduce((a,b)=>a+b,0) >= 5 ? "in base ai tuoi spazi più frequenti" : "ipotizzando spazi con 2 lati vincolati"}).`
    : "";
  $("results").innerHTML = rows.length ? rows.map((r,n) => `
    <article class="result">
      <span class="rank">${n+1}</span>
      <div class="info"><div class="name">${label(r.type)}</div>
        <div class="turns">${r.pl.map(p => icon(p,"small")).join("")}</div>
        <div class="meta">${r.count} pezzi · ${r.m} ${r.m === 1 ? "rotazione da provare" : "rotazioni da provare"} · ${num(r.each)} a pezzo · ${num(r.share)} la categoria</div>
        <div class="meta time">⏱ circa ${fmt(r.block)} per provarli tutti</div></div>
      <button class="found" data-found="${r.i}">Trovato</button>
    </article>`).join("")
    : `<p class="empty">${total ? "Nessun pezzo disponibile è compatibile. Controlla i lati o l'inventario." : "Inserisci le quantità dei pezzi nella sezione in basso."}</p>`;
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.side !== undefined) change(() => {
    const v = state.sides[d.side];
    state.sides[d.side] = v === "" ? "M" : v === "M" ? "F" : "";
  });
  else if (d.d) change(() => counts()[d.i] = Math.max(0, counts()[d.i] + +d.d));
  else if (d.found !== undefined) change(() => {
    const k = state.sides.filter(Boolean).length;
    if (k) hist()[k-1]++;
    counts()[d.found]--; group().found++; state.sides = ["","","",""];
  });
  else if (b.id === "clear") change(() => state.sides = ["","","",""]);
  else if (b.id === "undo" && undo.length) { state = JSON.parse(undo.pop()); save(); render(); }
  else if (b.id === "add") {
    const name = prompt("Nome della nuova sezione", `Sezione ${state.groups.length+1}`);
    if (name) change(() => { state.groups.push(newGroup(name)); state.current = state.groups.length-1; });
  }
  else if (b.id === "remove" && state.groups.length > 1 && confirm(`Elimino "${group().name}"?`))
    change(() => { state.groups.splice(state.current,1); state.current = 0; });
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "group") change(() => state.current = +t.value);
  else if (t.dataset.i !== undefined) change(() => counts()[t.dataset.i] = Math.max(0, Math.floor(+t.value || 0)));
});
render();

$("refresh").addEventListener("click", async () => {
  const b = $("refresh"); b.disabled = true; b.textContent = "Aggiorno…";
  // Scarica di nuovo i file dal sito saltando la cache del browser. I dati salvati non vengono toccati.
  try { await Promise.all(["./","index.html","style.css","app.js","logic.js"].map(u => fetch(u, { cache: "reload" }))); } catch (_) {}
  location.reload();
});
