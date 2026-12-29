// Đa ngôn ngữ: chọn ngôn ngữ, tra chữ theo khóa, định dạng số.
// Tiếng Việt là gốc: chữ giao diện ở i18n/vi.js, chữ của kho tri thức (trận đồ, mưu kế, màn chơi)
// lấy thẳng từ du_lieu.js và man_choi.js. Các ngôn ngữ khác dịch đủ mọi khóa trong i18n/<mã>.js.
(function (g) {
  var isNode = typeof module !== 'undefined' && module.exports;
  var D = isNode ? require('./du_lieu.js') : g.BP_DATA;
  var MC = isNode ? require('./man_choi.js') : g.MC;
  var DICT = isNode ? { vi: require('../i18n/vi.js') } : (g.I18N_DICT || {});

  var LANGS = [
    { code: 'vi', name: 'Tiếng Việt', locale: 'vi-VN' },
    { code: 'en', name: 'English', locale: 'en-US' },
    { code: 'zh', name: '中文', locale: 'zh-CN' },
    { code: 'ko', name: '한국어', locale: 'ko-KR' },
    { code: 'ja', name: '日本語', locale: 'ja-JP' },
    { code: 'ru', name: 'Русский', locale: 'ru-RU' },
    { code: 'ar', name: 'العربية', locale: 'ar', rtl: true },
    { code: 'fr', name: 'Français', locale: 'fr-FR' }
  ];

  // Chữ tiếng Việt của kho tri thức, dưới dạng khóa giống các tệp dịch.
  function dataStrings() {
    var out = {};
    Object.keys(D.formations).forEach(function (id) {
      var f = D.formations[id], gd = D.guide[id] || {};
      out['f.' + id + '.name'] = f.name; out['f.' + id + '.description'] = f.description; out['f.' + id + '.example'] = f.example;
      ['when', 'strengths', 'weaknesses', 'counters'].forEach(function (k) { if (gd[k]) out['g.' + id + '.' + k] = gd[k]; });
    });
    Object.keys(D.stratagems).forEach(function (id) {
      var s = D.stratagems[id];
      out['s.' + id + '.name'] = s.name; out['s.' + id + '.description'] = s.description; out['s.' + id + '.example'] = s.example;
    });
    Object.keys(D.featureLabels).forEach(function (k) { out['feat.' + k] = D.featureLabels[k]; });
    D.thatKe.forEach(function (k) { out['thatke.' + k.id] = k.question; });
    D.muuCong.forEach(function (r) { out['rule.' + r.stance + '.name'] = r.name; out['rule.' + r.stance + '.advice'] = r.advice; });
    Object.keys(D.diaHinh).forEach(function (k) { out['dh.' + k + '.name'] = D.diaHinh[k].name; out['dh.' + k + '.advice'] = D.diaHinh[k].advice; });
    Object.keys(D.cuuDia).forEach(function (k) { out['cd.' + k + '.name'] = D.cuuDia[k].name; out['cd.' + k + '.advice'] = D.cuuDia[k].advice; });
    MC.LEVELS.forEach(function (lv) {
      out['level.' + lv.id + '.title'] = lv.title; out['level.' + lv.id + '.brief'] = lv.brief;
      if (lv.note) out['level.' + lv.id + '.note'] = lv.note;
    });
    return out;
  }
  var VI_DATA = dataStrings();

  var current = 'vi';
  function readSaved() {
    try { var c = g.localStorage && g.localStorage.getItem('trando.ngon_ngu'); return c; } catch (e) { return null; }
  }
  function info(code) { return LANGS.filter(function (l) { return l.code === code; })[0] || LANGS[0]; }

  function raw(key, lang) {
    var d = DICT[lang || current];
    if (d && d[key] !== undefined) return d[key];
    if (DICT.vi && DICT.vi[key] !== undefined) return DICT.vi[key];
    if (VI_DATA[key] !== undefined) return VI_DATA[key];
    return key;
  }
  function t(key, params) {
    var s = raw(key);
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] === undefined ? m : params[k]; });
    return s;
  }
  function has(key, lang) { var d = DICT[lang]; return !!(d && d[key] !== undefined); }

  function num(n, digits) {
    try { return Number(n).toLocaleString(info(current).locale, { maximumFractionDigits: digits || 0, minimumFractionDigits: digits || 0 }); }
    catch (e) { return String(Math.round(n)); }
  }
  function pct(x) { return num(Math.round(x * 100)) + '%'; }

  function setLang(code) {
    if (!DICT[code] && code !== 'vi') code = 'vi';
    current = code;
    try { g.localStorage && g.localStorage.setItem('trando.ngon_ngu', code); } catch (e) { /* bỏ qua */ }
    if (g.document) {
      g.document.documentElement.lang = code;
      g.document.documentElement.dir = info(code).rtl ? 'rtl' : 'ltr';
    }
  }
  function init() {
    var saved = readSaved();
    var nav = (g.navigator && (g.navigator.language || '')).slice(0, 2);
    setLang(saved || 'vi');
    return { saved: saved, browser: nav };
  }

  // Các khóa mà mọi tệp dịch phải có.
  function requiredKeys() { return Object.keys(DICT.vi || {}).concat(Object.keys(VI_DATA)); }

  var API = { LANGS: LANGS, t: t, raw: raw, has: has, num: num, pct: pct, setLang: setLang, init: init,
    lang: function () { return current; }, info: info, dataStrings: dataStrings, requiredKeys: requiredKeys, DICT: DICT };
  if (isNode) module.exports = API; else g.I18N = API;
})(this);
