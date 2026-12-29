"""Trình bày kết quả đánh giá thành văn bản tiếng Việt."""
from __future__ import annotations

from typing import List

from .engine import FEATURE_LABELS, Assessment, Recommendation
from .knowledge import SOURCES, THAT_KE

POSTURE_NAMES = {
    "tan_cong": "Tiến công", "phong_ngu": "Phòng ngự, chờ thời", "tranh": "Tránh giao chiến",
    "quyet_chien": "Quyết chiến", "muu": "Dùng mưu thoát thế",
}


def _reasons(rec: Recommendation) -> str:
    pros = [f"{FEATURE_LABELS.get(k, k)} (+{v:.2f})" for k, v in rec.top_reasons(3, True)]
    cons = [f"{FEATURE_LABELS.get(k, k)} ({v:.2f})" for k, v in rec.top_reasons(2, False)]
    text = "vì " + ", ".join(pros) if pros else "không có lợi thế rõ"
    if cons:
        text += "; bất lợi: " + ", ".join(cons)
    return text


def render(a: Assessment, top: int = 3) -> str:
    s = a.situation
    lines: List[str] = []
    lines.append(f"=== ĐÁNH GIÁ THẾ TRẬN: {s.own.name} đối đầu {s.enemy.name} ===")
    lines.append(f"Quân số: {s.own.troops:,} so với {s.enemy.troops:,}; "
                 f"sức mạnh hiệu dụng gấp {a.stance.ratio:.2f} lần.".replace(",", "."))
    lines.append("")
    lines.append("1. Miếu toán (bảy phép so sánh, Tôn Tử thiên Kế)")
    q = {k["id"]: k["question"] for k in THAT_KE}
    for kid, v in a.temple.comparisons.items():
        side = "ta hơn" if v > 0.05 else ("địch hơn" if v < -0.05 else "ngang nhau")
        lines.append(f"   - {q[kid]} {side} ({v:+.2f})")
    lines.append(f"   => Xác suất thắng ước tính: {a.temple.win_probability:.0%}")
    lines.append("")
    lines.append("2. Thế chiến lược")
    lines.append(f"   - {a.stance.rule['name']}: {a.stance.rule['advice']}")
    lines.append(f"   - {a.stance.terrain_advice['name']}: {a.stance.terrain_advice['advice']}")
    lines.append(f"   - {a.stance.ground_advice['name']}: {a.stance.ground_advice['advice']}")
    for n in a.stance.notes:
        lines.append(f"   - {n}")
    lines.append(f"   => Thế nên chọn: {POSTURE_NAMES[a.stance.posture]}")
    lines.append("")
    lines.append("3. Trận đồ đề xuất")
    for i, r in enumerate(a.formations[:top], 1):
        lines.append(f"   {i}. {r.name}: độ phù hợp {r.probability:.0%}, {_reasons(r)}.")
        lines.append(f"      {r.description}")
        lines.append(f"      Tích xưa: {r.example} [{SOURCES[r.source]}]")
    lines.append("")
    lines.append("4. Mưu kế đề xuất")
    for i, r in enumerate(a.stratagems[:top], 1):
        lines.append(f"   {i}. {r.name}: độ phù hợp {r.probability:.0%}, {_reasons(r)}.")
        lines.append(f"      {r.description}")
        lines.append(f"      Tích xưa: {r.example} [{SOURCES[r.source]}]")
    return "\n".join(lines)
