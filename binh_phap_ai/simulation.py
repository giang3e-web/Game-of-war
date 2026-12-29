"""Mô phỏng trận đánh để thử các trận đồ và mưu kế.

Mô hình dựa trên phương trình Lanchester (bình phương) chạy theo lượt, cộng thêm:
- hệ số trận hình tính từ đặc tính đội hình × điều kiện chiến trường,
- sĩ khí hao theo thương vong; bên nào sĩ khí dưới ngưỡng hoặc mất quá nửa thì tan vỡ,
- hiệu ứng mưu kế (thành công hay thất bại theo xác suất),
- nhiễu ngẫu nhiên để chạy Monte Carlo.

Bộ mô phỏng cố ý độc lập với trọng số chuyên gia trong `knowledge`, để có thể dùng
nó làm "sân tập" cho bộ học trọng số (`learning.py`).
"""
from __future__ import annotations

import random
from dataclasses import dataclass, replace
from typing import Dict, List, Optional

from . import features as feat
from .knowledge import ELEMENT_COUNTERS, FORMATIONS, STRATAGEMS
from .models import Force, Situation

DEFAULT_ENEMY_FORMATION = "phuong_tran"
FRONTAGE = 15_000  # số người tối đa giáp chiến cùng lúc trên đất trống


def _reach(side: Force) -> float:
    """Khả năng vươn cánh bao vây, phụ thuộc lực lượng cơ động (0.3..1)."""
    return min(1.0, 0.3 + 2.0 * side.cavalry)


def formation_multiplier(form_id: str, side: Force, other: Force, s: Situation, is_own: bool) -> float:
    """Hệ số sức chiến đấu của một trận hình trong hoàn cảnh cụ thể (khoảng 0.5..1.8)."""
    t = FORMATIONS[form_id].traits
    b = s.battlefield
    openness, cover = b.openness, b.cover
    narrow = 1.0 if b.terrain.value in ("ai", "hiem") else 0.0
    ratio = side.strength / max(1e-9, other.strength)

    m = 1.0
    m += 0.25 * t["attack"] + 0.25 * t["defense"]
    # bao vây cần đất trống, kỵ binh và không ít quân hơn quá nhiều
    m += t["envelop"] * (0.3 * openness * _reach(side) + 0.3 * side.cavalry
                         - 0.35 * narrow - 0.25 * max(0.0, 1 - ratio))
    # đột phá mạnh khi sĩ khí cao, nhất là ở mặt trận hẹp
    m += t["breakthrough"] * (0.25 * (side.morale - other.morale) + 0.15 * narrow + 0.1 * side.training)
    # cơ động có ích ở đất trống
    m += t["mobility"] * 0.15 * (openness - 0.5)
    # mai phục cần chỗ ẩn, thông thuộc địa hình và tình báo
    m += t["ambush"] * (0.5 * cover + 0.2 * (side.terrain_familiarity - other.terrain_familiarity)
                        + 0.15 * (side.intel - other.intel) - 0.3 * openness)
    # phòng ngự mọi hướng có ích khi bị vây (chỉ xét phía ta)
    if is_own and b.ground.value in ("vi", "tu"):
        m += 0.25 * t["all_round"]
    # đội hình phức tạp đòi kỷ luật cao
    m -= max(0.0, t["cohesion"] - side.discipline) * 0.6
    # phòng tuyến sông chỉ mạnh khi có sông
    if form_id == "phong_tuyen_song" and b.river:
        m += 0.25
    # khắc chế ngũ hành (lớp trò chơi, rất nhỏ)
    other_form = other.formation or DEFAULT_ENEMY_FORMATION
    if other_form in FORMATIONS:
        if ELEMENT_COUNTERS.get(FORMATIONS[form_id].element) == FORMATIONS[other_form].element:
            m += 0.05
    return max(0.5, min(1.8, m))


@dataclass
class BattleResult:
    winner: str              # "own" | "enemy" | "draw"
    rounds: int
    own_remaining: float
    enemy_remaining: float
    own_morale: float
    enemy_morale: float
    stratagem_success: Optional[bool]
    log: List[str]


