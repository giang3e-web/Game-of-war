"use strict";
// Giao diện web của Binh Pháp AI. Không dùng thư viện ngoài.

const FORCE_FIELDS = [
  ["name", "Tên đạo quân", "text"],
  ["troops", "Quân số", "number"],
  ["training", "Huấn luyện", "range"], ["morale", "Sĩ khí", "range"],
  ["discipline", "Kỷ luật (pháp)", "range"], ["general", "Tài tướng", "range"],
  ["unity", "Đồng lòng (đạo)", "range"], ["supply", "Lương thảo", "range"],
  ["intel", "Tình báo", "range"], ["cavalry", "Kỵ binh, cơ động", "range"],
  ["archers", "Cung nỏ", "range"], ["navy", "Thủy quân", "range"],
  ["terrain_familiarity", "Thông thuộc địa hình", "range"], ["rewards_fair", "Thưởng phạt nghiêm minh", "range"],
  ["holds_high_ground", "Chiếm chỗ cao", "check"],
];
const ENEMY_EXTRA = [
  ["formation", "Trận hình địch", "formation"],
  ["arrogant", "Tướng địch kiêu", "check"], ["wants_quick_victory", "Địch muốn đánh nhanh", "check"],
  ["far_from_base", "Địch xa căn cứ", "check"], ["camps_concentrated", "Địch đóng dồn sát", "check"],
  ["has_allies", "Địch có đồng minh", "check"], ["base_undefended", "Căn cứ địch bỏ trống", "check"],
];
const FIELD_FIELDS = [
  ["terrain", "Hình đất (Địa Hình)", "select", [["thong","Đất thông"],["quai","Đất vướng"],["chi","Đất chống"],["ai","Đất hẹp"],["hiem","Đất hiểm"],["vien","Đất xa"]]],
  ["ground", "Loại đất (Cửu Địa)", "select", [["tan","Đất tan (đất nhà)"],["khinh","Đất nhẹ"],["tranh","Đất tranh"],["giao","Đất giao"],["cu","Đất thông (ngã ba)"],["trong","Đất nặng"],["bi","Đất lội"],["vi","Đất vây"],["tu","Đất chết"]]],
  ["weather", "Thời tiết", "select", [["quang","Trời quang"],["mua","Mưa"],["suong_mu","Sương mù"],["gio_lon","Gió lớn, khô"],["nong","Nóng bức"],["ret","Rét"]]],
  ["river", "Có sông lớn", "check"], ["tidal", "Sông có thủy triều", "check"],
  ["forest", "Rừng rậm", "check"], ["mountains", "Núi", "check"], ["marsh", "Đầm lầy", "check"], ["night", "Ban đêm", "check"],
];
const TOP_FIELDS = [
  ["defending_homeland", "Ta giữ nước trên đất nhà", "check"],
  ["popular_support", "Lòng dân ủng hộ ta", "range"],
  ["enemy_unaccustomed_climate", "Địch không quen khí hậu", "check"],
];

let KNOW = null, SCEN = [], LAST = null;
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function fieldHTML(prefix, [key, label, type, opts]) {
  const id = `${prefix}-${key}`;
  if (type === "range") return `<div class="row"><label for="${id}">${label}</label><input type="range" id="${id}" min="0" max="1" step="0.05" value="0.5"><span class="val" id="${id}-v">0.50</span></div>`;
  if (type === "check") return `<div class="row"><label for="${id}">${label}</label><input type="checkbox" id="${id}"></div>`;
  if (type === "number") return `<div class="row"><label for="${id}">${label}</label><input type="number" id="${id}" min="0" step="1000" value="10000"></div>`;
  if (type === "text") return `<div class="row"><label for="${id}">${label}</label><input type="text" id="${id}"></div>`;
  if (type === "select") return `<div class="row"><label for="${id}">${label}</label><select id="${id}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></div>`;
  if (type === "formation") return `<div class="row"><label for="${id}">${label}</label><select id="${id}"><option value="">Chưa rõ</option>${KNOW.formations.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join("")}</select></div>`;
  return "";
}

