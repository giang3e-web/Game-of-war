// Tệp sinh tự động bằng tools/lay_du_lieu.py từ kho Art-of-war. Đừng sửa tay.
(function (g) {
  var DATA = {
 "sources": {
  "ton_tu": "Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)",
  "ngh_vn": "Nghệ thuật đánh giặc giữ nước của dân tộc Việt Nam",
  "hich": "Hịch Tướng Sĩ (Trần Quốc Tuấn)",
  "muu_luoc_gia": "10 Đại Mưu Lược Gia Trung Quốc (Tang Du chủ biên)",
  "tuong_soai": "12 Tướng Soái Trung Hoa (Huyền Cơ biên soạn)",
  "100_nha_qs": "100 Nhà Quân Sự Có Ảnh Hưởng Nhất Lịch Sử Thế Giới (Michael Lee Lanning)",
  "nu_tuong": "Nữ Tướng Thời Trưng Vương (Nguyễn Khắc Xương)",
  "ke_kinh": "Kê Kinh (Tả quân Lê Văn Duyệt), sách về chọn và đá gà chọi"
 },
 "nguSu": [
  {
   "id": "dao",
   "name": "Đạo",
   "source": "ton_tu",
   "meaning": "Trên dưới cùng một lòng, dân theo người cầm quân, sống chết không ngại."
  },
  {
   "id": "thien",
   "name": "Thiên",
   "source": "ton_tu",
   "meaning": "Thời tiết, mùa màng, ngày đêm, nóng rét có thuận cho mình không."
  },
  {
   "id": "dia",
   "name": "Địa",
   "source": "ton_tu",
   "meaning": "Đường xa gần, đất hiểm dễ, rộng hẹp, chỗ sống chỗ chết."
  },
  {
   "id": "tuong",
   "name": "Tướng",
   "source": "ton_tu",
   "meaning": "Người cầm quân có đủ trí, tín, nhân, dũng, nghiêm không."
  },
  {
   "id": "phap",
   "name": "Pháp",
   "source": "ton_tu",
   "meaning": "Tổ chức, biên chế, kỷ luật, hậu cần có chặt chẽ không."
  }
 ],
 "thatKe": [
  {
   "id": "chu_dao",
   "question": "Bên nào được lòng người hơn?",
   "weight": 1.4,
   "factor": "dao"
  },
  {
   "id": "tuong_tai",
   "question": "Tướng bên nào giỏi hơn?",
   "weight": 1.2,
   "factor": "tuong"
  },
  {
   "id": "thien_dia",
   "question": "Bên nào được thiên thời, địa lợi?",
   "weight": 1.0,
   "factor": "thien_dia"
  },
  {
   "id": "phap_lenh",
   "question": "Pháp lệnh bên nào được thi hành nghiêm?",
   "weight": 1.0,
   "factor": "phap"
  },
  {
   "id": "binh_chung",
   "question": "Binh lực bên nào mạnh hơn?",
   "weight": 1.3,
   "factor": "binh"
  },
  {
   "id": "si_tot",
   "question": "Sĩ tốt bên nào luyện tập kỹ hơn?",
   "weight": 0.9,
   "factor": "luyen"
  },
  {
   "id": "thuong_phat",
   "question": "Thưởng phạt bên nào rõ ràng hơn?",
   "weight": 0.7,
   "factor": "thuong_phat"
  }
 ],
 "diaHinh": {
  "thong": {
   "name": "Đất thông",
   "source": "ton_tu",
   "advice": "Chiếm trước chỗ cao, phía có nắng, giữ đường lương rồi mới đánh."
  },
  "quai": {
   "name": "Đất vướng",
   "source": "ton_tu",
   "advice": "Địch chưa phòng bị thì ra đánh được; địch đã phòng bị thì đánh không thắng mà khó rút về."
  },
  "chi": {
   "name": "Đất chống",
   "source": "ton_tu",
   "advice": "Bên nào ra trước cũng bất lợi. Đừng mắc mồi, giả lui để dụ địch ra nửa chừng rồi đánh."
  },
  "ai": {
   "name": "Đất hẹp",
   "source": "ton_tu",
   "advice": "Ta đến trước thì chặn kín cửa hẹp mà chờ; địch chặn kín trước thì đừng theo vào."
  },
  "hiem": {
   "name": "Đất hiểm",
   "source": "ton_tu",
   "advice": "Ta đến trước thì giữ chỗ cao sáng mà đợi; địch giữ trước thì rút đi, đừng đánh."
  },
  "vien": {
   "name": "Đất xa",
   "source": "ton_tu",
   "advice": "Hai bên cách xa, thế ngang nhau thì khó khiêu chiến; đánh thì bất lợi."
  }
 },
 "cuuDia": {
  "tan": {
   "name": "Đất tan",
   "stance": "thu",
   "source": "ton_tu",
   "advice": "Đánh trên đất nhà, lính dễ tan về nhà; đừng giao chiến lớn, hãy làm cho lòng quân thống nhất."
  },
  "khinh": {
   "name": "Đất nhẹ",
   "stance": "tien",
   "source": "ton_tu",
   "advice": "Mới vào đất địch chưa sâu: đừng dừng lại, giữ các bộ phận liền nhau."
  },
  "tranh": {
   "name": "Đất tranh",
   "stance": "chiem_truoc",
   "source": "ton_tu",
   "advice": "Ai chiếm được cũng lợi: đừng đánh vào chỗ địch đã giữ, hãy chiếm trước hoặc đánh vòng phía sau."
  },
  "giao": {
   "name": "Đất giao",
   "stance": "lien_lac",
   "source": "ton_tu",
   "advice": "Đường đi lại thông cả hai phía: đừng để các đạo quân đứt liên lạc, giữ phòng bị cẩn thận."
  },
  "cu": {
   "name": "Đất thông (ngã ba chư hầu)",
   "stance": "ngoai_giao",
   "source": "ton_tu",
   "advice": "Nơi giáp nhiều nước: kết giao với chư hầu trước."
  },
  "trong": {
   "name": "Đất nặng",
   "stance": "cuop_luong",
   "source": "ton_tu",
   "advice": "Vào sâu đất địch: lấy lương tại chỗ, giữ cho lương thảo nối liền."
  },
  "bi": {
   "name": "Đất lội",
   "stance": "di_nhanh",
   "source": "ton_tu",
   "advice": "Núi rừng, đầm lầy khó đi: đi qua nhanh, đừng dừng lại."
  },
  "vi": {
   "name": "Đất vây",
   "stance": "muu",
   "source": "ton_tu",
   "advice": "Vào hẹp, ra quanh co, ít quân địch đánh được nhiều quân mình: phải dùng mưu, chặn các lối hở."
  },
  "tu": {
   "name": "Đất chết",
   "stance": "quyet_chien",
   "source": "ton_tu",
   "advice": "Đánh gấp thì còn, không đánh thì mất: tỏ cho quân thấy không còn đường sống để họ liều chết."
  }
 },
 "muuCong": [
  {
   "min_ratio": 10.0,
   "stance": "vay",
   "name": "Gấp mười thì vây",
   "advice": "Lực lượng áp đảo: vây kín, ép địch hàng mà không cần đánh lớn.",
   "source": "ton_tu"
  },
  {
   "min_ratio": 5.0,
   "stance": "danh",
   "name": "Gấp năm thì đánh",
   "advice": "Đủ sức tiến công trực diện.",
   "source": "ton_tu"
  },
  {
   "min_ratio": 2.0,
   "stance": "chia",
   "name": "Gấp đôi thì chia địch",
   "advice": "Chia quân địch ra, dùng một phần kiềm chế, một phần đánh chỗ hở.",
   "source": "ton_tu"
  },
  {
   "min_ratio": 0.9,
   "stance": "giao_chien",
   "name": "Ngang sức thì có thể đánh",
   "advice": "Ngang nhau: phải dựa vào kỳ binh, địa lợi và sĩ khí để thắng.",
   "source": "ton_tu"
  },
  {
   "min_ratio": 0.5,
   "stance": "giu",
   "name": "Ít hơn thì giữ",
   "advice": "Yếu hơn: giữ vững, tránh giao chiến trực diện, chờ thời.",
   "source": "ton_tu"
  },
  {
   "min_ratio": 0.0,
   "stance": "tranh",
   "name": "Kém xa thì tránh",
   "advice": "Kém hẳn: tránh đi, bảo toàn lực lượng; quân nhỏ mà cố đánh thì bị quân lớn bắt.",
   "source": "ton_tu"
  }
 ],
 "doctrines": [
  {
   "id": "it_dich_nhieu",
   "name": "Lấy ít địch nhiều, lấy nhỏ thắng lớn",
   "source": "ngh_vn",
   "summary": "Không so quân số mà so cách đánh: dựa vào thế trận, địa hình và lòng dân để bù chỗ thiếu người."
  },
  {
   "id": "doan_binh",
   "name": "Lấy đoản binh thắng trường trận",
   "source": "ngh_vn",
   "summary": "Trần Quốc Tuấn: dùng mũi quân ngắn, tinh, linh hoạt đánh vào đội hình dài, nặng nề của địch."
  },
  {
   "id": "toan_dan",
   "name": "Cả nước đánh giặc, thế trận lòng dân",
   "source": "ngh_vn",
   "summary": "Quân chủ lực, quân địa phương và dân cùng đánh; lòng dân là gốc của thế trận."
  },
  {
   "id": "lau_dai",
   "name": "Đánh lâu dài khi địch muốn đánh nhanh",
   "source": "ngh_vn",
   "summary": "Địch mạnh, ở xa, cần thắng nhanh thì ta kéo dài, tiêu hao, chờ địch mỏi mệt rồi mới phản công."
  },
  {
   "id": "si_khi",
   "name": "Khích lệ sĩ khí và rèn luyện tướng sĩ",
   "source": "hich",
   "summary": "Hịch Tướng Sĩ: làm cho tướng sĩ thấy nỗi nhục mất nước, bỏ thói ham vui, chăm luyện binh thư."
  }
 ],
 "elementCounters": {
  "kim": "moc",
  "moc": "tho",
  "tho": "thuy",
  "thuy": "hoa",
  "hoa": "kim"
 },
 "formations": {
  "truong_xa": {
   "id": "truong_xa",
   "name": "Nhất tự trường xà trận",
   "description": "Đội hình dài như rắn: đánh đầu thì đuôi cứu, đánh đuôi thì đầu cứu, đánh giữa thì cả hai cùng cứu.",
   "source": "ton_tu",
   "example": "Tôn Tử ví với rắn Suất Nhiên (thiên Cửu Địa); Tôn Tẫn nhắc trường xà trận (10 Đại Mưu Lược Gia).",
   "element": "moc",
   "weights": {
    "bias": 0.2,
    "openness": 0.8,
    "discipline": 0.9,
    "cavalry": 0.4,
    "encircled": -0.6,
    "narrow": -0.5
   },
   "traits": {
    "attack": 0.5,
    "defense": 0.5,
    "envelop": 0.3,
    "breakthrough": 0.2,
    "mobility": 0.7,
    "cohesion": 0.6,
    "ambush": 0.0,
    "all_round": 0.4
   },
   "requires": {}
  },
  "phuong_tran": {
   "id": "phuong_tran",
   "name": "Phương trận",
   "description": "Khối vuông dày, bốn mặt có hàng giáo; chắc chắn, chống kỵ binh tốt nhưng chậm.",
   "source": "ton_tu",
   "example": "Đội hình cơ bản trong các binh thư cổ; hợp khi pháp lệnh nghiêm.",
   "element": "kim",
   "weights": {
    "bias": 0.3,
    "discipline": 1.0,
    "openness": 0.4,
    "inferior": 0.3,
    "cavalry_adv": -0.8,
    "superior": -0.3
   },
   "traits": {
    "attack": 0.3,
    "defense": 0.85,
    "envelop": 0.0,
    "breakthrough": 0.2,
    "mobility": 0.2,
    "cohesion": 0.6,
    "ambush": 0.0,
    "all_round": 0.7
   },
   "requires": {}
  },
  "vien_tran": {
   "id": "vien_tran",
   "name": "Viên trận",
   "description": "Đội hình tròn, phòng ngự mọi hướng, dùng khi bị vây hoặc chưa rõ địch đến từ đâu.",
   "source": "ton_tu",
   "example": "Hợp với đất vây (vi địa) trong thiên Cửu Địa.",
   "element": "tho",
   "weights": {
    "bias": 0.0,
    "encircled": 1.4,
    "inferior": 0.5,
    "intel_adv": -0.5,
    "superior": -0.8,
    "discipline": 0.4
   },
   "traits": {
    "attack": 0.2,
    "defense": 0.8,
    "envelop": 0.0,
    "breakthrough": 0.1,
    "mobility": 0.2,
    "cohesion": 0.5,
    "ambush": 0.0,
    "all_round": 1.0
   },
   "requires": {}
  },
  "hac_duc": {
   "id": "hac_duc",
   "name": "Hạc dực trận (gọng kìm)",
   "description": "Giữa mỏng lùi dần, hai cánh mạnh khép lại bao vây hai bên sườn địch.",
   "source": "100_nha_qs",
   "example": "Hannibal ở Cannae (216 TCN) dùng khoảng 4 vạn quân bao vây hơn 8 vạn quân La Mã.",
   "element": "moc",
   "weights": {
    "bias": -0.2,
    "cavalry": 1.4,
    "cavalry_adv": 1.2,
    "openness": 1.0,
    "discipline": 0.8,
    "general_adv": 0.8,
    "enemy_arrogant": 0.4,
    "narrow": -1.5
   },
   "traits": {
    "attack": 0.7,
    "defense": 0.3,
    "envelop": 1.0,
    "breakthrough": 0.1,
    "mobility": 0.8,
    "cohesion": 0.8,
    "ambush": 0.0,
    "all_round": 0.1
   },
   "requires": {}
  },
  "nhan_hanh": {
   "id": "nhan_hanh",
   "name": "Nhạn hành trận",
   "description": "Hàng ngang rộng như đàn nhạn bay, phát huy cung nỏ và hỏa lực, dễ chuyển sang bao vây.",
   "source": "ton_tu",
   "example": "Đội hình hàng ngang cổ điển, hợp khi đông quân trên đất trống.",
   "element": "moc",
   "weights": {
    "bias": 0.0,
    "superior": 0.9,
    "archers": 1.0,
    "openness": 0.8,
    "narrow": -1.2,
    "inferior": -0.8
   },
   "traits": {
    "attack": 0.65,
    "defense": 0.4,
    "envelop": 0.6,
    "breakthrough": 0.1,
    "mobility": 0.5,
    "cohesion": 0.5,
    "ambush": 0.0,
    "all_round": 0.2
   },
   "requires": {}
  },
  "phong_thi": {
   "id": "phong_thi",
   "name": "Phong thỉ trận (mũi tên)",
   "description": "Dồn tinh binh thành mũi nhọn, đánh thọc vào một điểm để xé đội hình địch.",
   "source": "ngh_vn",
   "example": "Gần với tư tưởng lấy đoản binh thắng trường trận của Trần Quốc Tuấn.",
   "element": "hoa",
   "weights": {
    "bias": 0.0,
    "morale_adv": 1.2,
    "training": 0.8,
    "general_adv": 0.6,
    "narrow": 0.3,
    "own_low_morale": -1.2
   },
   "traits": {
    "attack": 0.85,
    "defense": 0.25,
    "envelop": 0.0,
    "breakthrough": 1.0,
    "mobility": 0.6,
    "cohesion": 0.6,
    "ambush": 0.0,
    "all_round": 0.1
   },
   "requires": {}
  },
  "yen_nguyet": {
   "id": "yen_nguyet",
   "name": "Yển nguyệt trận (trăng khuyết)",
   "description": "Hình trăng khuyết, hai đầu tựa vào sông núi, giữa lõm đón địch rồi khép lại.",
   "source": "ton_tu",
   "example": "Lợi dụng chỗ dựa tự nhiên như lời khuyên chiếm chỗ cao, tựa núi ở thiên Hành Quân.",
   "element": "tho",
   "weights": {
    "bias": 0.0,
    "high_ground": 0.8,
    "river": 0.4,
    "narrow": 0.5,
    "discipline": 0.6,
    "homeland": 0.3
   },
   "traits": {
    "attack": 0.4,
    "defense": 0.75,
    "envelop": 0.5,
    "breakthrough": 0.1,
    "mobility": 0.3,
    "cohesion": 0.6,
    "ambush": 0.2,
    "all_round": 0.3
   },
   "requires": {}
  },
  "ngu_lan": {
   "id": "ngu_lan",
   "name": "Ngư lân trận (vảy cá)",
   "description": "Nhiều khối nhỏ xếp so le như vảy cá, có chiều sâu, đánh trên mặt trận hẹp.",
   "source": "ton_tu",
   "example": "Hợp với đất hẹp, đánh luân phiên từng lớp.",
   "element": "thuy",
   "weights": {
    "bias": 0.0,
    "narrow": 1.0,
    "discipline": 0.7,
    "training": 0.4,
    "openness": -0.4
   },
   "traits": {
    "attack": 0.6,
    "defense": 0.6,
    "envelop": 0.0,
    "breakthrough": 0.6,
    "mobility": 0.4,
    "cohesion": 0.7,
    "ambush": 0.0,
    "all_round": 0.3
   },
   "requires": {}
  },
  "boi_thuy": {
   "id": "boi_thuy",
   "name": "Bối thủy trận (dựa lưng vào sông)",
   "description": "Cố ý bày quân sau lưng là sông, không có đường lui, buộc quân phải liều chết; kèm một cánh kỳ binh đánh tập hậu.",
   "source": "tuong_soai",
   "example": "Hàn Tín ở Tỉnh Hình: bày trận dựa lưng vào sông, đồng thời sai quân lẻn chiếm doanh trại địch.",
   "element": "thuy",
   "weights": {
    "bias": -0.6,
    "desperate": 1.2,
    "own_low_morale": 0.6,
    "general_adv": 0.9,
    "enemy_arrogant": 0.6,
    "inferior": 0.4,
    "superior": -1.0
   },
   "traits": {
    "attack": 0.7,
    "defense": 0.5,
    "envelop": 0.2,
    "breakthrough": 0.4,
    "mobility": 0.1,
    "cohesion": 0.3,
    "ambush": 0.2,
    "all_round": 0.2,
    "desperation": 1.0
   },
   "requires": {
    "river": 0.5
   }
  },
  "bat_tran": {
   "id": "bat_tran",
   "name": "Bát trận đồ",
   "description": "Tám bộ phận xoay chuyển kỳ chính, lấy sau làm trước, đầu đuôi cứu nhau; mạnh nhưng đòi quân tinh luyện.",
   "source": "ton_tu",
   "example": "Chú giải thiên Thế và Cửu Địa nhắc bát trận và phép kỳ chính.",
   "element": "kim",
   "weights": {
    "bias": -0.8,
    "discipline": 1.1,
    "training": 0.9,
    "general_adv": 0.8,
    "intel_adv": 0.3
   },
   "traits": {
    "attack": 0.7,
    "defense": 0.7,
    "envelop": 0.4,
    "breakthrough": 0.4,
    "mobility": 0.6,
    "cohesion": 0.95,
    "ambush": 0.1,
    "all_round": 0.7
   },
   "requires": {}
  },
  "mai_phuc": {
   "id": "mai_phuc",
   "name": "Thế trận mai phục",
   "description": "Giấu quân ở rừng núi, hẻm hẹp, bờ sông; dụ địch vào trận địa đã chuẩn bị rồi đánh từ nhiều phía.",
   "source": "ngh_vn",
   "example": "Bạch Đằng 1288: đóng cọc lòng sông, chờ thủy triều rút, mai phục hai bờ.",
   "element": "thuy",
   "weights": {
    "bias": -0.2,
    "cover": 1.6,
    "familiarity_adv": 1.0,
    "intel_adv": 0.6,
    "narrow": 0.6,
    "tidal": 0.8,
    "enemy_arrogant": 0.5,
    "openness": -0.8
   },
   "traits": {
    "attack": 0.6,
    "defense": 0.3,
    "envelop": 0.4,
    "breakthrough": 0.2,
    "mobility": 0.5,
    "cohesion": 0.5,
    "ambush": 1.0,
    "all_round": 0.1
   },
   "requires": {}
  },
  "rang_luoc": {
   "id": "rang_luoc",
   "name": "Thế trận cài răng lược",
   "description": "Chia nhỏ lực lượng đan xen trong vùng địch, quân chủ lực, địa phương và dân cùng đánh, làm địch không có tiền tuyến rõ.",
   "source": "ngh_vn",
   "example": "Thế trận chiến tranh nhân dân trong các cuộc kháng chiến 1945–1975.",
   "element": "thuy",
   "weights": {
    "bias": -0.3,
    "popular_support": 1.4,
    "homeland": 1.0,
    "inferior": 0.5,
    "familiarity_adv": 0.8,
    "cover": 0.5,
    "superior": -0.6
   },
   "traits": {
    "attack": 0.4,
    "defense": 0.5,
    "envelop": 0.2,
    "breakthrough": 0.1,
    "mobility": 0.8,
    "cohesion": 0.3,
    "ambush": 0.7,
    "all_round": 0.6
   },
   "requires": {}
  },
  "phong_tuyen_song": {
   "id": "phong_tuyen_song",
   "name": "Phòng tuyến sông",
   "description": "Dựa vào sông làm hào lớn, đắp lũy, cắm cọc chông bờ sông, giữ các bến vượt; khi địch mỏi thì phản công.",
   "source": "ngh_vn",
   "example": "Phòng tuyến Như Nguyệt 1077 của Lý Thường Kiệt chặn quân Tống.",
   "element": "tho",
   "weights": {
    "bias": -0.2,
    "river": 1.4,
    "homeland": 0.8,
    "inferior": 0.4,
    "enemy_far": 0.5,
    "enemy_climate": 0.4,
    "navy_adv": 0.3
   },
   "traits": {
    "attack": 0.3,
    "defense": 0.95,
    "envelop": 0.1,
    "breakthrough": 0.1,
    "mobility": 0.3,
    "cohesion": 0.5,
    "ambush": 0.2,
    "all_round": 0.3
   },
   "requires": {
    "river": 0.5
   }
  }
 },
 "stratagems": {
  "phat_muu": {
   "id": "phat_muu",
   "name": "Thượng sách đánh mưu: không đánh mà khuất phục",
   "description": "Phá kế hoạch của địch từ lúc mới nảy ra; khi thế mạnh áp đảo thì dọa, dụ hàng thay vì đánh.",
   "source": "ton_tu",
   "example": "Thiên Mưu Công: trăm trận trăm thắng chưa phải giỏi nhất, không đánh mà thắng mới là giỏi nhất.",
   "weights": {
    "bias": -0.4,
    "superior": 1.2,
    "intel_adv": 0.8,
    "general_adv": 0.4,
    "morale_adv": 0.3
   },
   "effects": {
    "enemy_morale": 0.25,
    "success": 0.5
   },
   "requires": {}
  },
  "phat_giao": {
   "id": "phat_giao",
   "name": "Đánh vào ngoại giao: cắt đồng minh của địch",
   "description": "Làm cho đồng minh của địch nghi ngờ, tách khỏi địch, để địch bị cô lập.",
   "source": "ton_tu",
   "example": "Thiên Mưu Công: hạng thứ hai là đánh vào sự giao kết.",
   "weights": {
    "bias": -0.6,
    "enemy_allies": 1.6,
    "intel_adv": 0.6
   },
   "effects": {
    "enemy_loss": 0.15,
    "enemy_morale": 0.1,
    "success": 0.55
   },
   "requires": {
    "enemy_allies": 0.5
   }
  },
  "vay_nguy_cuu_trieu": {
   "id": "vay_nguy_cuu_trieu",
   "name": "Vây Ngụy cứu Triệu",
   "description": "Không đánh vào chỗ mạnh của địch mà đánh vào căn cứ bỏ trống, buộc địch phải quay về cứu rồi đón đánh dọc đường.",
   "source": "muu_luoc_gia",
   "example": "Tôn Tẫn đánh thẳng Đại Lương để giải vây cho nước Triệu (354 TCN).",
   "weights": {
    "bias": -0.5,
    "enemy_base_open": 1.6,
    "cavalry": 0.5,
    "intel_adv": 0.4,
    "enemy_far": 0.5
   },
   "effects": {
    "enemy_morale": 0.2,
    "own_power": 1.15,
    "success": 0.6
   },
   "requires": {
    "enemy_base_open": 0.5
   }
  },
  "giam_bep": {
   "id": "giam_bep",
   "name": "Giảm bếp dụ địch",
   "description": "Giả yếu, mỗi ngày bớt bếp nấu cho địch tưởng quân ta bỏ trốn, dụ tướng kiêu đuổi gấp vào chỗ mai phục.",
   "source": "muu_luoc_gia",
   "example": "Tôn Tẫn ở Mã Lăng khiến Bàng Quyên đuổi theo rồi bại trận.",
   "weights": {
    "bias": -0.6,
    "enemy_arrogant": 1.6,
    "cover": 0.8,
    "discipline": 0.5,
    "intel_adv": 0.4
   },
   "effects": {
    "enemy_loss": 0.15,
    "enemy_morale": 0.3,
    "success": 0.55
   },
   "requires": {}
  },
  "di_dat_dai_lao": {
   "id": "di_dat_dai_lao",
   "name": "Dĩ dật đãi lao (lấy nhàn chờ mệt)",
   "description": "Ta nghỉ ngơi chờ sẵn ở chỗ thuận, để địch hành quân xa mỏi mệt rồi mới đánh.",
   "source": "ngh_vn",
   "example": "Lê Lợi tập kích doanh trại quân Minh vừa hành quân xa đến ải Kình Lọng.",
   "weights": {
    "bias": -0.3,
    "enemy_far": 1.2,
    "enemy_low_supply": 0.6,
    "homeland": 0.4,
    "enemy_climate": 0.5
   },
   "effects": {
    "enemy_morale": 0.15,
    "own_power": 1.1,
    "success": 0.7
   },
   "requires": {}
  },
  "vuon_khong": {
   "id": "vuon_khong",
   "name": "Vườn không nhà trống",
   "description": "Dời dân, cất lương, không để lại gì cho địch lấy, khiến địch ở xa căn cứ bị đói, phải rút.",
   "source": "ngh_vn",
   "example": "Lệnh thanh dã thời Trần khi quân Mông Nguyên tiến vào Thăng Long.",
   "weights": {
    "bias": -0.4,
    "homeland": 1.0,
    "enemy_far": 1.0,
    "popular_support": 0.8,
    "enemy_low_supply": 0.6
   },
   "effects": {
    "enemy_attrition": 0.06,
    "success": 0.75
   },
   "requires": {
    "homeland": 0.5
   }
  },
  "tien_phat": {
   "id": "tien_phat",
   "name": "Tiên phát chế nhân (đánh trước để chế ngự)",
   "description": "Khi biết địch đang tập trung chuẩn bị xâm lược, chủ động đánh trước vào nơi tập kết để bẻ gãy mũi nhọn.",
   "source": "ngh_vn",
   "example": "Lý Thường Kiệt đánh Ung Châu, Khâm Châu, Liêm Châu (1075) trước khi quân Tống kịp kéo sang.",
   "weights": {
    "bias": -0.5,
    "intel_adv": 1.0,
    "cavalry": 0.4,
    "morale_adv": 0.6,
    "general_adv": 0.6,
    "enemy_hasty": 0.3
   },
   "effects": {
    "enemy_loss": 0.12,
    "enemy_morale": 0.15,
    "success": 0.55
   },
   "requires": {}
  },
  "hoa_cong": {
   "id": "hoa_cong",
   "name": "Hỏa công",
   "description": "Dùng lửa đốt doanh trại, lương thảo, thuyền bè của địch; phải chọn ngày khô, có gió, địch đóng dồn sát.",
   "source": "ton_tu",
   "example": "Thiên Hỏa Công; Chu Du đốt chiến thuyền Tào Tháo ở Xích Bích (12 Tướng Soái Trung Hoa).",
   "weights": {
    "bias": -0.8,
    "dry_wind": 1.6,
    "enemy_concentrated": 1.4,
    "intel_adv": 0.4,
    "rain": -2.0
   },
   "effects": {
    "enemy_loss": 0.25,
    "enemy_morale": 0.3,
    "success": 0.55
   },
   "requires": {}
  },
  "dung_gian": {
   "id": "dung_gian",
   "name": "Dụng gián (dùng gián điệp)",
   "description": "Dùng năm hạng gián, nhất là phản gián, để biết tình địch và gieo nghi ngờ trong hàng ngũ địch.",
   "source": "ton_tu",
   "example": "Thiên Dụng Gián: biết trước tình địch không phải nhờ quỷ thần mà nhờ người.",
   "weights": {
    "bias": 0.0,
    "intel_adv": -1.2,
    "general_adv": 0.3
   },
   "effects": {
    "enemy_morale": 0.08,
    "own_power": 1.05,
    "success": 0.8
   },
   "requires": {}
  },
  "vay_thanh_diet_vien": {
   "id": "vay_thanh_diet_vien",
   "name": "Vây thành diệt viện",
   "description": "Vây một điểm để buộc địch đem quân đến cứu, rồi đánh quân cứu viện trên đường hành quân.",
   "source": "ngh_vn",
   "example": "Kháng chiến chống Minh (1406–1427): từ du kích tiến đến vây thành diệt viện binh.",
   "weights": {
    "bias": -0.6,
    "superior": 0.5,
    "cover": 0.6,
    "familiarity_adv": 0.6,
    "enemy_allies": 0.3
   },
   "effects": {
    "enemy_loss": 0.15,
    "enemy_morale": 0.15,
    "success": 0.55
   },
   "requires": {}
  },
  "doan_binh": {
   "id": "doan_binh",
   "name": "Lấy đoản binh thắng trường trận",
   "description": "Dùng các mũi quân ngắn, tinh nhuệ đánh nhanh vào những điểm yếu của đội hình dài, nặng của địch.",
   "source": "ngh_vn",
   "example": "Lời Trần Quốc Tuấn, dẫn trong Nghệ thuật đánh giặc giữ nước.",
   "weights": {
    "bias": -0.3,
    "inferior": 1.0,
    "training": 0.8,
    "morale_adv": 0.6,
    "familiarity_adv": 0.5
   },
   "effects": {
    "own_power": 1.2,
    "success": 0.65
   },
   "requires": {}
  },
  "danh_lau_dai": {
   "id": "danh_lau_dai",
   "name": "Đánh lâu dài, tiêu hao",
   "description": "Khi địch cần thắng nhanh, ta tránh trận quyết chiến sớm, đánh nhỏ liên tục cho địch hao mòn rồi mới phản công.",
   "source": "ngh_vn",
   "example": "Chiến lược kháng chiến chống Pháp: địch muốn đánh nhanh thắng nhanh, ta đánh lâu dài.",
   "weights": {
    "bias": -0.4,
    "enemy_hasty": 1.2,
    "popular_support": 0.8,
    "homeland": 0.6,
    "inferior": 0.5,
    "superior": -0.8
   },
   "effects": {
    "enemy_attrition": 0.05,
    "success": 0.7
   },
   "requires": {}
  },
  "tu_dia": {
   "id": "tu_dia",
   "name": "Đặt quân vào đất chết",
   "description": "Khi không còn đường lui, nói rõ cho quân biết để ai cũng liều chết; đất chết thì phải đánh.",
   "source": "ton_tu",
   "example": "Thiên Cửu Địa; Hàn Tín ở Tỉnh Hình (12 Tướng Soái Trung Hoa).",
   "weights": {
    "bias": -0.8,
    "desperate": 2.0,
    "encircled": 0.5,
    "general_adv": 0.4
   },
   "effects": {
    "own_morale": 0.3,
    "own_power": 1.1,
    "success": 0.8
   },
   "requires": {}
  },
  "khich_le": {
   "id": "khich_le",
   "name": "Khích lệ sĩ khí trước trận",
   "description": "Nói rõ chính nghĩa và nỗi nhục mất nước, thưởng phạt nghiêm minh để quân một lòng.",
   "source": "hich",
   "example": "Hịch Tướng Sĩ của Trần Quốc Tuấn trước cuộc kháng chiến chống Nguyên.",
   "weights": {
    "bias": -0.2,
    "own_low_morale": 1.4,
    "homeland": 0.6,
    "popular_support": 0.5
   },
   "effects": {
    "own_morale": 0.25,
    "success": 0.85
   },
   "requires": {}
  },
  "coc_bach_dang": {
   "id": "coc_bach_dang",
   "name": "Trận địa cọc và thủy triều",
   "description": "Đóng cọc nhọn ở lòng sông, nhử thuyền địch vào lúc nước lên, đánh khi nước rút để thuyền mắc cọc.",
   "source": "ngh_vn",
   "example": "Ngô Quyền (938) và Trần Hưng Đạo (1288) trên sông Bạch Đằng.",
   "weights": {
    "bias": -0.5,
    "tidal": 1.8,
    "river": 0.6,
    "familiarity_adv": 0.8,
    "homeland": 0.4,
    "navy_adv": -0.2
   },
   "effects": {
    "enemy_loss": 0.3,
    "enemy_morale": 0.35,
    "success": 0.6
   },
   "requires": {
    "tidal": 0.5
   }
  }
 },
 "guide": {
  "truong_xa": {
   "when": "Đất trống, quân có kỷ luật, cần vừa hành quân vừa sẵn sàng đánh.",
   "strengths": "Linh hoạt, đầu đuôi cứu nhau, dễ chuyển sang đội hình khác.",
   "weaknesses": "Hàng mỏng, dễ bị đánh thọc vào giữa; kém ở đất hẹp và khi bị vây.",
   "counters": "Phong thỉ trận đánh thẳng vào giữa trước khi hai đầu kịp quay về cứu."
  },
  "phuong_tran": {
   "when": "Đất trống, đối phương mạnh về kỵ binh, quân ta kỷ luật tốt và cần giữ vững.",
   "strengths": "Chắc chắn, bốn mặt đều có hàng giáo, khó bị phá bằng xung kích.",
   "weaknesses": "Chậm, khó đuổi địch; dồn đặc nên chịu thiệt trước cung nỏ và lửa.",
   "counters": "Nhạn hành trận dùng cung nỏ bắn từ xa, hỏa công, hoặc vây lâu cho cạn lương."
  },
  "vien_tran": {
   "when": "Bị vây, chưa rõ địch đánh từ hướng nào, cần che chở chỉ huy hoặc lương thảo.",
   "strengths": "Phòng ngự đều mọi hướng, không có sườn hở.",
   "weaknesses": "Thụ động, không phát huy được quân số, dễ bị vây chặt hơn.",
   "counters": "Vây kín, dùng hỏa lực tầm xa, chờ quân trong vòng tròn hết sức."
  },
  "hac_duc": {
   "when": "Đất trống, có kỵ binh mạnh ở hai cánh, tướng giỏi, địch hăng hái dồn vào giữa.",
   "strengths": "Khép được vòng vây, có thể tiêu diệt cả đạo quân lớn hơn mình (Cannae).",
   "weaknesses": "Giữa mỏng có thể vỡ trước khi hai cánh khép lại; cần phối hợp rất nhịp nhàng; vô dụng ở đất hẹp.",
   "counters": "Phong thỉ trận phá nhanh trung tâm, giữ quân dự bị chặn hai cánh, hoặc kéo trận vào đất hẹp."
  },
  "nhan_hanh": {
   "when": "Đông quân hơn, nhiều cung nỏ, đất trống.",
   "strengths": "Mặt trận rộng, hỏa lực mạnh, dễ chuyển thành thế bao vây.",
   "weaknesses": "Chiều sâu mỏng, dễ bị một mũi nhọn chọc thủng.",
   "counters": "Phong thỉ trận hoặc ngư lân trận dồn sức vào một điểm."
  },
  "phong_thi": {
   "when": "Sĩ khí cao, quân tinh, cần phá vỡ đội hình địch ở một điểm yếu.",
   "strengths": "Dồn sức vào một điểm, xé đội hình, làm địch rối loạn.",
   "weaknesses": "Hai sườn hở; nếu không phá được thì mũi nhọn bị kẹp và kẹt lại.",
   "counters": "Hạc dực hoặc yển nguyệt trận: lùi giữa, khép hai cánh vào sườn mũi nhọn."
  },
  "yen_nguyet": {
   "when": "Có núi hoặc sông làm chỗ dựa cho hai đầu, ta đứng phòng ngự đón địch.",
   "strengths": "Đón địch vào chỗ lõm rồi khép hai đầu lại, tận dụng địa hình.",
   "weaknesses": "Phụ thuộc địa hình, ít cơ động, khó chuyển sang tiến công.",
   "counters": "Không đánh vào giữa; vòng ra sau chỗ dựa hoặc dùng hỏa công."
  },
  "ngu_lan": {
   "when": "Đất hẹp, quân có kỷ luật, cần đánh nhiều lớp và thay quân luân phiên.",
   "strengths": "Có chiều sâu, lớp sau thay lớp trước, bền sức ở mặt trận hẹp.",
   "weaknesses": "Mặt trận hẹp nên ở đất trống dễ bị bao hai bên.",
   "counters": "Kéo trận ra đất rộng rồi dùng hạc dực hoặc nhạn hành trận bao vây."
  },
  "boi_thuy": {
   "when": "Đường cùng, quân non hoặc sĩ khí thấp cần được ép phải liều chết; tướng rất giỏi và có kỳ binh đánh tập hậu.",
   "strengths": "Quân không còn đường lui nên đánh hết sức; địch kiêu dễ khinh suất.",
   "weaknesses": "Thua là mất hết, không rút được; chỉ thành công khi có kỳ binh phối hợp.",
   "counters": "Đừng đánh vội vào quân đang liều chết; giữ chặt doanh trại, chừa lối thoát để quân ấy không liều mạng."
  },
  "bat_tran": {
   "when": "Quân tinh luyện, kỷ luật cao, tướng giỏi, cần thế trận vừa vững vừa biến hóa.",
   "strengths": "Kết hợp kỳ binh và chính binh, phòng ngự và phản công đều mạnh.",
   "weaknesses": "Đòi hỏi huấn luyện và chỉ huy rất cao; quân non sẽ rối loạn.",
   "counters": "Đánh nhanh trước khi kịp bày trận, gây rối loạn chỉ huy, dùng gián điệp."
  },
  "mai_phuc": {
   "when": "Rừng núi, hẻm hẹp, bờ sông; ta thông thuộc địa hình; tướng địch kiêu hoặc đang đuổi gấp.",
   "strengths": "Bất ngờ, ít đánh được nhiều, đánh từ nhiều phía cùng lúc.",
   "weaknesses": "Bị lộ thì bị diệt từng phần; cần tình báo tốt; vô dụng ở đất trống.",
   "counters": "Trinh sát kỹ, không đuổi vào hẻm hẹp, hành quân chậm và có quân hộ sườn."
  },
  "rang_luoc": {
   "when": "Đánh trên đất nhà, được dân ủng hộ, quân ít hơn địch nhiều.",
   "strengths": "Địch không có tiền tuyến rõ, bị hao mòn mọi nơi, khó dùng ưu thế quân số.",
   "weaknesses": "Khó tạo trận quyết chiến nhanh; cần dân và chỉ huy phân tán tốt.",
   "counters": "Rất khó khắc chế bằng quân sự đơn thuần; phải tách được quân khỏi dân, điều này thường thất bại."
  },
  "phong_tuyen_song": {
   "when": "Có sông lớn chắn hướng tiến của địch, ta giữ nước, địch ở xa căn cứ.",
   "strengths": "Địch phải vượt sông dưới làn tên, mặt trận bị thu hẹp ở các bến.",
   "weaknesses": "Tuyến dài nên dàn mỏng; một bến vỡ có thể làm cả tuyến lung lay.",
   "counters": "Nghi binh vượt sông ở nhiều nơi, dùng thủy quân mạnh, hoặc vượt ở đoạn xa phòng tuyến."
  }
 },
 "postureAffinity": {
  "tan_cong": {
   "phong_thi": 0.3,
   "hac_duc": 0.3,
   "nhan_hanh": 0.3,
   "bat_tran": 0.2
  },
  "phong_ngu": {
   "phuong_tran": 0.3,
   "yen_nguyet": 0.3,
   "phong_tuyen_song": 0.3,
   "mai_phuc": 0.2,
   "rang_luoc": 0.2
  },
  "tranh": {
   "rang_luoc": 0.4,
   "mai_phuc": 0.3
  },
  "quyet_chien": {
   "boi_thuy": 0.5,
   "phong_thi": 0.3
  },
  "muu": {
   "vien_tran": 0.4,
   "mai_phuc": 0.2
  }
 },
 "featureLabels": {
  "bias": "thiên hướng chung",
  "log_ratio": "tương quan binh lực",
  "superior": "ta đông hơn hẳn",
  "inferior": "ta ít quân hơn",
  "morale_adv": "sĩ khí hơn địch",
  "discipline": "kỷ luật quân ta",
  "discipline_adv": "kỷ luật hơn địch",
  "training": "huấn luyện",
  "general_adv": "tướng giỏi hơn",
  "intel_adv": "tình báo hơn địch",
  "supply_adv": "hậu cần hơn địch",
  "cavalry": "kỵ binh, lực lượng cơ động",
  "cavalry_adv": "kỵ binh hơn địch",
  "archers": "cung nỏ, hỏa lực tầm xa",
  "navy_adv": "thủy quân hơn địch",
  "familiarity_adv": "thông thuộc địa hình",
  "openness": "địa hình trống trải",
  "cover": "có chỗ ẩn quân",
  "narrow": "đất hẹp, hiểm",
  "river": "có sông",
  "tidal": "sông có thủy triều",
  "high_ground": "chiếm chỗ cao",
  "dry_wind": "trời khô, gió lớn",
  "low_visibility": "đêm tối, sương mù",
  "rain": "trời mưa",
  "homeland": "đánh trên đất nhà",
  "popular_support": "lòng dân ủng hộ",
  "enemy_far": "địch xa căn cứ",
  "enemy_hasty": "địch muốn đánh nhanh",
  "enemy_arrogant": "tướng địch kiêu",
  "enemy_concentrated": "địch đóng dồn sát",
  "enemy_allies": "địch có đồng minh",
  "enemy_base_open": "căn cứ địch bỏ trống",
  "enemy_low_supply": "địch thiếu lương",
  "enemy_climate": "địch không quen khí hậu",
  "desperate": "ở đất chết",
  "encircled": "bị vây",
  "deep_in_enemy": "vào sâu đất địch",
  "own_low_morale": "sĩ khí ta thấp",
  "counter": "khắc chế trận hình địch",
  "posture": "hợp với thế chiến lược"
 },
 "scenarios": {
  "bach_dang_1288": {
   "title": "Bạch Đằng 1288: Đại Việt đón đánh thủy quân Nguyên",
   "note": "Số liệu chỉ mang tính minh họa, đã đơn giản hóa để thử thuật toán.",
   "historical": {
    "formation": "mai_phuc",
    "stratagem": "coc_bach_dang"
   },
   "situation": {
    "own": {
     "name": "Quân Đại Việt",
     "troops": 30000,
     "training": 0.7,
     "morale": 0.85,
     "discipline": 0.75,
     "general": 0.95,
     "unity": 0.9,
     "supply": 0.7,
     "intel": 0.85,
     "cavalry": 0.05,
     "archers": 0.3,
     "navy": 0.4,
     "terrain_familiarity": 0.95,
     "rewards_fair": 0.8
    },
    "enemy": {
     "name": "Thủy quân Nguyên",
     "troops": 60000,
     "training": 0.7,
     "morale": 0.6,
     "discipline": 0.6,
     "general": 0.6,
     "unity": 0.5,
     "supply": 0.35,
     "intel": 0.4,
     "cavalry": 0.1,
     "archers": 0.3,
     "navy": 0.7,
     "terrain_familiarity": 0.2,
     "rewards_fair": 0.5,
     "formation": "truong_xa",
     "far_from_base": true,
     "arrogant": true
    },
    "battlefield": {
     "terrain": "ai",
     "ground": "tan",
     "weather": "quang",
     "river": true,
     "tidal": true,
     "forest": true
    },
    "defending_homeland": true,
    "popular_support": 0.9,
    "enemy_unaccustomed_climate": true
   }
  },
  "cannae_216tcn": {
   "title": "Cannae 216 TCN: Hannibal bao vây quân La Mã",
   "note": "Theo 100 Nhà Quân Sự: khoảng 4 vạn quân Carthage đối đầu hơn 8 vạn quân La Mã. Các chỉ số khác là ước lượng.",
   "historical": {
    "formation": "hac_duc",
    "stratagem": null
   },
   "situation": {
    "own": {
     "name": "Quân Carthage",
     "troops": 40000,
     "training": 0.85,
     "morale": 0.8,
     "discipline": 0.85,
     "general": 0.98,
     "unity": 0.6,
     "supply": 0.5,
     "intel": 0.7,
     "cavalry": 0.25,
     "archers": 0.15,
     "terrain_familiarity": 0.5,
     "rewards_fair": 0.7
    },
    "enemy": {
     "name": "Quân La Mã",
     "troops": 80000,
     "training": 0.55,
     "morale": 0.7,
     "discipline": 0.7,
     "general": 0.4,
     "unity": 0.7,
     "supply": 0.6,
     "intel": 0.4,
     "cavalry": 0.08,
     "archers": 0.1,
     "terrain_familiarity": 0.5,
     "rewards_fair": 0.6,
     "formation": "phuong_tran",
     "arrogant": true,
     "wants_quick_victory": true
    },
    "battlefield": {
     "terrain": "thong",
     "ground": "trong",
     "weather": "nong"
    },
    "defending_homeland": false,
    "popular_support": 0.3
   }
  },
  "ma_lang_342tcn": {
   "title": "Mã Lăng: Tôn Tẫn giảm bếp dụ Bàng Quyên",
   "note": "Số liệu chỉ mang tính minh họa.",
   "historical": {
    "formation": "mai_phuc",
    "stratagem": "giam_bep"
   },
   "situation": {
    "own": {
     "name": "Quân Tề",
     "troops": 50000,
     "training": 0.7,
     "morale": 0.7,
     "discipline": 0.85,
     "general": 0.95,
     "unity": 0.7,
     "supply": 0.6,
     "intel": 0.8,
     "cavalry": 0.15,
     "archers": 0.5,
     "terrain_familiarity": 0.6,
     "rewards_fair": 0.7
    },
    "enemy": {
     "name": "Quân Ngụy",
     "troops": 60000,
     "training": 0.75,
     "morale": 0.75,
     "discipline": 0.7,
     "general": 0.6,
     "unity": 0.6,
     "supply": 0.5,
     "intel": 0.35,
     "cavalry": 0.2,
     "archers": 0.3,
     "terrain_familiarity": 0.5,
     "rewards_fair": 0.6,
     "formation": "truong_xa",
     "arrogant": true,
     "wants_quick_victory": true
    },
    "battlefield": {
     "terrain": "ai",
     "ground": "giao",
     "weather": "quang",
     "forest": true,
     "night": true
    },
    "defending_homeland": false,
    "popular_support": 0.5
   }
  },
  "nhu_nguyet_1077": {
   "title": "Như Nguyệt 1077: Lý Thường Kiệt giữ phòng tuyến sông",
   "note": "Số liệu chỉ mang tính minh họa.",
   "historical": {
    "formation": "phong_tuyen_song",
    "stratagem": "di_dat_dai_lao"
   },
   "situation": {
    "own": {
     "name": "Quân Đại Việt",
     "troops": 60000,
     "training": 0.65,
     "morale": 0.8,
     "discipline": 0.75,
     "general": 0.9,
     "unity": 0.85,
     "supply": 0.75,
     "intel": 0.7,
     "cavalry": 0.05,
     "archers": 0.35,
     "navy": 0.5,
     "terrain_familiarity": 0.9,
     "rewards_fair": 0.7
    },
    "enemy": {
     "name": "Quân Tống",
     "troops": 100000,
     "training": 0.6,
     "morale": 0.55,
     "discipline": 0.6,
     "general": 0.6,
     "unity": 0.5,
     "supply": 0.3,
     "intel": 0.4,
     "cavalry": 0.25,
     "archers": 0.35,
     "navy": 0.1,
     "terrain_familiarity": 0.2,
     "rewards_fair": 0.5,
     "formation": "phuong_tran",
     "far_from_base": true,
     "wants_quick_victory": true
    },
    "battlefield": {
     "terrain": "chi",
     "ground": "tan",
     "weather": "nong",
     "river": true
    },
    "defending_homeland": true,
    "popular_support": 0.85,
    "enemy_unaccustomed_climate": true
   }
  },
  "tinh_hinh_204tcn": {
   "title": "Tỉnh Hình 204 TCN: Hàn Tín bày trận dựa lưng vào sông",
   "note": "Số liệu chỉ mang tính minh họa.",
   "historical": {
    "formation": "boi_thuy",
    "stratagem": "tu_dia"
   },
   "situation": {
    "own": {
     "name": "Quân Hán (Hàn Tín)",
     "troops": 30000,
     "training": 0.4,
     "morale": 0.35,
     "discipline": 0.6,
     "general": 0.98,
     "unity": 0.6,
     "supply": 0.4,
     "intel": 0.8,
     "cavalry": 0.1,
     "archers": 0.2,
     "terrain_familiarity": 0.4,
     "rewards_fair": 0.8
    },
    "enemy": {
     "name": "Quân Triệu",
     "troops": 100000,
     "training": 0.6,
     "morale": 0.7,
     "discipline": 0.55,
     "general": 0.45,
     "unity": 0.6,
     "supply": 0.7,
     "intel": 0.4,
     "cavalry": 0.15,
     "archers": 0.25,
     "terrain_familiarity": 0.8,
     "rewards_fair": 0.5,
     "formation": "phuong_tran",
     "arrogant": true,
     "base_undefended": true
    },
    "battlefield": {
     "terrain": "hiem",
     "ground": "tu",
     "weather": "quang",
     "river": true,
     "mountains": true
    },
    "defending_homeland": false,
    "popular_support": 0.4
   }
  },
  "xich_bich_208": {
   "title": "Xích Bích 208: liên quân Tôn Lưu đốt thuyền Tào Tháo",
   "note": "Số liệu chỉ mang tính minh họa.",
   "historical": {
    "formation": "phong_tuyen_song",
    "stratagem": "hoa_cong"
   },
   "situation": {
    "own": {
     "name": "Liên quân Tôn Lưu",
     "troops": 50000,
     "training": 0.75,
     "morale": 0.75,
     "discipline": 0.75,
     "general": 0.9,
     "unity": 0.75,
     "supply": 0.65,
     "intel": 0.8,
     "cavalry": 0.05,
     "archers": 0.4,
     "navy": 0.85,
     "terrain_familiarity": 0.85,
     "rewards_fair": 0.7
    },
    "enemy": {
     "name": "Quân Tào",
     "troops": 150000,
     "training": 0.6,
     "morale": 0.5,
     "discipline": 0.6,
     "general": 0.8,
     "unity": 0.5,
     "supply": 0.4,
     "intel": 0.45,
     "cavalry": 0.3,
     "archers": 0.3,
     "navy": 0.4,
     "terrain_familiarity": 0.2,
     "rewards_fair": 0.6,
     "formation": "phuong_tran",
     "far_from_base": true,
     "camps_concentrated": true,
     "arrogant": true
    },
    "battlefield": {
     "terrain": "vien",
     "ground": "tan",
     "weather": "gio_lon",
     "river": true
    },
    "defending_homeland": true,
    "popular_support": 0.7,
    "enemy_unaccustomed_climate": true
   }
  }
 }
};
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else g.BP_DATA = DATA;
})(this);
