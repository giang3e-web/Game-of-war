"""Rút đặc trưng số (feature) từ một thế trận.

Mỗi đặc trưng nằm trong khoảng -1..1 hoặc 0..1 để các trọng số có thể so sánh
được với nhau. Bộ chấm điểm trận đồ và mưu kế đều dùng chung các đặc trưng này.
"""
from __future__ import annotations

import math
from typing import Dict

from .models import GroundKind, Situation, TerrainKind, Weather


def _clamp(x: float, lo: float = -1.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, x))


def force_ratio(s: Situation) -> float:
    """Tỉ lệ sức mạnh hiệu dụng ta / địch."""
    e = s.enemy.strength
    if e <= 0:
        return float("inf")
    return s.own.strength / e


def extract(s: Situation) -> Dict[str, float]:
    o, e, b = s.own, s.enemy, s.battlefield
    r = force_ratio(s)
    # log10 của tỉ lệ: gấp 10 lần -> 1, ngang nhau -> 0, bằng 1/10 -> -1
    log_ratio = 1.0 if math.isinf(r) else _clamp(math.log10(max(r, 1e-6)))
    f: Dict[str, float] = {
        "bias": 1.0,
        "log_ratio": log_ratio,
        "superior": _clamp(log_ratio / 0.3, 0.0, 1.0),     # đạt ~ gấp đôi trở lên
        "inferior": _clamp(-log_ratio / 0.3, 0.0, 1.0),    # yếu hơn ~ một nửa trở xuống
        "morale_adv": _clamp(o.morale - e.morale),
        "discipline": o.discipline,
        "discipline_adv": _clamp(o.discipline - e.discipline),
        "training": o.training,
        "general_adv": _clamp(o.general - e.general),
        "intel_adv": _clamp(o.intel - e.intel),
        "supply_adv": _clamp(o.supply - e.supply),
        "cavalry": o.cavalry,
        "cavalry_adv": _clamp(o.cavalry - e.cavalry),
        "archers": o.archers,
        "navy_adv": _clamp(o.navy - e.navy),
        "familiarity_adv": _clamp(o.terrain_familiarity - e.terrain_familiarity),
        "openness": b.openness,
        "cover": b.cover,
        "narrow": 1.0 if b.terrain in (TerrainKind.AI, TerrainKind.HIEM) else 0.0,
        "river": 1.0 if b.river else 0.0,
        "tidal": 1.0 if b.tidal else 0.0,
        "high_ground": (1.0 if o.holds_high_ground else 0.0) - (1.0 if e.holds_high_ground else 0.0),
        "dry_wind": 1.0 if b.weather == Weather.GIO_LON else 0.0,
        "low_visibility": 1.0 if (b.weather == Weather.SUONG_MU or b.night) else 0.0,
        "rain": 1.0 if b.weather == Weather.MUA else 0.0,
        "homeland": 1.0 if s.defending_homeland else 0.0,
        "popular_support": s.popular_support,
        "enemy_far": 1.0 if e.far_from_base else 0.0,
        "enemy_hasty": 1.0 if e.wants_quick_victory else 0.0,
        "enemy_arrogant": 1.0 if e.arrogant else 0.0,
        "enemy_concentrated": 1.0 if e.camps_concentrated else 0.0,
        "enemy_allies": 1.0 if e.has_allies else 0.0,
        "enemy_base_open": 1.0 if e.base_undefended else 0.0,
        "enemy_low_supply": _clamp(0.5 - e.supply, 0.0, 0.5) * 2,
        "enemy_climate": 1.0 if s.enemy_unaccustomed_climate else 0.0,
        "desperate": 1.0 if b.ground == GroundKind.TU else 0.0,
        "encircled": 1.0 if b.ground in (GroundKind.VI, GroundKind.TU) else 0.0,
        "deep_in_enemy": 1.0 if b.ground in (GroundKind.TRONG, GroundKind.TU) else 0.0,
        "own_low_morale": _clamp(0.5 - o.morale, 0.0, 0.5) * 2,
    }
    return f
