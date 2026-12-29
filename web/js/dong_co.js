// Động cơ chấm điểm theo trọng số, viết lại bằng JavaScript từ bộ AI binh pháp (kho Art-of-war):
// đặc trưng thế trận, miếu toán (thất kế), thế chiến lược (Mưu Công, Cửu Địa),
// chấm điểm trận đồ và mưu kế, hệ số sức chiến đấu của trận hình.
// Kết quả khớp với bản Python (có kiểm thử trong tests/).
(function (g) {
  var D = (typeof module !== 'undefined' && module.exports) ? require('./du_lieu.js') : g.BP_DATA;

  function clamp(x, lo, hi) { if (lo === undefined) { lo = -1; hi = 1; } return Math.max(lo, Math.min(hi, x)); }
  function clamp01(x) { return clamp(Number(x), 0, 1); }

  var FORCE_DEFAULTS = {
    name: '', troops: 0, training: 0.5, morale: 0.5, discipline: 0.5, general: 0.5, unity: 0.5,
    supply: 0.5, intel: 0.5, cavalry: 0.0, archers: 0.2, navy: 0.0, terrain_familiarity: 0.5,
    rewards_fair: 0.5, holds_high_ground: false, formation: null, arrogant: false,
    wants_quick_victory: false, far_from_base: false, camps_concentrated: false,
    has_allies: false, base_undefended: false
  };
  var BF_DEFAULTS = { terrain: 'thong', ground: 'giao', weather: 'quang', river: false, tidal: false,
    forest: false, mountains: false, marsh: false, night: false };
  var UNIT_KEYS = ['training', 'morale', 'discipline', 'general', 'unity', 'supply', 'intel', 'cavalry',
    'archers', 'navy', 'terrain_familiarity', 'rewards_fair'];

  function makeForce(o) {
    var f = Object.assign({}, FORCE_DEFAULTS, o || {});
    UNIT_KEYS.forEach(function (k) { f[k] = clamp01(f[k]); });
    f.troops = Math.max(0, Number(f.troops) || 0);
    return f;
  }
  function quality(f) { return 0.5 + 0.4 * f.training + 0.3 * f.discipline + 0.3 * f.general; }
  function strength(f) { return f.troops * quality(f); }

  function makeSituation(d) {
    return {
      own: makeForce(d.own), enemy: makeForce(d.enemy),
      battlefield: Object.assign({}, BF_DEFAULTS, d.battlefield || {}),
      defending_homeland: !!d.defending_homeland,
      popular_support: clamp01(d.popular_support === undefined ? 0.5 : d.popular_support),
      enemy_unaccustomed_climate: !!d.enemy_unaccustomed_climate
    };
  }

  var OPEN_BASE = { thong: 1.0, vien: 0.9, chi: 0.6, quai: 0.5, hiem: 0.25, ai: 0.1 };
  function openness(b) {
    var v = OPEN_BASE[b.terrain];
    if (b.forest) v -= 0.3;
    if (b.mountains) v -= 0.2;
    if (b.marsh) v -= 0.2;
    return clamp01(v);
  }
  function cover(b) {
    var c = 0;
    if (b.forest) c += 0.4;
    if (b.mountains) c += 0.3;
    if (b.marsh) c += 0.2;
    if (b.terrain === 'ai' || b.terrain === 'hiem' || b.terrain === 'quai') c += 0.2;
    if (b.weather === 'suong_mu' || b.night) c += 0.2;
    return clamp01(c);
  }

  function forceRatio(s) {
    var e = strength(s.enemy);
    if (e <= 0) return Infinity;
    return strength(s.own) / e;
  }

  function extract(s) {
    var o = s.own, e = s.enemy, b = s.battlefield;
    var r = forceRatio(s);
    var lr = (r === Infinity) ? 1.0 : clamp(Math.log10(Math.max(r, 1e-6)));
    return {
      bias: 1.0, log_ratio: lr,
      superior: clamp(lr / 0.3, 0, 1), inferior: clamp(-lr / 0.3, 0, 1),
      morale_adv: clamp(o.morale - e.morale), discipline: o.discipline,
      discipline_adv: clamp(o.discipline - e.discipline), training: o.training,
      general_adv: clamp(o.general - e.general), intel_adv: clamp(o.intel - e.intel),
      supply_adv: clamp(o.supply - e.supply), cavalry: o.cavalry,
      cavalry_adv: clamp(o.cavalry - e.cavalry), archers: o.archers,
      navy_adv: clamp(o.navy - e.navy),
      familiarity_adv: clamp(o.terrain_familiarity - e.terrain_familiarity),
      openness: openness(b), cover: cover(b),
      narrow: (b.terrain === 'ai' || b.terrain === 'hiem') ? 1 : 0,
      river: b.river ? 1 : 0, tidal: b.tidal ? 1 : 0,
      high_ground: (o.holds_high_ground ? 1 : 0) - (e.holds_high_ground ? 1 : 0),
      dry_wind: b.weather === 'gio_lon' ? 1 : 0,
      low_visibility: (b.weather === 'suong_mu' || b.night) ? 1 : 0,
      rain: b.weather === 'mua' ? 1 : 0,
      homeland: s.defending_homeland ? 1 : 0, popular_support: s.popular_support,
      enemy_far: e.far_from_base ? 1 : 0, enemy_hasty: e.wants_quick_victory ? 1 : 0,
      enemy_arrogant: e.arrogant ? 1 : 0, enemy_concentrated: e.camps_concentrated ? 1 : 0,
      enemy_allies: e.has_allies ? 1 : 0, enemy_base_open: e.base_undefended ? 1 : 0,
      enemy_low_supply: clamp(0.5 - e.supply, 0, 0.5) * 2,
      enemy_climate: s.enemy_unaccustomed_climate ? 1 : 0,
      desperate: b.ground === 'tu' ? 1 : 0,
      encircled: (b.ground === 'vi' || b.ground === 'tu') ? 1 : 0,
      deep_in_enemy: (b.ground === 'trong' || b.ground === 'tu') ? 1 : 0,
      own_low_morale: clamp(0.5 - o.morale, 0, 0.5) * 2
    };
  }

  function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }
  function softmax(scores, t) {
    var keys = Object.keys(scores); if (!keys.length) return {};
    t = t || 1; var m = Math.max.apply(null, keys.map(function (k) { return scores[k]; }));
    var ex = {}, z = 0;
    keys.forEach(function (k) { ex[k] = Math.exp((scores[k] - m) / t); z += ex[k]; });
    keys.forEach(function (k) { ex[k] /= z; });
    return ex;
  }

  function seasonFit(s) {
    var v = 0;
    if (s.enemy_unaccustomed_climate) v += 0.5;
    var w = s.battlefield.weather;
    if ((w === 'nong' || w === 'ret' || w === 'mua') && s.defending_homeland) v += 0.2;
    if (w === 'suong_mu' || s.battlefield.night)
      v += 0.3 * (s.own.intel - s.enemy.intel + s.own.terrain_familiarity - s.enemy.terrain_familiarity);
    return clamp(v);
  }

  function templeCalculation(s) {
    var o = s.own, e = s.enemy;
    var terrainAdv = 0.5 * (o.terrain_familiarity - e.terrain_familiarity) +
      0.3 * ((o.holds_high_ground ? 1 : 0) - (e.holds_high_ground ? 1 : 0));
    var ownUnity = 0.6 * o.unity + 0.4 * (s.defending_homeland ? s.popular_support : o.unity);
    var raw = {
      chu_dao: ownUnity - e.unity, tuong_tai: o.general - e.general,
      thien_dia: clamp(terrainAdv + seasonFit(s)), phap_lenh: o.discipline - e.discipline,
      binh_chung: extract(s).log_ratio, si_tot: o.training - e.training,
      thuong_phat: o.rewards_fair - e.rewards_fair
    };
    var score = 0, wsum = 0;
    D.thatKe.forEach(function (k) { score += k.weight * raw[k.id]; wsum += k.weight; });
    var norm = score / Math.max(1e-9, wsum);
    return { comparisons: raw, score: score, win_probability: sigmoid(5 * norm) };
  }

  function strategicStance(s, temple) {
    temple = temple || templeCalculation(s);
    var ratio = forceRatio(s);
    var rule = D.muuCong.filter(function (r) { return ratio >= r.min_ratio; })[0];
    var terrain = D.diaHinh[s.battlefield.terrain], ground = D.cuuDia[s.battlefield.ground];
    var notes = [], posture;
    if (ground.stance === 'quyet_chien') { posture = 'quyet_chien'; notes.push('Đất chết: không còn đường lui, phải quyết chiến.'); }
    else if (ground.stance === 'muu') { posture = 'muu'; notes.push('Đất vây: dùng mưu, chặn chỗ hở, tìm đường ra.'); }
    else if (['vay', 'danh', 'chia'].indexOf(rule.stance) >= 0) posture = 'tan_cong';
    else if (rule.stance === 'giao_chien') posture = temple.win_probability >= 0.55 ? 'tan_cong' : 'phong_ngu';
    else if (rule.stance === 'giu') posture = 'phong_ngu';
    else posture = 'tranh';
    if ((posture === 'phong_ngu' || posture === 'tranh') && temple.win_probability >= 0.6) {
      notes.push('Tuy ít quân nhưng hơn về lòng người, tướng, địa lợi: có thể lấy ít địch nhiều bằng cách đánh hợp lý.');
      if (posture === 'tranh') posture = 'phong_ngu';
    }
    if (posture === 'tan_cong' && temple.win_probability < 0.4) {
      notes.push('Đông quân nhưng thua kém nhiều mặt khác: cẩn thận, đông chưa chắc đã thắng.');
      posture = 'phong_ngu';
    }
    return { ratio: ratio, rule: rule, terrain_advice: terrain, ground_advice: ground, posture: posture, notes: notes };
  }

  function meets(req, f) { return Object.keys(req || {}).every(function (k) { return (f[k] || 0) >= req[k]; }); }
  function linear(w, f) {
    var c = Object.keys(w).map(function (k) { return [k, w[k] * (f[k] || 0)]; });
    return { total: c.reduce(function (a, x) { return a + x[1]; }, 0), contrib: c };
  }
  function byAbs(a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }

  function scoreFormations(s, opts) {
    opts = opts || {};
    var f = extract(s), stance = opts.stance || strategicStance(s);
    var cw = opts.counterWeight === undefined ? 0.4 : opts.counterWeight;
    var ef = s.enemy.formation && D.formations[s.enemy.formation];
    var enemyElem = ef ? ef.element : null;
    var raw = {};
    Object.keys(D.formations).forEach(function (fid) {
      var form = D.formations[fid];
      if (!meets(form.requires, f)) return;
      var r = linear(form.weights, f);
      var bonus = (D.postureAffinity[stance.posture] || {})[fid] || 0;
      if (bonus) { r.contrib.push(['posture', bonus]); r.total += bonus; }
      if (enemyElem) {
        var c = 0;
        if (D.elementCounters[form.element] === enemyElem) c = cw;
        else if (D.elementCounters[enemyElem] === form.element) c = -cw;
        if (c) { r.contrib.push(['counter', c]); r.total += c; }
      }
      raw[fid] = r;
    });
    return rank(raw, D.formations, opts.temperature || 0.7);
  }

  function scoreStratagems(s, opts) {
    opts = opts || {};
    var f = extract(s), raw = {};
    Object.keys(D.stratagems).forEach(function (sid) {
      var st = D.stratagems[sid];
      if (!meets(st.requires, f)) return;
      raw[sid] = linear(st.weights, f);
    });
    return rank(raw, D.stratagems, opts.temperature || 0.7);
  }

  function rank(raw, table, t) {
    var sc = {}; Object.keys(raw).forEach(function (k) { sc[k] = raw[k].total; });
    var p = softmax(sc, t);
    return Object.keys(raw).map(function (k) {
      return { id: k, name: table[k].name, score: raw[k].total, probability: p[k],
        contributions: raw[k].contrib.slice().sort(byAbs) };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  function topReasons(rec, n, positive) {
    return rec.contributions.filter(function (c) {
      return c[0] !== 'bias' && (c[1] > 0) === positive && Math.abs(c[1]) > 1e-9;
    }).slice(0, n || 3).map(function (c) { return { label: D.featureLabels[c[0]] || c[0], value: c[1] }; });
  }

  function reach(side) { return Math.min(1, 0.3 + 2 * side.cavalry); }

  // Hệ số sức chiến đấu của một trận hình trong hoàn cảnh cụ thể (0.5..1.8), như simulation.py.
  function formationMultiplier(formId, side, other, s, isOwn, otherForm) {
    var t = D.formations[formId].traits, b = s.battlefield;
    var op = openness(b), cv = cover(b);
    var narrow = (b.terrain === 'ai' || b.terrain === 'hiem') ? 1 : 0;
    var ratio = strength(side) / Math.max(1e-9, strength(other));
    var m = 1;
    m += 0.25 * t.attack + 0.25 * t.defense;
    m += t.envelop * (0.3 * op * reach(side) + 0.3 * side.cavalry - 0.35 * narrow - 0.25 * Math.max(0, 1 - ratio));
    m += t.breakthrough * (0.25 * (side.morale - other.morale) + 0.15 * narrow + 0.1 * side.training);
    m += t.mobility * 0.15 * (op - 0.5);
    m += t.ambush * (0.5 * cv + 0.2 * (side.terrain_familiarity - other.terrain_familiarity) +
      0.15 * (side.intel - other.intel) - 0.3 * op);
    if (isOwn && (b.ground === 'vi' || b.ground === 'tu')) m += 0.25 * t.all_round;
    m -= Math.max(0, t.cohesion - side.discipline) * 0.6;
    if (formId === 'phong_tuyen_song' && b.river) m += 0.25;
    var of = otherForm || other.formation || 'phuong_tran';
    if (D.formations[of] && D.elementCounters[D.formations[formId].element] === D.formations[of].element) m += 0.05;
    return Math.max(0.5, Math.min(1.8, m));
  }

  // Xác suất mưu kế thành công: xác suất gốc + 0.15 × độ phù hợp (như simulation.py).
  function stratagemChance(s, sid) {
    var st = D.stratagems[sid], f = extract(s);
    if (!meets(st.requires, f)) return 0;
    var fit = linear(st.weights, f).total;
    return Math.max(0.05, Math.min(0.95, (st.effects.success || 0.5) + 0.15 * fit));
  }

  // Loại đất nhìn từ phía bên kia: ta đánh trên đất nhà thì địch đang ở sâu trong đất ta, v.v.
  var MIRROR_GROUND = { tan: 'trong', trong: 'tan', khinh: 'tan', tu: 'giao', vi: 'giao' };

  // Thế trận nhìn từ phía đối phương (để AI địch tự chấm điểm cho mình).
  function mirror(s, extra) {
    extra = extra || {};
    return {
      own: Object.assign({}, s.enemy), enemy: Object.assign({}, s.own),
      battlefield: Object.assign({}, s.battlefield, { ground: MIRROR_GROUND[s.battlefield.ground] || s.battlefield.ground }),
      defending_homeland: !!extra.enemy_homeland,
      popular_support: extra.enemy_popular_support === undefined ? 0.5 : extra.enemy_popular_support,
      enemy_unaccustomed_climate: !!extra.own_unaccustomed_climate
    };
  }

  var API = {
    DATA: D, makeForce: makeForce, makeSituation: makeSituation, quality: quality, strength: strength,
    openness: openness, cover: cover, forceRatio: forceRatio, extract: extract, softmax: softmax,
    templeCalculation: templeCalculation, strategicStance: strategicStance,
    scoreFormations: scoreFormations, scoreStratagems: scoreStratagems, topReasons: topReasons,
    formationMultiplier: formationMultiplier, stratagemChance: stratagemChance, mirror: mirror,
    meets: meets, clamp: clamp
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.BP = API;
})(this);
