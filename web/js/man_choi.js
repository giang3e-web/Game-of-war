// Các màn chơi. Thế trận lịch sử lấy từ kho Art-of-war (số liệu chỉ mang tính minh họa);
// lời dẫn, bản đồ và cách chơi là của trò chơi này.
(function (g) {
  var D = (typeof module !== 'undefined' && module.exports) ? require('./du_lieu.js') : g.BP_DATA;
  function fromScenario(key, extra) {
    var sc = D.scenarios[key];
    var lv = Object.assign({ id: key, title: sc.title, note: sc.note, historical: sc.historical,
      situation: JSON.parse(JSON.stringify(sc.situation)) }, extra);
    // Một vài màn giảm bớt chênh lệch quân số cho vừa bàn cờ; ghi rõ trong lời dẫn.
    if (lv.game_troops) Object.keys(lv.game_troops).forEach(function (k) { lv.situation[k].troops = lv.game_troops[k]; });
    return lv;
  }
  var LEVELS = [
    {
      id: 'luyen_binh', title: 'Luyện binh trên đồng trống',
      brief: 'Trận tập: hai bên ngang sức trên đất thông. Hãy thử nghe quân sư chọn trận đồ, rồi học cách đi quân, đánh kẹp và đánh sau lưng.',
      tutorial: true,
      situation: {
        own: { name: 'Quân ta', troops: 12000, training: 0.7, morale: 0.75, discipline: 0.75, general: 0.7,
          unity: 0.7, supply: 0.6, intel: 0.6, cavalry: 0.2, archers: 0.25, terrain_familiarity: 0.6, rewards_fair: 0.7 },
        enemy: { name: 'Quân địch', troops: 11000, training: 0.5, morale: 0.6, discipline: 0.5, general: 0.5,
          unity: 0.5, supply: 0.5, intel: 0.4, cavalry: 0.1, archers: 0.2, terrain_familiarity: 0.5, rewards_fair: 0.5 },
        battlefield: { terrain: 'thong', ground: 'giao', weather: 'quang' },
        defending_homeland: false, popular_support: 0.5
      }
    },
    fromScenario('nhu_nguyet_1077', { brief: 'Địch đông gần gấp đôi, ở xa nhà, muốn đánh nhanh. Sông chắn trước mặt ta. Giữ vững bờ sông đủ ' +
      '18 lượt là thắng, hoặc đánh cho địch tan vỡ khi chúng vượt sông.' }),
    fromScenario('bach_dang_1288', { brief: 'Thủy quân địch tiến vào khúc sông hẹp hai bên rừng. Ta thông thuộc địa hình, tướng giỏi. ' +
      'Giấu quân trong rừng, chờ địch đến gần rồi đổ ra đánh.' }),
    fromScenario('ma_lang_342tcn', { brief: 'Tướng địch kiêu, đuổi gấp vào hẻm núi giữa đêm. Hai bên hẻm là rừng. ' +
      'Dụ địch vào sâu rồi đánh từ hai phía.', enemy_homeland: false }),
    fromScenario('cannae_216tcn', { brief: 'Đồng bằng rộng, địch đông gấp đôi nhưng tướng kém và dồn quân vào giữa. ' +
      'Ta có kỵ binh mạnh: lùi giữa, khép hai cánh.' }),
    fromScenario('xich_bich_208', { brief: 'Địch đông gấp ba, thuyền trại đóng sát nhau, trời hanh khô gió lớn. ' +
      'Giữ bờ sông và tìm cơ hội dùng lửa.' }),
    fromScenario('tinh_hinh_204tcn', { brief: 'Quân ta non, sĩ khí thấp, địch đông gấp rưỡi (trò chơi giảm bớt so với sử sách) và giữ đất hiểm. Sau lưng là sông, ' +
      'không còn đường lui. Hai đạo kỳ binh giấu ở hai đầu: cho chúng vòng lên chiếm doanh trại địch đang bỏ trống.',
      enemy_homeland: true, enemy_popular_support: 0.6, game_troops: { enemy: 45000 } })
  ];
  var CUSTOM_DEFAULT = {
    id: 'tu_chon', title: 'Trận tự chọn', brief: 'Thế trận do bạn tự đặt.',
    situation: JSON.parse(JSON.stringify(LEVELS[0].situation))
  };
  var API = { LEVELS: LEVELS, CUSTOM_DEFAULT: CUSTOM_DEFAULT };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else g.MC = API;
})(this);
