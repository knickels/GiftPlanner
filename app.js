"use strict";

const STORAGE_KEY = "christmas-gift-planner-v1";

/* ---------- Demo data ---------- */
function demoState() {
  const givers = [
    { id: uid(), name: "Aunt Laura", budget: 200 },
    { id: uid(), name: "Uncle Joe", budget: 200 },
    { id: uid(), name: "Papa & Gran", budget: 400 },
    { id: uid(), name: "Oma & Opa", budget: 400 },
  ];
  const kids = [
    { id: uid(), name: "Mark" },
    { id: uid(), name: "John" },
    { id: uid(), name: "Catherine" },
    { id: uid(), name: "Margaret" },
  ];
  const [g0, g1, g2, g3] = givers.map((g) => g.id);
  const [k0, k1, k2, k3] = kids.map((k) => k.id);
  const presents = [
    { id: uid(), name: "Mountain bike", cost: 260, url: "", notes: "", kidId: k0, giverId: g2 },
    { id: uid(), name: "Video game", cost: 60, url: "", notes: "rated E10+", kidId: k0, giverId: g0 },
    { id: uid(), name: "Chemistry set", cost: 45, url: "", notes: "", kidId: k1, giverId: g1 },
    { id: uid(), name: "Telescope", cost: 180, url: "", notes: "", kidId: k1, giverId: g3 },
    { id: uid(), name: "Art easel", cost: 90, url: "", notes: "", kidId: k2, giverId: g2 },
    { id: uid(), name: "Watercolor kit", cost: 35, url: "", notes: "", kidId: k2, giverId: g0 },
    { id: uid(), name: "Doll house", cost: 120, url: "", notes: "", kidId: k3, giverId: g3 },
    { id: uid(), name: "Roller skates", cost: 55, url: "", notes: "size 3", kidId: k3, giverId: null },
    { id: uid(), name: "Book series", cost: 40, url: "", notes: "", kidId: k1, giverId: null },
  ];
  return { givers, kids, presents };
}

/* ---------- State ---------- */
let state = load() || demoState();

