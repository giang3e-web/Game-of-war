"""Trận đồ (đội hình) và trọng số chấm điểm.

`weights` là trọng số chuyên gia ban đầu trên các đặc trưng ở `features.py`.
`requires` là điều kiện cứng: đặc trưng phải >= ngưỡng thì trận mới dùng được.
`traits` mô tả đặc tính đội hình cho bộ mô phỏng (0..1).
`element` là hành (ngũ hành) dùng cho lớp khắc chế mang tính trò chơi.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict


@dataclass
class Formation:
    id: str
    name: str
    description: str
    source: str
    example: str
    element: str
    weights: Dict[str, float]
    traits: Dict[str, float]
    requires: Dict[str, float] = field(default_factory=dict)


# Ngũ hành tương khắc: khóa khắc giá trị (Kim khắc Mộc, Mộc khắc Thổ...).
# Cảm hứng từ cách Kê Kinh phân văn/võ và ngũ hành để cáp đôi gà chọi;
# ở đây chỉ là một lớp điều chỉnh nhỏ cho trò chơi, không phải nguyên tắc binh pháp.
ELEMENT_COUNTERS = {"kim": "moc", "moc": "tho", "tho": "thuy", "thuy": "hoa", "hoa": "kim"}

FORMATIONS: Dict[str, Formation] = {f.id: f for f in [
    Formation(
        id="truong_xa", name="Nhất tự trường xà trận",
        description="Đội hình dài như rắn: đánh đầu thì đuôi cứu, đánh đuôi thì đầu cứu, đánh giữa thì cả hai cùng cứu.",
        source="ton_tu", example="Tôn Tử ví với rắn Suất Nhiên (thiên Cửu Địa); Tôn Tẫn nhắc trường xà trận (10 Đại Mưu Lược Gia).",
        element="moc",
        weights={"bias": 0.2, "openness": 0.8, "discipline": 0.9, "cavalry": 0.4,
                 "encircled": -0.6, "narrow": -0.5},
        traits={"attack": 0.5, "defense": 0.5, "envelop": 0.3, "breakthrough": 0.2,
                "mobility": 0.7, "cohesion": 0.6, "ambush": 0.0, "all_round": 0.4},
    ),
    Formation(
        id="phuong_tran", name="Phương trận",
        description="Khối vuông dày, bốn mặt có hàng giáo; chắc chắn, chống kỵ binh tốt nhưng chậm.",
        source="ton_tu", example="Đội hình cơ bản trong các binh thư cổ; hợp khi pháp lệnh nghiêm.",
        element="kim",
        weights={"bias": 0.3, "discipline": 1.0, "openness": 0.4, "inferior": 0.3,
                 "cavalry_adv": -0.8, "superior": -0.3},
        traits={"attack": 0.3, "defense": 0.85, "envelop": 0.0, "breakthrough": 0.2,
                "mobility": 0.2, "cohesion": 0.6, "ambush": 0.0, "all_round": 0.7},
    ),
    Formation(
        id="vien_tran", name="Viên trận",
        description="Đội hình tròn, phòng ngự mọi hướng, dùng khi bị vây hoặc chưa rõ địch đến từ đâu.",
        source="ton_tu", example="Hợp với đất vây (vi địa) trong thiên Cửu Địa.",
        element="tho",
        weights={"bias": 0.0, "encircled": 1.4, "inferior": 0.5, "intel_adv": -0.5,
                 "superior": -0.8, "discipline": 0.4},
        traits={"attack": 0.2, "defense": 0.8, "envelop": 0.0, "breakthrough": 0.1,
                "mobility": 0.2, "cohesion": 0.5, "ambush": 0.0, "all_round": 1.0},
    ),
    Formation(
        id="hac_duc", name="Hạc dực trận (gọng kìm)",
        description="Giữa mỏng lùi dần, hai cánh mạnh khép lại bao vây hai bên sườn địch.",
        source="100_nha_qs", example="Hannibal ở Cannae (216 TCN) dùng khoảng 4 vạn quân bao vây hơn 8 vạn quân La Mã.",
        element="moc",
        weights={"bias": -0.2, "cavalry": 1.4, "cavalry_adv": 1.2, "openness": 1.0,
                 "discipline": 0.8, "general_adv": 0.8, "enemy_arrogant": 0.4, "narrow": -1.5},
        traits={"attack": 0.7, "defense": 0.3, "envelop": 1.0, "breakthrough": 0.1,
                "mobility": 0.8, "cohesion": 0.8, "ambush": 0.0, "all_round": 0.1},
    ),
    Formation(
        id="nhan_hanh", name="Nhạn hành trận",
        description="Hàng ngang rộng như đàn nhạn bay, phát huy cung nỏ và hỏa lực, dễ chuyển sang bao vây.",
        source="ton_tu", example="Đội hình hàng ngang cổ điển, hợp khi đông quân trên đất trống.",
        element="moc",
        weights={"bias": 0.0, "superior": 0.9, "archers": 1.0, "openness": 0.8,
                 "narrow": -1.2, "inferior": -0.8},
        traits={"attack": 0.65, "defense": 0.4, "envelop": 0.6, "breakthrough": 0.1,
                "mobility": 0.5, "cohesion": 0.5, "ambush": 0.0, "all_round": 0.2},
    ),
    Formation(
        id="phong_thi", name="Phong thỉ trận (mũi tên)",
        description="Dồn tinh binh thành mũi nhọn, đánh thọc vào một điểm để xé đội hình địch.",
        source="ngh_vn", example="Gần với tư tưởng lấy đoản binh thắng trường trận của Trần Quốc Tuấn.",
        element="hoa",
        weights={"bias": 0.0, "morale_adv": 1.2, "training": 0.8, "general_adv": 0.6,
                 "narrow": 0.3, "own_low_morale": -1.2},
        traits={"attack": 0.85, "defense": 0.25, "envelop": 0.0, "breakthrough": 1.0,
                "mobility": 0.6, "cohesion": 0.6, "ambush": 0.0, "all_round": 0.1},
    ),
    Formation(
        id="yen_nguyet", name="Yển nguyệt trận (trăng khuyết)",
        description="Hình trăng khuyết, hai đầu tựa vào sông núi, giữa lõm đón địch rồi khép lại.",
        source="ton_tu", example="Lợi dụng chỗ dựa tự nhiên như lời khuyên chiếm chỗ cao, tựa núi ở thiên Hành Quân.",
        element="tho",
        weights={"bias": 0.0, "high_ground": 0.8, "river": 0.4, "mountains_or_narrow": 0.0,
                 "narrow": 0.5, "discipline": 0.6, "homeland": 0.3},
        traits={"attack": 0.4, "defense": 0.75, "envelop": 0.5, "breakthrough": 0.1,
                "mobility": 0.3, "cohesion": 0.6, "ambush": 0.2, "all_round": 0.3},
    ),
    Formation(
        id="ngu_lan", name="Ngư lân trận (vảy cá)",
        description="Nhiều khối nhỏ xếp so le như vảy cá, có chiều sâu, đánh trên mặt trận hẹp.",
        source="ton_tu", example="Hợp với đất hẹp, đánh luân phiên từng lớp.",
        element="thuy",
        weights={"bias": 0.0, "narrow": 1.0, "discipline": 0.7, "training": 0.4,
                 "openness": -0.4},
        traits={"attack": 0.6, "defense": 0.6, "envelop": 0.0, "breakthrough": 0.6,
                "mobility": 0.4, "cohesion": 0.7, "ambush": 0.0, "all_round": 0.3},
    ),
    Formation(
        id="boi_thuy", name="Bối thủy trận (dựa lưng vào sông)",
        description="Cố ý bày quân sau lưng là sông, không có đường lui, buộc quân phải liều chết; kèm một cánh kỳ binh đánh tập hậu.",
        source="tuong_soai", example="Hàn Tín ở Tỉnh Hình: bày trận dựa lưng vào sông, đồng thời sai quân lẻn chiếm doanh trại địch.",
        element="thuy",
        weights={"bias": -0.6, "desperate": 1.2, "own_low_morale": 0.6, "general_adv": 0.9,
                 "enemy_arrogant": 0.6, "inferior": 0.4, "superior": -1.0},
        traits={"attack": 0.7, "defense": 0.5, "envelop": 0.2, "breakthrough": 0.4,
                "mobility": 0.1, "cohesion": 0.3, "ambush": 0.2, "all_round": 0.2,
                "desperation": 1.0},
        requires={"river": 0.5},
    ),
    Formation(
        id="bat_tran", name="Bát trận đồ",
        description="Tám bộ phận xoay chuyển kỳ chính, lấy sau làm trước, đầu đuôi cứu nhau; mạnh nhưng đòi quân tinh luyện.",
        source="ton_tu", example="Chú giải thiên Thế và Cửu Địa nhắc bát trận và phép kỳ chính.",
        element="kim",
        weights={"bias": -0.8, "discipline": 1.1, "training": 0.9, "general_adv": 0.8,
                 "intel_adv": 0.3},
        traits={"attack": 0.7, "defense": 0.7, "envelop": 0.4, "breakthrough": 0.4,
                "mobility": 0.6, "cohesion": 0.95, "ambush": 0.1, "all_round": 0.7},
    ),
    Formation(
        id="mai_phuc", name="Thế trận mai phục",
        description="Giấu quân ở rừng núi, hẻm hẹp, bờ sông; dụ địch vào trận địa đã chuẩn bị rồi đánh từ nhiều phía.",
        source="ngh_vn", example="Bạch Đằng 1288: đóng cọc lòng sông, chờ thủy triều rút, mai phục hai bờ.",
        element="thuy",
        weights={"bias": -0.2, "cover": 1.6, "familiarity_adv": 1.0, "intel_adv": 0.6,
                 "narrow": 0.6, "tidal": 0.8, "enemy_arrogant": 0.5, "openness": -0.8},
        traits={"attack": 0.6, "defense": 0.3, "envelop": 0.4, "breakthrough": 0.2,
                "mobility": 0.5, "cohesion": 0.5, "ambush": 1.0, "all_round": 0.1},
    ),
    Formation(
        id="rang_luoc", name="Thế trận cài răng lược",
        description="Chia nhỏ lực lượng đan xen trong vùng địch, quân chủ lực, địa phương và dân cùng đánh, làm địch không có tiền tuyến rõ.",
        source="ngh_vn", example="Thế trận chiến tranh nhân dân trong các cuộc kháng chiến 1945–1975.",
        element="thuy",
        weights={"bias": -0.3, "popular_support": 1.4, "homeland": 1.0, "inferior": 0.5,
                 "familiarity_adv": 0.8, "cover": 0.5, "superior": -0.6},
        traits={"attack": 0.4, "defense": 0.5, "envelop": 0.2, "breakthrough": 0.1,
                "mobility": 0.8, "cohesion": 0.3, "ambush": 0.7, "all_round": 0.6},
    ),
    Formation(
        id="phong_tuyen_song", name="Phòng tuyến sông",
        description="Dựa vào sông làm hào lớn, đắp lũy, cắm cọc chông bờ sông, giữ các bến vượt; khi địch mỏi thì phản công.",
        source="ngh_vn", example="Phòng tuyến Như Nguyệt 1077 của Lý Thường Kiệt chặn quân Tống.",
        element="tho",
        weights={"bias": -0.2, "river": 1.4, "homeland": 0.8, "inferior": 0.4,
                 "enemy_far": 0.5, "enemy_climate": 0.4, "navy_adv": 0.3},
        traits={"attack": 0.3, "defense": 0.95, "envelop": 0.1, "breakthrough": 0.1,
                "mobility": 0.3, "cohesion": 0.5, "ambush": 0.2, "all_round": 0.3},
        requires={"river": 0.5},
    ),
]}

# Đặc trưng không có trong features.py thì coi như 0; xóa khóa giữ chỗ.
FORMATIONS["yen_nguyet"].weights.pop("mountains_or_narrow", None)