function buildForm() {
  $("#tab-own").innerHTML = FORCE_FIELDS.map((f) => fieldHTML("own", f)).join("") + TOP_FIELDS.map((f) => fieldHTML("top", f)).join("");
  $("#tab-enemy").innerHTML = FORCE_FIELDS.concat(ENEMY_EXTRA).map((f) => fieldHTML("enemy", f)).join("");
  $("#tab-field").innerHTML = FIELD_FIELDS.map((f) => fieldHTML("field", f)).join("");
  document.querySelectorAll("input[type=range]").forEach((el) => el.addEventListener("input", () => { $(`#${el.id}-v`).textContent = Number(el.value).toFixed(2); }));
  $("#own-name").value = "Quân ta"; $("#enemy-name").value = "Quân địch"; $("#enemy-troops").value = 20000;
}

function setVal(id, v) {
  const el = document.getElementById(id); if (!el) return;
  if (el.type === "checkbox") el.checked = !!v;
  else { el.value = v ?? (el.tagName === "SELECT" ? el.options[0].value : el.value); if (el.type === "range") $(`#${id}-v`).textContent = Number(el.value).toFixed(2); }
}
function getVal(id, type) {
  const el = document.getElementById(id);
  if (type === "check") return el.checked;
  if (type === "range") return Number(el.value);
  if (type === "number") return Math.max(0, parseInt(el.value || "0", 10));
  return el.value;
}

function fillForm(sit) {
  const defaults = Object.fromEntries(FORCE_FIELDS.map(([k, , t]) => [k, t === "range" ? 0.5 : t === "check" ? false : undefined]));
  for (const side of ["own", "enemy"]) {
    const src = { ...defaults, archers: 0.2, cavalry: 0, navy: 0, ...(sit[side] || {}) };
    for (const [k, , t] of FORCE_FIELDS.concat(side === "enemy" ? ENEMY_EXTRA : [])) setVal(`${side}-${k}`, src[k] ?? (t === "check" ? false : t === "formation" ? "" : undefined));
  }
  const bf = sit.battlefield || {};
  for (const [k, , t] of FIELD_FIELDS) setVal(`field-${k}`, bf[k] ?? (t === "check" ? false : undefined));
  for (const [k, , t] of TOP_FIELDS) setVal(`top-${k}`, sit[k] ?? (t === "range" ? 0.5 : false));
}

function readForm() {
  const sit = { own: {}, enemy: {}, battlefield: {} };
  for (const side of ["own", "enemy"]) for (const [k, , t] of FORCE_FIELDS.concat(side === "enemy" ? ENEMY_EXTRA : [])) {
    const v = getVal(`${side}-${k}`, t); if (!(t === "formation" && !v)) sit[side][k] = v;
  }
  for (const [k, , t] of FIELD_FIELDS) sit.battlefield[k] = getVal(`field-${k}`, t);
  for (const [k, , t] of TOP_FIELDS) sit[k] = getVal(`top-${k}`, t);
  if (sit.battlefield.tidal) sit.battlefield.river = true;
  return sit;
}

async function post(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error || r.statusText); return j;
}

function pct(x) { return `${Math.round(x * 100)}%`; }

function recHTML(r, kind) {
  const pros = r.pros.map((c) => `<span class="chip pro">${esc(c.label)} +${c.value.toFixed(2)}</span>`).join("");
  const cons = r.cons.map((c) => `<span class="chip con">${esc(c.label)} ${c.value.toFixed(2)}</span>`).join("");
  const btn = kind === "formation" ? `<button data-show="${r.id}">Xem trên sơ đồ</button>` : "";
  return `<div class="rec"><h3><span>${esc(r.name)}</span><span class="p">${pct(r.probability)}</span></h3>
    <p>${esc(r.description)}</p><div>${pros}${cons}</div>
    <p class="muted">Tích xưa: ${esc(r.example)}<br>Nguồn: ${esc(r.source)}</p>${btn}</div>`;
}