function uid() {
  return Math.random().toString(36).slice(2, 10);
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function money(n) {
  return "$" + (Math.round(n * 100) / 100).toLocaleString(undefined, {
    minimumFractionDigits: n % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

/* ---------- Derived totals ---------- */
function giverTotal(giverId) {
  return state.presents
    .filter((p) => p.giverId === giverId)
    .reduce((s, p) => s + Number(p.cost || 0), 0);
}
function kidTotal(kidId) {
  return state.presents
    .filter((p) => p.kidId === kidId)
    .reduce((s, p) => s + Number(p.cost || 0), 0);
}
function presentsIn(giverId, kidId) {
  return state.presents.filter((p) => p.giverId === giverId && p.kidId === kidId);
}

/* ---------- Render ---------- */
const board = document.getElementById("board");

function render() {
  renderSummary();
  renderBoard();
  save();
}

function renderSummary() {
  const allocated = state.givers.reduce((s, g) => s + Number(g.budget || 0), 0);
  const spent = state.presents
    .filter((p) => p.giverId)
    .reduce((s, p) => s + Number(p.cost || 0), 0);
  const unassigned = state.presents
    .filter((p) => !p.giverId)
    .reduce((s, p) => s + Number(p.cost || 0), 0);
  const remaining = allocated - spent;
  const kidTotals = state.kids.map((k) => kidTotal(k.id));
  const spread = kidTotals.length ? Math.max(...kidTotals) - Math.min(...kidTotals) : 0;
  document.getElementById("summary").innerHTML = `
    <span>Allocated <strong>${money(allocated)}</strong></span>
    <span>Assigned <strong>${money(spent)}</strong></span>
    <span>Remaining <strong class="${remaining < 0 ? "over" : ""}">${money(remaining)}</strong></span>
    <span>Unassigned <strong>${money(unassigned)}</strong></span>
    <span>Kid spread <strong>${money(spread)}</strong></span>
  `;
}

function renderBoard() {
  const kids = state.kids;
  const cols = kids.length + 1; // giver-header col + one per kid
  board.style.gridTemplateColumns = `minmax(160px, max-content) repeat(${kids.length}, 1fr)`;
  board.innerHTML = "";

  // Header row
  board.appendChild(el("div", "corner"));
  const maxKidTotal = Math.max(0, ...kids.map((k) => kidTotal(k.id)));
  kids.forEach((k) => {
    const head = el("div", "kid-head");
    head.innerHTML = `<span class="kid-name">${escapeHtml(k.name)}</span>`;
    board.appendChild(head);
  });

  // Unassigned row
  appendGiverRow(null);

  // Giver rows
  state.givers.forEach((g) => appendGiverRow(g));

  // Footer: kid totals
  board.appendChild(el("div", "foot-corner"));
  kids.forEach((k) => {
    const t = kidTotal(k.id);
    const foot = el("div", "kid-total" + (t === maxKidTotal && t > 0 ? " max-kid" : ""));
    foot.innerHTML = `<span class="lbl">${escapeHtml(k.name)} total</span>${money(t)}`;
    board.appendChild(foot);
  });
}

function appendGiverRow(giver) {
  const isUnassigned = giver === null;

  // Row header
  if (isUnassigned) {
    const head = el("div", "unassigned-head");
    head.textContent = "Unassigned / wishlist";
    board.appendChild(head);
  } else {
    const total = giverTotal(giver.id);
    const budget = Number(giver.budget || 0);
    const over = total > budget;
    const pct = budget > 0 ? Math.min(100, (total / budget) * 100) : (total > 0 ? 100 : 0);
    const head = el("div", "giver-head" + (over ? " over" : ""));
    head.innerHTML = `
      <span class="giver-name">${escapeHtml(giver.name)}</span>
      <span class="giver-total">${money(total)}</span>
      <span class="giver-budget">of ${money(budget)} budget</span>
      <span class="budget-bar${over ? " over" : ""}"><span style="width:${pct}%"></span></span>
    `;
    board.appendChild(head);
  }

  // Cells per kid
  state.kids.forEach((k) => {
    const giverId = isUnassigned ? null : giver.id;
    const cell = el("div", "cell" + (isUnassigned ? " unassigned-cell" : ""));
    cell.dataset.giver = giverId === null ? "" : giverId;
    cell.dataset.kid = k.id;
    wireDropTarget(cell, giverId, k.id);
    const items = presentsIn(giverId, k.id);
    if (items.length === 0) {
      const hint = el("div", "cell-empty-hint");
      hint.textContent = isUnassigned ? "" : "—";
      cell.appendChild(hint);
    }
    items.forEach((p) => cell.appendChild(cardEl(p)));
    board.appendChild(cell);
  });
}

function cardEl(p) {
  const card = el("div", "card");
  card.draggable = true;
  card.dataset.id = p.id;
  const meta = [];
  if (p.url) meta.push(`<a href="${escapeAttr(p.url)}" target="_blank" rel="noopener" title="Open link">🔗 link</a>`);
  card.innerHTML = `
    <div class="card-top">
      <span class="card-name">${escapeHtml(p.name)}</span>
      <span class="card-cost">${money(Number(p.cost || 0))}</span>
    </div>
    ${meta.length ? `<div class="card-meta">${meta.join("")}</div>` : ""}
    ${p.notes ? `<div class="card-notes">${escapeHtml(p.notes)}</div>` : ""}
  `;
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", p.id);
    e.dataTransfer.effectAllowed = "move";
    card.classList.add("dragging");
  });
  card.addEventListener("dragend", () => card.classList.remove("dragging"));
  // Click (not drag) opens editor
  card.addEventListener("click", (e) => {
    if (e.target.tagName === "A") return; // let links work
    openPresentDialog(p.id);
  });
  return card;
}

function wireDropTarget(cell, giverId, kidId) {
  cell.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    cell.classList.add("drop-hover");
  });
  cell.addEventListener("dragleave", () => cell.classList.remove("drop-hover"));
  cell.addEventListener("drop", (e) => {
    e.preventDefault();
    cell.classList.remove("drop-hover");
    const id = e.dataTransfer.getData("text/plain");
    const p = state.presents.find((x) => x.id === id);
    if (!p) return;
    p.giverId = giverId;
    p.kidId = kidId;
    render();
  });
}

/* ---------- Small DOM helpers ---------- */
function el(tag, className) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeAttr(s) {
  return escapeHtml(s);
}

/* ---------- Present dialog ---------- */
const presentDialog = document.getElementById("present-dialog");
let editingPresentId = null;

function openPresentDialog(id) {
  editingPresentId = id || null;
  const p = id ? state.presents.find((x) => x.id === id) : null;
  document.getElementById("present-dialog-title").textContent = p ? "Edit present" : "Add present";
  document.getElementById("present-name").value = p ? p.name : "";
  document.getElementById("present-cost").value = p ? p.cost : "";
  document.getElementById("present-url").value = p ? p.url || "" : "";
  document.getElementById("present-notes").value = p ? p.notes || "" : "";

  const kidSel = document.getElementById("present-kid");
  kidSel.innerHTML = state.kids
    .map((k) => `<option value="${k.id}">${escapeHtml(k.name)}</option>`)
    .join("");
  if (p && p.kidId) kidSel.value = p.kidId;

  document.getElementById("present-delete").hidden = !p;
  presentDialog.showModal();
}

