"""Các nguyên tắc nền tảng, diễn giải bằng lời của dự án."""
from __future__ import annotations

from ..models import GroundKind, TerrainKind

# Ngũ sự: năm việc phải so tính trước khi đánh (Tôn Tử, thiên Kế).
NGU_SU = [
    {"id": "dao", "name": "Đạo", "source": "ton_tu",
     "meaning": "Trên dưới cùng một lòng, dân theo người cầm quân, sống chết không ngại."},
    {"id": "thien", "name": "Thiên", "source": "ton_tu",
     "meaning": "Thời tiết, mùa màng, ngày đêm, nóng rét có thuận cho mình không."},
    {"id": "dia", "name": "Địa", "source": "ton_tu",
     "meaning": "Đường xa gần, đất hiểm dễ, rộng hẹp, chỗ sống chỗ chết."},
    {"id": "tuong", "name": "Tướng", "source": "ton_tu",
     "meaning": "Người cầm quân có đủ trí, tín, nhân, dũng, nghiêm không."},
    {"id": "phap", "name": "Pháp", "source": "ton_tu",
     "meaning": "Tổ chức, biên chế, kỷ luật, hậu cần có chặt chẽ không."},
]

# Thất kế: bảy câu so sánh hai bên (Tôn Tử, thiên Kế). Trọng số mặc định.
THAT_KE = [
    {"id": "chu_dao", "question": "Bên nào được lòng người hơn?", "weight": 1.4, "factor": "dao"},
    {"id": "tuong_tai", "question": "Tướng bên nào giỏi hơn?", "weight": 1.2, "factor": "tuong"},
    {"id": "thien_dia", "question": "Bên nào được thiên thời, địa lợi?", "weight": 1.0, "factor": "thien_dia"},
    {"id": "phap_lenh", "question": "Pháp lệnh bên nào được thi hành nghiêm?", "weight": 1.0, "factor": "phap"},
    {"id": "binh_chung", "question": "Binh lực bên nào mạnh hơn?", "weight": 1.3, "factor": "binh"},
    {"id": "si_tot", "question": "Sĩ tốt bên nào luyện tập kỹ hơn?", "weight": 0.9, "factor": "luyen"},
    {"id": "thuong_phat", "question": "Thưởng phạt bên nào rõ ràng hơn?", "weight": 0.7, "factor": "thuong_phat"},
]

# Sáu hình đất (Tôn Tử, thiên Địa Hình).
DIA_HINH = {
    TerrainKind.THONG: {
        "name": "Đất thông", "source": "ton_tu",
        "advice": "Chiếm trước chỗ cao, phía có nắng, giữ đường lương rồi mới đánh.",
    },
    TerrainKind.QUAI: {
        "name": "Đất vướng", "source": "ton_tu",
        "advice": "Địch chưa phòng bị thì ra đánh được; địch đã phòng bị thì đánh không thắng mà khó rút về.",
    },
    TerrainKind.CHI: {
        "name": "Đất chống", "source": "ton_tu",
        "advice": "Bên nào ra trước cũng bất lợi. Đừng mắc mồi, giả lui để dụ địch ra nửa chừng rồi đánh.",
    },
    TerrainKind.AI: {
        "name": "Đất hẹp", "source": "ton_tu",
        "advice": "Ta đến trước thì chặn kín cửa hẹp mà chờ; địch chặn kín trước thì đừng theo vào.",
    },
    TerrainKind.HIEM: {
        "name": "Đất hiểm", "source": "ton_tu",
        "advice": "Ta đến trước thì giữ chỗ cao sáng mà đợi; địch giữ trước thì rút đi, đừng đánh.",
    },
    TerrainKind.VIEN: {
        "name": "Đất xa", "source": "ton_tu",
        "advice": "Hai bên cách xa, thế ngang nhau thì khó khiêu chiến; đánh thì bất lợi.",
    },
}

