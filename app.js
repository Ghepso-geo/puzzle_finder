// Puzzle Finder — applicazione statica, senza framework o installazione.
const STORAGE_KEY = "puzzle-finder-v1";
const SIDES = ["Alto", "Destra", "Basso", "Sinistra"];
const CATEGORIES = [
  { id: "ffff", name: "4 femmine", pattern: "FFFF", description: "Quattro incavi" },
  { id: "mfff", name: "1 maschio", pattern: "MFFF", description: "Una linguetta, tre incavi" },
  { id: "mmff-adj", name: "2 maschi adiacenti", pattern: "MMFF", description: "Due linguette vicine" },
  { id: "mfmf", name: "2 maschi opposti", pattern: "MFMF", description: "Due linguette opposte" },
  { id: "mmmf", name: "3 maschi", pattern: "MMMF", description: "Tre linguette, un incavo" },
  { id: "mmmm", name: "4 maschi", pattern: "MMMM", description: "Quattro linguette" }
];

const defaultState = () => ({ sides: ["", "", "", ""], counts: [0,0,0,0,0,0] });
let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.sides) && Array.isArray(saved.counts)) {
      return {
        sides: Array.from({length:4}, (_,i) => ["","M","F"].includes(saved.sides[i]) ? saved.sides[i] : ""),
        counts: CATEGORIES.map((_,i) => Math.max(0, Math.floor(Number(saved.counts[i]) || 0)))
      };
    }
  } catch (_) {}
  return defaultState();
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
}
function rotate(pattern) { return pattern.slice(1) + pattern[0]; }
function uniqueRotations(pattern) {
  const values = [];
  let p = pattern;
  for (let i=0; i<4; i++) { if (!values.includes(p)) values.push(p); p = rotate(p); }
  return values;
}
function compatibleOrientations(pattern, requirements) {
  return uniqueRotations(pattern).filter(orientation =>
    requirements.every((required, side) => !required || orientation[side] === required)
  );
}

