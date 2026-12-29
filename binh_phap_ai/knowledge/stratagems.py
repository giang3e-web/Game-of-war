"""Mưu kế và trọng số chấm điểm.

`effects` dùng trong bộ mô phỏng:
- enemy_loss: tỉ lệ quân địch mất ngay khi mưu kế thành công
- enemy_morale: sĩ khí địch giảm thêm
- own_morale: sĩ khí ta tăng thêm
- own_power: hệ số nhân sức chiến đấu của ta trong trận
- enemy_attrition: sĩ khí địch hao mỗi lượt do đói, mỏi, không quen khí hậu
- success: xác suất thành công cơ bản (bị điều chỉnh theo điểm phù hợp)
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict


@dataclass
class Stratagem:
    id: str
    name: str
    description: str
    source: str
    example: str
    weights: Dict[str, float]
    effects: Dict[str, float]
    requires: Dict[str, float] = field(default_factory=dict)


STRATAGEMS: Dict[str, Stratagem] = {s.id: s for s in [
    Stratagem(
        id="phat_muu", name="Thượng sách đánh mưu: không đánh mà khuất phục",
        description="Phá kế hoạch của địch từ lúc mới nảy ra; khi thế mạnh áp đảo thì dọa, dụ hàng thay vì đánh.",
        source="ton_tu", example="Thiên Mưu Công: trăm trận trăm thắng chưa phải giỏi nhất, không đánh mà thắng mới là giỏi nhất.",
        weights={"bias": -0.4, "superior": 1.2, "intel_adv": 0.8, "general_adv": 0.4, "morale_adv": 0.3},
        effects={"enemy_morale": 0.25, "success": 0.5},
    ),
    Stratagem(
        id="phat_giao", name="Đánh vào ngoại giao: cắt đồng minh của địch",
        description="Làm cho đồng minh của địch nghi ngờ, tách khỏi địch, để địch bị cô lập.",
        source="ton_tu", example="Thiên Mưu Công: hạng thứ hai là đánh vào sự giao kết.",
        weights={"bias": -0.6, "enemy_allies": 1.6, "intel_adv": 0.6},
        effects={"enemy_loss": 0.15, "enemy_morale": 0.1, "success": 0.55},
        requires={"enemy_allies": 0.5},
    ),
    Stratagem(
        id="vay_nguy_cuu_trieu", name="Vây Ngụy cứu Triệu",
        description="Không đánh vào chỗ mạnh của địch mà đánh vào căn cứ bỏ trống, buộc địch phải quay về cứu rồi đón đánh dọc đường.",
        source="muu_luoc_gia", example="Tôn Tẫn đánh thẳng Đại Lương để giải vây cho nước Triệu (354 TCN).",
        weights={"bias": -0.5, "enemy_base_open": 1.6, "cavalry": 0.5, "intel_adv": 0.4, "enemy_far": 0.5},
        effects={"enemy_morale": 0.2, "own_power": 1.15, "success": 0.6},
        requires={"enemy_base_open": 0.5},
    ),
    Stratagem(
        id="giam_bep", name="Giảm bếp dụ địch",
        description="Giả yếu, mỗi ngày bớt bếp nấu cho địch tưởng quân ta bỏ trốn, dụ tướng kiêu đuổi gấp vào chỗ mai phục.",
        source="muu_luoc_gia", example="Tôn Tẫn ở Mã Lăng khiến Bàng Quyên đuổi theo rồi bại trận.",
        weights={"bias": -0.6, "enemy_arrogant": 1.6, "cover": 0.8, "discipline": 0.5, "intel_adv": 0.4},
        effects={"enemy_loss": 0.15, "enemy_morale": 0.3, "success": 0.55},
    ),
    Stratagem(
        id="di_dat_dai_lao", name="Dĩ dật đãi lao (lấy nhàn chờ mệt)",
        description="Ta nghỉ ngơi chờ sẵn ở chỗ thuận, để địch hành quân xa mỏi mệt rồi mới đánh.",
        source="ngh_vn", example="Lê Lợi tập kích doanh trại quân Minh vừa hành quân xa đến ải Kình Lọng.",
        weights={"bias": -0.3, "enemy_far": 1.2, "enemy_low_supply": 0.6, "homeland": 0.4, "enemy_climate": 0.5},
        effects={"enemy_morale": 0.15, "own_power": 1.1, "success": 0.7},
    ),
    Stratagem(
        id="vuon_khong", name="Vườn không nhà trống",
        description="Dời dân, cất lương, không để lại gì cho địch lấy, khiến địch ở xa căn cứ bị đói, phải rút.",
        source="ngh_vn", example="Lệnh thanh dã thời Trần khi quân Mông Nguyên tiến vào Thăng Long.",
        weights={"bias": -0.4, "homeland": 1.0, "enemy_far": 1.0, "popular_support": 0.8, "enemy_low_supply": 0.6},
        effects={"enemy_attrition": 0.06, "success": 0.75},
        requires={"homeland": 0.5},
    ),
    Stratagem(
        id="tien_phat", name="Tiên phát chế nhân (đánh trước để chế ngự)",
        description="Khi biết địch đang tập trung chuẩn bị xâm lược, chủ động đánh trước vào nơi tập kết để bẻ gãy mũi nhọn.",
        source="ngh_vn", example="Lý Thường Kiệt đánh Ung Châu, Khâm Châu, Liêm Châu (1075) trước khi quân Tống kịp kéo sang.",
        weights={"bias": -0.5, "intel_adv": 1.0, "cavalry": 0.4, "morale_adv": 0.6, "general_adv": 0.6, "enemy_hasty": 0.3},
        effects={"enemy_loss": 0.12, "enemy_morale": 0.15, "success": 0.55},
    ),
    Stratagem(
        id="hoa_cong", name="Hỏa công",
        description="Dùng lửa đốt doanh trại, lương thảo, thuyền bè của địch; phải chọn ngày khô, có gió, địch đóng dồn sát.",
        source="ton_tu", example="Thiên Hỏa Công; Chu Du đốt chiến thuyền Tào Tháo ở Xích Bích (12 Tướng Soái Trung Hoa).",
        weights={"bias": -0.8, "dry_wind": 1.6, "enemy_concentrated": 1.4, "intel_adv": 0.4, "rain": -2.0},
        effects={"enemy_loss": 0.25, "enemy_morale": 0.3, "success": 0.55},
    ),
    Stratagem(
        id="dung_gian", name="Dụng gián (dùng gián điệp)",
        description="Dùng năm hạng gián, nhất là phản gián, để biết tình địch và gieo nghi ngờ trong hàng ngũ địch.",
        source="ton_tu", example="Thiên Dụng Gián: biết trước tình địch không phải nhờ quỷ thần mà nhờ người.",
        weights={"bias": 0.0, "intel_adv": -1.2, "general_adv": 0.3},
        effects={"enemy_morale": 0.08, "own_power": 1.05, "success": 0.8},
    ),
    Stratagem(
        id="vay_thanh_diet_vien", name="Vây thành diệt viện",
        description="Vây một điểm để buộc địch đem quân đến cứu, rồi đánh quân cứu viện trên đường hành quân.",
        source="ngh_vn", example="Kháng chiến chống Minh (1406–1427): từ du kích tiến đến vây thành diệt viện binh.",
        weights={"bias": -0.6, "superior": 0.5, "cover": 0.6, "familiarity_adv": 0.6, "enemy_allies": 0.3},
        effects={"enemy_loss": 0.15, "enemy_morale": 0.15, "success": 0.55},
    ),
    Stratagem(
        id="doan_binh", name="Lấy đoản binh thắng trường trận",
        description="Dùng các mũi quân ngắn, tinh nhuệ đánh nhanh vào những điểm yếu của đội hình dài, nặng của địch.",
        source="ngh_vn", example="Lời Trần Quốc Tuấn, dẫn trong Nghệ thuật đánh giặc giữ nước.",
        weights={"bias": -0.3, "inferior": 1.0, "training": 0.8, "morale_adv": 0.6, "familiarity_adv": 0.5},
        effects={"own_power": 1.2, "success": 0.65},
    ),
    Stratagem(
        id="danh_lau_dai", name="Đánh lâu dài, tiêu hao",
        description="Khi địch cần thắng nhanh, ta tránh trận quyết chiến sớm, đánh nhỏ liên tục cho địch hao mòn rồi mới phản công.",
        source="ngh_vn", example="Chiến lược kháng chiến chống Pháp: địch muốn đánh nhanh thắng nhanh, ta đánh lâu dài.",
        weights={"bias": -0.4, "enemy_hasty": 1.2, "popular_support": 0.8, "homeland": 0.6, "inferior": 0.5, "superior": -0.8},
        effects={"enemy_attrition": 0.05, "success": 0.7},
    ),
    Stratagem(
        id="tu_dia", name="Đặt quân vào đất chết",
        description="Khi không còn đường lui, nói rõ cho quân biết để ai cũng liều chết; đất chết thì phải đánh.",
        source="ton_tu", example="Thiên Cửu Địa; Hàn Tín ở Tỉnh Hình (12 Tướng Soái Trung Hoa).",
        weights={"bias": -0.8, "desperate": 2.0, "encircled": 0.5, "general_adv": 0.4},
        effects={"own_morale": 0.3, "own_power": 1.1, "success": 0.8},
    ),
    Stratagem(
        id="khich_le", name="Khích lệ sĩ khí trước trận",
        description="Nói rõ chính nghĩa và nỗi nhục mất nước, thưởng phạt nghiêm minh để quân một lòng.",
        source="hich", example="Hịch Tướng Sĩ của Trần Quốc Tuấn trước cuộc kháng chiến chống Nguyên.",
        weights={"bias": -0.2, "own_low_morale": 1.4, "homeland": 0.6, "popular_support": 0.5},
        effects={"own_morale": 0.25, "success": 0.85},
    ),
    Stratagem(
        id="coc_bach_dang", name="Trận địa cọc và thủy triều",
        description="Đóng cọc nhọn ở lòng sông, nhử thuyền địch vào lúc nước lên, đánh khi nước rút để thuyền mắc cọc.",
        source="ngh_vn", example="Ngô Quyền (938) và Trần Hưng Đạo (1288) trên sông Bạch Đằng.",
        weights={"bias": -0.5, "tidal": 1.8, "river": 0.6, "familiarity_adv": 0.8, "homeland": 0.4, "navy_adv": -0.2},
        effects={"enemy_loss": 0.3, "enemy_morale": 0.35, "success": 0.6},
        requires={"tidal": 0.5},
    ),
]}
