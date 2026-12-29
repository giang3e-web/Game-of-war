// Giao diện trò chơi: màn hình, bàn cờ, bày trận, giao chiến, hướng dẫn.
(function () {
  'use strict';
  var D = window.BP_DATA, BP = window.BP, TC = window.TC, MC = window.MC;
  var W = TC.W, H = TC.H;
  var GUIDE_URL = 'https://github.com/giang3e-web/Art-of-war/blob/main/docs/HUONG_DAN_TRAN_DO.md';
  var PLAY_GUIDE_URL = 'https://github.com/giang3e-web/Game-of-war/blob/main/docs/HUONG_DAN_CHOI.md';

  var POSTURE_NAMES = { tan_cong: 'Tiến công', phong_ngu: 'Phòng ngự', tranh: 'Tránh giao chiến lớn',
    quyet_chien: 'Quyết chiến', muu: 'Dùng mưu' };
  var WEATHER_NAMES = { quang: 'Trời quang', mua: 'Mưa', suong_mu: 'Sương mù', gio_lon: 'Gió lớn, khô', nong: 'Nóng bức', ret: 'Rét' };
  var ELEMENT_NAMES = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ' };

  var app = { state: null, level: null, levelIndex: -1, selected: null, busy: false, tab: 't-mieu', tutorialStep: 0 };

  function $(s, root) { return (root || document).querySelector(s); }
  function $all(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
    });
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(x) { return Math.round(x * 100) + '%'; }

  // --------------------------------------------------------------- điều hướng
  function show(id) {
    $all('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    window.scrollTo(0, 0);
    if (id === 'levels') renderLevels();
    if (id === 'custom') renderCustomForm();
  }
  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); show(go.getAttribute('data-go')); return; }
    var hp = e.target.closest('[data-help]');
    if (hp) { e.preventDefault(); openHelp(hp.getAttribute('data-help')); }
  });

  // ------------------------------------------------------------- lưu tiến độ
  function loadStars() { try { return JSON.parse(localStorage.getItem('trando.sao') || '{}'); } catch (e) { return {}; } }
  function saveStars(id, n) {
    var s = loadStars(); if ((s[id] || 0) < n) { s[id] = n; try { localStorage.setItem('trando.sao', JSON.stringify(s)); } catch (e) { /* bỏ qua */ } }
  }

  function renderLevels() {
    var box = $('#level-list'); box.innerHTML = '';
    var stars = loadStars();
    MC.LEVELS.forEach(function (lv, i) {
      var n = stars[lv.id] || 0;
      var c = el('div', { class: 'card' });
      c.innerHTML = '<h3>Màn ' + (i + 1) + '. ' + esc(lv.title) + '</h3>' +
        '<div class="stars" aria-label="' + n + ' trên 3 sao">' + '★'.repeat(n) + '☆'.repeat(3 - n) + '</div>' +
        '<p>' + esc(lv.brief) + '</p>';
      var b = el('button', { class: 'btn primary', text: n ? 'Đánh lại' : 'Vào trận' });
      b.addEventListener('click', function () { startLevel(lv, i); });
      c.appendChild(b);
      box.appendChild(c);
    });
  }

  // ------------------------------------------------------------ trận tự chọn
  var CUSTOM_FIELDS = {
    chien_truong: [
      ['terrain', 'Hình đất', 'select', Object.keys(D.diaHinh).map(function (k) { return [k, D.diaHinh[k].name]; })],
      ['ground', 'Loại đất', 'select', Object.keys(D.cuuDia).map(function (k) { return [k, D.cuuDia[k].name]; })],
      ['weather', 'Thời tiết', 'select', Object.keys(WEATHER_NAMES).map(function (k) { return [k, WEATHER_NAMES[k]]; })],
      ['river', 'Có sông (phía quân ta)', 'check'], ['tidal', 'Sông có thủy triều', 'check'], ['forest', 'Rừng rậm', 'check'],
      ['mountains', 'Núi', 'check'], ['marsh', 'Đầm lầy', 'check'], ['night', 'Đánh đêm', 'check']
    ],
    the_tran: [['defending_homeland', 'Ta giữ nước trên đất nhà', 'check'], ['popular_support', 'Lòng dân ủng hộ ta', 'range'],
      ['enemy_unaccustomed_climate', 'Địch không quen khí hậu', 'check']],
    force: [['troops', 'Quân số', 'number'], ['morale', 'Sĩ khí', 'range'], ['training', 'Huấn luyện', 'range'],
      ['discipline', 'Kỷ luật', 'range'], ['general', 'Tài tướng', 'range'], ['unity', 'Đồng lòng', 'range'],
      ['supply', 'Lương thảo', 'range'], ['intel', 'Tình báo', 'range'], ['cavalry', 'Tỉ lệ kỵ binh', 'range'],
      ['archers', 'Tỉ lệ cung nỏ', 'range'], ['terrain_familiarity', 'Thông thuộc địa hình', 'range'],
      ['holds_high_ground', 'Chiếm chỗ cao', 'check']],
    enemyFlags: [['arrogant', 'Tướng địch kiêu', 'check'], ['far_from_base', 'Địch xa căn cứ', 'check'],
      ['wants_quick_victory', 'Địch muốn đánh nhanh', 'check'], ['camps_concentrated', 'Trại địch đóng dồn sát', 'check'],
      ['has_allies', 'Địch có đồng minh', 'check'], ['base_undefended', 'Căn cứ địch bỏ trống', 'check']]
  };
  var customSituation = JSON.parse(JSON.stringify(MC.CUSTOM_DEFAULT.situation));

  function fieldHtml(prefix, f, obj) {
    var id = prefix + '.' + f[0], v = obj[f[0]];
    if (f[2] === 'select') return '<label>' + f[1] + '<select data-k="' + id + '">' + f[3].map(function (o) {
      return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    if (f[2] === 'check') return '<label>' + f[1] + '<input type="checkbox" data-k="' + id + '"' + (v ? ' checked' : '') + '></label>';
    if (f[2] === 'number') return '<label>' + f[1] + '<input type="number" min="1000" step="1000" data-k="' + id + '" value="' + (v || 10000) + '"></label>';
    var val = v === undefined ? 0.5 : v;
    return '<label>' + f[1] + ' <output>' + val.toFixed(2) + '</output><input type="range" min="0" max="1" step="0.05" data-k="' + id + '" value="' + val + '"></label>';
  }
  function renderCustomForm() {
    var s = customSituation;
    var html = '<fieldset><legend>Chiến trường</legend>' + CUSTOM_FIELDS.chien_truong.map(function (f) { return fieldHtml('battlefield', f, s.battlefield); }).join('') +
      CUSTOM_FIELDS.the_tran.map(function (f) { return fieldHtml('root', f, s); }).join('') + '</fieldset>' +
      '<fieldset><legend>Quân ta</legend>' + CUSTOM_FIELDS.force.map(function (f) { return fieldHtml('own', f, s.own); }).join('') + '</fieldset>' +
      '<fieldset><legend>Quân địch</legend>' + CUSTOM_FIELDS.force.concat(CUSTOM_FIELDS.enemyFlags).map(function (f) { return fieldHtml('enemy', f, s.enemy); }).join('') + '</fieldset>';
    $('#custom-form').innerHTML = html;
  }
  $('#custom-form').addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    var parts = k.split('.'), obj = parts[0] === 'root' ? customSituation : customSituation[parts[0]];
    var v = e.target.type === 'checkbox' ? e.target.checked : (e.target.type === 'range' || e.target.type === 'number') ? Number(e.target.value) : e.target.value;
    obj[parts[1]] = v;
    var out = e.target.parentNode.querySelector('output'); if (out) out.textContent = Number(v).toFixed(2);
  });
  $('#custom-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#custom-start').addEventListener('click', function () {
    var lv = JSON.parse(JSON.stringify(MC.CUSTOM_DEFAULT));
    lv.situation = JSON.parse(JSON.stringify(customSituation));
    lv.situation.own.name = 'Quân ta'; lv.situation.enemy.name = 'Quân địch';
    startLevel(lv, -1);
  });

  // ------------------------------------------------------------------ bàn cờ
  function buildBoard(box) {
    box.innerHTML = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var c = el('div', { class: 'cell', 'data-x': x, 'data-y': y });
      box.appendChild(c);
    }
  }
  function paintBoard(box, st, marks) {
    marks = marks || {};
    $all('.cell', box).forEach(function (c) {
      var x = +c.getAttribute('data-x'), y = +c.getAttribute('data-y'), t = st.map[y][x];
      var k = x + ',' + y;
      c.className = 'cell ' + t + (marks.zone && marks.zone[k] ? ' zone' : '') + (marks.reach && marks.reach[k] ? ' reach' : '') +
        (marks.target && marks.target[k] ? ' target' : '');
      var camp = TC.isCamp('enemy', x, y) ? 'Trại địch' : TC.isCamp('own', x, y) ? 'Trại ta' : '';
      var lost = (camp === 'Trại địch' && st.enemy.campLost) || (camp === 'Trại ta' && st.own.campLost);
      c.innerHTML = camp ? '<span class="camp">' + (lost ? 'Đã mất' : '⚑') + '</span>' : '';
      c.title = TC.TILES[t].name + (camp ? ', ' + camp.toLowerCase() : '');
    });
    $all('.unit', box).forEach(function (u) { u.remove(); });
    st.units.forEach(function (u) {
      if (!u.alive) return;
      var showEnemy = marks.enemyKnown !== false;
      if (u.side === 'enemy' && u.hidden) return;
      var cls = 'unit ' + u.side + ' ' + u.type + (u.acted ? ' done' : '') + (u.side === 'own' && u.hidden ? ' hidden-own' : '') +
        (app.selected === u ? ' selected' : '') + (u.side === 'enemy' && !showEnemy ? ' unknown' : '');
      var d = el('div', { class: cls, 'data-id': u.id });
      d.style.left = (u.x / W * 100) + '%'; d.style.top = (u.y / H * 100) + '%';
      var label = (u.side === 'enemy' && !showEnemy) ? '?' : TC.UNIT_TYPES[u.type].short;
      d.innerHTML = '<div class="tok">' + label + '<span class="mo"><i style="width:' + pct(u.morale) + '"></i></span>' +
        '<span class="hp"><i style="width:' + pct(u.hp / u.hp0) + '"></i></span></div>';
      d.setAttribute('aria-label', (u.side === 'own' ? 'Ta: ' : 'Địch: ') + TC.UNIT_TYPES[u.type].name);
      box.appendChild(d);
    });
  }
  function floatText(box, x, y, text) {
    var f = el('div', { class: 'float', text: text });
    f.style.left = (x / W * 100) + '%'; f.style.top = (y / H * 100) + '%';
    box.appendChild(f);
    setTimeout(function () { f.remove(); }, 1200);
  }

  // --------------------------------------------------------------- bày trận
  function startLevel(lv, index) {
    app.level = lv; app.levelIndex = index; app.selected = null; app.tutorialStep = 0; app.resultShown = false; app.busy = false;
    app.state = TC.newBattle(lv, { difficulty: $('#difficulty').value });
    var adv = TC.advise(app.state);
    app.advice = adv;
    TC.chooseOwn(app.state, adv.formations[0].id);
    app.pickedStratagem = null;
    $('#setup-title').textContent = (index >= 0 ? 'Màn ' + (index + 1) + '. ' : '') + lv.title;
    $('#setup-brief').textContent = lv.brief + (lv.note ? ' ' + lv.note : '');
    buildBoard($('#setup-board'));
    renderSetup();
    selectTab('t-mieu');
    show('setup');
  }

  function renderSetup() {
    var st = app.state;
    var zone = {};
    TC.deployZone(st, 'own').forEach(function (c) { zone[c[0] + ',' + c[1]] = 1; });
    paintBoard($('#setup-board'), st, { zone: zone, enemyKnown: TC.knowsEnemyFormation(st) });
    renderMieuToan(); renderFormations(); renderStratagems();
  }

  function selectTab(id) {
    app.tab = id;
    $all('#setup .tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-tab') === id); });
    $all('#setup .tab-body').forEach(function (b) { b.classList.toggle('active', b.id === id); });
  }
  $all('#setup .tab').forEach(function (t) { t.addEventListener('click', function () { selectTab(t.getAttribute('data-tab')); }); });

  function forceLine(f) {
    return esc(f.name || '') + ': ' + TC.fmt(f.troops) + ' quân, sĩ khí ' + pct(f.morale) + ', tướng ' + pct(f.general) +
      ', kỵ ' + pct(f.cavalry) + ', cung ' + pct(f.archers);
  }

  function renderMieuToan() {
    var st = app.state, adv = app.advice, s = st.situation, b = s.battlefield;
    var rows = D.thatKe.map(function (k) {
      var v = adv.temple.comparisons[k.id];
      var left = v >= 0 ? 50 : 50 + v * 50, width = Math.abs(v) * 50;
      return '<tr><td>' + esc(k.question) + '</td><td><div class="bar2"><span class="mid"></span><i style="left:' + left + '%;width:' + width +
        '%;background:' + (v >= 0 ? 'var(--own)' : 'var(--enemy)') + '"></i></div></td></tr>';
    }).join('');
    var stance = adv.stance;
    var html = '<div class="panel"><h3>Hai bên</h3><p><span class="badge" style="background:var(--own-soft)">Ta</span> ' + forceLine(s.own) +
      '</p><p><span class="badge" style="background:var(--enemy-soft)">Địch</span> ' + forceLine(s.enemy) + '</p>' +
      '<p class="muted">' + esc(D.diaHinh[b.terrain].name) + ', ' + esc(D.cuuDia[b.ground].name).toLowerCase() + ', ' + esc(WEATHER_NAMES[b.weather]).toLowerCase() +
      (b.river ? ', có sông' : '') + (b.tidal ? ' có thủy triều' : '') + (b.forest ? ', rừng rậm' : '') + (b.mountains ? ', núi' : '') +
      (b.marsh ? ', đầm lầy' : '') + (b.night ? ', đánh đêm' : '') + '.</p></div>' +
      '<div class="panel"><h3>Bảy phép so sánh (thất kế)</h3><table class="compare">' + rows + '</table>' +
      '<p>Ước tính phần thắng: <span class="big-num">' + pct(adv.temple.win_probability) + '</span></p></div>' +
      '<div class="panel"><h3>Thế chiến lược: ' + esc(POSTURE_NAMES[stance.posture]) + '</h3>' +
      '<p><b>' + esc(stance.rule.name) + '</b> (tỉ lệ sức mạnh ' + stance.ratio.toFixed(2) + '). ' + esc(stance.rule.advice) + '</p>' +
      '<p><b>' + esc(stance.terrain_advice.name) + ':</b> ' + esc(stance.terrain_advice.advice) + '</p>' +
      '<p><b>' + esc(stance.ground_advice.name) + ':</b> ' + esc(stance.ground_advice.advice) + '</p>' +
      stance.notes.map(function (n) { return '<p>' + esc(n) + '</p>'; }).join('') + '</div>' +
      '<div class="panel"><h3>Tình báo</h3><p>' + (TC.knowsEnemyFormation(st)
        ? 'Tình báo của ta hơn địch: đã biết địch định bày <b>' + esc(D.formations[st.enemy.formation].name) + '</b>. Quân sư đã tính cả phép khắc chế.'
        : 'Ta chưa dò được trận của địch: quân địch hiện là dấu hỏi, chỉ lộ ra khi giao chiến.') +
      (TC.enemyKnowsOwn(st) ? ' Gián điệp địch giỏi hơn: địch sẽ biết trận của ta và có thể đổi trận trước giờ đánh.' : '') + '</p></div>' +
      '<div class="row-btns"><button class="btn primary" id="to-formations">Chọn trận đồ</button></div>';
    $('#t-mieu').innerHTML = html;
    $('#to-formations').addEventListener('click', function () { selectTab('t-tran'); });
  }

  function reasonsHtml(rec) {
    var plus = BP.topReasons(rec, 3, true), minus = BP.topReasons(rec, 2, false);
    return '<ul class="reasons">' + plus.map(function (r) { return '<li class="plus">+ ' + esc(r.label) + '</li>'; }).join('') +
      minus.map(function (r) { return '<li class="minus">− ' + esc(r.label) + '</li>'; }).join('') + '</ul>';
  }

  function renderFormations() {
    var st = app.state, adv = app.advice;
    var box = $('#t-tran'); box.innerHTML = '<p class="muted">Quân sư chấm điểm mỗi trận đồ bằng tổng trọng số của các đặc trưng thế trận ' +
      '(xem mục "AI tính thế nào"). Chạm để chọn, bàn cờ sẽ bày lại quân.</p>';
    adv.formations.forEach(function (r, i) {
      var f = D.formations[r.id];
      var b = el('button', { class: 'choice' + (st.own.formation === r.id ? ' picked' : ''), type: 'button' });
      b.innerHTML = '<div class="top"><span class="name">' + esc(f.name) + (i === 0 ? '<span class="badge rec">Quân sư chọn</span>' : '') +
        '</span><span class="score">' + pct(r.probability) + '</span></div><div class="meter"><i style="width:' + pct(r.probability) + '"></i></div>' +
        '<div class="desc">' + esc(f.description) + ' <span class="badge">Hành ' + ELEMENT_NAMES[f.element] + '</span></div>' + reasonsHtml(r);
      b.addEventListener('click', function () { TC.chooseOwn(st, r.id); app.selected = null; renderSetup(); });
      box.appendChild(b);
    });
    var more = el('p', {}, '<a href="' + GUIDE_URL + '" target="_blank" rel="noopener">Đọc hướng dẫn đầy đủ từng trận đồ</a> hoặc mở mục <button class="link-btn" data-help="tran_do">Trận đồ</button>.');
    box.appendChild(more);
    var nx = el('div', { class: 'row-btns' }, '<button class="btn primary">Chọn mưu kế</button>');
    nx.querySelector('button').addEventListener('click', function () { selectTab('t-muu'); });
    box.appendChild(nx);
  }

  function renderStratagems() {
    var adv = app.advice, box = $('#t-muu');
    box.innerHTML = '<p class="muted">Mỗi trận dùng được một mưu. Cơ hội thành công tăng khi mưu hợp với thế trận; mưu hỏng thì sĩ khí quân ta giảm nhẹ.</p>';
    var none = el('button', { class: 'choice' + (!app.pickedStratagem ? ' picked' : ''), type: 'button' },
      '<div class="top"><span class="name">Không dùng mưu</span></div><div class="desc">Đánh bằng trận hình và cách điều quân.</div>');
    none.addEventListener('click', function () { app.pickedStratagem = null; renderStratagems(); });
    box.appendChild(none);
    adv.stratagems.forEach(function (r, i) {
      var s = D.stratagems[r.id];
      var b = el('button', { class: 'choice' + (app.pickedStratagem === r.id ? ' picked' : ''), type: 'button' });
      b.innerHTML = '<div class="top"><span class="name">' + esc(s.name) + (i === 0 && r.score > 0 ? '<span class="badge rec">Quân sư chọn</span>' : '') +
        '</span><span class="score">thành ' + pct(r.chance) + '</span></div><div class="meter"><i style="width:' + pct(r.chance) + '"></i></div>' +
        '<div class="desc">' + esc(s.description) + '</div>' + reasonsHtml(r);
      b.addEventListener('click', function () { app.pickedStratagem = r.id; renderStratagems(); });
      box.appendChild(b);
    });
  }

  $('#setup-board').addEventListener('click', function (e) {
    var c = e.target.closest('.cell'); if (!c) return;
    var st = app.state, x = +c.getAttribute('data-x'), y = +c.getAttribute('data-y');
    var u = TC.unitAt(st, x, y);
    if (app.selected && (!u || u.side === 'own')) {
      if (u === app.selected) { app.selected = null; }
      else if (TC.moveInDeploy(st, app.selected, x, y)) app.selected = null;
      else if (u && u.side === 'own') app.selected = u;
    } else if (u && u.side === 'own') app.selected = u;
    renderSetupBoardOnly();
  });
  function renderSetupBoardOnly() {
    var zone = {};
    TC.deployZone(app.state, 'own').forEach(function (c) { zone[c[0] + ',' + c[1]] = 1; });
    paintBoard($('#setup-board'), app.state, { zone: zone, enemyKnown: TC.knowsEnemyFormation(app.state) });
  }

  $('#go-battle').addEventListener('click', function () {
    var st = app.state;
    app.selected = null;
    TC.startBattle(st, app.pickedStratagem);
    buildBoard($('#battle-board'));
    show('battle');
    app.logShown = 0;
    renderBattle();
    tutorial('start');
  });

  // ---------------------------------------------------------------- giao chiến
  function marksFor(u) {
    var st = app.state, m = { reach: {}, target: {} };
    if (!u || st.turn !== 'own' || u.acted) return m;
    if (!u.moved) TC.reachable(st, u).forEach(function (c) { m.reach[c.key] = 1; });
    TC.targetsFrom(st, u, u.x, u.y).forEach(function (e) { m.target[e.x + ',' + e.y] = 1; });
    if (!u.moved) {
      TC.reachable(st, u).forEach(function (c) {
        TC.targetsFrom(st, u, c.x, c.y).forEach(function (e) { m.target[e.x + ',' + e.y] = 1; });
      });
    }
    return m;
  }

  function renderBattle() {
    var st = app.state;
    paintBoard($('#battle-board'), st, marksFor(app.selected));
    var so = TC.sideSummary(st, 'own'), se = TC.sideSummary(st, 'enemy');
    $('#hud-round').textContent = 'Lượt ' + Math.min(st.round, TC.MAX_ROUNDS) + '/' + TC.MAX_ROUNDS;
    $('#hud-turn').textContent = st.over ? 'Hết trận' : (st.turn === 'own' ? 'Ta đi' : 'Địch đi');
    $('#hud-own-troops').style.width = pct(so.troops / so.troops0); $('#hud-own-morale').style.width = pct(so.morale);
    $('#hud-enemy-troops').style.width = pct(se.troops / se.troops0); $('#hud-enemy-morale').style.width = pct(se.morale);
    $('#hud-own-text').textContent = TC.fmt(so.troops) + ' quân, sĩ khí ' + pct(so.morale);
    $('#hud-enemy-text').textContent = TC.fmt(se.troops) + ' quân, sĩ khí ' + pct(se.morale);
    var log = $('#battle-log');
    for (; app.logShown < st.log.length; app.logShown++) {
      var l = st.log[app.logShown];
      log.insertBefore(el('li', { class: l.tone, text: 'Lượt ' + l.round + ': ' + l.text }), log.firstChild);
    }
    var disable = st.over || st.turn !== 'own' || app.busy;
    $('#btn-end-turn').disabled = disable; $('#btn-advisor').disabled = disable;
    $('#btn-done-unit').disabled = disable || !app.selected;
    renderUnitInfo();
  }

  function renderUnitInfo(target) {
    var u = app.selected, st = app.state, box = $('#unit-info');
    if (!u) { box.innerHTML = '<p class="muted">Chạm một đạo quân của ta để xem nước đi. Vùng xanh là chỗ đi tới được, ô viền đỏ là quân địch đánh được.</p>'; return; }
    var t = TC.UNIT_TYPES[u.type], tile = TC.TILES[st.map[u.y][u.x]];
    var html = '<h3>' + esc(t.name) + (u.hidden ? ' <span class="badge">đang ẩn</span>' : '') + '</h3><p>' + TC.fmt(u.hp) + ' / ' + TC.fmt(u.hp0) +
      ' quân, sĩ khí ' + pct(u.morale) + ', đứng trên ' + tile.name.toLowerCase() + '. Đi ' + t.move + ' ô, tầm đánh ' + TC.attackRange(st, u) + '.</p>' +
      '<p class="muted">' + (u.acted ? 'Đã đánh trong lượt này.' : u.moved ? 'Đã đi, còn đánh được nếu có địch trong tầm.' : 'Chưa đi.') + '</p>';
    if (target) {
      var est = TC.estimate(st, u, target);
      html += '<p>Nếu đánh ' + esc(TC.UNIT_TYPES[target.type].name.toLowerCase()) + ': diệt khoảng <b>' + TC.fmt(est.dmg) + '</b>' +
        (est.counter ? ', bị đánh trả khoảng ' + TC.fmt(est.counter) : '') + (est.mods.length ? ' (' + esc(est.mods.join(', ')) + ')' : '') + '.</p>';
    }
    box.innerHTML = html;
  }

  $('#battle-board').addEventListener('click', function (e) {
    var c = e.target.closest('.cell'); if (!c) return;
    var st = app.state; if (st.over || st.turn !== 'own' || app.busy) return;
    var x = +c.getAttribute('data-x'), y = +c.getAttribute('data-y');
    var u = TC.unitAt(st, x, y);
    var sel = app.selected;
    if (u && u.side === 'own') {
      app.selected = (sel === u) ? null : (u.acted ? null : u);
      renderBattle();
      if (u.acted) $('#unit-info').innerHTML = '<p class="muted">Đạo quân này đã đánh trong lượt này.</p>';
      tutorial('select');
      return;
    }
    if (!sel) {
      if (u && TC.visibleTo(u, 'own')) {
        var t = TC.UNIT_TYPES[u.type];
        $('#unit-info').innerHTML = '<h3>Địch: ' + esc(t.name) + '</h3><p>' + TC.fmt(u.hp) + ' quân, sĩ khí ' + pct(u.morale) + '.</p>';
      }
      return;
    }
    if (u && u.side === 'enemy' && TC.visibleTo(u, 'own')) {
      if (TC.targetsFrom(st, sel, sel.x, sel.y).indexOf(u) >= 0) { doAttack(sel, u); return; }
      if (!sel.moved) {
        // Tự tìm ô tốt nhất để vừa đi vừa đánh.
        var best = null;
        TC.reachable(st, sel).forEach(function (cell) {
          if (TC.targetsFrom(st, sel, cell.x, cell.y).indexOf(u) < 0) return;
          var ox = sel.x, oy = sel.y; sel.x = cell.x; sel.y = cell.y; var steps = sel.steps; sel.steps = Math.abs(cell.x - ox) + Math.abs(cell.y - oy);
          var est = TC.estimate(st, sel, u); sel.x = ox; sel.y = oy; sel.steps = steps;
          var v = est.dmg - est.counter + TC.TILES[st.map[cell.y][cell.x]].def * 10;
          if (!best || v > best.v) best = { cell: cell, v: v };
        });
        if (best) {
          TC.moveUnit(st, sel, best.cell.x, best.cell.y);
          renderBattle();
          if (sel.alive && TC.targetsFrom(st, sel, sel.x, sel.y).indexOf(u) >= 0) setTimeout(function () { doAttack(sel, u); }, 300);
          return;
        }
      }
      renderUnitInfo(u);
      return;
    }
    if (!sel.moved && (!u || (u.side === 'enemy' && u.hidden))) {
      var r = TC.moveUnit(st, sel, x, y);
      if (r.ok) {
        if (r.ambushed) floatText($('#battle-board'), sel.x, sel.y, 'Phục binh!');
        if (!TC.targetsFrom(st, sel, sel.x, sel.y).length) { sel.acted = true; app.selected = null; }
        renderBattle();
        tutorial('move');
        autoEndIfDone();
      }
    }
  });

  function doAttack(a, d) {
    var st = app.state;
    var res = TC.attack(st, a, d);
    if (!res.ok) return;
    floatText($('#battle-board'), d.x, d.y, '−' + TC.fmt(res.dmg));
    if (res.counter) floatText($('#battle-board'), a.x, a.y, '−' + TC.fmt(res.counter));
    app.selected = null;
    renderBattle();
    tutorial('attack');
    if (finishIfOver()) return;
    autoEndIfDone();
  }

  function autoEndIfDone() {
    var st = app.state;
    if (finishIfOver()) return;
    var left = TC.sideUnits(st, 'own').filter(function (u) { return !u.acted; });
    if (!left.length) setTimeout(endPlayerTurn, 400);
  }

  $('#btn-done-unit').addEventListener('click', function () {
    if (!app.selected) return;
    app.selected.acted = true; app.selected.moved = true; app.selected = null;
    renderBattle(); autoEndIfDone();
  });
  $('#btn-end-turn').addEventListener('click', endPlayerTurn);
  $('#btn-advisor').addEventListener('click', function () {
    var st = app.state; if (app.busy || st.turn !== 'own' || finishIfOver()) return;
    app.selected = null;
    var events = TC.aiTurn(st, 'own');
    playEvents(events, function () { endPlayerTurn(); });
  });

  function finishIfOver() {
    var st = app.state;
    if (!st.over) return false;
    if (!app.resultShown) { app.resultShown = true; renderBattle(); setTimeout(showResult, 500); }
    return true;
  }

  function endPlayerTurn() {
    var st = app.state;
    if (finishIfOver()) return;
    if (app.busy || st.turn !== 'own') return;
    app.selected = null;
    TC.endTurn(st);
    renderBattle();
    if (finishIfOver()) return;
    app.busy = true;
    setTimeout(function () {
      var events = TC.aiTurn(st, 'enemy');
      playEvents(events, function () {
        TC.endTurn(st);
        app.busy = false;
        renderBattle();
        if (!finishIfOver()) tutorial('turn');
      });
    }, 250);
  }

  // Diễn lại từng bước của AI cho người chơi theo dõi.
  function playEvents(events, done) {
    var st = app.state; app.busy = true;
    // Ghi lại vị trí cuối để diễn: đặt quân về chỗ cũ rồi di chuyển lần lượt.
    var finalPos = {}, alive = {};
    st.units.forEach(function (u) { finalPos[u.id] = [u.x, u.y]; alive[u.id] = u.alive; });
    var byId = {}; st.units.forEach(function (u) { byId[u.id] = u; });
    var moved = {};
    events.forEach(function (ev) { if (ev.kind === 'move' && !moved[ev.unit]) { moved[ev.unit] = ev.from; } });
    Object.keys(moved).forEach(function (id) { byId[id].x = moved[id][0]; byId[id].y = moved[id][1]; });
    var routedLater = {};
    events.forEach(function (ev) { (ev.routed || []).forEach(function (id) { routedLater[id] = 1; byId[id].alive = true; }); });
    paintBoard($('#battle-board'), st, {});
    var i = 0, delay = events.length > 14 ? 260 : 420;
    function step() {
      if (i >= events.length) {
        st.units.forEach(function (u) { u.x = finalPos[u.id][0]; u.y = finalPos[u.id][1]; u.alive = alive[u.id]; });
        app.busy = false;
        renderBattle();
        done();
        return;
      }
      var ev = events[i++];
      if (ev.kind === 'move') { byId[ev.unit].x = ev.to[0]; byId[ev.unit].y = ev.to[1]; }
      if (ev.kind === 'attack') {
        (ev.routed || []).forEach(function (id) { byId[id].alive = false; });
      }
      paintBoard($('#battle-board'), st, {});
      if (ev.kind === 'attack') {
        var t = byId[ev.target], a = byId[ev.unit];
        floatText($('#battle-board'), t.x, t.y, '−' + TC.fmt(ev.dmg));
        if (ev.counter) floatText($('#battle-board'), a.x, a.y, '−' + TC.fmt(ev.counter));
      }
      setTimeout(step, delay);
    }
    step();
  }

  // ------------------------------------------------------------------ kết quả
  function showResult() {
    var st = app.state, lv = app.level;
    var stars = TC.stars(st);
    if (app.levelIndex >= 0) saveStars(lv.id, stars);
    var title = st.winner === 'own' ? 'Thắng trận!' : st.winner === 'enemy' ? 'Thua trận' : 'Hòa';
    var so = TC.sideSummary(st, 'own'), se = TC.sideSummary(st, 'enemy');
    var adv = app.advice;
    var best = adv.formations[0];
    var html = '<p>' + esc(st.reason) + '</p>' +
      (stars ? '<p class="stars" style="color:var(--accent);font-size:1.5rem">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</p>' : '') +
      '<p>Ta còn ' + TC.fmt(so.troops) + ' / ' + TC.fmt(so.troops0) + ' quân, địch còn ' + TC.fmt(se.troops) + ' / ' + TC.fmt(se.troops0) + ' quân, sau ' +
      Math.min(st.round, TC.MAX_ROUNDS) + ' lượt.</p>' +
      '<h3>Bài học</h3><ul>' +
      '<li>Ta bày <b>' + esc(D.formations[st.own.formation].name) + '</b>' +
      (st.own.formation === best.id ? ', đúng trận quân sư chọn.' : '. Quân sư chấm cao nhất <b>' + esc(best.name) + '</b>: ' +
        BP.topReasons(best, 2, true).map(function (r) { return esc(r.label); }).join(', ') + '.') + '</li>' +
      '<li>Địch bày <b>' + esc(D.formations[st.enemy.formation].name) + '</b> vì ' +
      ((st.enemy.formationReasons || []).map(function (r) { return esc(r.label); }).join(', ') || 'thế chiến lược của nó') + '.</li>' +
      (lv.historical && lv.historical.formation ? '<li>Trong sử sách, người xưa dùng <b>' + esc(D.formations[lv.historical.formation].name) + '</b>' +
        (lv.historical.stratagem ? ' cùng mưu <b>' + esc(D.stratagems[lv.historical.stratagem].name) + '</b>' : '') + '.</li>' : '') +
      '</ul>';
    $('#result-title').textContent = title;
    $('#result-body').innerHTML = html;
    var hasNext = app.levelIndex >= 0 && app.levelIndex < MC.LEVELS.length - 1;
    $('#result-next').classList.toggle('hidden', !hasNext);
    $('#result').classList.remove('hidden');
  }
  $('#result-menu').addEventListener('click', function () { $('#result').classList.add('hidden'); show(app.levelIndex >= 0 ? 'levels' : 'custom'); });
  $('#result-retry').addEventListener('click', function () { $('#result').classList.add('hidden'); startLevel(app.level, app.levelIndex); });
  $('#result-next').addEventListener('click', function () {
    $('#result').classList.add('hidden');
    var i = app.levelIndex + 1; startLevel(MC.LEVELS[i], i);
  });

  // ------------------------------------------------------------ màn tập dượt
  var TIPS = {
    start: 'Lượt của ta. Chạm một đạo quân xanh: ô xanh là chỗ đi được, ô viền đỏ là quân địch đánh được. Chữ B là bộ binh, C cung nỏ, K kỵ binh, T là tướng.',
    select: 'Chạm một ô xanh để đi, hoặc chạm thẳng vào quân địch viền đỏ: quân ta tự tìm chỗ đứng tốt nhất rồi đánh. Đi xong mà không đánh thì bấm "Đạo này đứng yên".',
    move: 'Đứng cạnh quân địch thì phải dừng (vùng khống chế). Hai đạo cùng kẹp một đạo địch thì đánh mạnh hơn; đánh vào sau lưng còn mạnh hơn nữa.',
    attack: 'Mỗi đòn đánh cận chiến đều bị đánh trả. Cung nỏ bắn xa không bị đánh trả. Đạo quân mất quá 70% hoặc sĩ khí quá thấp sẽ tan vỡ.',
    turn: 'Khi quân ta đã đi hết, bấm "Kết thúc lượt" để địch đi. Không biết đi sao thì bấm "Quân sư đánh hộ lượt này" và xem AI đánh thế nào. Địch mất 60% quân hoặc sĩ khí sụp là ta thắng.'
  };
  function tutorial(evt) {
    var box = $('#tutorial-tip');
    if (!app.level || !app.level.tutorial) { box.classList.add('hidden'); return; }
    var order = ['start', 'select', 'move', 'attack', 'turn'];
    var idx = order.indexOf(evt);
    if (idx < app.tutorialStep) return;
    app.tutorialStep = idx + 1;
    box.innerHTML = '<b>Mẹo:</b> ' + esc(TIPS[evt]);
    box.classList.remove('hidden');
  }

  // ---------------------------------------------------------------- hướng dẫn
  function openHelp(tab) {
    $('#help').classList.remove('hidden');
    renderHelp(tab || 'cach_choi');
  }
  $('#help-close').addEventListener('click', function () { $('#help').classList.add('hidden'); });
  $('#help').addEventListener('click', function (e) { if (e.target.id === 'help') $('#help').classList.add('hidden'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { $('#help').classList.add('hidden'); } });
  $all('[data-help-tab]').forEach(function (t) { t.addEventListener('click', function () { renderHelp(t.getAttribute('data-help-tab')); }); });

  function renderHelp(tab) {
    $all('[data-help-tab]').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-help-tab') === tab); });
    var html = '';
    if (tab === 'cach_choi') {
      html = '<ol>' +
        '<li><b>Chọn màn</b> trong chiến dịch, hoặc tự đặt thế trận ở "Trận tự chọn".</li>' +
        '<li><b>Miếu toán:</b> xem bảy phép so sánh hai bên, phần thắng ước tính và thế chiến lược nên theo (tiến công, phòng ngự, quyết chiến...).</li>' +
        '<li><b>Chọn trận đồ:</b> quân sư chấm điểm từng trận đồ, giải thích vì sao hợp hay không hợp. Bàn cờ bày quân theo trận đã chọn; bạn có thể đổi chỗ từng đạo trong vùng sáng.</li>' +
        '<li><b>Chọn một mưu kế</b> (hoặc không). Mưu thành thì địch mất quân, mất sĩ khí, hoặc ta mạnh thêm; mưu hỏng thì sĩ khí ta giảm nhẹ.</li>' +
        '<li><b>Xuất quân.</b> Tướng địch cũng chọn trận và mưu bằng cùng bộ chấm điểm. Bên nào có tình báo giỏi hơn sẽ biết trước trận của bên kia.</li>' +
        '<li><b>Giao chiến theo lượt:</b> mỗi đạo quân đi một lần và đánh một lần trong lượt. Chạm quân ta, chạm ô xanh để đi, chạm quân địch viền đỏ để đánh.</li>' +
        '<li><b>Thắng</b> khi quân địch mất hơn 60% quân, sĩ khí trung bình dưới 15%, hoặc không còn đạo nào. Hết ' + TC.MAX_ROUNDS +
        ' lượt: bên giữ đất (chống xâm lược) mà chưa vỡ là thắng; nếu không ai giữ đất thì so quân còn lại và sĩ khí.</li>' +
        '<li><b>Sao:</b> 1 sao khi thắng, thêm 1 sao nếu còn từ 60% quân, thêm 1 sao nếu đánh tan địch trong 12 lượt.</li></ol>' +
        '<h3>Mẹo</h3><ul><li>Đứng cạnh quân địch thì phải dừng lại: dùng bộ binh làm tường chắn cho cung nỏ.</li>' +
        '<li>Kẹp một đạo địch từ nhiều phía, hoặc đánh vào sau lưng, sát thương tăng rõ.</li>' +
        '<li>Chiếm được doanh trại địch (ô cờ ⚑ ở hàng cuối của địch) thì toàn quân địch hoảng loạn; căn cứ bỏ trống thì càng nặng.</li>' +
        '<li>Quân mai phục nằm trong rừng, trên đồi thì địch không thấy. Đòn đầu tiên của phục binh rất mạnh.</li>' +
        '<li>Mất tướng thì cả quân dao động: giữ tướng ở hàng sau, gần quân mình (tướng còn giúp quân quanh mình đánh mạnh hơn).</li></ul>' +
        '<p>Bản hướng dẫn chi tiết: <a href="' + PLAY_GUIDE_URL + '" target="_blank" rel="noopener">docs/HUONG_DAN_CHOI.md</a>.</p>';
    } else if (tab === 'quan') {
      html = '<h3>Các loại quân</h3><dl>' + Object.keys(TC.UNIT_TYPES).map(function (k) {
        var t = TC.UNIT_TYPES[k];
        var extra = { bo: 'Nòng cốt, làm tường chắn. Hàng giáo của phương trận chặn kỵ binh.', cung: 'Bắn xa 3 ô (trên đồi 4 ô, mưa, sương, đêm thì kém đi), không bị đánh trả khi bắn.',
          ky: 'Đi xa, xông vào cung nỏ rất mạnh, nhưng yếu trong rừng và đầm lầy.', tuong: 'Quân quanh tướng (trong 2 ô) đánh mạnh hơn và hồi sĩ khí. Mất tướng thì cả quân dao động.' }[k];
        return '<dt>' + t.short + ': ' + esc(t.name) + '</dt><dd>Đi ' + t.move + ' ô, tầm đánh ' + t.range + '. ' + extra + '</dd>';
      }).join('') + '</dl><h3>Địa hình</h3><dl>' + Object.keys(TC.TILES).map(function (k) {
        var t = TC.TILES[k];
        var extra = { dong: 'Đi dễ, không có lợi gì thêm.', rung: 'Đi tốn 2, phòng ngự tốt, giấu được phục binh, kỵ binh đánh kém.',
          doi: 'Đi tốn 2, phòng ngự tốt, cung nỏ bắn xa thêm 1 ô, giấu được phục binh.', dam: 'Đi tốn 2 (kỵ binh 3), dễ bị đánh.',
          ben: 'Chỗ lội qua sông: đi tốn 2, đứng ở đây rất dễ bị đánh.', song: 'Không qua được, trừ ở bến lội.', nui: 'Không qua được.' }[k];
        return '<dt>' + esc(t.name) + '</dt><dd>' + extra + '</dd>';
      }).join('') + '</dl>';
    } else if (tab === 'tran_do') {
      html = '<p>Mười ba trận đồ lấy từ bộ AI binh pháp. Mỗi trận có đặc tính (tấn công, phòng ngự, bao vây, đột phá, cơ động, mai phục...) ' +
        'quyết định hệ số sức chiến đấu trong từng thế trận. <a href="' + GUIDE_URL + '" target="_blank" rel="noopener">Hướng dẫn đầy đủ ở kho Art-of-war</a>.</p>';
      html += Object.keys(D.formations).map(function (fid) {
        var f = D.formations[fid], gd = D.guide[fid] || {};
        return '<div class="form-item"><h3>' + esc(f.name) + ' <span class="badge">Hành ' + ELEMENT_NAMES[f.element] + '</span></h3>' +
          '<img src="tran_do/' + fid + '.svg" alt="Sơ đồ ' + esc(f.name) + '" loading="lazy">' +
          '<p>' + esc(f.description) + '</p><dl><dt>Khi nào dùng</dt><dd>' + esc(gd.when || '') + '</dd><dt>Mạnh</dt><dd>' + esc(gd.strengths || '') +
          '</dd><dt>Yếu</dt><dd>' + esc(gd.weaknesses || '') + '</dd><dt>Cách khắc chế</dt><dd>' + esc(gd.counters || '') + '</dd>' +
          '<dt>Trong trò chơi</dt><dd>' + gameNote(fid) + '</dd><dt>Ví dụ</dt><dd>' + esc(f.example) + '</dd></dl></div>';
      }).join('');
    } else if (tab === 'muu_ke') {
      html = '<p>Mỗi trận chọn một mưu. Cơ hội thành = cơ hội gốc + 0,15 × điểm phù hợp với thế trận (tối thiểu 5%, tối đa 95%).</p>' +
        Object.keys(D.stratagems).map(function (sid) {
          var s = D.stratagems[sid], e = s.effects, parts = [];
          if (e.enemy_loss) parts.push('địch mất ' + pct(e.enemy_loss) + ' quân');
          if (e.enemy_morale) parts.push('sĩ khí địch −' + Math.round(e.enemy_morale * 100));
          if (e.own_morale) parts.push('sĩ khí ta +' + Math.round(e.own_morale * 100));
          if (e.own_power && e.own_power !== 1) parts.push('sức đánh ta ×' + e.own_power);
          if (e.enemy_attrition) parts.push('sĩ khí địch hao ' + Math.round(e.enemy_attrition * 100) + ' mỗi lượt');
          var req = Object.keys(s.requires || {}).map(function (k) { return D.featureLabels[k] || k; });
          return '<div class="form-item"><h3>' + esc(s.name) + '</h3><p>' + esc(s.description) + '</p><p><b>Khi thành:</b> ' + parts.join(', ') +
            '. <b>Cơ hội gốc:</b> ' + pct(e.success || 0.5) + '.' + (req.length ? ' <b>Cần:</b> ' + esc(req.join(', ')) + '.' : '') + '</p><p class="muted">' + esc(s.example) + '</p></div>';
        }).join('');
    } else if (tab === 'ai') {
      html = '<h3>Chọn trận đồ và mưu kế</h3><p>AI rút khoảng 40 đặc trưng số từ thế trận (tỉ lệ binh lực, sĩ khí hơn kém, đất hẹp, có sông, tướng địch kiêu...). ' +
        'Mỗi trận đồ có một bộ trọng số; điểm = Σ trọng số × đặc trưng, cộng thêm điểm hợp với thế chiến lược và điểm khắc chế ngũ hành (Kim khắc Mộc, Mộc khắc Thổ, ' +
        'Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim) nếu biết trận đối phương. Điểm được đổi thành phần trăm bằng softmax. Quân sư của bạn và tướng địch dùng ' +
        'chung bộ trọng số này, tướng địch nhìn thế trận từ phía nó.</p>' +
        '<h3>Điều quân trên bàn cờ</h3><p>Mỗi đạo quân của AI xét mọi ô đi tới được và chấm điểm từng ô:</p>' +
        '<p><b>điểm = a × lợi khi đánh + b × tiến gần địch + c × giữ vị trí + d × địa hình phòng ngự + e × đứng cạnh quân mình − f × nguy cơ bị đánh</b></p>' +
        '<table class="compare"><tr><td><b>Thế</b></td><td>a</td><td>b</td><td>c</td><td>d</td><td>e</td><td>f</td></tr>' +
        Object.keys(TC.AI_WEIGHTS).map(function (k) {
          var w = TC.AI_WEIGHTS[k];
          return '<tr><td>' + esc(POSTURE_NAMES[k]) + '</td><td>' + [w.attack, w.advance, w.hold, w.terrain, w.cohesion, w.threat].join('</td><td>') + '</td></tr>';
        }).join('') + '</table>' +
        '<p>Cung nỏ sợ bị đánh gấp rưỡi, tướng gấp đôi. Phục binh được cộng điểm khi nằm im cho tới lúc địch đến gần 2 ô. Kỵ binh và phục binh được cộng điểm khi tiến về doanh trại trống của đối phương. ' +
        'Bên xâm lược luôn đánh theo thế tiến công; bên phòng ngự sau lượt 8 sẽ chuyển sang tiến công nếu không phải giữ đất.</p>' +
        '<p>Bộ AI binh pháp gốc (Python, có học lại trọng số bằng mô phỏng) nằm ở kho <a href="https://github.com/giang3e-web/Art-of-war" target="_blank" rel="noopener">Art-of-war</a>.</p>';
    }
    $('#help-body').innerHTML = html;
    $('#help-body').scrollTop = 0;
  }

  function gameNote(fid) {
    var t = D.formations[fid].traits, notes = [];
    if (t.envelop >= 0.5) notes.push('đánh kẹp được cộng thêm nhiều');
    if (t.breakthrough >= 0.6) notes.push('bộ binh, kỵ binh xung phong (đi từ 2 ô trở lên rồi đánh) mạnh hơn');
    if (t.defense >= 0.7) notes.push('đạo quân có từ 2 đạo bạn đứng cạnh thì chịu đòn tốt hơn');
    if (t.ambush >= 0.5) notes.push('quân đặt trên rừng, đồi trong nửa bàn cờ của mình được giấu kín, đòn đầu rất mạnh');
    if (t.all_round >= 0.7) notes.push('không sợ bị đánh sau lưng');
    if (t.cohesion >= 0.8) notes.push('cần kỷ luật cao, quân kém kỷ luật bị trừ hệ số');
    if (fid === 'boi_thuy') notes.push('bày ngay trước sông, hai đầu là kỳ binh ẩn; ở đất chết sĩ khí +30');
    if (fid === 'phong_tuyen_song') notes.push('bày sát bờ sông, có sông thì hệ số +0,25');
    if (fid === 'phuong_tran') notes.push('kỵ binh địch đánh vào bộ binh của trận này bị giảm sức');
    return esc(notes.join('; ') || 'trận cân bằng, không có luật riêng') + '.';
  }

  // Cho phép kiểm thử tự động điều khiển trò chơi.
  window.TranDoApp = { app: app, startLevel: startLevel, show: show, endPlayerTurn: endPlayerTurn, openHelp: openHelp };
})();