document.getElementById("present-save").addEventListener("click", () => {
  const name = document.getElementById("present-name").value.trim();
  const cost = parseFloat(document.getElementById("present-cost").value);
  if (!name || isNaN(cost)) {
    alert("Please enter a name and a numeric cost.");
    return;
  }
  const url = document.getElementById("present-url").value.trim();
  const notes = document.getElementById("present-notes").value.trim();
  const kidId = document.getElementById("present-kid").value;

  if (editingPresentId) {
    const p = state.presents.find((x) => x.id === editingPresentId);
    Object.assign(p, { name, cost, url, notes, kidId });
  } else {
    state.presents.push({ id: uid(), name, cost, url, notes, kidId, giverId: null });
  }
  presentDialog.close();
  render();
});
document.getElementById("present-delete").addEventListener("click", () => {
  if (editingPresentId && confirm("Delete this present?")) {
    state.presents = state.presents.filter((x) => x.id !== editingPresentId);
    presentDialog.close();
    render();
  }
});
document.getElementById("present-cancel").addEventListener("click", () => presentDialog.close());

/* ---------- Config dialog ---------- */
const configDialog = document.getElementById("config-dialog");

function openConfigDialog() {
  renderConfigLists(
    state.givers.map((g) => ({ ...g })),
    state.kids.map((k) => ({ ...k }))
  );
  configDialog.showModal();
}

// Working copies live in the DOM; we read them on save.
function renderConfigLists(givers, kids) {
  const gWrap = document.getElementById("config-givers");
  const kWrap = document.getElementById("config-kids");
  gWrap.innerHTML = "";
  kWrap.innerHTML = "";
  givers.forEach((g) => gWrap.appendChild(giverConfigRow(g)));
  kids.forEach((k) => kWrap.appendChild(kidConfigRow(k)));
}

function giverConfigRow(g) {
  const row = el("div", "config-row");
  row.dataset.id = g.id;
  row.innerHTML = `
    <input class="c-name" type="text" value="${escapeAttr(g.name)}" placeholder="Giver name">
    <input class="c-budget" type="number" min="0" step="1" value="${g.budget}" placeholder="Budget">
    <button type="button" class="btn btn-small remove">✕</button>
  `;
  row.querySelector(".remove").addEventListener("click", () => row.remove());
  return row;
}
function kidConfigRow(k) {
  const row = el("div", "config-row");
  row.dataset.id = k.id;
  row.innerHTML = `
    <input class="c-name" type="text" value="${escapeAttr(k.name)}" placeholder="Kid name">
    <button type="button" class="btn btn-small remove">✕</button>
  `;
  row.querySelector(".remove").addEventListener("click", () => row.remove());
  return row;
}

document.getElementById("add-giver").addEventListener("click", () => {
  document.getElementById("config-givers").appendChild(
    giverConfigRow({ id: uid(), name: "", budget: 0 })
  );
});
document.getElementById("add-kid").addEventListener("click", () => {
  document.getElementById("config-kids").appendChild(
    kidConfigRow({ id: uid(), name: "" })
  );
});

document.getElementById("config-save").addEventListener("click", () => {
  const newGivers = [...document.querySelectorAll("#config-givers .config-row")].map((row) => ({
    id: row.dataset.id,
    name: row.querySelector(".c-name").value.trim() || "Unnamed",
    budget: parseFloat(row.querySelector(".c-budget").value) || 0,
  }));
  const newKids = [...document.querySelectorAll("#config-kids .config-row")].map((row) => ({
    id: row.dataset.id,
    name: row.querySelector(".c-name").value.trim() || "Unnamed",
  }));
  if (newKids.length === 0) {
    alert("You need at least one kid.");
    return;
  }
  // Reassign orphaned presents: unassign givers/kids that no longer exist.
  const giverIds = new Set(newGivers.map((g) => g.id));
  const kidIds = new Set(newKids.map((k) => k.id));
  state.presents.forEach((p) => {
    if (p.giverId && !giverIds.has(p.giverId)) p.giverId = null;
    if (!kidIds.has(p.kidId)) p.kidId = newKids[0].id;
  });
  state.givers = newGivers;
  state.kids = newKids;
  configDialog.close();
  render();
});
document.getElementById("config-cancel").addEventListener("click", () => configDialog.close());

/* ---------- Toolbar ---------- */
document.getElementById("btn-config").addEventListener("click", openConfigDialog);
document.getElementById("btn-add-present").addEventListener("click", () => openPresentDialog(null));
document.getElementById("btn-reset-demo").addEventListener("click", () => {
  if (confirm("Replace everything with the demo data?")) {
    state = demoState();
    render();
  }
});
document.getElementById("btn-clear").addEventListener("click", () => {
  if (confirm("Clear all presents (keep givers and kids)?")) {
    state.presents = [];
    render();
  }
});

/* ---------- Go ---------- */
render();