function renderResults(a) {
  LAST = a;
  $("#empty").hidden = true; $("#results").hidden = false;
  $("#win-bar").style.width = pct(a.temple.win_probability);
  $("#win-text").textContent = `Xác suất thắng ước tính: ${pct(a.temple.win_probability)}`;
  $("#temple").innerHTML = a.temple.comparisons.map((c) => {
    const w = Math.min(50, Math.abs(c.value) * 50);
    const style = c.value >= 0 ? `left:50%;width:${w}%;background:var(--good)` : `left:${50 - w}%;width:${w}%;background:var(--bad)`;
    return `<div class="cmp"><span>${esc(c.question)}</span><div class="bar2"><span style="${style}"></span></div></div>`;
  }).join("");
  const st = a.stance;
  $("#posture").textContent = `${st.posture_name} · lực lượng gấp ${st.ratio.toFixed(2)} lần`;
  $("#stance").innerHTML = [
    `<li><b>${esc(st.rule.name)}:</b> ${esc(st.rule.advice)}</li>`,
    `<li><b>${esc(st.terrain.name)}:</b> ${esc(st.terrain.advice)}</li>`,
    `<li><b>${esc(st.ground.name)}:</b> ${esc(st.ground.advice)}</li>`,
    ...st.notes.map((n) => `<li>${esc(n)}</li>`),
  ].join("");
  $("#formations").innerHTML = a.formations.slice(0, 5).map((r) => recHTML(r, "formation")).join("");
  $("#stratagems").innerHTML = a.stratagems.slice(0, 5).map((r) => recHTML(r, "stratagem")).join("");
  $("#map-form").innerHTML = a.formations.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join("");
  document.querySelectorAll("[data-show]").forEach((b) => b.addEventListener("click", () => { $("#map-form").value = b.dataset.show; drawMap(); $("#map").scrollIntoView({ behavior: "smooth", block: "center" }); }));
  drawMap();
}

// ----------------------------------------------------------- sơ đồ trận
// Hình dạng trận đồ lấy từ máy chủ (binh_phap_ai/diagrams.py), mặt hướng sang phải (+x).
function unitsOf(id) {
  const f = KNOW.formations.find((x) => x.id === id) || KNOW.formations.find((x) => x.id === "phuong_tran");
  return f.units;
}
function range(n) { return Array.from({ length: n }, (_, i) => i); }

function drawMap() {
  const sit = readForm(); const svg = $("#map");
  const own = $("#map-form").value || "phuong_tran";
  const enemy = sit.enemy.formation || "phuong_tran";
  const bf = sit.battlefield; const parts = [];
  const cs = getComputedStyle(document.documentElement); const c = (n) => cs.getPropertyValue(n).trim();
  // địa hình
  if (bf.mountains || bf.terrain === "hiem" || bf.terrain === "ai") {
    for (const y of [20, 400]) for (let x = 20; x < 800; x += 70) parts.push(`<polygon points="${x},${y} ${x + 35},${y === 20 ? y + 55 : y - 55} ${x + 70},${y}" fill="${c("--mount")}" opacity=".8"/>`);
  }
  if (bf.forest || bf.marsh) for (let i = 0; i < 18; i++) { const x = 160 + (i % 9) * 65, y = i < 9 ? 70 : 350; parts.push(`<circle cx="${x}" cy="${y}" r="22" fill="${c("--forest")}" opacity=".85"/>`); }
  if (bf.river || bf.tidal) {
    const x = own === "boi_thuy" ? 95 : 400;
    parts.push(`<path d="M${x} 0 C ${x + 40} 110, ${x - 40} 300, ${x} 420" stroke="${c("--river")}" stroke-width="${bf.tidal ? 46 : 34}" fill="none" opacity=".9"/>`);
    if (own === "phong_tuyen_song" || (bf.tidal && own === "mai_phuc")) for (let y = 30; y < 420; y += 30) parts.push(`<line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y - 10}" stroke="${c("--text")}" stroke-width="2"/>`);
  }
  // quân
  const total = Math.max(1, sit.own.troops + sit.enemy.troops);
  const sz = (n) => 10 + 12 * Math.sqrt(n / total);
  const draw = (shape, cx, cy, mirror, color, troops, label) => {
    const units = unitsOf(shape); const s = sz(troops);
    for (const u of units) {
      const x = cx + (mirror ? -u.x : u.x), y = cy + u.y;
      parts.push(u.hidden
        ? `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="4 3"/>`
        : `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" fill="${color}" rx="2"/>`);
    }
    parts.push(`<text x="${cx}" y="${mirror ? 400 : 400}" text-anchor="middle" font-size="14" fill="${c("--text")}">${esc(label)}</text>`);
  };
  draw(own, 230, 210, false, c("--own"), sit.own.troops, `${sit.own.name}: ${KNOW.formations.find((f) => f.id === own)?.name || ""}`);
  draw(enemy, 600, 210, true, c("--enemy"), sit.enemy.troops, `${sit.enemy.name}: ${KNOW.formations.find((f) => f.id === enemy)?.name || ""}`);
  parts.push(`<defs><marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${c("--accent")}"/></marker></defs>`);
  parts.push(`<line x1="320" y1="210" x2="470" y2="210" stroke="${c("--accent")}" stroke-width="3" marker-end="url(#arr)" opacity=".7"/>`);
  svg.innerHTML = parts.join("");
}

