// Kiểm thử giao diện trong trình duyệt giả lập (jsdom): mở trang, chơi hết các màn bằng
// nút "Quân sư đánh hộ", mở hướng dẫn và trận tự chọn, bảo đảm không có lỗi JavaScript.
// Cần jsdom (npm install). Nếu chưa cài, phần này được bỏ qua.
const path = require('path');
const test = require('node:test');
const assert = require('assert');
let JSDOM = null;
try { ({ JSDOM } = require('jsdom')); } catch (e) { /* chưa cài jsdom */ }

const file = path.join(__dirname, '..', 'web', 'index.html');
function open() {
  const errors = [];
  return JSDOM.fromFile(file, {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(win) {
      // Chạy mọi hẹn giờ ngay (không chờ hoạt cảnh) để thử nhanh.
      win.setTimeout = (fn) => { Promise.resolve().then(fn); return 0; };
      win.scrollTo = () => {};
      win.addEventListener('error', (e) => errors.push(e.message));
    }
  }).then((dom) => new Promise((res) => dom.window.addEventListener('load', () => res({ dom, errors }))));
}
const tick = () => new Promise((r) => setImmediate(r));
async function settle(win, n = 200) { for (let i = 0; i < n; i++) await tick(); }

test('giao diện chơi được từ đầu đến cuối', { skip: !JSDOM && 'chưa cài jsdom', timeout: 600000 }, async () => {
  const { dom, errors } = await open();
  const win = dom.window, doc = win.document;
  const $ = (s) => doc.querySelector(s);
  assert.ok($('#home').classList.contains('active'), 'màn hình chính hiện ra');
  $('[data-go="levels"]').click();
  const cards = doc.querySelectorAll('#level-list .card');
  assert.strictEqual(cards.length, win.MC.LEVELS.length, 'đủ các màn');
  let wins = 0;
  for (let i = 0; i < cards.length; i++) {
    win.TranDoApp.startLevel(win.MC.LEVELS[i], i);
    assert.ok($('#setup').classList.contains('active'));
    assert.ok(doc.querySelectorAll('#t-tran .choice').length >= 3, 'có danh sách trận đồ');
    assert.ok(doc.querySelectorAll('#setup-board .unit.own').length >= 5, 'quân ta đã bày');
    // Chọn mưu quân sư khuyên (nút thứ hai trong danh sách mưu, sau "Không dùng mưu").
    const muu = doc.querySelectorAll('#t-muu .choice');
    if (muu.length > 1) muu[1].click();
    // Thử đổi chỗ một đạo quân trong lúc bày trận.
    const st = win.TranDoApp.app.state;
    const u = st.units.find((x) => x.side === 'own');
    const zone = win.TC.deployZone(st, 'own').find(([x, y]) => !win.TC.unitAt(st, x, y));
    if (zone) {
      doc.querySelector(`#setup-board .cell[data-x="${u.x}"][data-y="${u.y}"]`).click();
      doc.querySelector(`#setup-board .cell[data-x="${zone[0]}"][data-y="${zone[1]}"]`).click();
      assert.strictEqual(u.x + ',' + u.y, zone[0] + ',' + zone[1], 'đổi chỗ được khi bày trận');
    }
    $('#go-battle').click();
    assert.ok($('#battle').classList.contains('active'));
    // Lượt đầu: người chơi tự đi một đạo.
    const mine = st.units.find((x) => x.side === 'own' && x.alive);
    doc.querySelector(`#battle-board .cell[data-x="${mine.x}"][data-y="${mine.y}"]`).click();
    assert.ok(doc.querySelectorAll('#battle-board .cell.reach').length > 0, 'hiện ô đi được');
    const dest = win.TC.reachable(st, mine).find((c) => !win.TC.unitAt(st, c.x, c.y));
    if (dest) doc.querySelector(`#battle-board .cell[data-x="${dest.x}"][data-y="${dest.y}"]`).click();
    let guard = 0;
    while (!st.over && guard++ < 60) {
      if (st.turn === 'own' && !win.TranDoApp.app.busy) $('#btn-advisor').click();
      await settle(win);
    }
    assert.ok(st.over, 'trận kết thúc: ' + win.MC.LEVELS[i].id);
    await settle(win);
    assert.ok(!$('#result').classList.contains('hidden'), 'hiện kết quả');
    assert.ok($('#battle-log').children.length > 3, 'có chiến báo');
    if (st.winner === 'own') wins++;
    console.log('Màn', i + 1, win.MC.LEVELS[i].id, '→', st.winner, 'sau', st.round, 'lượt;', $('#result-title').textContent);
    $('#result-menu').click();
  }
  // Hướng dẫn: đủ các mục và 13 sơ đồ.
  $('[data-help="cach_choi"]').click();
  for (const t of ['cach_choi', 'quan', 'tran_do', 'muu_ke', 'ai']) {
    doc.querySelector(`[data-help-tab="${t}"]`).click();
    assert.ok($('#help-body').textContent.length > 200, 'mục hướng dẫn ' + t);
  }
  doc.querySelector('[data-help-tab="tran_do"]').click();
  assert.strictEqual(doc.querySelectorAll('#help-body img').length, 13);
  $('#help-close').click();
  // Đổi ngôn ngữ: không còn khóa chưa dịch lộ ra, tiếng Ả Rập viết từ phải sang trái.
  win.TranDoApp.startLevel(win.MC.LEVELS[1], 1);
  $('#go-battle').click();
  const stL = win.TranDoApp.app.state;
  for (let k = 0; k < 2 && !stL.over; k++) { if (stL.turn === 'own' && !win.TranDoApp.app.busy) $('#btn-advisor').click(); await settle(win); }
  const keyLike = /\b(ui|help|tip|log|eff|mod|reason|posture|weather|unit|unitlc|tile|tilelc|f|s|g|feat|rule|dh|cd|level|note|thatke|gamenote)\.[a-z_]+/;
  for (const l of win.I18N.LANGS) {
    const sel = $('#lang-select');
    sel.value = l.code; sel.dispatchEvent(new win.Event('change', { bubbles: true }));
    assert.strictEqual(doc.documentElement.lang, l.code);
    assert.strictEqual(doc.documentElement.dir, l.rtl ? 'rtl' : 'ltr');
    for (const t of ['cach_choi', 'quan', 'tran_do', 'muu_ke', 'ai']) {
      win.TranDoApp.openHelp(t);
      const m = $('#help-body').textContent.match(keyLike);
      assert.ok(!m, `${l.code}/${t}: lộ khóa ${m && m[0]}`);
    }
    $('#help-close').click();
    const body = doc.body.textContent;
    const m = body.match(keyLike);
    assert.ok(!m, `${l.code}: lộ khóa ${m && m[0]}`);
    assert.ok($('#battle-log').children.length > 0);
  }
  win.TranDoApp.setLang('vi');
  // jsdom mở tệp qua file:// nên không có localStorage; trên web thật lựa chọn được lưu lại.
  if (win.localStorage) assert.strictEqual(win.localStorage.getItem('trando.ngon_ngu'), 'vi', 'nhớ ngôn ngữ đã chọn');

  // Trận tự chọn: bật sông, rừng rồi vào bày trận.
  $('[data-go="custom"]').click();
  const river = doc.querySelector('[data-k="battlefield.river"]');
  river.checked = true; river.dispatchEvent(new win.Event('input', { bubbles: true }));
  $('#custom-start').click();
  assert.ok($('#setup').classList.contains('active'));
  assert.ok(win.TranDoApp.app.state.map.some((row) => row.includes('song')), 'bản đồ tự chọn có sông');
  assert.strictEqual(errors.length, 0, 'không có lỗi JavaScript: ' + errors.join('; '));
  console.log('Giao diện ổn. Quân sư đánh hộ thắng', wins, '/', cards.length, 'màn.');
  win.close();
});
