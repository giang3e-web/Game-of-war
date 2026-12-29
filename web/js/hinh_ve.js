// Hình vẽ quân và doanh trại (SVG tự vẽ cho trò chơi này).
// Mỗi hình nằm trong khung 64 × 64, nét đậm để vẫn rõ khi thu nhỏ trên điện thoại.
(function (g) {
  var INK = '#1d1a16', SKIN = '#f6e7cf', CLOTH = '#fff8ea', METAL = '#d9dde3', WOOD = '#8a5a2b', GOLD = '#f3c74b';
  var S = 'stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';

  // Bộ binh: người lính cầm giáo, khiên tròn, đội mũ trụ.
  var BO = '<g ' + S + '>' +
    '<line x1="47" y1="5" x2="47" y2="60" stroke="' + INK + '" stroke-width="5"/>' +
    '<line x1="47" y1="6" x2="47" y2="59" stroke="' + WOOD + '" stroke-width="2.2"/>' +
    '<path d="M47 1 L52 13 L42 13 Z" fill="' + METAL + '"/>' +
    '<path d="M27 43 L25 59 L31 59 L32 45 Z" fill="' + CLOTH + '"/><path d="M37 43 L39 59 L33 59 L32 45 Z" fill="' + CLOTH + '"/>' +
    '<path d="M24 25 Q32 21 40 25 L43 44 L21 44 Z" fill="' + CLOTH + '"/>' +
    '<path d="M38 29 L47 32" fill="none"/>' +
    '<circle cx="32" cy="16" r="7" fill="' + SKIN + '"/>' +
    '<path d="M23.5 16 Q24 6 32 6 Q40 6 40.5 16 Z" fill="' + METAL + '"/>' +
    '<circle cx="21" cy="35" r="11" fill="' + METAL + '"/><circle cx="21" cy="35" r="6.5" fill="none"/><circle cx="21" cy="35" r="2.5" fill="' + INK + '"/>' +
    '</g>';

  // Cung nỏ: người bắn cung đội nón, cánh cung căng, mũi tên.
  var CUNG = '<g ' + S + '>' +
    '<rect x="13" y="21" width="6" height="16" rx="2" transform="rotate(-12 16 29)" fill="' + WOOD + '"/>' +
    '<path d="M24 43 L22 59 L28 59 L29 45 Z" fill="' + CLOTH + '"/><path d="M34 43 L36 59 L30 59 L29 45 Z" fill="' + CLOTH + '"/>' +
    '<path d="M21 25 Q29 21 37 25 L40 44 L18 44 Z" fill="' + CLOTH + '"/>' +
    '<circle cx="29" cy="16" r="7" fill="' + SKIN + '"/>' +
    '<path d="M18 15 L29 5 L40 15 Z" fill="#c9a86a"/>' +
    '<path d="M47 6 Q63 32 47 58" fill="none" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="M47 6 Q63 32 47 58" fill="none" stroke="' + WOOD + '" stroke-width="2.4"/>' +
    '<line x1="47" y1="6" x2="40" y2="32" stroke-width="1.4"/><line x1="40" y1="32" x2="47" y2="58" stroke-width="1.4"/>' +
    '<line x1="35" y1="32" x2="60" y2="32" stroke-width="2.4"/><path d="M60 32 L54 28.5 L54 35.5 Z" fill="' + METAL + '"/>' +
    '<path d="M36 29 L41 32 L36 34" fill="none"/>' +
    '</g>';

  // Kỵ binh: người cưỡi ngựa cầm thương, ngựa quay mặt về trước.
  var KY = '<g ' + S + '>' +
    '<path d="M12 34 Q4 40 7 52" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
    '<path d="M17 43 L15 59 M23 45 L23 59 M38 45 L39 59 M44 43 L47 59" stroke="' + INK + '" stroke-width="4.5"/>' +
    '<path d="M17 43 L15 59 M23 45 L23 59 M38 45 L39 59 M44 43 L47 59" stroke="#b98b5a" stroke-width="2"/>' +
    '<ellipse cx="30" cy="38" rx="18" ry="9" fill="#b98b5a"/>' +
    '<path d="M42 33 L49 18 L56 18 L60 25 L57 28 L52 25 L49 38 Z" fill="#b98b5a"/>' +
    '<circle cx="54.5" cy="21.5" r="1.3" fill="' + INK + '"/>' +
    '<path d="M48 18 L46 13 L51 16" fill="#b98b5a"/>' +
    '<path d="M24 30 L26 18 Q30 15 34 18 L36 31 Z" fill="' + CLOTH + '"/>' +
    '<circle cx="30" cy="11" r="5.5" fill="' + SKIN + '"/>' +
    '<path d="M23.5 11 Q24 3.5 30 3.5 Q36 3.5 36.5 11 Z" fill="' + METAL + '"/>' +
    '<line x1="14" y1="30" x2="62" y2="6" stroke="' + INK + '" stroke-width="4.5"/>' +
    '<line x1="14" y1="30" x2="62" y2="6" stroke="' + WOOD + '" stroke-width="2"/>' +
    '<path d="M62 6 L55 7 L58 12 Z" fill="' + METAL + '"/>' +
    '<path d="M27 32 L31 40 L36 34" fill="none"/>' +
    '</g>';

  // Tướng: áo giáp, áo choàng, mũ trụ có tua, tay cầm cờ hiệu.
  var TUONG = '<g ' + S + '>' +
    '<line x1="49" y1="3" x2="49" y2="61" stroke="' + INK + '" stroke-width="5"/>' +
    '<line x1="49" y1="4" x2="49" y2="60" stroke="' + WOOD + '" stroke-width="2.2"/>' +
    '<path d="M49 5 L63 10 L49 17 Z" fill="' + GOLD + '"/>' +
    '<path d="M18 25 L38 25 L45 59 L11 59 Z" fill="#7a1f1f"/>' +
    '<path d="M24 45 L22 59 L28 59 L29 47 Z" fill="' + CLOTH + '"/><path d="M34 45 L36 59 L30 59 L29 47 Z" fill="' + CLOTH + '"/>' +
    '<path d="M20 25 Q29 21 38 25 L40 46 L18 46 Z" fill="' + GOLD + '"/>' +
    '<path d="M21 33 L37 33 M21 39 L38 39" fill="none" stroke-width="1.6"/>' +
    '<path d="M37 29 L49 31" fill="none"/>' +
    '<circle cx="29" cy="16" r="7" fill="' + SKIN + '"/>' +
    '<path d="M20.5 16 Q21 6 29 6 Q37 6 37.5 16 Z" fill="' + GOLD + '"/>' +
    '<path d="M29 6 Q31 -1 40 1 Q34 3 33 8" fill="#c0392b"/>' +
    '</g>';

  var UNITS = { bo: BO, cung: CUNG, ky: KY, tuong: TUONG };

  function unit(type, extra) {
    return '<svg class="icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false"' + (extra || '') + '>' + UNITS[type] + '</svg>';
  }

  // Doanh trại: lều trại cắm cờ màu của bên ấy.
  function camp(side, lost) {
    var c = side === 'own' ? '#2f6fb5' : '#b23a2e';
    return '<svg class="camp-icon" viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '>' +
      '<line x1="32" y1="6" x2="32" y2="24"/><path d="M32 6 L46 11 L32 16 Z" fill="' + (lost ? '#9a9a9a' : c) + '"/>' +
      '<path d="M10 52 L32 22 L54 52 Z" fill="#efe2c2"/><path d="M27 52 L32 38 L37 52 Z" fill="' + INK + '"/>' +
      (lost ? '<path d="M14 26 L50 58 M50 26 L14 58" stroke="#b23a2e" stroke-width="4"/>' : '') +
      '</g></svg>';
  }

  var API = { unit: unit, camp: camp, UNITS: UNITS };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.HV = API;
})(this);
