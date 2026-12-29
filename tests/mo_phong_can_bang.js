// Cho AI đánh hộ cả hai bên nhiều lần để xem các màn có cân bằng không.
// Chạy: node tests/mo_phong_can_bang.js [số trận]
const TC = require('../web/js/tro_choi.js');
const MC = require('../web/js/man_choi.js');
const N = Number(process.argv[2] || 40);
function play(level, pick, seed, difficulty) {
  const st = TC.newBattle(level, { seed, difficulty });
  const adv = TC.advise(st);
  let fid, sid;
  if (pick === 'quan_su') { fid = adv.formations[0].id; sid = adv.stratagems[0] && adv.stratagems[0].score > 0 ? adv.stratagems[0].id : null; }
  else { const r = TC.rng(seed + 99); fid = adv.formations[Math.floor(r() * adv.formations.length)].id; sid = null; }
  TC.chooseOwn(st, fid);
  TC.startBattle(st, sid);
  let guard = 0;
  while (!st.over && guard++ < 100) { TC.aiTurn(st, st.turn); TC.endTurn(st); }
  return st;
}
for (const lv of MC.LEVELS) {
  for (const pick of ['quan_su', 'ngau_nhien']) {
    let w = 0, rounds = 0, stars = 0; const forms = {};
    for (let i = 0; i < N; i++) {
      const st = play(lv, pick, 1000 + i, 'thuong');
      if (st.winner === 'own') w++;
      rounds += st.round; stars += TC.stars(st);
      forms[st.enemy.formation] = (forms[st.enemy.formation] || 0) + 1;
    }
    console.log(lv.id.padEnd(18), pick.padEnd(10), 'thắng', (100 * w / N).toFixed(0).padStart(3) + '%', 'lượt TB', (rounds / N).toFixed(1), 'sao TB', (stars / N).toFixed(2), 'địch:', JSON.stringify(forms));
  }
}
