// Giao diện trò chơi: màn hình, bàn cờ, bày trận, giao chiến, hướng dẫn, đa ngôn ngữ.
(function () {
  'use strict';
  var D = window.BP_DATA, BP = window.BP, TC = window.TC, MC = window.MC, I = window.I18N, HV = window.HV;
  var W = TC.W, H = TC.H;
  var t = I.t, pct = I.pct, num = I.num;
  var GUIDE_URL = 'https://github.com/giang3e-web/Art-of-war/blob/main/docs/HUONG_DAN_TRAN_DO.md';
  var PLAY_GUIDE_URL = 'https://github.com/giang3e-web/Game-of-war/blob/main/docs/HUONG_DAN_CHOI.md';
  var ART_URL = 'https://github.com/giang3e-web/Art-of-war';

  var app = { state: null, level: null, levelIndex: -1, selected: null, busy: false, tab: 't-mieu', tutorialStep: 0, helpTab: null };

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
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function troops(n) { return num(n); }

  // Tên đã dịch của dữ liệu.
  function fName(id) { return t('f.' + id + '.name'); }
  function sName(id) { return t('s.' + id + '.name'); }
  function uName(type) { return t('unit.' + type); }
  function uLc(type) { return t('unitlc.' + type); }
  function levelText(lv, field) {
    if (lv.id === 'tu_chon') return t(field === 'title' ? 'ui.custom_level_title' : 'ui.custom_level_brief');
    var k = 'level.' + lv.id + '.' + field;
    var v = t(k);
    return v === k ? (lv[field] || '') : v;
  }
  function featLabel(k) { return t('feat.' + k); }
  function reasons(rec, n, positive) {
    return rec.contributions.filter(function (c) { return c[0] !== 'bias' && (c[1] > 0) === positive && Math.abs(c[1]) > 1e-9; })
      .slice(0, n).map(function (c) { return featLabel(c[0]); });
  }
  function sep() { return t('ui.list_sep'); }

  // ---------------------------------------------------------------- ngôn ngữ
  function applyStatic() {
    document.title = t('ui.doc_title');
    $all('[data-i18n]').forEach(function (e) { e.innerHTML = t(e.getAttribute('data-i18n')); });
    $all('[data-i18n-aria]').forEach(function (e) { e.setAttribute('aria-label', t(e.getAttribute('data-i18n-aria'))); });
    var sel = $('#lang-select');
    if (!sel.options.length) {
      I.LANGS.forEach(function (l) { sel.appendChild(el('option', { value: l.code, text: l.name, lang: l.code })); });
    }
    sel.value = I.lang();
    $('#hero-art').innerHTML = ['tuong', 'ky', 'bo', 'cung'].map(function (k, i) {
      return '<span class="sw ' + (i % 2 ? 'enemy' : 'own') + '">' + HV.unit(k) + '</span>';
    }).join('');
  }
  $('#lang-select').addEventListener('change', function (e) {
    I.setLang(e.target.value);
    rerenderAll();
  });
  function rerenderAll() {
    applyStatic();
    var active = ($('.screen.active') || {}).id;
    if (active === 'levels') renderLevels();
    if (active === 'custom') renderCustomForm();
    if (app.state && active === 'setup') { renderSetupTexts(); renderSetup(); renderLegend('#setup-legend'); }
    if (app.state && active === 'battle') { app.logShown = 0; $('#battle-log').innerHTML = ''; renderBattle(); renderLegend('#battle-legend'); }
    if (!$('#help').classList.contains('hidden')) renderHelp(app.helpTab || 'cach_choi');
    if (!$('#result').classList.contains('hidden')) showResult();
  }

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
      c.innerHTML = '<h3>' + esc(t('ui.level_n', { n: num(i + 1) })) + ' ' + esc(levelText(lv, 'title')) + '</h3>' +
        '<div class="stars" aria-label="' + esc(t('ui.stars_aria', { n: num(n) })) + '">' + '★'.repeat(n) + '☆'.repeat(3 - n) + '</div>' +
        '<p>' + esc(levelText(lv, 'brief')) + '</p>';
      var b = el('button', { class: 'btn primary', text: n ? t('ui.btn_replay') : t('ui.btn_enter') });
      b.addEventListener('click', function () { startLevel(lv, i); });
      c.appendChild(b);
      box.appendChild(c);
    });
  }

  // ------------------------------------------------------------ trận tự chọn
  var CUSTOM_FIELDS = {
    chien_truong: [['terrain', 'select', function () { return Object.keys(D.diaHinh).map(function (k) { return [k, t('dh.' + k + '.name')]; }); }],
      ['ground', 'select', function () { return Object.keys(D.cuuDia).map(function (k) { return [k, t('cd.' + k + '.name')]; }); }],
      ['weather', 'select', function () { return ['quang', 'mua', 'suong_mu', 'gio_lon', 'nong', 'ret'].map(function (k) { return [k, t('weather.' + k)]; }); }],
      ['river', 'check'], ['tidal', 'check'], ['forest', 'check'], ['mountains', 'check'], ['marsh', 'check'], ['night', 'check']],
    the_tran: [['defending_homeland', 'check'], ['popular_support', 'range'], ['enemy_unaccustomed_climate', 'check']],
    force: [['troops', 'number'], ['morale', 'range'], ['training', 'range'], ['discipline', 'range'], ['general', 'range'],
      ['unity', 'range'], ['supply', 'range'], ['intel', 'range'], ['cavalry', 'range'], ['archers', 'range'],
      ['terrain_familiarity', 'range'], ['holds_high_ground', 'check']],
    enemyFlags: [['arrogant', 'check'], ['far_from_base', 'check'], ['wants_quick_victory', 'check'], ['camps_concentrated', 'check'],
      ['has_allies', 'check'], ['base_undefended', 'check']]
  };
  var customSituation = JSON.parse(JSON.stringify(MC.CUSTOM_DEFAULT.situation));

  function fieldHtml(prefix, f, obj) {
    var id = prefix + '.' + f[0], v = obj[f[0]], label = esc(t('cf.' + f[0]));
    if (f[1] === 'select') return '<label>' + label + '<select data-k="' + id + '">' + f[2]().map(function (o) {
      return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    if (f[1] === 'check') return '<label>' + label + '<input type="checkbox" data-k="' + id + '"' + (v ? ' checked' : '') + '></label>';
    if (f[1] === 'number') return '<label>' + label + '<input type="number" min="1000" step="1000" data-k="' + id + '" value="' + (v || 10000) + '"></label>';
    var val = v === undefined ? 0.5 : v;
    return '<label>' + label + ' <output>' + num(val, 2) + '</output><input type="range" min="0" max="1" step="0.05" data-k="' + id + '" value="' + val + '"></label>';
  }
  function renderCustomForm() {
    var s = customSituation;
    $('#custom-form').innerHTML =
      '<fieldset><legend>' + esc(t('ui.fs_battlefield')) + '</legend>' + CUSTOM_FIELDS.chien_truong.map(function (f) { return fieldHtml('battlefield', f, s.battlefield); }).join('') +
      CUSTOM_FIELDS.the_tran.map(function (f) { return fieldHtml('root', f, s); }).join('') + '</fieldset>' +
      '<fieldset><legend>' + esc(t('ui.fs_own')) + '</legend>' + CUSTOM_FIELDS.force.map(function (f) { return fieldHtml('own', f, s.own); }).join('') + '</fieldset>' +
      '<fieldset><legend>' + esc(t('ui.fs_enemy')) + '</legend>' + CUSTOM_FIELDS.force.concat(CUSTOM_FIELDS.enemyFlags).map(function (f) { return fieldHtml('enemy', f, s.enemy); }).join('') + '</fieldset>';
  }
  $('#custom-form').addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    var parts = k.split('.'), obj = parts[0] === 'root' ? customSituation : customSituation[parts[0]];
    var v = e.target.type === 'checkbox' ? e.target.checked : (e.target.type === 'range' || e.target.type === 'number') ? Number(e.target.value) : e.target.value;
    obj[parts[1]] = v;
    var out = e.target.parentNode.querySelector('output'); if (out) out.textContent = num(v, 2);
  });
  $('#custom-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#custom-start').addEventListener('click', function () {
    var lv = JSON.parse(JSON.stringify(MC.CUSTOM_DEFAULT));
    lv.situation = JSON.parse(JSON.stringify(customSituation));
    startLevel(lv, -1);
  });
  // Tên đạo quân: màn lịch sử giữ tên gốc bằng tiếng Việt, ngôn ngữ khác gọi chung "quân ta/quân địch".
  function forceName(side) {
    var f = app.state.situation[side];
    if (I.lang() === 'vi' && app.level.id !== 'tu_chon' && f.name) return f.name;
    return t(side === 'own' ? 'ui.force_own_name' : 'ui.force_enemy_name');
  }

  // ------------------------------------------------------------------ bàn cờ
  function buildBoard(box) {
    box.innerHTML = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) box.appendChild(el('div', { class: 'cell', 'data-x': x, 'data-y': y }));
  }
  function hpLevel(r) { return r > 0.6 ? 'l3' : r > 0.3 ? 'l2' : 'l1'; }
  function shortTroops(n) { return n >= 1000 ? t('ui.thousand', { n: num(n / 1000, n < 10000 ? 1 : 0) }) : num(n); }

  function paintBoard(box, st, marks) {
    marks = marks || {};
    $all('.cell', box).forEach(function (c) {
      var x = +c.getAttribute('data-x'), y = +c.getAttribute('data-y'), tt = st.map[y][x], k = x + ',' + y;
      c.className = 'cell ' + tt + (marks.zone && marks.zone[k] ? ' zone' : '') + (marks.reach && marks.reach[k] ? ' reach' : '') +
        (marks.target && marks.target[k] ? ' target' : '');
      var campSide = TC.isCamp('enemy', x, y) ? 'enemy' : TC.isCamp('own', x, y) ? 'own' : null;
      c.innerHTML = campSide ? '<span class="camp">' + HV.camp(campSide, st[campSide].campLost) + '</span>' : '';
      c.title = t('tile.' + tt) + (campSide ? ', ' + t(campSide === 'enemy' ? 'ui.camp_enemy' : 'ui.camp_own') : '');
    });
    $all('.unit', box).forEach(function (u) { u.remove(); });
    var canPlay = st.phase === 'battle' && st.turn === 'own' && !st.over;
    st.units.forEach(function (u) {
      if (!u.alive) return;
      if (u.side === 'enemy' && u.hidden) return;
      var unknown = u.side === 'enemy' && marks.enemyKnown === false;
      var cls = 'unit ' + u.side + ' ' + u.type + (u.acted ? ' done' : '') + (u.side === 'own' && u.hidden ? ' hidden-own' : '') +
        (app.selected === u ? ' selected' : '') + (unknown ? ' unknown' : '') + (canPlay && u.side === 'own' && !u.acted ? ' can-act' : '');
      var d = el('div', { class: cls, 'data-id': u.id });
      d.style.left = (u.x / W * 100) + '%'; d.style.top = (u.y / H * 100) + '%';
      var r = u.hp / u.hp0;
      d.innerHTML = '<div class="tok">' + (unknown ? '?' : HV.unit(u.type)) + (unknown ? '' : '<span class="n">' + shortTroops(u.hp) + '</span>') + '</div>' +
        (unknown ? '' : '<div class="bars"><span class="hp ' + hpLevel(r) + '"><i style="width:' + Math.round(r * 100) + '%"></i></span>' +
          '<span class="mo"><i style="width:' + Math.round(u.morale * 100) + '%"></i></span></div>');
      d.setAttribute('aria-label', t(u.side === 'own' ? 'ui.unit_aria_own' : 'ui.unit_aria_enemy', { name: unknown ? '?' : uName(u.type) }));
      box.appendChild(d);
    });
  }
  function floatText(box, x, y, text) {
    var f = el('div', { class: 'float', text: text });
    f.style.left = (x / W * 100) + '%'; f.style.top = (y / H * 100) + '%';
    box.appendChild(f);
    setTimeout(function () { f.remove(); }, 1200);
  }
  function renderLegend(sel) {
    var units = ['bo', 'cung', 'ky', 'tuong'].map(function (k) {
      return '<span class="it"><span class="sw own">' + HV.unit(k) + '</span>' + esc(uName(k)) + '</span>';
    }).join('');
    var sides = '<span class="it"><span class="sw own"></span>' + esc(t('ui.legend_own')) + '</span>' +
      '<span class="it"><span class="sw enemy"></span>' + esc(t('ui.legend_enemy')) + '</span>';
    var tiles = ['rung', 'doi', 'dam', 'ben', 'song', 'nui'].map(function (k) {
      return '<span class="it"><span class="sw t-' + k + '"></span>' + esc(t('tile.' + k)) + '</span>';
    }).join('');
    $(sel).innerHTML = units + sides + tiles;
  }

  // --------------------------------------------------------------- bày trận
  function startLevel(lv, index) {
    app.level = lv; app.levelIndex = index; app.selected = null; app.tutorialStep = 0; app.resultShown = false; app.busy = false;
    app.state = TC.newBattle(lv, { difficulty: $('#difficulty').value });
    app.advice = TC.advise(app.state);
    TC.chooseOwn(app.state, app.advice.formations[0].id);
    app.pickedStratagem = null;
    buildBoard($('#setup-board'));
    renderSetupTexts();
    renderSetup();
    renderLegend('#setup-legend');
    selectTab('t-mieu');
    show('setup');
  }
  function renderSetupTexts() {
    var lv = app.level, i = app.levelIndex;
    $('#setup-title').textContent = (i >= 0 ? t('ui.level_n', { n: num(i + 1) }) + ' ' : '') + levelText(lv, 'title');
    var note = lv.note ? levelText(lv, 'note') : '';
    $('#setup-brief').textContent = levelText(lv, 'brief') + (note ? ' ' + note : '');
  }
  function zoneMarks() {
    var zone = {};
    TC.deployZone(app.state, 'own').forEach(function (c) { zone[c[0] + ',' + c[1]] = 1; });
    return { zone: zone, enemyKnown: TC.knowsEnemyFormation(app.state) };
  }
  function renderSetup() {
    paintBoard($('#setup-board'), app.state, zoneMarks());
    renderMieuToan(); renderFormations(); renderStratagems();
  }
  function selectTab(id) {
    app.tab = id;
    $all('#setup .tab').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-tab') === id); });
    $all('#setup .tab-body').forEach(function (b) { b.classList.toggle('active', b.id === id); });
  }
  $all('#setup .tab').forEach(function (x) { x.addEventListener('click', function () { selectTab(x.getAttribute('data-tab')); }); });

  function forceLine(side) {
    var f = app.state.situation[side];
    return esc(t('ui.force_line', { name: forceName(side), troops: troops(f.troops), morale: pct(f.morale), general: pct(f.general),
      cav: pct(f.cavalry), arch: pct(f.archers) }));
  }

  function renderMieuToan() {
    var st = app.state, adv = app.advice, b = st.situation.battlefield;
    var rows = D.thatKe.map(function (k) {
      var v = adv.temple.comparisons[k.id];
      var left = v >= 0 ? 50 : 50 + v * 50, width = Math.abs(v) * 50;
      return '<tr><td>' + esc(t('thatke.' + k.id)) + '</td><td><div class="bar2"><span class="mid"></span><i style="left:' + left + '%;width:' + width +
        '%;background:' + (v >= 0 ? 'var(--own)' : 'var(--enemy)') + '"></i></div></td></tr>';
    }).join('');
    var stance = adv.stance;
    var flags = [t('dh.' + b.terrain + '.name'), t('cd.' + b.ground + '.name'), t('weather.' + b.weather)];
    ['river', 'tidal', 'forest', 'mountains', 'marsh', 'night'].forEach(function (k) { if (b[k]) flags.push(t('bf.' + k)); });
    var html = '<div class="panel"><h3>' + esc(t('ui.sides_title')) + '</h3><p><span class="badge own">' + esc(t('ui.side_own')) + '</span> ' + forceLine('own') +
      '</p><p><span class="badge enemy">' + esc(t('ui.side_enemy')) + '</span> ' + forceLine('enemy') + '</p>' +
      '<p class="muted">' + esc(flags.join(sep())) + '</p></div>' +
      '<div class="panel"><h3>' + esc(t('ui.thatke_title')) + '</h3><table class="compare">' + rows + '</table>' +
      '<p>' + esc(t('ui.win_est')) + ' <span class="big-num">' + pct(adv.temple.win_probability) + '</span></p></div>' +
      '<div class="panel"><h3>' + esc(t('ui.stance_title', { name: t('posture.' + stance.posture) })) + '</h3>' +
      '<p><b>' + esc(t('rule.' + stance.rule.stance + '.name')) + '</b> (' + esc(t('ui.ratio', { r: num(stance.ratio, 2) })) + '). ' + esc(t('rule.' + stance.rule.stance + '.advice')) + '</p>' +
      '<p><b>' + esc(t('dh.' + b.terrain + '.name')) + ':</b> ' + esc(t('dh.' + b.terrain + '.advice')) + '</p>' +
      '<p><b>' + esc(t('cd.' + b.ground + '.name')) + ':</b> ' + esc(t('cd.' + b.ground + '.advice')) + '</p>' +
      stance.notes.map(function (n) { return '<p>' + esc(t('note.' + n)) + '</p>'; }).join('') + '</div>' +
      '<div class="panel"><h3>' + esc(t('ui.intel_title')) + '</h3><p>' + (TC.knowsEnemyFormation(st)
        ? t('ui.intel_known', { form: esc(fName(st.enemy.formation)) }) : esc(t('ui.intel_unknown'))) +
      (TC.enemyKnowsOwn(st) ? ' ' + esc(t('ui.intel_enemy_knows')) : '') + '</p></div>' +
      '<div class="row-btns"><button class="btn primary" id="to-formations">' + esc(t('ui.btn_to_formations')) + '</button></div>';
    $('#t-mieu').innerHTML = html;
    $('#to-formations').addEventListener('click', function () { selectTab('t-tran'); });
  }

  function reasonsHtml(rec) {
    return '<ul class="reasons">' + reasons(rec, 3, true).map(function (r) { return '<li class="plus">+ ' + esc(r) + '</li>'; }).join('') +
      reasons(rec, 2, false).map(function (r) { return '<li class="minus">− ' + esc(r) + '</li>'; }).join('') + '</ul>';
  }

  function renderFormations() {
    var st = app.state, adv = app.advice, box = $('#t-tran');
    box.innerHTML = '<p class="muted">' + esc(t('ui.formations_intro')) + '</p>';
    adv.formations.forEach(function (r, i) {
      var f = D.formations[r.id];
      var b = el('button', { class: 'choice' + (st.own.formation === r.id ? ' picked' : ''), type: 'button' });
      b.innerHTML = '<div class="top"><span class="name">' + esc(fName(r.id)) + (i === 0 ? ' <span class="badge rec">' + esc(t('ui.badge_rec')) + '</span>' : '') +
        '</span><span class="score">' + pct(r.probability) + '</span></div><div class="meter"><i style="width:' + Math.round(r.probability * 100) + '%"></i></div>' +
        '<div class="desc">' + esc(t('f.' + r.id + '.description')) + ' <span class="badge">' + esc(t('ui.element', { e: t('element.' + f.element) })) + '</span></div>' + reasonsHtml(r);
      b.addEventListener('click', function () { TC.chooseOwn(st, r.id); app.selected = null; renderSetup(); });
      box.appendChild(b);
    });
    box.appendChild(el('p', {}, '<a href="' + GUIDE_URL + '" target="_blank" rel="noopener">' + esc(t('ui.guide_link')) + '</a> ' + esc(t('ui.or_open')) +
      ' <button class="link-btn" data-help="tran_do">' + esc(t('ui.nav_formations')) + '</button>.'));
    var nx = el('div', { class: 'row-btns' }, '<button class="btn primary">' + esc(t('ui.btn_to_strats')) + '</button>');
    nx.querySelector('button').addEventListener('click', function () { selectTab('t-muu'); });
    box.appendChild(nx);
  }

  function renderStratagems() {
    var adv = app.advice, box = $('#t-muu');
    box.innerHTML = '<p class="muted">' + esc(t('ui.strats_intro')) + '</p>';
    var none = el('button', { class: 'choice' + (!app.pickedStratagem ? ' picked' : ''), type: 'button' },
      '<div class="top"><span class="name">' + esc(t('ui.no_strat')) + '</span></div><div class="desc">' + esc(t('ui.no_strat_desc')) + '</div>');
    none.addEventListener('click', function () { app.pickedStratagem = null; renderStratagems(); });
    box.appendChild(none);
    adv.stratagems.forEach(function (r, i) {
      var b = el('button', { class: 'choice' + (app.pickedStratagem === r.id ? ' picked' : ''), type: 'button' });
      b.innerHTML = '<div class="top"><span class="name">' + esc(sName(r.id)) + (i === 0 && r.score > 0 ? ' <span class="badge rec">' + esc(t('ui.badge_rec')) + '</span>' : '') +
        '</span><span class="score">' + esc(t('ui.chance', { p: pct(r.chance) })) + '</span></div><div class="meter"><i style="width:' + Math.round(r.chance * 100) + '%"></i></div>' +
        '<div class="desc">' + esc(t('s.' + r.id + '.description')) + '</div>' + reasonsHtml(r);
      b.addEventListener('click', function () { app.pickedStratagem = r.id; renderStratagems(); });
      box.appendChild(b);
    });
  }

  $('#setup-board').addEventListener('click', function (e) {
    var c = e.target.closest('.cell'); if (!c) return;
    var st = app.state, x = +c.getAttribute('data-x'), y = +c.getAttribute('data-y');
    var u = TC.unitAt(st, x, y);
    if (app.selected && (!u || u.side === 'own')) {
      if (u === app.selected) app.selected = null;
      else if (TC.moveInDeploy(st, app.selected, x, y)) app.selected = null;
      else if (u && u.side === 'own') app.selected = u;
    } else if (u && u.side === 'own') app.selected = u;
    paintBoard($('#setup-board'), st, zoneMarks());
  });

  $('#go-battle').addEventListener('click', function () {
    app.selected = null;
    TC.startBattle(app.state, app.pickedStratagem);
    buildBoard($('#battle-board'));
    show('battle');
    app.logShown = 0;
    $('#battle-log').innerHTML = '';
    renderLegend('#battle-legend');
    renderBattle();
    tutorial('start');
  });

  // ------------------------------------------------------------- chiến báo
  function effectsText(sid) {
    var e = D.stratagems[sid].effects, parts = [];
    if (e.enemy_loss) parts.push(t('eff.enemy_loss', { p: pct(e.enemy_loss) }));
    if (e.enemy_morale) parts.push(t('eff.enemy_morale', { n: num(Math.round(e.enemy_morale * 100)) }));
    if (e.own_morale) parts.push(t('eff.own_morale', { n: num(Math.round(e.own_morale * 100)) }));
    if (e.own_power && e.own_power !== 1) parts.push(t('eff.own_power', { n: num(e.own_power, 2) }));
    if (e.enemy_attrition) parts.push(t('eff.enemy_attrition', { n: num(Math.round(e.enemy_attrition * 100)) }));
    return parts.join(sep());
  }
  function modsText(mods) {
    if (!mods || !mods.length) return '';
    return t('log.mods', { list: mods.map(function (m) {
      var p = m[1] || {};
      return t('mod.' + m[0], p.tile ? { tile: t('tilelc.' + p.tile) } : (p.n ? { n: num(p.n) } : {}));
    }).join(sep()) });
  }
  function logText(l) {
    var p = l.p || {}, q = {};
    switch (l.k) {
      case 'spy_switch': q.form = fName(p.form); break;
      case 'deploy': q = { own: fName(p.own), om: num(p.om, 2), enemy: fName(p.enemy), em: num(p.em, 2) }; break;
      case 'strat_fail_own': case 'strat_fail_enemy': q = { strat: sName(p.strat), p: pct(p.p) }; break;
      case 'strat_ok_own': case 'strat_ok_enemy': q = { strat: sName(p.strat), effects: effectsText(p.strat) }; break;
      case 'reveal_own': case 'reveal_enemy': case 'camp_own': case 'camp_enemy': q = { n: num(p.n) }; break;
      case 'melee_own': case 'melee_enemy': case 'shoot_own': case 'shoot_enemy':
        q = { att: uName(p.att), def: uLc(p.def), dmg: troops(p.dmg), counter: p.counter > 0 ? t('log.lost', { n: troops(p.counter) }) : '', mods: modsText(p.mods) }; break;
      case 'rout_own': case 'rout_enemy': q = { unit: uLc(p.unit) }; break;
      default: break;
    }
    return t('log.' + l.k, q);
  }

  // ---------------------------------------------------------------- giao chiến
  function marksFor(u) {
    var st = app.state, m = { reach: {}, target: {} };
    if (!u || st.turn !== 'own' || u.acted) return m;
    TC.targetsFrom(st, u, u.x, u.y).forEach(function (e) { m.target[e.x + ',' + e.y] = 1; });
    if (!u.moved) {
      TC.reachable(st, u).forEach(function (c) {
        m.reach[c.key] = 1;
        TC.targetsFrom(st, u, c.x, c.y).forEach(function (e) { m.target[e.x + ',' + e.y] = 1; });
      });
    }
    return m;
  }

  function renderBattle() {
    var st = app.state;
    paintBoard($('#battle-board'), st, marksFor(app.selected));
    var so = TC.sideSummary(st, 'own'), se = TC.sideSummary(st, 'enemy');
    $('#hud-round').textContent = t('ui.hud_round', { n: num(Math.min(st.round, TC.MAX_ROUNDS)), max: num(TC.MAX_ROUNDS) });
    $('#hud-turn').textContent = st.over ? t('ui.turn_over') : (st.turn === 'own' ? t('ui.turn_own') : t('ui.turn_enemy'));
    $('#hud-own-troops').style.width = Math.round(so.troops / so.troops0 * 100) + '%'; $('#hud-own-morale').style.width = Math.round(so.morale * 100) + '%';
    $('#hud-enemy-troops').style.width = Math.round(se.troops / se.troops0 * 100) + '%'; $('#hud-enemy-morale').style.width = Math.round(se.morale * 100) + '%';
    $('#hud-own-text').textContent = t('ui.hud_side', { troops: troops(so.troops), morale: pct(so.morale) });
    $('#hud-enemy-text').textContent = t('ui.hud_side', { troops: troops(se.troops), morale: pct(se.morale) });
    var log = $('#battle-log');
    for (; app.logShown < st.log.length; app.logShown++) {
      var l = st.log[app.logShown];
      log.insertBefore(el('li', { class: l.tone, text: t('ui.log_line', { n: num(l.round), text: logText(l) }) }), log.firstChild);
    }
    var disable = st.over || st.turn !== 'own' || app.busy;
    $('#btn-end-turn').disabled = disable; $('#btn-advisor').disabled = disable;
    $('#btn-done-unit').disabled = disable || !app.selected;
    renderUnitInfo();
  }

  function bigIcon(u) { return '<span class="sw ' + u.side + '">' + HV.unit(u.type) + '</span>'; }

  function renderUnitInfo(target) {
    var u = app.selected, st = app.state, box = $('#unit-info');
    if (!u) { box.innerHTML = '<p class="muted">' + esc(t('ui.info_empty')) + '</p>'; return; }
    var ty = TC.UNIT_TYPES[u.type];
    var html = '<div class="unit-big">' + bigIcon(u) + '<div><h3>' + esc(uName(u.type)) + (u.hidden ? ' <span class="badge">' + esc(t('ui.info_hidden')) + '</span>' : '') +
      '</h3><p>' + esc(t('ui.info_unit', { hp: troops(u.hp), hp0: troops(u.hp0), morale: pct(u.morale), tile: t('tilelc.' + st.map[u.y][u.x]),
        move: num(ty.move), range: num(TC.attackRange(st, u)) })) + '</p></div></div>' +
      '<p class="muted">' + esc(t(u.acted ? 'ui.info_acted' : u.moved ? 'ui.info_moved' : 'ui.info_fresh')) + '</p>';
    if (target) {
      var est = TC.estimate(st, u, target);
      html += '<p>' + t('ui.info_estimate', { target: esc(uLc(target.type)), dmg: troops(est.dmg),
        counter: est.counter ? esc(t('ui.info_counter', { n: troops(est.counter) })) : '', mods: esc(modsText(est.mods)) }) + '</p>';
    }
    box.innerHTML = html;
  }

  $('#battle-board').addEventListener('click', function (e) {
    var c = e.target.closest('.cell'); if (!c) return;
    var st = app.state; if (st.over || st.turn !== 'own' || app.busy) return;
    var x = +c.getAttribute('data-x'), y = +c.getAttribute('data-y');
    var u = TC.unitAt(st, x, y), sel = app.selected;
    if (u && u.side === 'own') {
      app.selected = (sel === u) ? null : (u.acted ? null : u);
      renderBattle();
      if (u.acted) $('#unit-info').innerHTML = '<p class="muted">' + esc(t('ui.info_already')) + '</p>';
      tutorial('select');
      return;
    }
    if (!sel) {
      if (u && TC.visibleTo(u, 'own')) {
        $('#unit-info').innerHTML = '<div class="unit-big">' + bigIcon(u) + '<div><h3>' + esc(t('ui.info_enemy', { name: uName(u.type) })) + '</h3><p>' +
          esc(t('ui.info_enemy_line', { hp: troops(u.hp), morale: pct(u.morale) })) + '</p></div></div>';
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
          var ox = sel.x, oy = sel.y, steps = sel.steps;
          sel.x = cell.x; sel.y = cell.y; sel.steps = Math.abs(cell.x - ox) + Math.abs(cell.y - oy);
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
        if (r.ambushed) floatText($('#battle-board'), sel.x, sel.y, t('ui.float_ambush'));
        if (!TC.targetsFrom(st, sel, sel.x, sel.y).length) { sel.acted = true; app.selected = null; }
        renderBattle();
        tutorial('move');
        autoEndIfDone();
      }
    }
  });

  function doAttack(a, d) {
    var st = app.state, res = TC.attack(st, a, d);
    if (!res.ok) return;
    floatText($('#battle-board'), d.x, d.y, '−' + troops(res.dmg));
    if (res.counter) floatText($('#battle-board'), a.x, a.y, '−' + troops(res.counter));
    app.selected = null;
    renderBattle();
    tutorial('attack');
    if (finishIfOver()) return;
    autoEndIfDone();
  }

  function autoEndIfDone() {
    var st = app.state;
    if (finishIfOver()) return;
    if (!TC.sideUnits(st, 'own').filter(function (u) { return !u.acted; }).length) setTimeout(endPlayerTurn, 400);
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
    playEvents(TC.aiTurn(st, 'own'), function () { endPlayerTurn(); });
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
      playEvents(TC.aiTurn(st, 'enemy'), function () {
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
    var finalPos = {}, alive = {}, byId = {}, firstFrom = {};
    st.units.forEach(function (u) { finalPos[u.id] = [u.x, u.y]; alive[u.id] = u.alive; byId[u.id] = u; });
    events.forEach(function (ev) { if (ev.kind === 'move' && !firstFrom[ev.unit]) firstFrom[ev.unit] = ev.from; });
    Object.keys(firstFrom).forEach(function (id) { byId[id].x = firstFrom[id][0]; byId[id].y = firstFrom[id][1]; });
    events.forEach(function (ev) { (ev.routed || []).forEach(function (id) { byId[id].alive = true; }); });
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
      if (ev.kind === 'attack') (ev.routed || []).forEach(function (id) { byId[id].alive = false; });
      paintBoard($('#battle-board'), st, {});
      if (ev.kind === 'attack') {
        var tg = byId[ev.target], a = byId[ev.unit];
        floatText($('#battle-board'), tg.x, tg.y, '−' + troops(ev.dmg));
        if (ev.counter) floatText($('#battle-board'), a.x, a.y, '−' + troops(ev.counter));
      }
      setTimeout(step, delay);
    }
    step();
  }

  // ------------------------------------------------------------------ kết quả
  function showResult() {
    var st = app.state, lv = app.level, stars = TC.stars(st);
    if (app.levelIndex >= 0) saveStars(lv.id, stars);
    var title = t(st.winner === 'own' ? 'ui.result_win' : st.winner === 'enemy' ? 'ui.result_loss' : 'ui.result_draw');
    var so = TC.sideSummary(st, 'own'), se = TC.sideSummary(st, 'enemy');
    var best = app.advice.formations[0];
    var why = reasons(best, 2, true).map(esc).join(sep());
    var ewhy = (st.enemy.formationReasons || []).map(function (r) { return featLabel(r.key); });
    var html = '<p>' + esc(t('reason.' + st.reason, { n: num(TC.MAX_ROUNDS) })) + '</p>' +
      (stars ? '<p class="stars big">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</p>' : '') +
      '<p>' + esc(t('ui.result_counts', { o: troops(so.troops), o0: troops(so.troops0), e: troops(se.troops), e0: troops(se.troops0),
        n: num(Math.min(st.round, TC.MAX_ROUNDS)) })) + '</p>' +
      '<h3>' + esc(t('ui.lessons')) + '</h3><ul>' +
      '<li>' + (st.own.formation === best.id ? t('ui.lesson_own_same', { form: esc(fName(st.own.formation)) })
        : t('ui.lesson_own_diff', { form: esc(fName(st.own.formation)), best: esc(fName(best.id)), why: why })) + '</li>' +
      '<li>' + t('ui.lesson_enemy', { form: esc(fName(st.enemy.formation)), why: esc(ewhy.join(sep()) || t('ui.lesson_enemy_default')) }) + '</li>' +
      (lv.historical && lv.historical.formation ? '<li>' + t('ui.lesson_hist', { form: esc(fName(lv.historical.formation)),
        strat: lv.historical.stratagem ? t('ui.lesson_hist_strat', { strat: esc(sName(lv.historical.stratagem)) }) : '' }) + '</li>' : '') +
      '</ul>';
    $('#result-title').textContent = title;
    $('#result-body').innerHTML = html;
    $('#result-next').classList.toggle('hidden', !(app.levelIndex >= 0 && app.levelIndex < MC.LEVELS.length - 1));
    $('#result').classList.remove('hidden');
  }
  $('#result-menu').addEventListener('click', function () { $('#result').classList.add('hidden'); show(app.levelIndex >= 0 ? 'levels' : 'custom'); });
  $('#result-retry').addEventListener('click', function () { $('#result').classList.add('hidden'); startLevel(app.level, app.levelIndex); });
  $('#result-next').addEventListener('click', function () {
    $('#result').classList.add('hidden');
    var i = app.levelIndex + 1; startLevel(MC.LEVELS[i], i);
  });

  // ------------------------------------------------------------ màn tập dượt
  function tutorial(evt) {
    var box = $('#tutorial-tip');
    if (!app.level || !app.level.tutorial) { box.classList.add('hidden'); return; }
    var order = ['start', 'select', 'move', 'attack', 'turn'], idx = order.indexOf(evt);
    if (idx < app.tutorialStep) return;
    app.tutorialStep = idx + 1;
    box.innerHTML = '<b>' + esc(t('ui.tip_label')) + '</b> ' + esc(t('tip.' + evt));
    box.classList.remove('hidden');
  }

  // ---------------------------------------------------------------- hướng dẫn
  function openHelp(tab) { $('#help').classList.remove('hidden'); renderHelp(tab || 'cach_choi'); }
  $('#help-close').addEventListener('click', function () { $('#help').classList.add('hidden'); });
  $('#help').addEventListener('click', function (e) { if (e.target.id === 'help') $('#help').classList.add('hidden'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#help').classList.add('hidden'); });
  $all('[data-help-tab]').forEach(function (x) { x.addEventListener('click', function () { renderHelp(x.getAttribute('data-help-tab')); }); });

  function renderHelp(tab) {
    app.helpTab = tab;
    $all('[data-help-tab]').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-help-tab') === tab); });
    var html = '';
    if (tab === 'cach_choi') {
      html = '<ol>' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<li>' + t('help.h' + i, { max: num(TC.MAX_ROUNDS) }) + '</li>'; }).join('') + '</ol>' +
        '<h3>' + esc(t('help.tips_title')) + '</h3><ul>' + [1, 2, 3, 4, 5].map(function (i) { return '<li>' + esc(t('help.t' + i)) + '</li>'; }).join('') + '</ul>' +
        '<p>' + esc(t('help.detail')) + ' <a href="' + PLAY_GUIDE_URL + '" target="_blank" rel="noopener">docs/HUONG_DAN_CHOI.md</a></p>';
    } else if (tab === 'quan') {
      html = '<h3>' + esc(t('help.units_title')) + '</h3>' + Object.keys(TC.UNIT_TYPES).map(function (k) {
        var ty = TC.UNIT_TYPES[k];
        return '<div class="unit-big help-unit"><span class="sw own">' + HV.unit(k) + '</span><span class="sw enemy">' + HV.unit(k) + '</span><div><h3>' + esc(uName(k)) +
          '</h3><p>' + esc(t('help.unit_line', { move: num(ty.move), range: num(ty.range) })) + ' ' + esc(t('unitx.' + k)) + '</p></div></div>';
      }).join('') + '<h3>' + esc(t('help.terrain_title')) + '</h3>' + Object.keys(TC.TILES).map(function (k) {
        return '<div class="unit-big help-unit"><span class="sw tile t-' + k + '"></span><div><h3>' + esc(t('tile.' + k)) + '</h3><p>' + esc(t('tilex.' + k)) + '</p></div></div>';
      }).join('') + '<div class="unit-big help-unit"><span class="sw tile t-dong">' + HV.camp('enemy') + '</span><div><p>' + esc(t('tilex.camp')) + '</p></div></div>';
    } else if (tab === 'tran_do') {
      html = '<p>' + esc(t('help.formations_intro')) + ' <a href="' + GUIDE_URL + '" target="_blank" rel="noopener">' + esc(t('help.formations_link')) + '</a>.</p>';
      html += Object.keys(D.formations).map(function (fid) {
        var f = D.formations[fid], dl = '';
        ['when', 'strengths', 'weaknesses', 'counters'].forEach(function (k) {
          dl += '<dt>' + esc(t('help.lbl_' + k)) + '</dt><dd>' + esc(t('g.' + fid + '.' + k)) + '</dd>';
        });
        return '<div class="form-item"><h3>' + esc(fName(fid)) + ' <span class="badge">' + esc(t('ui.element', { e: t('element.' + f.element) })) + '</span></h3>' +
          '<img src="tran_do/' + fid + '.svg" alt="' + esc(t('help.diagram_alt', { name: fName(fid) })) + '" loading="lazy">' +
          '<p>' + esc(t('f.' + fid + '.description')) + '</p><dl>' + dl + '<dt>' + esc(t('help.lbl_ingame')) + '</dt><dd>' + gameNote(fid) + '</dd>' +
          '<dt>' + esc(t('help.lbl_example')) + '</dt><dd>' + esc(t('f.' + fid + '.example')) + '</dd></dl></div>';
      }).join('');
    } else if (tab === 'muu_ke') {
      html = '<p>' + esc(t('help.strats_intro')) + '</p>' + Object.keys(D.stratagems).map(function (sid) {
        var s = D.stratagems[sid];
        var req = Object.keys(s.requires || {}).map(featLabel);
        return '<div class="form-item"><h3>' + esc(sName(sid)) + '</h3><p>' + esc(t('s.' + sid + '.description')) + '</p><p><b>' + esc(t('help.strat_ok')) + '</b> ' +
          esc(effectsText(sid)) + '. <b>' + esc(t('help.strat_base')) + '</b> ' + pct(s.effects.success || 0.5) + '.' +
          (req.length ? ' <b>' + esc(t('help.strat_need')) + '</b> ' + esc(req.join(sep())) + '.' : '') + '</p><p class="muted">' + esc(t('s.' + sid + '.example')) + '</p></div>';
      }).join('');
    } else if (tab === 'ai') {
      html = '<h3>' + esc(t('help.ai_t1')) + '</h3><p>' + esc(t('help.ai_p1')) + '</p><h3>' + esc(t('help.ai_t2')) + '</h3><p>' + esc(t('help.ai_p2')) + '</p>' +
        '<p class="formula"><b>' + esc(t('help.ai_formula')) + '</b></p>' +
        '<table class="compare"><tr><td><b>' + esc(t('help.ai_col')) + '</b></td><td>a</td><td>b</td><td>c</td><td>d</td><td>e</td><td>f</td></tr>' +
        Object.keys(TC.AI_WEIGHTS).map(function (k) {
          var w = TC.AI_WEIGHTS[k];
          return '<tr><td>' + esc(t('posture.' + k)) + '</td><td>' + [w.attack, w.advance, w.hold, w.terrain, w.cohesion, w.threat].map(function (v) { return num(v, 1); }).join('</td><td>') + '</td></tr>';
        }).join('') + '</table><p>' + esc(t('help.ai_p3')) + '</p><p><a href="' + ART_URL + '" target="_blank" rel="noopener">' + esc(t('help.ai_p4')) + '</a></p>';
    }
    $('#help-body').innerHTML = html;
    $('#help-body').scrollTop = 0;
  }

  function gameNote(fid) {
    var tr = D.formations[fid].traits, notes = [];
    if (tr.envelop >= 0.5) notes.push('envelop');
    if (tr.breakthrough >= 0.6) notes.push('breakthrough');
    if (tr.defense >= 0.7) notes.push('defense');
    if (tr.ambush >= 0.5) notes.push('ambush');
    if (tr.all_round >= 0.7) notes.push('all_round');
    if (tr.cohesion >= 0.8) notes.push('cohesion');
    if (fid === 'boi_thuy' || fid === 'phong_tuyen_song' || fid === 'phuong_tran') notes.push(fid);
    return esc((notes.length ? notes : ['none']).map(function (k) { return t('gamenote.' + k); }).join('; ')) + '.';
  }

  I.init();
  applyStatic();

  // Cho phép kiểm thử tự động điều khiển trò chơi.
  window.TranDoApp = { app: app, startLevel: startLevel, show: show, endPlayerTurn: endPlayerTurn, openHelp: openHelp,
    setLang: function (c) { I.setLang(c); rerenderAll(); }, logText: logText };
})();