// Disegna veri profili da puzzle: linguetta sporgente (M), incavo (F), lato piatto (*).
// Le forme sono volutamente stilizzate ma il bordo è continuo, non usa pallini/simboli.
function piecePath(pattern, cx=50, cy=50, half=34, tab=13, neck=8) {
  const sides = pattern.split("");
  const points = [];
  const add = (x,y) => points.push([x,y]);
  const top = (kind) => {
    if (kind === "M") {
      add(cx-half,cy-half); add(cx-neck,cy-half);
      add(cx-neck,cy-half-tab*.38); add(cx-neck*.65,cy-half-tab*.72);
      add(cx-neck*.35,cy-half-tab); add(cx+neck*.35,cy-half-tab);
      add(cx+neck*.65,cy-half-tab*.72); add(cx+neck,cy-half-tab*.38);
      add(cx+neck,cy-half); add(cx+half,cy-half);
    } else if (kind === "F") {
      add(cx-half,cy-half); add(cx-neck,cy-half);
      add(cx-neck,cy-half+tab*.38); add(cx-neck*.65,cy-half+tab*.72);
      add(cx-neck*.35,cy-half+tab); add(cx+neck*.35,cy-half+tab);
      add(cx+neck*.65,cy-half+tab*.72); add(cx+neck,cy-half+tab*.38);
      add(cx+neck,cy-half); add(cx+half,cy-half);
    } else { add(cx-half,cy-half); add(cx+half,cy-half); }
  };
  const right = (kind) => {
    if (kind === "M") {
      add(cx+half,cy-half); add(cx+half,cy-neck); add(cx+half+tab*.38,cy-neck);
      add(cx+half+tab*.72,cy-neck*.65); add(cx+half+tab,cy-neck*.35);
      add(cx+half+tab,cy+neck*.35); add(cx+half+tab*.72,cy+neck*.65);
      add(cx+half+tab*.38,cy+neck); add(cx+half,cy+neck); add(cx+half,cy+half);
    } else if (kind === "F") {
      add(cx+half,cy-half); add(cx+half,cy-neck); add(cx+half-tab*.38,cy-neck);
      add(cx+half-tab*.72,cy-neck*.65); add(cx+half-tab,cy-neck*.35);
      add(cx+half-tab,cy+neck*.35); add(cx+half-tab*.72,cy+neck*.65);
      add(cx+half-tab*.38,cy+neck); add(cx+half,cy+neck); add(cx+half,cy+half);
    } else { add(cx+half,cy-half); add(cx+half,cy+half); }
  };
  const bottom = (kind) => {
    if (kind === "M") {
      add(cx+half,cy+half); add(cx+neck,cy+half); add(cx+neck,cy+half+tab*.38);
      add(cx+neck*.65,cy+half+tab*.72); add(cx+neck*.35,cy+half+tab);
      add(cx-neck*.35,cy+half+tab); add(cx-neck*.65,cy+half+tab*.72);
      add(cx-neck,cy+half+tab*.38); add(cx-neck,cy+half); add(cx-half,cy+half);
    } else if (kind === "F") {
      add(cx+half,cy+half); add(cx+neck,cy+half); add(cx+neck,cy+half-tab*.38);
      add(cx+neck*.65,cy+half-tab*.72); add(cx+neck*.35,cy+half-tab);
      add(cx-neck*.35,cy+half-tab); add(cx-neck*.65,cy+half-tab*.72);
      add(cx-neck,cy+half-tab*.38); add(cx-neck,cy+half); add(cx-half,cy+half);
    } else { add(cx+half,cy+half); add(cx-half,cy+half); }
  };
  const left = (kind) => {
    if (kind === "M") {
      add(cx-half,cy+half); add(cx-half,cy+neck); add(cx-half-tab*.38,cy+neck);
      add(cx-half-tab*.72,cy+neck*.65); add(cx-half-tab,cy+neck*.35);
      add(cx-half-tab,cy-neck*.35); add(cx-half-tab*.72,cy-neck*.65);
      add(cx-half-tab*.38,cy-neck); add(cx-half,cy-neck); add(cx-half,cy-half);
    } else if (kind === "F") {
      add(cx-half,cy+half); add(cx-half,cy+neck); add(cx-half+tab*.38,cy+neck);
      add(cx-half+tab*.72,cy+neck*.65); add(cx-half+tab,cy+neck*.35);
      add(cx-half+tab,cy-neck*.35); add(cx-half+tab*.72,cy-neck*.65);
      add(cx-half+tab*.38,cy-neck); add(cx-half,cy-neck); add(cx-half,cy-half);
    } else { add(cx-half,cy+half); add(cx-half,cy-half); }
  };
  top(sides[0]); right(sides[1]); bottom(sides[2]); left(sides[3]);
  return "M " + points.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z";
}