def simulate_battle(s: Situation, own_formation: str, stratagem: Optional[str] = None,
                    rng: Optional[random.Random] = None, max_rounds: int = 30,
                    verbose: bool = False) -> BattleResult:
    rng = rng or random.Random()
    own = replace(s.own, formation=own_formation)
    enemy = replace(s.enemy, formation=s.enemy.formation or DEFAULT_ENEMY_FORMATION)
    n_own, n_en = float(own.troops), float(enemy.troops)
    m_own, m_en = own.morale, enemy.morale
    log: List[str] = []
    power_mult = 1.0
    attrition = 0.0
    success: Optional[bool] = None

    if s.battlefield.ground.value == "tu" and FORMATIONS[own_formation].traits.get("desperation"):
        m_own = min(1.0, m_own + 0.3)
        log.append("Quân ta ở đất chết, không đường lui, sĩ khí dâng cao.")

    if stratagem:
        st = STRATAGEMS[stratagem]
        f = feat.extract(s)
        if all(f.get(k, 0.0) >= v for k, v in st.requires.items()):
            fit = sum(w * f.get(k, 0.0) for k, w in st.weights.items())
            p = max(0.05, min(0.95, st.effects.get("success", 0.5) + 0.15 * fit))
            success = rng.random() < p
            if success:
                eff = st.effects
                n_en *= 1 - eff.get("enemy_loss", 0.0)
                m_en = max(0.0, m_en - eff.get("enemy_morale", 0.0))
                m_own = min(1.0, m_own + eff.get("own_morale", 0.0))
                power_mult = eff.get("own_power", 1.0)
                attrition = eff.get("enemy_attrition", 0.0)
                log.append(f"Mưu kế '{st.name}' thành công.")
            else:
                m_own = max(0.0, m_own - 0.05)
                log.append(f"Mưu kế '{st.name}' không thành.")
        else:
            success = False
            log.append(f"Không đủ điều kiện dùng '{st.name}'.")

    q_own = own.quality * formation_multiplier(own_formation, own, enemy, s, True) * power_mult
    q_en = enemy.quality * formation_multiplier(enemy.formation, enemy, own, s, False)
    # địa lợi
    if own.holds_high_ground:
        q_own *= 1.1
    if enemy.holds_high_ground:
        q_en *= 1.1
    q_own *= 1 + 0.15 * (own.supply - enemy.supply)

    # "Vận may" của cả trận: sương mù chiến tranh, những điều không lường trước.
    q_own *= rng.lognormvariate(0.0, 0.18)
    q_en *= rng.lognormvariate(0.0, 0.18)

    # Bề rộng mặt trận: đất hẹp thì số người giáp chiến bị giới hạn (lấy ít địch nhiều),
    # đội hình bao vây kéo dài được mặt trận của mình.
    front = FRONTAGE * (0.15 + 0.85 * s.battlefield.openness)
    front_own = front * (1 + 0.6 * FORMATIONS[own_formation].traits["envelop"] * _reach(own))
    front_en = front * (1 + 0.6 * FORMATIONS[enemy.formation].traits["envelop"] * _reach(enemy))
    # Địch phải vượt sông dưới làn tên của phòng tuyến: sức đánh giảm, mặt trận bị thu hẹp.
    if s.battlefield.river and own_formation == "phong_tuyen_song":
        q_en *= 0.8
        front_en *= 0.6

    n_own0, n_en0 = n_own, float(enemy.troops)
    k = 0.05
    winner = "draw"
    r = 0
    for r in range(1, max_rounds + 1):
        noise_o, noise_e = rng.uniform(0.85, 1.15), rng.uniform(0.85, 1.15)
        eff_own = min(n_own, front_own) * q_own * (0.5 + m_own) * noise_o
        eff_en = min(n_en, front_en) * q_en * (0.5 + m_en) * noise_e
        loss_en = min(n_en, k * eff_own)
        loss_own = min(n_own, k * eff_en)
        n_en -= loss_en
        n_own -= loss_own
        m_en = max(0.0, m_en - 1.2 * loss_en / max(1.0, n_en0) - attrition)
        m_own = max(0.0, m_own - 1.2 * loss_own / max(1.0, n_own0))
        if verbose:
            log.append(f"Lượt {r}: ta {n_own:.0f} (sĩ khí {m_own:.2f}), địch {n_en:.0f} (sĩ khí {m_en:.2f})")
        en_broken = m_en < 0.15 or n_en < 0.4 * n_en0
        own_broken = m_own < 0.15 or n_own < 0.4 * n_own0
        if en_broken and not own_broken:
            winner = "own"
            break
        if own_broken and not en_broken:
            winner = "enemy"
            break
        if own_broken and en_broken:
            winner = "own" if n_own / n_own0 > n_en / n_en0 else "enemy"
            break
    else:
        # Hết giờ mà chưa bên nào vỡ: bên còn giữ được tỉ lệ quân và sĩ khí cao hơn thắng.
        so = (n_own / n_own0) * (0.5 + m_own)
        se = (n_en / n_en0) * (0.5 + m_en)
        winner = "own" if so > se * 1.05 else ("enemy" if se > so * 1.05 else "draw")
    return BattleResult(winner, r, n_own, n_en, m_own, m_en, success, log)


def win_rate(s: Situation, own_formation: str, stratagem: Optional[str] = None,
             runs: int = 200, seed: int = 0) -> float:
    rng = random.Random(seed)
    wins = sum(1 for _ in range(runs) if simulate_battle(s, own_formation, stratagem, rng).winner == "own")
    return wins / runs


def compare_formations(s: Situation, formation_ids: Optional[List[str]] = None,
                       stratagem: Optional[str] = None, runs: int = 200, seed: int = 0) -> Dict[str, float]:
    f = feat.extract(s)
    ids = formation_ids or [fid for fid, fm in FORMATIONS.items()
                            if all(f.get(k, 0.0) >= v for k, v in fm.requires.items())]
    return {fid: win_rate(s, fid, stratagem, runs, seed) for fid in ids}