async function runAssess() {
  try { renderResults(await post("/api/assess", { situation: readForm() })); }
  catch (e) { alert("Lỗi: " + e.message); }
}
async function runSim() {
  if (!LAST) await runAssess();
  const st = LAST?.stratagems?.[0];
  $("#sim-card").hidden = false; $("#sim").innerHTML = "Đang mô phỏng…";
  try {
    const r = await post("/api/simulate", { situation: readForm(), stratagem: st?.id, runs: 150 });
    $("#sim-note").textContent = `${r.runs} trận cho mỗi trận đồ. Cột trái: không dùng mưu. Cột phải: kèm “${st ? st.name : "—"}”.`;
    $("#sim").innerHTML = r.results.map((x) => `<div class="simrow"><span>${esc(x.name)}</span>
      <div class="hbar" title="${pct(x.win_rate)}"><span style="width:${pct(x.win_rate)}"></span></div>
      <div class="hbar st" title="${x.with_stratagem == null ? "" : pct(x.with_stratagem)}"><span style="width:${x.with_stratagem == null ? 0 : pct(x.with_stratagem)}"></span></div></div>`).join("");
  } catch (e) { $("#sim").textContent = "Lỗi: " + e.message; }
}

const ELEMENT_NAMES = { kim: "Kim", moc: "Mộc", thuy: "Thủy", hoa: "Hỏa", tho: "Thổ" };
function renderGuide() {
  const w = (list) => list.map((x) => `${esc(x.label)} (${x.weight > 0 ? "+" : ""}${x.weight})`).join(", ") || "không có";
  $("#guide").innerHTML = KNOW.formations.map((f) => `<div class="gcard">
    <h3>${esc(f.name)}</h3>
    <img src="/api/diagram/${encodeURIComponent(f.id)}.svg" alt="Sơ đồ ${esc(f.name)}" loading="lazy">
    <p>${esc(f.description)}</p>
    <dl>
      <dt>Khi nào dùng</dt><dd>${esc(f.when)}</dd>
      <dt>Điểm mạnh</dt><dd>${esc(f.strengths)}</dd>
      <dt>Điểm yếu</dt><dd>${esc(f.weaknesses)}</dd>
      <dt>Cách khắc chế</dt><dd>${esc(f.counters)}</dd>
      <dt>AI cộng điểm khi</dt><dd>${w(f.key_weights.positive)}</dd>
      <dt>AI trừ điểm khi</dt><dd>${w(f.key_weights.negative)}</dd>
      ${Object.keys(f.requires).length ? `<dt>Điều kiện bắt buộc</dt><dd>${f.requires.river ? "phải có sông" : esc(Object.keys(f.requires).join(", "))}</dd>` : ""}
      <dt>Hành (lớp khắc chế trò chơi)</dt><dd>${ELEMENT_NAMES[f.element] || f.element}</dd>
    </dl>
    <p class="muted">Tích xưa: ${esc(f.example)}<br>Nguồn: ${esc(f.source)}</p></div>`).join("");
}

async function init() {
  KNOW = await (await fetch("/api/knowledge")).json();
  SCEN = await (await fetch("/api/scenarios")).json();
  buildForm();
  renderGuide();
  $("#preset").innerHTML += SCEN.map((s) => `<option value="${esc(s.id)}">${esc(s.title)}</option>`).join("");
  $("#preset").addEventListener("change", () => {
    const s = SCEN.find((x) => x.id === $("#preset").value);
    $("#preset-note").textContent = s?.note || "";
    if (s) { fillForm(s.situation); runAssess(); }
  });
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    document.querySelectorAll(".tab, .tabpane").forEach((x) => x.classList.remove("active"));
    t.classList.add("active"); $(`#tab-${t.dataset.tab}`).classList.add("active");
  }));
  $("#btn-assess").addEventListener("click", runAssess);
  $("#btn-sim").addEventListener("click", runSim);
  $("#map-form").addEventListener("change", drawMap);
}
init();