function renderTarget() {
  const target = document.getElementById("targetPath");
  // Lo spazio è il negativo del pezzo cercato: il tipo di incastro richiesto
  // è quello complementare al bordo del pezzo già montato. In questa UI si
  // inserisce direttamente il tipo richiesto sul pezzo da trovare.
  const path = piecePath(state.sides.map(x => x || "*").join(""), 110, 110, 62, 22, 14);
  target.setAttribute("d", path);
  state.sides.forEach((value, i) => {
    const button = document.querySelector(`[data-side="${i}"]`);
    const label = document.getElementById(`sideLabel${i}`);
    button.dataset.value = value;
    label.textContent = value === "M" ? "Maschio richiesto" : value === "F" ? "Femmina richiesta" : "Libero";
  });
}
function renderPieceIcon(pattern) {
  const path = piecePath(pattern, 50, 50, 29, 12, 8);
  return `<svg class="piece-icon" viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" fill="#e8d2a9" stroke="#876b43" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
}
function renderInventory() {
  const container = document.getElementById("inventory");
  container.innerHTML = CATEGORIES.map((category, i) => `
    <article class="inventory-card">
      ${renderPieceIcon(category.pattern)}
      <div><div class="piece-name">${category.name}</div><div class="piece-code">${category.pattern.split("").join(" · ")}</div></div>
      <div class="counter">
        <button type="button" data-count="${i}" data-delta="-1" aria-label="Diminuisci ${category.name}" ${state.counts[i] === 0 ? "disabled" : ""}>−</button>
        <input type="number" min="0" step="1" inputmode="numeric" value="${state.counts[i]}" data-input="${i}" aria-label="Quantità ${category.name}">
        <button type="button" data-count="${i}" data-delta="1" aria-label="Aumenta ${category.name}">+</button>
      </div>
    </article>
  `).join("");
  document.getElementById("inventoryTotal").textContent = `${state.counts.reduce((a,b)=>a+b,0)} pezzi`;
}
function renderResults() {
  const resultsEl = document.getElementById("results");
  if (state.sides.every(v => !v)) {
    resultsEl.innerHTML = `<div class="empty-state">Seleziona almeno un lato per iniziare. Poi inserisci le quantità disponibili per ottenere la graduatoria.</div>`;
    return;
  }
  const compatible = CATEGORIES.map((category, i) => {
    const orientations = compatibleOrientations(category.pattern, state.sides);
    return { ...category, count: state.counts[i], orientations };
  }).filter(item => item.count > 0 && item.orientations.length > 0)
    .sort((a,b) => b.count - a.count || b.orientations.length - a.orientations.length);
  if (!compatible.length) {
    resultsEl.innerHTML = `<div class="empty-state">Nessuna categoria disponibile è compatibile con i vincoli selezionati. Controlla i lati o aggiorna l'inventario.</div>`;
    return;
  }
  const totalCompatible = compatible.reduce((sum, item) => sum + item.count, 0);
  resultsEl.innerHTML = compatible.map((item, index) => {
    const share = item.count / totalCompatible * 100;
    return `<article class="result-card">
      <div class="result-top"><div class="result-title"><span class="rank">${index+1}</span>${item.name}</div><span class="share">${share.toFixed(1).replace(".", ",")}%</span></div>
      <div class="result-meta"><span>${item.count} pezzi disponibili</span><span>${item.orientations.length} orientamenti compatibili</span></div>
      <div class="bar"><span style="width:${share}%"></span></div>
    </article>`;
  }).join("");
}
function render() { renderTarget(); renderInventory(); renderResults(); }

document.querySelectorAll(".side-control").forEach(button => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.side);
    const current = state.sides[index];
    state.sides[index] = current === "" ? "M" : current === "M" ? "F" : "";
    saveState(); render();
  });
});
document.getElementById("clearSides").addEventListener("click", () => {
  state.sides = ["","","",""]; saveState(); render();
});
document.getElementById("inventory").addEventListener("click", event => {
  const button = event.target.closest("button[data-count]");
  if (!button) return;
  const index = Number(button.dataset.count);
  const delta = Number(button.dataset.delta);
  state.counts[index] = Math.max(0, state.counts[index] + delta);
  saveState(); render();
});
// L'utente può digitare direttamente quantità grandi (es. 100) senza
// dover premere ripetutamente il pulsante +. Aggiorniamo i risultati
// mentre scrive, senza ridisegnare il campo e perdere il cursore.
document.getElementById("inventory").addEventListener("input", event => {
  const input = event.target.closest("input[data-input]");
  if (!input) return;
  const index = Number(input.dataset.input);
  const typed = input.value;
  if (typed === "") {
    state.counts[index] = 0;
  } else {
    const value = Number(typed);
    if (Number.isFinite(value) && value >= 0) {
      state.counts[index] = Math.floor(value);
    }
  }
  saveState();
  document.getElementById("inventoryTotal").textContent = `${state.counts.reduce((a,b)=>a+b,0)} pezzi`;
  renderResults();
});
document.getElementById("inventory").addEventListener("change", event => {
  const input = event.target.closest("input[data-input]");
  if (!input) return;
  const index = Number(input.dataset.input);
  state.counts[index] = Math.max(0, Math.floor(Number(input.value) || 0));
  saveState();
  render();
});
document.getElementById("resetAll").addEventListener("click", () => {
  if (!confirm("Vuoi azzerare vincoli e inventario?")) return;
  state = defaultState(); saveState(); render();
});
render();
