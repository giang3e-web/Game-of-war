// Động cơ JavaScript phải cho kết quả giống bộ AI Python ở kho Art-of-war.
// tests/ket_qua_python.json được sinh từ bản Python cho 6 thế trận mẫu.
const test = require('node:test');
const assert = require('node:assert');
const BP = require('../web/js/dong_co.js');
const expected = require('./ket_qua_python.json');

const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-5, `${msg}: ${a} khác ${b}`);

for (const [key, exp] of Object.entries(expected)) {
  test(`chấm điểm khớp bản Python: ${key}`, () => {
    const s = BP.makeSituation(BP.DATA.scenarios[key].situation);
    close(BP.templeCalculation(s).win_probability, exp.win, 'xác suất thắng');
    assert.strictEqual(BP.strategicStance(s).posture, exp.posture);
    const f = BP.scoreFormations(s);
    assert.deepStrictEqual(f.map((r) => r.id), exp.formations.map((r) => r[0]));
    f.forEach((r, i) => close(r.score, exp.formations[i][1], 'điểm ' + r.id));
    const st = BP.scoreStratagems(s);
    assert.deepStrictEqual(st.map((r) => r.id), exp.stratagems.map((r) => r[0]));
    st.forEach((r, i) => close(r.score, exp.stratagems[i][1], 'điểm ' + r.id));
    for (const [fid, m] of Object.entries(exp.mult)) {
      if (!BP.meets(BP.DATA.formations[fid].requires, BP.extract(s))) continue;
      close(BP.formationMultiplier(fid, s.own, s.enemy, s, true), m, 'hệ số ' + fid);
    }
  });
}

test('trận đồ người xưa dùng nằm trong 3 gợi ý đầu', () => {
  for (const [key, sc] of Object.entries(BP.DATA.scenarios)) {
    const s = BP.makeSituation(sc.situation);
    const top = BP.scoreFormations(s).slice(0, 3).map((r) => r.id);
    assert.ok(top.includes(sc.historical.formation), key);
  }
});
