// Luật chơi trên bàn cờ: bản đồ, quân, bày trận, giao chiến và AI điều quân.
// Không dùng DOM, nên chạy được cả trong trình duyệt lẫn Node (để kiểm thử).
(function (g) {
  var BP = (typeof module !== 'undefined' && module.exports) ? require('./dong_co.js') : g.BP;
  var D = BP.DATA;

  var W = 12, H = 12;
  var RIVER_ROW = H - 4;          // sông nằm ngay trước khu bày quân của ta
  var MAX_ROUNDS = 18;
  // Doanh trại mỗi bên: chiếm được trại đối phương thì cả quân bên ấy dao động.
  var CAMPS = { enemy: [[5, 0], [6, 0]], own: [[5, H - 1], [6, H - 1]] };

  // ------------------------------------------------------------ số ngẫu nhiên có hạt giống
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------------- ô địa hình
  var TILES = {
    dong: { name: 'Đồng bằng', cost: 1, def: 1.0, atk: 1.0, cover: false },
    rung: { name: 'Rừng', cost: 2, def: 1.3, atk: 1.0, cover: true, cavAtk: 0.6 },
    doi: { name: 'Đồi', cost: 2, def: 1.25, atk: 1.15, cover: true, rangeBonus: 1 },
    dam: { name: 'Đầm lầy', cost: 2, def: 0.9, atk: 0.85, cover: false, cavAtk: 0.6, cavCost: 3 },
    ben: { name: 'Bến lội', cost: 2, def: 0.7, atk: 0.8, cover: false },
    song: { name: 'Sông', cost: Infinity, def: 1, atk: 1, cover: false },
    nui: { name: 'Núi', cost: Infinity, def: 1, atk: 1, cover: false }
  };

  // ----------------------------------------------------------------------- loại quân
  var UNIT_TYPES = {
    bo: { name: 'Bộ binh', short: 'B', move: 3, range: 1, atk: 1.0, def: 1.0, counter: 0.5 },
    cung: { name: 'Cung nỏ', short: 'C', move: 3, range: 3, atk: 0.75, def: 0.7, counter: 0.3 },
    ky: { name: 'Kỵ binh', short: 'K', move: 5, range: 1, atk: 1.3, def: 0.85, counter: 0.5 },
    tuong: { name: 'Tướng và thân binh', short: 'T', move: 3, range: 1, atk: 0.8, def: 1.1, counter: 0.5 }
  };

  // Mẫu bày trận 12 cột × 3 hàng, hàng đầu quay về phía địch.
  // W cánh (ưu tiên kỵ binh), F tiền quân, A cung nỏ, G tướng, I hậu quân.
  var TEMPLATES = {
    truong_xa: ['............', 'WFAFAFGFAFAW', '............'],
    phuong_tran: ['...FFFFFF...', '...FAGAAF...', '...FFIIFF...'],
    vien_tran: ['....FFFF....', '...FAG.AF...', '....FFFF....'],
    hac_duc: ['WW........WW', '.WFA....AFW.', '...FFGFF....'],
    nhan_hanh: ['.AAAAAAAAAA.', 'WFFFFFFFFFFW', '.....G......'],
    phong_thi: ['.....FF.....', '....FFFF....', '...WAGAAW...'],
    yen_nguyet: ['FF........FF', '.FA......AF.', '..FFIGIIFF..'],
    ngu_lan: ['.....FF.....', '....FAAF....', '...FIGWIF...'],
    boi_thuy: ['W..........W', '.FFFAGAFFFF.', '............'],
    bat_tran: ['..FF.FF.FF..', '..WA.GA.AW..', '..FI.II.IF..'],
    mai_phuc: ['............', 'W.F.F..F.F.W', '...AAGAA....'],
    rang_luoc: ['F..F..F..F..', '..A..G..A...', 'W..I..I..W..'],
    phong_tuyen_song: ['FFFFFFFFFFFF', 'AAAAAGAAAAAA', 'W....I.....W']
  };
  // Trận hình có quân mai phục: quân đứng trên ô rừng, đồi được giấu kín.
  function hidesOnCover(fid) { return D.formations[fid].traits.ambush >= 0.5; }

  // -------------------------------------------------------------------- tạo bản đồ
  function makeMap(bf, seed, opts) {
    opts = opts || {};
    var r = rng(seed * 7919 + 17);
    var m = [];
    for (var y = 0; y < H; y++) { m.push([]); for (var x = 0; x < W; x++) m[y].push('dong'); }
    function set(x, y, t) { if (x >= 0 && x < W && y >= 0 && y < H) m[y][x] = t; }
    function ri(a, b) { return a + Math.floor(r() * (b - a + 1)); }
    function blob(t, n, y0, y1, xs) {
      for (var i = 0; i < n; i++) {
        var x = xs ? xs[ri(0, xs.length - 1)] : ri(0, W - 1), y = ri(y0, y1);
        set(x, y, t);
        if (r() < 0.6) set(x + (r() < 0.5 ? 1 : -1), y, t);
        if (r() < 0.4) set(x, y + (r() < 0.5 ? 1 : -1), t);
      }
    }
    var mid0 = 3, mid1 = RIVER_ROW - 1;
    switch (bf.terrain) {
      case 'ai': // hẻm hẹp: núi hai bên, chừa một lối giữa
        for (y = mid0; y <= mid1; y++) for (x = 0; x < W; x++) if (x < 3 || x > 8) set(x, y, 'nui');
        break;
      case 'hiem':
        blob('nui', 3, mid0, mid1); blob('doi', 5, 1, H - 2);
        break;
      case 'quai':
        blob('dam', 4, mid0, mid1); blob('rung', 3, mid0, mid1);
        break;
      case 'chi':
        for (x = 0; x < W; x++) if (r() < 0.55) set(x, 5, 'dam');
        blob('doi', 2, 1, H - 2);
        break;
      case 'thong':
        blob('doi', 2, 3, H - 4);
        break;
      default:
        break;
    }
    if (bf.forest) {
      if (bf.terrain === 'ai') { for (y = mid0; y <= mid1; y++) { set(3, y, 'rung'); set(8, y, 'rung'); } }
      else blob('rung', 6, 2, H - 3, [0, 1, 2, 9, 10, 11]);
    }
    if (bf.mountains && bf.terrain !== 'ai') blob('nui', 2, mid0, mid1, [0, 1, 10, 11]);
    if (bf.marsh) blob('dam', 4, mid0, H - 2);
    if (opts.ownHigh) blob('doi', 3, H - 3, H - 1);
    if (opts.enemyHigh) blob('doi', 3, 0, 2);
    if (bf.river) {
      var fords = bf.terrain === 'ai' ? [4, 7] : [1 + ri(0, 1), 5 + ri(0, 1), 9 + ri(0, 1)];
      for (x = 0; x < W; x++) set(x, RIVER_ROW, fords.indexOf(x) >= 0 ? 'ben' : 'song');
      if (bf.terrain === 'ai') for (x = 0; x < W; x++) if ((x < 3 || x > 8)) set(x, RIVER_ROW - 1, 'nui');
    }
    CAMPS.enemy.concat(CAMPS.own).forEach(function (c) { m[c[1]][c[0]] = 'dong'; });
    // Bảo đảm hai khu bày quân đi lại được.
    for (y = 0; y < 3; y++) for (x = 0; x < W; x++) if (m[y][x] === 'nui') m[y][x] = 'doi';
    for (y = H - 3; y < H; y++) for (x = 0; x < W; x++) if (m[y][x] === 'nui') m[y][x] = 'doi';
    return m;
  }

  // ---------------------------------------------------------------------- tạo quân
  function buildUnits(force, side, maxTroops) {
    // Bên đông nhất có 11 đạo; các đạo của hai bên to bằng nhau, nhưng mỗi bên có ít nhất 5 đạo.
    var n = Math.max(5, Math.min(11, Math.round(11 * force.troops / maxTroops)));
    var hp = force.troops / n;
    var nKy = Math.min(n - 2, Math.round((n - 1) * force.cavalry));
    var nCung = Math.min(n - 1 - nKy, Math.round((n - 1) * force.archers));
    var list = [{ type: 'tuong' }];
    for (var i = 0; i < nKy; i++) list.push({ type: 'ky' });
    for (i = 0; i < nCung; i++) list.push({ type: 'cung' });
    while (list.length < n) list.push({ type: 'bo' });
    return list.map(function (u, i) {
      return { id: side + i, side: side, type: u.type, hp: hp, hp0: hp, morale: force.morale,
        x: -1, y: -1, hidden: false, ambushReady: false, moved: false, acted: false, alive: true };
    });
  }

  function zoneRows(side, fid) {
    if (side === 'enemy') return [2, 1, 0];
    if (fid === 'boi_thuy') return [H - 6, H - 5, H - 5];
    return [H - 3, H - 2, H - 1];
  }
  function deployZone(state, side) {
    var fid = state[side].formation;
    var rows = zoneRows(side, fid);
    var cells = [];
    if (fid && hidesOnCover(fid)) {
      // Quân mai phục được đặt khắp nửa bàn cờ của mình.
      for (var y = 0; y < H; y++) {
        var mine = side === 'own' ? y > H / 2 : y < H / 2 - 1;
        if (!mine) continue;
        for (var x = 0; x < W; x++) cells.push([x, y]);
      }
    } else rows.forEach(function (y) { for (var x = 0; x < W; x++) cells.push([x, y]); });
    return cells.filter(function (c) { return passable(state, c[0], c[1]); });
  }

  function passable(state, x, y) {
    return x >= 0 && y >= 0 && x < W && y < H && TILES[state.map[y][x]].cost < Infinity;
  }
  function unitAt(state, x, y) {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.alive && u.x === x && u.y === y) return u;
    }
    return null;
  }

  function deploy(state, side) {
    var fid = state[side].formation;
    var units = state.units.filter(function (u) { return u.side === side && u.alive; });
    var rows = zoneRows(side, fid);
    var tpl = TEMPLATES[fid];
    var slots = { G: [], W: [], A: [], F: [], I: [], '.': [] };
    tpl.forEach(function (row, ri) {
      for (var x = 0; x < W; x++) {
        var col = side === 'enemy' ? W - 1 - x : x;
        slots[row[x]].push([col, rows[ri]]);
      }
    });
    var byCenter = function (a, b) { return Math.abs(a[0] - 5.5) - Math.abs(b[0] - 5.5) || a[1] - b[1]; };
    Object.keys(slots).forEach(function (k) { slots[k].sort(byCenter); if (k === 'W') slots[k].reverse(); });
    var taken = {};
    units.forEach(function (u) { u.x = -1; u.y = -1; u.hidden = false; u.ambushReady = false; });
    function key(c) { return c[0] + ',' + c[1]; }
    function take(u, prefs) {
      for (var p = 0; p < prefs.length; p++) {
        var list = slots[prefs[p]];
        for (var i = 0; i < list.length; i++) {
          var c = list[i];
          if (!taken[key(c)] && passable(state, c[0], c[1])) { taken[key(c)] = 1; u.x = c[0]; u.y = c[1]; return true; }
        }
      }
      return false;
    }
    var zone = deployZone(state, side);
    var coverCells = [];
    if (hidesOnCover(fid)) {
      var front = side === 'own' ? function (c) { return c[1]; } : function (c) { return H - c[1]; };
      coverCells = zone.filter(function (c) { return TILES[state.map[c[1]][c[0]]].cover; })
        .sort(function (a, b) { return front(a) - front(b) || Math.abs(a[0] - 5.5) - Math.abs(b[0] - 5.5); });
    }
    var order = { tuong: 0, ky: 1, cung: 2, bo: 3 };
    units.sort(function (a, b) { return order[a.type] - order[b.type]; }).forEach(function (u) {
      if (u.type !== 'tuong' && u.type !== 'cung' && coverCells.length) {
        while (coverCells.length) {
          var c = coverCells.shift();
          if (!taken[key(c)]) { taken[key(c)] = 1; u.x = c[0]; u.y = c[1]; return; }
        }
      }
      var prefs = u.type === 'tuong' ? ['G', 'I', 'F', 'A', 'W', '.'] : u.type === 'ky' ? ['W', 'F', 'I', 'A', '.']
        : u.type === 'cung' ? ['A', 'I', 'F', 'W', '.'] : ['F', 'I', 'W', 'A', '.'];
      if (!take(u, prefs)) {
        // Hết chỗ trong mẫu: đặt vào ô trống gần nhất trong khu bày quân.
        for (var i = 0; i < zone.length; i++) {
          if (!taken[key(zone[i])]) { taken[key(zone[i])] = 1; u.x = zone[i][0]; u.y = zone[i][1]; break; }
        }
      }
    });
    refreshHidden(state, side);
  }

  function refreshHidden(state, side) {
    var fid = state[side].formation;
    var rows = zoneRows(side, fid);
    state.units.forEach(function (u) {
      if (u.side !== side) return;
      var h = !!fid && hidesOnCover(fid) && TILES[state.map[u.y][u.x]].cover;
      // Bối thủy: hai đạo ở hai đầu hàng trước là kỳ binh, giấu kín để đánh tập hậu.
      if (fid === 'boi_thuy' && u.y === rows[0] && (u.x <= 1 || u.x >= W - 2)) h = true;
      u.hidden = h; u.ambushReady = h;
    });
  }

  // Người chơi đổi chỗ một đạo quân trong lúc bày trận.
  function moveInDeploy(state, unit, x, y) {
    var zone = deployZone(state, unit.side);
    if (!zone.some(function (c) { return c[0] === x && c[1] === y; })) return false;
    var other = unitAt(state, x, y);
    if (other && other.side === unit.side) { other.x = unit.x; other.y = unit.y; }
    else if (other) return false;
    unit.x = x; unit.y = y;
    refreshHidden(state, unit.side);
    return true;
  }

  // ----------------------------------------------------------------- dựng trận đấu
  function newBattle(level, opts) {
    opts = opts || {};
    var s = BP.makeSituation(level.situation);
    s.enemy.formation = null;
    var seed = opts.seed === undefined ? Math.floor(Math.random() * 1e9) : opts.seed;
    var map = makeMap(s.battlefield, seed, { ownHigh: s.own.holds_high_ground, enemyHigh: s.enemy.holds_high_ground });
    var unitSize = Math.max(s.own.troops, s.enemy.troops);
    var state = {
      level: level, situation: s, seed: seed, rand: rng(seed), map: map, round: 1, turn: 'own',
      difficulty: opts.difficulty || 'thuong', log: [], over: false, winner: null, reason: '',
      own: { formation: null, stratagem: null, power: 1, attrition: 0, posture: null, troops0: s.own.troops },
      enemy: { formation: null, stratagem: null, power: 1, attrition: 0, posture: null, troops0: s.enemy.troops },
      units: buildUnits(s.own, 'own', unitSize).concat(buildUnits(s.enemy, 'enemy', unitSize)),
      invader: s.defending_homeland ? 'enemy' : (level.enemy_homeland ? 'own' : null)
    };
    state.enemyView = BP.mirror(s, level);
    aiChooseFormation(state, false);
    return state;
  }

  // Trận đồ nào dùng được cho mỗi bên (sông nằm phía quân ta).
  function allowedFormations(state, side) {
    var view = side === 'own' ? state.situation : state.enemyView;
    var f = BP.extract(view);
    return Object.keys(D.formations).filter(function (fid) {
      if (!BP.meets(D.formations[fid].requires, f)) return false;
      if (side === 'enemy' && (fid === 'boi_thuy' || fid === 'phong_tuyen_song')) return false;
      return true;
    });
  }

  // Quân sư khuyên cho bên ta: dùng đúng bộ chấm điểm của AI.
  function advise(state) {
    var s = Object.assign({}, state.situation);
    s.enemy = Object.assign({}, s.enemy, { formation: knowsEnemyFormation(state) ? state.enemy.formation : null });
    var temple = BP.templeCalculation(s), stance = BP.strategicStance(s, temple);
    var allowed = allowedFormations(state, 'own');
    return {
      temple: temple, stance: stance,
      formations: BP.scoreFormations(s, { stance: stance }).filter(function (r) { return allowed.indexOf(r.id) >= 0; }),
      stratagems: BP.scoreStratagems(s).map(function (r) { r.chance = BP.stratagemChance(s, r.id); return r; })
    };
  }
  function knowsEnemyFormation(state) { return state.situation.own.intel > state.situation.enemy.intel + 0.05; }
  function enemyKnowsOwn(state) {
    return state.difficulty === 'kho' || state.situation.enemy.intel > state.situation.own.intel + 0.05;
  }

  // AI địch chọn trận đồ và mưu kế bằng chính bộ chấm điểm theo trọng số.
  function aiChooseFormation(state, knowOwn) {
    var v = Object.assign({}, state.enemyView);
    v.enemy = Object.assign({}, v.enemy, { formation: knowOwn ? state.own.formation : null });
    var stance = BP.strategicStance(v);
    var allowed = allowedFormations(state, 'enemy');
    var recs = BP.scoreFormations(v, { stance: stance }).filter(function (r) { return allowed.indexOf(r.id) >= 0; });
    var pick = recs[0];
    if (state.difficulty === 'de') {
      var p = BP.softmax(recs.reduce(function (o, r) { o[r.id] = r.score; return o; }, {}), 1.5), roll = state.rand(), acc = 0;
      for (var i = 0; i < recs.length; i++) { acc += p[recs[i].id]; if (roll <= acc) { pick = recs[i]; break; } }
    }
    state.enemy.formation = pick.id;
    state.enemy.posture = stance.posture;
    state.enemy.formationReasons = BP.topReasons(pick, 3, true);
    var st = BP.scoreStratagems(v);
    state.enemy.stratagem = (st.length && st[0].score > 0 && !(state.difficulty === 'de' && state.rand() < 0.5)) ? st[0].id : null;
    deploy(state, 'enemy');
  }

  function chooseOwn(state, fid) {
    state.own.formation = fid;
    deploy(state, 'own');
  }

  // Bắt đầu giao chiến: AI có thể đổi trận nếu dò được trận ta, rồi áp dụng mưu kế.
  function startBattle(state, stratagemId) {
    state.own.stratagem = stratagemId || null;
    if (enemyKnowsOwn(state)) {
      var before = state.enemy.formation;
      aiChooseFormation(state, true);
      if (before !== state.enemy.formation)
        logMsg(state, 'Gián điệp địch dò được trận của ta, địch đổi sang ' + D.formations[state.enemy.formation].name + '.');
    }
    var s = state.situation;
    state.own.posture = BP.strategicStance(s).posture;
    s.own.formation = state.own.formation; s.enemy.formation = state.enemy.formation;
    state.enemyView.own.formation = state.enemy.formation; state.enemyView.enemy.formation = state.own.formation;
    // Hệ số trận hình (như mô phỏng của bộ AI).
    state.own.mult = BP.formationMultiplier(state.own.formation, s.own, s.enemy, s, true, state.enemy.formation);
    state.enemy.mult = BP.formationMultiplier(state.enemy.formation, s.enemy, s.own, s, false, state.own.formation);
    state.own.supply = 1 + 0.15 * (s.own.supply - s.enemy.supply);
    state.enemy.supply = 1 + 0.15 * (s.enemy.supply - s.own.supply);
    logMsg(state, 'Ta bày ' + D.formations[state.own.formation].name + ' (hệ số ' + state.own.mult.toFixed(2) +
      '), địch bày ' + D.formations[state.enemy.formation].name + ' (hệ số ' + state.enemy.mult.toFixed(2) + ').');
    if (s.battlefield.ground === 'tu' && D.formations[state.own.formation].traits.desperation) {
      sideUnits(state, 'own').forEach(function (u) { u.morale = Math.min(1, u.morale + 0.3); });
      logMsg(state, 'Quân ta ở đất chết, sau lưng là sông, ai cũng liều chết: sĩ khí dâng cao.');
    }
    applyStratagem(state, 'own', state.own.stratagem, s);
    applyStratagem(state, 'enemy', state.enemy.stratagem, state.enemyView);
    state.phase = 'battle';
    state.turn = 'own';
    resetActions(state, 'own');
  }

  function applyStratagem(state, side, sid, view) {
    if (!sid) return;
    var st = D.stratagems[sid], other = side === 'own' ? 'enemy' : 'own';
    var who = side === 'own' ? 'Ta' : 'Địch';
    var p = BP.stratagemChance(view, sid);
    var ok = p > 0 && state.rand() < p;
    state[side].stratagemResult = ok;
    if (!ok) {
      sideUnits(state, side).forEach(function (u) { u.morale = Math.max(0, u.morale - 0.05); });
      logMsg(state, who + ' dùng mưu "' + st.name + '" nhưng không thành (cơ hội ' + Math.round(p * 100) + '%).', side === 'own' ? 'bad' : 'good');
      return;
    }
    var e = st.effects;
    sideUnits(state, other).forEach(function (u) {
      u.hp *= 1 - (e.enemy_loss || 0);
      u.morale = Math.max(0, u.morale - (e.enemy_morale || 0));
    });
    sideUnits(state, side).forEach(function (u) { u.morale = Math.min(1, u.morale + (e.own_morale || 0)); });
    state[side].power = e.own_power || 1;
    state[side].attrition = e.enemy_attrition || 0;
    var parts = [];
    if (e.enemy_loss) parts.push('đối phương mất ' + Math.round(e.enemy_loss * 100) + '% quân');
    if (e.enemy_morale) parts.push('sĩ khí đối phương giảm ' + Math.round(e.enemy_morale * 100));
    if (e.own_morale) parts.push('sĩ khí tăng ' + Math.round(e.own_morale * 100));
    if (e.own_power && e.own_power !== 1) parts.push('sức đánh ×' + e.own_power);
    if (e.enemy_attrition) parts.push('đối phương hao sĩ khí mỗi lượt');
    logMsg(state, who + ' dùng mưu "' + st.name + '" thành công: ' + parts.join(', ') + '.', side === 'own' ? 'good' : 'bad');
  }

  function logMsg(state, text, tone) { state.log.push({ round: state.round, text: text, tone: tone || '' }); }
  function sideUnits(state, side) { return state.units.filter(function (u) { return u.alive && u.side === side; }); }
  function resetActions(state, side) { sideUnits(state, side).forEach(function (u) { u.moved = false; u.acted = false; }); }
  function visibleTo(u, side) { return u.side === side || !u.hidden; }
  function dist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function moveCost(state, u, x, y) {
    var t = TILES[state.map[y][x]];
    return (u.type === 'ky' && t.cavCost) ? t.cavCost : t.cost;
  }
  function adjacentVisibleEnemy(state, side, x, y) {
    return state.units.some(function (e) {
      return e.alive && e.side !== side && !e.hidden && Math.abs(e.x - x) + Math.abs(e.y - y) === 1;
    });
  }

  // Các ô đi tới được trong lượt (Dijkstra), có vùng khống chế: ô kề quân địch thì phải dừng.
  function reachable(state, u) {
    var best = {}, prev = {}, k0 = u.x + ',' + u.y;
    best[k0] = 0;
    var open = [[u.x, u.y, 0]];
    var mv = UNIT_TYPES[u.type].move;
    while (open.length) {
      open.sort(function (a, b) { return a[2] - b[2]; });
      var cur = open.shift(), cx = cur[0], cy = cur[1];
      if (cur[2] > best[cx + ',' + cy]) continue;
      if (!(cx === u.x && cy === u.y) && adjacentVisibleEnemy(state, u.side, cx, cy)) continue;
      for (var d = 0; d < 4; d++) {
        var nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
        if (!passable(state, nx, ny)) continue;
        var o = unitAt(state, nx, ny);
        if (o && (o.side === u.side || !o.hidden)) {
          if (o.side !== u.side) continue;
        }
        var c = cur[2] + moveCost(state, u, nx, ny);
        if (c > mv) continue;
        var k = nx + ',' + ny;
        if (best[k] === undefined || c < best[k]) { best[k] = c; prev[k] = cx + ',' + cy; open.push([nx, ny, c]); }
      }
    }
    var out = [];
    Object.keys(best).forEach(function (k) {
      var p = k.split(',').map(Number);
      var o = unitAt(state, p[0], p[1]);
      if (!o || o === u || (o.side !== u.side && o.hidden)) out.push({ x: p[0], y: p[1], cost: best[k], key: k });
    });
    out.prev = prev;
    return out;
  }

  function pathTo(reach, u, x, y) {
    var path = [], k = x + ',' + y, start = u.x + ',' + u.y;
    while (k && k !== start) { path.unshift(k.split(',').map(Number)); k = reach.prev[k]; }
    return path;
  }

  // Thực hiện đi quân; gặp phục binh chưa lộ thì dừng lại và làm lộ chúng.
  function moveUnit(state, u, x, y) {
    if (u.moved || u.acted) return { ok: false };
    var reach = reachable(state, u);
    if (!reach.some(function (c) { return c.x === x && c.y === y; })) return { ok: false };
    var path = pathTo(reach, u, x, y), steps = 0, ambushed = null;
    for (var i = 0; i < path.length; i++) {
      var o = unitAt(state, path[i][0], path[i][1]);
      if (o && o.side !== u.side) { ambushed = o; break; }
      u.x = path[i][0]; u.y = path[i][1]; steps++;
    }
    u.moved = true; u.steps = steps;
    if (u.hidden && !TILES[state.map[u.y][u.x]].cover) u.hidden = false;
    var revealed = revealAround(state, u);
    captureCamp(state, u);
    if (ambushed) {
      ambushed.hidden = false;
      logMsg(state, (u.side === 'own' ? 'Quân ta' : 'Quân địch') + ' đụng phải phục binh, phải dừng lại!', u.side === 'own' ? 'bad' : 'good');
    }
    return { ok: true, steps: steps, revealed: revealed, ambushed: !!ambushed };
  }

  function isCamp(side, x, y) { return CAMPS[side].some(function (c) { return c[0] === x && c[1] === y; }); }
  function captureCamp(state, u) {
    var other = u.side === 'own' ? 'enemy' : 'own';
    if (state[other].campLost || !isCamp(other, u.x, u.y)) return false;
    state[other].campLost = true;
    var force = other === 'own' ? state.situation.own : state.situation.enemy;
    var hit = force.base_undefended ? 0.35 : 0.2;
    sideUnits(state, other).forEach(function (o) { o.morale = Math.max(0, o.morale - hit); });
    sideUnits(state, u.side).forEach(function (o) { o.morale = Math.min(1, o.morale + 0.1); });
    logMsg(state, (u.side === 'own' ? 'Quân ta chiếm được doanh trại địch' : 'Quân địch chiếm mất doanh trại của ta') +
      ', cờ trại đổi chủ, ' + (u.side === 'own' ? 'quân địch' : 'quân ta') + ' hoảng loạn (sĩ khí −' + Math.round(hit * 100) + ').',
      u.side === 'own' ? 'good' : 'bad');
    sideUnits(state, other).forEach(function (o) { checkRout(state, o); });
    checkEnd(state);
    return true;
  }

  function revealAround(state, u) {
    var found = [];
    state.units.forEach(function (e) {
      if (e.alive && e.side !== u.side && e.hidden && dist(e, u) <= 1) { e.hidden = false; found.push(e); }
    });
    if (found.length) logMsg(state, (u.side === 'own' ? 'Ta' : 'Địch') + ' phát hiện ' + found.length + ' đạo phục binh.', u.side === 'own' ? 'good' : 'bad');
    return found;
  }

  function attackRange(state, u) {
    var t = UNIT_TYPES[u.type], r = t.range;
    if (r > 1) {
      r += TILES[state.map[u.y][u.x]].rangeBonus || 0;
      var b = state.situation.battlefield;
      if (b.night || b.weather === 'suong_mu' || b.weather === 'mua') r -= 1;
    }
    return r;
  }

  function targetsFrom(state, u, x, y) {
    var ox = u.x, oy = u.y; u.x = x; u.y = y;
    var r = attackRange(state, u);
    var out = state.units.filter(function (e) {
      return e.alive && e.side !== u.side && visibleTo(e, u.side) && dist(e, u) <= r && dist(e, u) >= 1;
    });
    u.x = ox; u.y = oy;
    return out;
  }

  function facingRear(att, def) {
    // Quân ta quay mặt lên trên (y giảm), quân địch quay xuống.
    return def.side === 'own' ? att.y > def.y : att.y < def.y;
  }

  // Ước lượng thiệt hại một đòn đánh (không ngẫu nhiên): dùng cho cả giao chiến lẫn AI.
  function estimate(state, att, def, ax, ay) {
    ax = ax === undefined ? att.x : ax; ay = ay === undefined ? att.y : ay;
    var S = state.situation, A = state[att.side], B = state[def.side];
    var fa = att.side === 'own' ? S.own : S.enemy, fd = def.side === 'own' ? S.own : S.enemy;
    var ta = UNIT_TYPES[att.type], td = UNIT_TYPES[def.type];
    var tileA = TILES[state.map[ay][ax]], tileD = TILES[state.map[def.y][def.x]];
    var d = Math.abs(ax - def.x) + Math.abs(ay - def.y), ranged = d > 1;
    var trA = D.formations[A.formation].traits, trD = D.formations[B.formation].traits;
    var q = BP.quality(fa) * A.mult * A.power * A.supply;
    var qd = BP.quality(fd) * B.mult * B.supply;
    var mods = [];
    var m = ta.atk;
    if (att.type === 'ky' && def.type === 'cung' && !ranged) { m *= 1.4; mods.push('kỵ binh xông vào cung nỏ'); }
    if (att.type === 'ky' && tileA.cavAtk) { m *= tileA.cavAtk; mods.push('kỵ binh khó xông trên ' + tileA.name.toLowerCase()); }
    if (att.type === 'ky' && def.type === 'bo' && B.formation === 'phuong_tran') { m *= 0.7; mods.push('hàng giáo phương trận chặn kỵ'); }
    if (!ranged) m *= tileA.atk;
    else if (tileA === TILES.doi) { m *= 1.15; mods.push('bắn từ trên đồi'); }
    if (ranged && tileD.cover) m *= 0.7;
    if (!ranged) {
      var flank = 0;
      state.units.forEach(function (o) {
        if (o.alive && o !== att && o.side === att.side && Math.abs(o.x - def.x) + Math.abs(o.y - def.y) === 1) flank++;
      });
      if (flank) { m *= 1 + 0.12 * flank * (1 + trA.envelop); mods.push('đánh kẹp ' + (flank + 1) + ' mặt'); }
      if (facingRear({ x: ax, y: ay }, def) && trD.all_round < 0.7) { m *= 1.25; mods.push('đánh vào sau lưng'); }
      if ((att.steps || 0) >= 2 && trA.breakthrough > 0 && (att.type === 'bo' || att.type === 'ky')) { m *= 1 + 0.3 * trA.breakthrough; mods.push('thế xung phong'); }
    }
    if (att.ambushReady) { m *= 1 + 0.5 * trA.ambush; mods.push('phục binh đổ ra'); }
    var aura = state.units.some(function (o) { return o.alive && o.side === att.side && o.type === 'tuong' && o !== att && dist(o, { x: ax, y: ay }) <= 2; });
    if (aura) m *= 1.1;
    var defm = tileD.def * td.def * (qd / Math.max(0.5, BP.quality(fd)));
    var allies = 0;
    state.units.forEach(function (o) { if (o.alive && o !== def && o.side === def.side && dist(o, def) === 1) allies++; });
    if (allies >= 2) defm *= 1 + 0.15 * trD.defense;
    var dmg = 0.13 * att.hp * q * m * (0.5 + att.morale) / defm;
    var counter = 0;
    if (!ranged && def.hp - dmg > 0.3 * def.hp0) {
      var qc = qd * td.atk * td.counter * tileD.atk;
      counter = 0.13 * (def.hp - dmg) * qc * (0.5 + def.morale) / (tileA.def * ta.def * (A.mult * A.supply));
    }
    return { dmg: Math.min(def.hp, dmg), counter: Math.min(att.hp, counter), ranged: ranged, mods: mods };
  }

  function attack(state, att, def) {
    if (att.acted || !att.alive || !def.alive) return { ok: false };
    if (targetsFrom(state, att, att.x, att.y).indexOf(def) < 0) return { ok: false };
    var est = estimate(state, att, def);
    var noise = 0.88 + 0.24 * state.rand();
    var dmg = Math.min(def.hp, est.dmg * noise);
    var counter = Math.min(att.hp, est.counter * (0.88 + 0.24 * state.rand()));
    def.hp -= dmg; att.hp -= counter;
    def.morale = Math.max(0, def.morale - 0.9 * dmg / def.hp0 - (att.ambushReady ? 0.1 : 0));
    att.morale = Math.max(0, Math.min(1, att.morale + 0.02 - 0.9 * counter / att.hp0));
    var wasAmbush = att.ambushReady;
    att.ambushReady = false; att.hidden = false; att.acted = true; att.moved = true;
    var who = att.side === 'own' ? 'Ta' : 'Địch';
    logMsg(state, who + ': ' + UNIT_TYPES[att.type].name + ' ' + (est.ranged ? 'bắn' : 'đánh') + ' ' +
      UNIT_TYPES[def.type].name.toLowerCase() + ', diệt ' + fmt(dmg) + (counter > 0 ? ', mất ' + fmt(counter) : '') +
      (est.mods.length ? ' (' + est.mods.join(', ') + ')' : '') + '.', att.side === 'own' ? 'good' : 'bad');
    var routed = [];
    [def, att].forEach(function (u) { if (checkRout(state, u)) routed.push(u); });
    checkEnd(state);
    return { ok: true, dmg: dmg, counter: counter, routed: routed, ambush: wasAmbush };
  }

  function checkRout(state, u) {
    if (!u.alive) return false;
    if (u.hp < 0.3 * u.hp0 || u.morale < 0.15) {
      u.alive = false;
      var side = u.side === 'own' ? 'ta' : 'địch';
      logMsg(state, 'Một đạo ' + UNIT_TYPES[u.type].name.toLowerCase() + ' quân ' + side + ' tan vỡ.', u.side === 'own' ? 'bad' : 'good');
      sideUnits(state, u.side).forEach(function (o) {
        var near = dist(o, u) <= 1 ? 0.05 : 0;
        if (u.type === 'tuong') near = 0.25;
        o.morale = Math.max(0, o.morale - near);
      });
      if (u.type === 'tuong') logMsg(state, 'Tướng quân ' + side + ' phải lui, toàn quân dao động!', u.side === 'own' ? 'bad' : 'good');
      return true;
    }
    return false;
  }

  function fmt(n) { return Math.round(n).toLocaleString('vi-VN'); }

  function sideSummary(state, side) {
    var all = state.units.filter(function (u) { return u.side === side; });
    var alive = all.filter(function (u) { return u.alive; });
    var troops = alive.reduce(function (a, u) { return a + u.hp; }, 0);
    var morale = alive.length ? alive.reduce(function (a, u) { return a + u.morale; }, 0) / alive.length : 0;
    var t0 = all.reduce(function (a, u) { return a + u.hp0; }, 0);
    return { troops: troops, troops0: t0, morale: morale, units: alive.length, units0: all.length };
  }

  function broken(state, side) {
    var s = sideSummary(state, side);
    return s.units === 0 || s.troops < 0.4 * s.troops0 || s.morale < 0.15;
  }

  function checkEnd(state) {
    if (state.over) return true;
    var bo = broken(state, 'own'), be = broken(state, 'enemy');
    if (bo || be) {
      state.over = true;
      if (bo && be) {
        var so = sideSummary(state, 'own'), se = sideSummary(state, 'enemy');
        state.winner = so.troops / so.troops0 > se.troops / se.troops0 ? 'own' : 'enemy';
      } else state.winner = be ? 'own' : 'enemy';
      state.reason = state.winner === 'own' ? 'Quân địch tan vỡ.' : 'Quân ta tan vỡ.';
      return true;
    }
    return false;
  }

  function endTurn(state) {
    if (state.over) return;
    var side = state.turn, other = side === 'own' ? 'enemy' : 'own';
    // Tướng giữ quân: đạo quân gần tướng hồi chút sĩ khí; mưu tiêu hao làm đối phương mỏi mệt.
    sideUnits(state, side).forEach(function (u) {
      var general = sideUnits(state, side).some(function (o) { return o.type === 'tuong' && dist(o, u) <= 2; });
      if (general && !u.acted) u.morale = Math.min(1, u.morale + 0.02);
    });
    if (state[side].attrition) {
      sideUnits(state, other).forEach(function (u) { u.morale = Math.max(0, u.morale - state[side].attrition); });
      sideUnits(state, other).forEach(function (u) { checkRout(state, u); });
    }
    if (checkEnd(state)) return;
    if (side === 'enemy') {
      state.round++;
      if (state.round > MAX_ROUNDS) { timeUp(state); return; }
    }
    state.turn = other;
    resetActions(state, other);
    sideUnits(state, other).forEach(function (u) { u.steps = 0; });
  }

  function timeUp(state) {
    state.over = true;
    var so = sideSummary(state, 'own'), se = sideSummary(state, 'enemy');
    var a = so.troops / so.troops0 * (0.5 + so.morale), b = se.troops / se.troops0 * (0.5 + se.morale);
    if (state.invader === 'enemy') { state.winner = 'own'; state.reason = 'Hết ' + MAX_ROUNDS + ' lượt, địch không phá được trận của ta: ta giữ được đất.'; return; }
    if (state.invader === 'own') { state.winner = 'enemy'; state.reason = 'Hết ' + MAX_ROUNDS + ' lượt, ta không phá được quân địch giữ đất.'; return; }
    state.winner = a > b * 1.05 ? 'own' : (b > a * 1.05 ? 'enemy' : 'draw');
    state.reason = 'Hết ' + MAX_ROUNDS + ' lượt, so quân còn lại và sĩ khí.';
  }

  // ------------------------------------------------------------- AI điều quân
  // Mỗi đạo quân chấm điểm mọi ô có thể đến (và mục tiêu đánh được từ ô đó) bằng
  // tổng có trọng số của các yếu tố; trọng số đổi theo thế chiến lược của bên ấy.
  var AI_WEIGHTS = {
    tan_cong: { attack: 3.0, advance: 1.0, hold: 0.0, terrain: 0.5, cohesion: 0.4, threat: 1.0 },
    quyet_chien: { attack: 3.5, advance: 1.2, hold: 0.0, terrain: 0.3, cohesion: 0.4, threat: 0.5 },
    phong_ngu: { attack: 3.0, advance: 0.2, hold: 0.8, terrain: 1.0, cohesion: 0.6, threat: 1.2 },
    muu: { attack: 3.0, advance: 0.3, hold: 0.6, terrain: 1.0, cohesion: 0.6, threat: 1.2 },
    tranh: { attack: 2.5, advance: 0.1, hold: 0.8, terrain: 1.0, cohesion: 0.5, threat: 1.6 }
  };

  function aiPosture(state, side) {
    if (state.invader === side) return state[side].posture === 'quyet_chien' ? 'quyet_chien' : 'tan_cong';
    var p = state[side].posture || 'tan_cong';
    if ((p === 'phong_ngu' || p === 'muu' || p === 'tranh') && state.round > 8 && state.invader !== (side === 'own' ? 'enemy' : 'own'))
      return 'tan_cong';
    return p;
  }

  function threatAt(state, u, x, y) {
    var t = 0;
    state.units.forEach(function (e) {
      if (!e.alive || e.side === u.side || !visibleTo(e, u.side)) return;
      var reachD = UNIT_TYPES[e.type].move + attackRange(state, e);
      if (Math.abs(e.x - x) + Math.abs(e.y - y) > reachD) return;
      var ox = u.x, oy = u.y; u.x = x; u.y = y;
      var ex = e.x, ey = e.y;
      var est = estimate(state, e, u, ex, ey);
      u.x = ox; u.y = oy;
      t += est.dmg / Math.max(1, u.hp);
    });
    return t;
  }

  function planUnit(state, u) {
    var side = u.side, w = Object.assign({}, AI_WEIGHTS[aiPosture(state, side)]);
    var foes = state.units.filter(function (e) { return e.alive && e.side !== side && visibleTo(e, side); });
    var home = u.home || { x: u.x, y: u.y };
    if (!u.home) u.home = home;
    var engaged = foes.some(function (e) { return dist(e, home) <= 4; });
    if (engaged) w.hold *= 0.3;
    if (u.type === 'cung') w.threat *= 1.5;
    if (u.type === 'tuong') { w.threat *= 2; w.attack *= 0.6; w.advance *= 0.5; }
    var cells = reachable(state, u).concat([{ x: u.x, y: u.y, cost: 0 }]);
    var goal = foes.length ? null : { x: 5.5, y: side === 'own' ? 1 : H - 2 };
    function nearestFoe(x, y) {
      if (goal) return Math.abs(goal.x - x) + Math.abs(goal.y - y);
      return Math.min.apply(null, foes.map(function (e) { return Math.abs(e.x - x) + Math.abs(e.y - y); }));
    }
    var other = side === 'own' ? 'enemy' : 'own';
    var campOpen = !state[other].campLost && CAMPS[other].some(function (c) { return !unitAt(state, c[0], c[1]); });
    var raider = campOpen && (u.type === 'ky' || u.ambushReady) && u.type !== 'tuong';
    var d0 = nearestFoe(u.x, u.y);
    var best = null, score0;
    cells.forEach(function (c) {
      var occ = unitAt(state, c.x, c.y);
      if (occ && occ !== u && occ.side === side) return;
      var steps = Math.abs(c.x - u.x) + Math.abs(c.y - u.y);
      var savedSteps = u.steps; u.steps = steps;
      var atkBest = 0, target = null;
      targetsFrom(state, u, c.x, c.y).forEach(function (e) {
        var est = estimate(state, u, e, c.x, c.y);
        var v = est.dmg / Math.max(1, e.hp) - 0.8 * est.counter / Math.max(1, u.hp);
        if (e.hp - est.dmg < 0.3 * e.hp0) v += 0.5;
        if (e.type === 'tuong') v += 0.3;
        if (v > atkBest) { atkBest = v; target = e; }
      });
      u.steps = savedSteps;
      var tile = TILES[state.map[c.y][c.x]];
      var coh = 0;
      state.units.forEach(function (o) { if (o.alive && o !== u && o.side === side && Math.abs(o.x - c.x) + Math.abs(o.y - c.y) === 1) coh++; });
      var adv = (d0 - nearestFoe(c.x, c.y)) / UNIT_TYPES[u.type].move;
      if (campOpen && isCamp(other, c.x, c.y)) score0 = 3 + ((side === 'own' ? state.situation.enemy : state.situation.own).base_undefended ? 1.5 : 0);
      else score0 = 0;
      if (raider) {
        var cd = function (x, y) { return Math.min.apply(null, CAMPS[other].map(function (k) { return Math.abs(k[0] - x) + Math.abs(k[1] - y); })); };
        score0 += 0.4 * (cd(u.x, u.y) - cd(c.x, c.y)) / UNIT_TYPES[u.type].move;
      }
      var hold = -(Math.abs(c.x - home.x) + Math.abs(c.y - home.y)) / 4;
      var thr = threatAt(state, u, c.x, c.y);
      var score = score0 + w.attack * atkBest + w.advance * adv + w.hold * hold + w.terrain * (tile.def - 1) +
        w.cohesion * Math.min(3, coh) / 3 - w.threat * thr;
      // Phục binh: nằm im chờ địch đến gần rồi mới đổ ra.
      if (u.hidden && tile.cover) {
        var close = foes.some(function (e) { return dist(e, c) <= 2; });
        if (!target && !close) score += 1.5 - (steps ? 1.0 : 0);
      }
      if (u.type === 'cung' && target && Math.abs(target.x - c.x) + Math.abs(target.y - c.y) > 1) score += 0.3;
      if (!best || score > best.score) best = { x: c.x, y: c.y, target: target, score: score };
    });
    return best;
  }

  // Một bên do AI đánh trọn lượt. Trả về các bước để giao diện diễn lại.
  function aiTurn(state, side) {
    side = side || state.turn;
    var events = [];
    var order = { cung: 0, ky: 1, bo: 2, tuong: 3 };
    var units = sideUnits(state, side).sort(function (a, b) { return order[a.type] - order[b.type]; });
    units.forEach(function (u) {
      if (state.over || !u.alive || u.acted) return;
      var plan = planUnit(state, u);
      if (!plan) return;
      if (!u.moved && (plan.x !== u.x || plan.y !== u.y)) {
        var fx = u.x, fy = u.y;
        var r = moveUnit(state, u, plan.x, plan.y);
        if (r.ok) events.push({ kind: 'move', unit: u.id, from: [fx, fy], to: [u.x, u.y] });
      }
      if (!u.alive || state.over) return;
      var targets = targetsFrom(state, u, u.x, u.y);
      var tgt = plan.target && targets.indexOf(plan.target) >= 0 ? plan.target : null;
      if (!tgt && targets.length) {
        tgt = targets.map(function (e) { return { e: e, v: estimate(state, u, e).dmg / e.hp }; })
          .sort(function (a, b) { return b.v - a.v; })[0].e;
      }
      if (tgt) {
        var res = attack(state, u, tgt);
        if (res.ok) events.push({ kind: 'attack', unit: u.id, target: tgt.id, dmg: res.dmg, counter: res.counter, routed: res.routed.map(function (x) { return x.id; }) });
      }
    });
    return events;
  }

  function stars(state) {
    if (state.winner !== 'own') return 0;
    var so = sideSummary(state, 'own');
    var n = 1;
    if (so.troops >= 0.6 * so.troops0) n++;
    if (state.round <= 12 && state.reason.indexOf('tan vỡ') >= 0) n++;
    return n;
  }

  var API = {
    W: W, H: H, RIVER_ROW: RIVER_ROW, MAX_ROUNDS: MAX_ROUNDS, TILES: TILES, UNIT_TYPES: UNIT_TYPES,
    TEMPLATES: TEMPLATES, CAMPS: CAMPS, isCamp: isCamp, AI_WEIGHTS: AI_WEIGHTS, rng: rng, makeMap: makeMap, newBattle: newBattle,
    allowedFormations: allowedFormations, advise: advise, knowsEnemyFormation: knowsEnemyFormation,
    enemyKnowsOwn: enemyKnowsOwn, chooseOwn: chooseOwn, deploy: deploy, deployZone: deployZone,
    moveInDeploy: moveInDeploy, startBattle: startBattle, reachable: reachable, moveUnit: moveUnit,
    targetsFrom: targetsFrom, estimate: estimate, attack: attack, endTurn: endTurn, aiTurn: aiTurn,
    planUnit: planUnit, unitAt: unitAt, sideUnits: sideUnits, sideSummary: sideSummary,
    visibleTo: visibleTo, attackRange: attackRange, hidesOnCover: hidesOnCover, stars: stars, fmt: fmt
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.TC = API;
})(this);
