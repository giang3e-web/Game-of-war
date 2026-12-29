"""Bộ máy chấm điểm theo trọng số.

Ba tầng đánh giá:
1. Miếu toán (thất kế): so bảy mặt giữa hai bên, ra xác suất thắng ước tính.
2. Thế chiến lược: quy tắc Mưu Công theo tỉ lệ binh lực, kết hợp Cửu Địa và Địa Hình.
3. Chấm điểm trận đồ và mưu kế: điểm = Σ trọng số × đặc trưng, có giải thích
   từng phần đóng góp, rồi chuẩn hóa bằng softmax.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Dict, List, Mapping, Optional, Tuple

from . import features as feat
from .knowledge import (CUU_DIA, DIA_HINH, ELEMENT_COUNTERS, FORMATIONS, MUU_CONG_RULES,
                        STRATAGEMS, THAT_KE)
from .models import Situation, Weather

# Nhãn tiếng Việt của các đặc trưng, dùng khi giải thích.
FEATURE_LABELS = {
    "bias": "thiên hướng chung", "log_ratio": "tương quan binh lực",
    "superior": "ta đông hơn hẳn", "inferior": "ta ít quân hơn",
    "morale_adv": "sĩ khí hơn địch", "discipline": "kỷ luật quân ta",
    "discipline_adv": "kỷ luật hơn địch", "training": "huấn luyện",
    "general_adv": "tướng giỏi hơn", "intel_adv": "tình báo hơn địch",
    "supply_adv": "hậu cần hơn địch", "cavalry": "kỵ binh, lực lượng cơ động",
    "cavalry_adv": "kỵ binh hơn địch", "archers": "cung nỏ, hỏa lực tầm xa",
    "navy_adv": "thủy quân hơn địch", "familiarity_adv": "thông thuộc địa hình",
    "openness": "địa hình trống trải", "cover": "có chỗ ẩn quân",
    "narrow": "đất hẹp, hiểm", "river": "có sông", "tidal": "sông có thủy triều",
    "high_ground": "chiếm chỗ cao", "dry_wind": "trời khô, gió lớn",
    "low_visibility": "đêm tối, sương mù", "rain": "trời mưa",
    "homeland": "đánh trên đất nhà", "popular_support": "lòng dân ủng hộ",
    "enemy_far": "địch xa căn cứ", "enemy_hasty": "địch muốn đánh nhanh",
    "enemy_arrogant": "tướng địch kiêu", "enemy_concentrated": "địch đóng dồn sát",
    "enemy_allies": "địch có đồng minh", "enemy_base_open": "căn cứ địch bỏ trống",
    "enemy_low_supply": "địch thiếu lương", "enemy_climate": "địch không quen khí hậu",
    "desperate": "ở đất chết", "encircled": "bị vây", "deep_in_enemy": "vào sâu đất địch",
    "own_low_morale": "sĩ khí ta thấp", "counter": "khắc chế trận hình địch",
    "posture": "hợp với thế chiến lược",
}


def _sigmoid(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-x))


def softmax(scores: Mapping[str, float], temperature: float = 1.0) -> Dict[str, float]:
    if not scores:
        return {}
    m = max(scores.values())
    exps = {k: math.exp((v - m) / temperature) for k, v in scores.items()}
    z = sum(exps.values())
    return {k: v / z for k, v in exps.items()}


# ---------------------------------------------------------------- miếu toán
@dataclass
class TempleCalculation:
    """Kết quả miếu toán: so bảy mặt (thất kế)."""

    comparisons: Dict[str, float]   # id -> -1..1 (dương là ta hơn)
    score: float
    win_probability: float


def _season_fit(s: Situation) -> float:
    """Thiên thời: thời tiết có lợi cho bên nào (-1..1)."""
    v = 0.0
    if s.enemy_unaccustomed_climate:
        v += 0.5
    w = s.battlefield.weather
    if w in (Weather.NONG, Weather.RET, Weather.MUA) and s.defending_homeland:
        v += 0.2
    if (w == Weather.SUONG_MU or s.battlefield.night):
        v += 0.3 * (s.own.intel - s.enemy.intel + s.own.terrain_familiarity - s.enemy.terrain_familiarity)
    return max(-1.0, min(1.0, v))


def temple_calculation(s: Situation, weights: Optional[Mapping[str, float]] = None) -> TempleCalculation:
    o, e = s.own, s.enemy
    terrain_adv = 0.5 * (o.terrain_familiarity - e.terrain_familiarity)
    terrain_adv += 0.3 * ((1 if o.holds_high_ground else 0) - (1 if e.holds_high_ground else 0))
    own_unity = 0.6 * o.unity + 0.4 * (s.popular_support if s.defending_homeland else o.unity)
    raw = {
        "chu_dao": own_unity - e.unity,
        "tuong_tai": o.general - e.general,
        "thien_dia": max(-1.0, min(1.0, terrain_adv + _season_fit(s))),
        "phap_lenh": o.discipline - e.discipline,
        "binh_chung": feat.extract(s)["log_ratio"],
        "si_tot": o.training - e.training,
        "thuong_phat": o.rewards_fair - e.rewards_fair,
    }
    w = {k["id"]: k["weight"] for k in THAT_KE}
    if weights:
        w.update(weights)
    score = sum(w[k] * raw[k] for k in raw)
    # Chuẩn hóa về -1..1 rồi qua hàm sigmoid: hơn toàn diện (+1) cho xác suất ~ 0.99.
    normalized = score / max(1e-9, sum(w.values()))
    return TempleCalculation(raw, score, _sigmoid(5.0 * normalized))


# ----------------------------------------------------------- thế chiến lược
@dataclass
class StrategicStance:
    ratio: float
    rule: dict
    terrain_advice: dict
    ground_advice: dict
    posture: str      # "tan_cong" | "phong_ngu" | "tranh" | "quyet_chien" | "muu"
    notes: List[str] = field(default_factory=list)


def strategic_stance(s: Situation, temple: Optional[TempleCalculation] = None) -> StrategicStance:
    temple = temple or temple_calculation(s)
    ratio = feat.force_ratio(s)
    rule = next(r for r in MUU_CONG_RULES if ratio >= r["min_ratio"])
    terrain = DIA_HINH[s.battlefield.terrain]
    ground = CUU_DIA[s.battlefield.ground]
    notes: List[str] = []

    if ground["stance"] == "quyet_chien":
        posture = "quyet_chien"
        notes.append("Đất chết: không còn đường lui, phải quyết chiến.")
    elif ground["stance"] == "muu":
        posture = "muu"
        notes.append("Đất vây: dùng mưu, chặn chỗ hở, tìm đường ra.")
    elif rule["stance"] in ("vay", "danh", "chia"):
        posture = "tan_cong"
    elif rule["stance"] == "giao_chien":
        posture = "tan_cong" if temple.win_probability >= 0.55 else "phong_ngu"
    elif rule["stance"] == "giu":
        posture = "phong_ngu"
    else:
        posture = "tranh"

    # Học thuyết Việt Nam: yếu về quân số nhưng hơn hẳn về các mặt khác thì vẫn đánh được.
    if posture in ("phong_ngu", "tranh") and temple.win_probability >= 0.6:
        notes.append("Tuy ít quân nhưng hơn về lòng người, tướng, địa lợi: có thể lấy ít địch nhiều bằng cách đánh hợp lý.")
        if posture == "tranh":
            posture = "phong_ngu"
    if posture == "tan_cong" and temple.win_probability < 0.4:
        notes.append("Đông quân nhưng thua kém nhiều mặt khác: cẩn thận, đông chưa chắc đã thắng.")
        posture = "phong_ngu"
    return StrategicStance(ratio, rule, terrain, ground, posture, notes)


# ------------------------------------------------------- chấm điểm trận đồ
@dataclass
class Recommendation:
    id: str
    name: str
    score: float
    probability: float
    contributions: List[Tuple[str, float]]   # (đặc trưng, đóng góp), đã sắp xếp
    source: str
    description: str
    example: str

    def top_reasons(self, n: int = 3, positive: bool = True) -> List[Tuple[str, float]]:
        items = [c for c in self.contributions if c[0] != "bias" and (c[1] > 0) == positive and abs(c[1]) > 1e-9]
        items.sort(key=lambda c: -abs(c[1]))
        return items[:n]


def _meets(requires: Mapping[str, float], f: Mapping[str, float]) -> bool:
    return all(f.get(k, 0.0) >= v for k, v in requires.items())


def _linear(weights: Mapping[str, float], f: Mapping[str, float]) -> Tuple[float, List[Tuple[str, float]]]:
    contrib = [(k, w * f.get(k, 0.0)) for k, w in weights.items()]
    return sum(c for _, c in contrib), contrib


POSTURE_AFFINITY = {
    # thế chiến lược -> trận đồ được cộng điểm thêm
    "tan_cong": {"phong_thi": 0.3, "hac_duc": 0.3, "nhan_hanh": 0.3, "bat_tran": 0.2},
    "phong_ngu": {"phuong_tran": 0.3, "yen_nguyet": 0.3, "phong_tuyen_song": 0.3, "mai_phuc": 0.2, "rang_luoc": 0.2},
    "tranh": {"rang_luoc": 0.4, "mai_phuc": 0.3},
    "quyet_chien": {"boi_thuy": 0.5, "phong_thi": 0.3},
    "muu": {"vien_tran": 0.4, "mai_phuc": 0.2},
}


def score_formations(s: Situation, weights_override: Optional[Mapping[str, Mapping[str, float]]] = None,
                     stance: Optional[StrategicStance] = None, counter_weight: float = 0.4,
                     temperature: float = 0.7) -> List[Recommendation]:
    """Chấm điểm mọi trận đồ dùng được, trả về danh sách đã sắp xếp giảm dần."""
    f = feat.extract(s)
    stance = stance or strategic_stance(s)
    enemy_elem = FORMATIONS[s.enemy.formation].element if s.enemy.formation in FORMATIONS else None
    raw: Dict[str, Tuple[float, List[Tuple[str, float]]]] = {}
    for fid, form in FORMATIONS.items():
        if not _meets(form.requires, f):
            continue
        w = dict(form.weights)
        if weights_override and fid in weights_override:
            w.update(weights_override[fid])
        total, contrib = _linear(w, f)
        bonus = POSTURE_AFFINITY.get(stance.posture, {}).get(fid, 0.0)
        if bonus:
            contrib.append(("posture", bonus))
            total += bonus
        if enemy_elem:
            c = 0.0
            if ELEMENT_COUNTERS.get(form.element) == enemy_elem:
                c = counter_weight
            elif ELEMENT_COUNTERS.get(enemy_elem) == form.element:
                c = -counter_weight
            if c:
                contrib.append(("counter", c))
                total += c
        raw[fid] = (total, contrib)
    probs = softmax({k: v[0] for k, v in raw.items()}, temperature)
    out = [Recommendation(fid, FORMATIONS[fid].name, raw[fid][0], probs[fid],
                          sorted(raw[fid][1], key=lambda c: -abs(c[1])), FORMATIONS[fid].source,
                          FORMATIONS[fid].description, FORMATIONS[fid].example)
           for fid in raw]
    out.sort(key=lambda r: -r.score)
    return out


def score_stratagems(s: Situation, weights_override: Optional[Mapping[str, Mapping[str, float]]] = None,
                     temperature: float = 0.7) -> List[Recommendation]:
    f = feat.extract(s)
    raw = {}
    for sid, st in STRATAGEMS.items():
        if not _meets(st.requires, f):
            continue
        w = dict(st.weights)
        if weights_override and sid in weights_override:
            w.update(weights_override[sid])
        raw[sid] = _linear(w, f)
    probs = softmax({k: v[0] for k, v in raw.items()}, temperature)
    out = [Recommendation(sid, STRATAGEMS[sid].name, raw[sid][0], probs[sid],
                          sorted(raw[sid][1], key=lambda c: -abs(c[1])), STRATAGEMS[sid].source,
                          STRATAGEMS[sid].description, STRATAGEMS[sid].example)
           for sid in raw]
    out.sort(key=lambda r: -r.score)
    return out


# --------------------------------------------------------------- tổng hợp
@dataclass
class Assessment:
    situation: Situation
    temple: TempleCalculation
    stance: StrategicStance
    formations: List[Recommendation]
    stratagems: List[Recommendation]
    features: Dict[str, float]


def assess(s: Situation, formation_weights=None, stratagem_weights=None) -> Assessment:
    temple = temple_calculation(s)
    stance = strategic_stance(s, temple)
    return Assessment(
        situation=s, temple=temple, stance=stance,
        formations=score_formations(s, formation_weights, stance),
        stratagems=score_stratagems(s, stratagem_weights),
        features=feat.extract(s),
    )
