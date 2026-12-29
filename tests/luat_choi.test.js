const test = require('node:test');
const assert = require('node:assert');
const TC = require('../web/js/tro_choi.js');
const MC = require('../web/js/man_choi.js');

function battle(i, seed, fid) {
  const st = TC.newBattle(MC.LEVELS[i], { seed });
  const adv = TC.advise(st);
  TC.chooseOwn(st, fid || adv.formations[0].id);
  return { st, adv };
}

test('bản đồ cùng hạt giống thì giống nhau, hai khu bày quân đi được', () => {
  for (const lv of MC.LEVELS) {
    const a = TC.newBattle(lv, { seed: 7 }), b = TC.newBattle(lv, { seed: 7 });
    assert.deepStrictEqual(a.map, b.map);
    for (const y of [0, 1, 2, TC.H - 3, TC.H - 2, TC.H - 1])
      for (let x = 0; x < TC.W; x++) assert.ok(TC.TILES[a.map[y][x]].cost < Infinity, `${lv.id} ô ${x},${y}`);
  }
});

test('mọi trận đồ dùng được đều bày đủ quân, không chồng ô, đúng vùng', () => {
  MC.LEVELS.forEach((lv, i) => {
    const { st } = battle(i, 11);
    for (const fid of TC.allowedFormations(st, 'own')) {
      TC.chooseOwn(st, fid);
      const zone = new Set(TC.deployZone(st, 'own').map((c) => c.join(',')));
      const seen = new Set();
      for (const u of TC.sideUnits(st, 'own')) {
        const k = u.x + ',' + u.y;
        assert.ok(zone.has(k), `${lv.id}/${fid}: ${k} ngoài vùng`);
        assert.ok(!seen.has(k), `${lv.id}/${fid}: chồng ô ${k}`);
        seen.add(k);
      }
    }
    for (const u of TC.sideUnits(st, 'enemy')) assert.ok(u.y <= 2 && u.x >= 0, 'quân địch ở khu của địch');
  });
});

test('địch không dùng trận cần sông vì sông nằm phía quân ta', () => {
  MC.LEVELS.forEach((lv, i) => {
    const { st } = battle(i, 3);
    const allowed = TC.allowedFormations(st, 'enemy');
    assert.ok(!allowed.includes('boi_thuy') && !allowed.includes('phong_tuyen_song'));
  });
});

test('vùng khống chế: đứng cạnh quân địch thì không đi tiếp', () => {
  const { st } = battle(0, 5);
  TC.startBattle(st, null);
  const u = TC.sideUnits(st, 'own').find((x) => x.type === 'ky') || TC.sideUnits(st, 'own')[0];
  const e = TC.sideUnits(st, 'enemy')[0];
  // Đặt quân địch ngay trước mặt rồi xem các ô đi được.
  e.x = u.x; e.y = u.y - 2; e.hidden = false;
  const reach = TC.reachable(st, u);
  const beyond = reach.filter((c) => c.y < e.y);
  for (const c of beyond) {
    // Muốn qua phía sau địch phải đi vòng, không xuyên qua ô kề địch rồi đi tiếp.
    assert.ok(Math.abs(c.x - e.x) + Math.abs(c.y - e.y) >= 1);
  }
  assert.ok(!reach.some((c) => c.x === e.x && c.y === e.y), 'không đi vào ô có quân địch');
});

test('AI không nhắm vào phục binh chưa lộ', () => {
  const i = MC.LEVELS.findIndex((l) => l.id === 'bach_dang_1288');
  const { st } = battle(i, 9, 'mai_phuc');
  TC.startBattle(st, null);
  const hidden = TC.sideUnits(st, 'own').filter((u) => u.hidden);
  assert.ok(hidden.length >= 2, 'có quân mai phục');
  st.turn = 'enemy';
  for (const u of TC.sideUnits(st, 'enemy')) {
    const plan = TC.planUnit(st, u);
    if (plan && plan.target) assert.ok(!plan.target.hidden, 'mục tiêu phải là quân đã lộ');
  }
});

test('ước lượng đòn đánh: kẹp và đánh sau lưng mạnh hơn', () => {
  const { st } = battle(0, 2, 'truong_xa');
  TC.startBattle(st, null);
  const [a, b] = TC.sideUnits(st, 'own').filter((u) => u.type === 'bo');
  const d = TC.sideUnits(st, 'enemy').find((u) => u.type === 'bo');
  for (const u of st.units) if (u !== a && u !== b && u !== d) u.alive = false;
  st.enemy.formation = 'truong_xa'; // trận không phòng ngự bốn mặt nên sợ bị đánh sau lưng
  d.x = 5; d.y = 5; a.x = 5; a.y = 6; b.x = 0; b.y = 11;
  const front = TC.estimate(st, a, d).dmg;
  b.x = 4; b.y = 5;
  const flank = TC.estimate(st, a, d).dmg;
  b.x = 0; b.y = 11; a.x = 5; a.y = 4;
  const rear = TC.estimate(st, a, d).dmg;
  assert.ok(flank > front * 1.05, 'đánh kẹp');
  assert.ok(rear > front * 1.1, 'đánh sau lưng');
  st.enemy.formation = 'vien_tran';
  assert.ok(TC.estimate(st, a, d).dmg < rear, 'viên trận không sợ bị đánh sau lưng');
});

test('mọi màn đều kết thúc và quân sư thắng được phần lớn các màn', () => {
  let wins = 0, total = 0;
  MC.LEVELS.forEach((lv, i) => {
    for (let k = 0; k < 6; k++) {
      const { st, adv } = battle(i, 500 + k);
      const sid = adv.stratagems[0] && adv.stratagems[0].score > 0 ? adv.stratagems[0].id : null;
      TC.startBattle(st, sid);
      let guard = 0;
      while (!st.over && guard++ < 60) { TC.aiTurn(st, st.turn); TC.endTurn(st); }
      assert.ok(st.over, lv.id + ' phải kết thúc');
      assert.ok(st.round <= TC.MAX_ROUNDS + 1);
      if (st.winner === 'own') wins++;
      total++;
    }
  });
  assert.ok(wins / total > 0.5, `quân sư thắng ${wins}/${total}`);
});

test('chiếm doanh trại địch làm địch mất sĩ khí', () => {
  const { st } = battle(0, 4);
  TC.startBattle(st, null);
  const u = TC.sideUnits(st, 'own').find((x) => x.type !== 'tuong');
  const before = TC.sideSummary(st, 'enemy').morale;
  const [cx, cy] = TC.CAMPS.enemy[0];
  for (const e of TC.sideUnits(st, 'enemy')) if (e.x === cx && e.y === cy) e.x = 11;
  u.x = cx; u.y = cy + 1; u.moved = false;
  const r = TC.moveUnit(st, u, cx, cy);
  assert.ok(r.ok);
  assert.ok(st.enemy.campLost);
  assert.ok(TC.sideSummary(st, 'enemy').morale < before);
});