# Chín loại đất chiến lược và cách xử trí (Tôn Tử, thiên Cửu Địa).
CUU_DIA = {
    GroundKind.TAN: {"name": "Đất tan", "stance": "thu", "source": "ton_tu",
                     "advice": "Đánh trên đất nhà, lính dễ tan về nhà; đừng giao chiến lớn, hãy làm cho lòng quân thống nhất."},
    GroundKind.KHINH: {"name": "Đất nhẹ", "stance": "tien", "source": "ton_tu",
                       "advice": "Mới vào đất địch chưa sâu: đừng dừng lại, giữ các bộ phận liền nhau."},
    GroundKind.TRANH: {"name": "Đất tranh", "stance": "chiem_truoc", "source": "ton_tu",
                       "advice": "Ai chiếm được cũng lợi: đừng đánh vào chỗ địch đã giữ, hãy chiếm trước hoặc đánh vòng phía sau."},
    GroundKind.GIAO: {"name": "Đất giao", "stance": "lien_lac", "source": "ton_tu",
                      "advice": "Đường đi lại thông cả hai phía: đừng để các đạo quân đứt liên lạc, giữ phòng bị cẩn thận."},
    GroundKind.CU: {"name": "Đất thông (ngã ba chư hầu)", "stance": "ngoai_giao", "source": "ton_tu",
                    "advice": "Nơi giáp nhiều nước: kết giao với chư hầu trước."},
    GroundKind.TRONG: {"name": "Đất nặng", "stance": "cuop_luong", "source": "ton_tu",
                       "advice": "Vào sâu đất địch: lấy lương tại chỗ, giữ cho lương thảo nối liền."},
    GroundKind.BI: {"name": "Đất lội", "stance": "di_nhanh", "source": "ton_tu",
                    "advice": "Núi rừng, đầm lầy khó đi: đi qua nhanh, đừng dừng lại."},
    GroundKind.VI: {"name": "Đất vây", "stance": "muu", "source": "ton_tu",
                    "advice": "Vào hẹp, ra quanh co, ít quân địch đánh được nhiều quân mình: phải dùng mưu, chặn các lối hở."},
    GroundKind.TU: {"name": "Đất chết", "stance": "quyet_chien", "source": "ton_tu",
                    "advice": "Đánh gấp thì còn, không đánh thì mất: tỏ cho quân thấy không còn đường sống để họ liều chết."},
}

# Quy tắc theo tỉ lệ binh lực (Tôn Tử, thiên Mưu Công). Xét từ cao xuống thấp.
MUU_CONG_RULES = [
    {"min_ratio": 10.0, "stance": "vay", "name": "Gấp mười thì vây",
     "advice": "Lực lượng áp đảo: vây kín, ép địch hàng mà không cần đánh lớn.", "source": "ton_tu"},
    {"min_ratio": 5.0, "stance": "danh", "name": "Gấp năm thì đánh",
     "advice": "Đủ sức tiến công trực diện.", "source": "ton_tu"},
    {"min_ratio": 2.0, "stance": "chia", "name": "Gấp đôi thì chia địch",
     "advice": "Chia quân địch ra, dùng một phần kiềm chế, một phần đánh chỗ hở.", "source": "ton_tu"},
    {"min_ratio": 0.9, "stance": "giao_chien", "name": "Ngang sức thì có thể đánh",
     "advice": "Ngang nhau: phải dựa vào kỳ binh, địa lợi và sĩ khí để thắng.", "source": "ton_tu"},
    {"min_ratio": 0.5, "stance": "giu", "name": "Ít hơn thì giữ",
     "advice": "Yếu hơn: giữ vững, tránh giao chiến trực diện, chờ thời.", "source": "ton_tu"},
    {"min_ratio": 0.0, "stance": "tranh", "name": "Kém xa thì tránh",
     "advice": "Kém hẳn: tránh đi, bảo toàn lực lượng; quân nhỏ mà cố đánh thì bị quân lớn bắt.", "source": "ton_tu"},
]

# Học thuyết quân sự Việt Nam.
DOCTRINES = [
    {"id": "it_dich_nhieu", "name": "Lấy ít địch nhiều, lấy nhỏ thắng lớn", "source": "ngh_vn",
     "summary": "Không so quân số mà so cách đánh: dựa vào thế trận, địa hình và lòng dân để bù chỗ thiếu người."},
    {"id": "doan_binh", "name": "Lấy đoản binh thắng trường trận", "source": "ngh_vn",
     "summary": "Trần Quốc Tuấn: dùng mũi quân ngắn, tinh, linh hoạt đánh vào đội hình dài, nặng nề của địch."},
    {"id": "toan_dan", "name": "Cả nước đánh giặc, thế trận lòng dân", "source": "ngh_vn",
     "summary": "Quân chủ lực, quân địa phương và dân cùng đánh; lòng dân là gốc của thế trận."},
    {"id": "lau_dai", "name": "Đánh lâu dài khi địch muốn đánh nhanh", "source": "ngh_vn",
     "summary": "Địch mạnh, ở xa, cần thắng nhanh thì ta kéo dài, tiêu hao, chờ địch mỏi mệt rồi mới phản công."},
    {"id": "si_khi", "name": "Khích lệ sĩ khí và rèn luyện tướng sĩ", "source": "hich",
     "summary": "Hịch Tướng Sĩ: làm cho tướng sĩ thấy nỗi nhục mất nước, bỏ thói ham vui, chăm luyện binh thư."},
]
