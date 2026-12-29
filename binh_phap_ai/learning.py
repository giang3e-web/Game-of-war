"""Học lại trọng số trận đồ từ kết quả mô phỏng.

Trọng số chuyên gia trong `knowledge/formations.py` là điểm xuất phát. Bộ học:
1. sinh ngẫu nhiên nhiều thế trận,
2. chạy mô phỏng Monte Carlo để biết tỉ lệ thắng thật của từng trận đồ,
3. leo đồi ngẫu nhiên (random hill climbing) trên trọng số để trận đồ mà bộ
   chấm điểm xếp đầu có tỉ lệ thắng gần nhất với trận đồ tốt nhất,
   có phạt L2 để không đi quá xa tri thức của sách.
"""
from __future__ import annotations

import json
import random
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional

from . import features as feat
from .engine import score_formations, strategic_stance
from .knowledge import FORMATIONS
from .models import Battlefield, Force, GroundKind, Situation, TerrainKind, Weather
from .simulation import compare_formations

Weights = Dict[str, Dict[str, float]]


def random_situation(rng: random.Random) -> Situation:
    def force(name: str) -> Force:
        return Force(
            name=name, troops=rng.randint(2_000, 40_000),
            training=rng.random(), morale=rng.uniform(0.2, 0.95), discipline=rng.random(),
            general=rng.random(), unity=rng.random(), supply=rng.random(), intel=rng.random(),
            cavalry=rng.uniform(0, 0.6), archers=rng.uniform(0, 0.5), navy=rng.random() * 0.5,
            terrain_familiarity=rng.random(), rewards_fair=rng.random(),
            holds_high_ground=rng.random() < 0.2,
        )
    own, enemy = force("Ta"), force("Địch")
    enemy.formation = rng.choice(list(FORMATIONS))
    if FORMATIONS[enemy.formation].requires:
        enemy.formation = "phuong_tran"
    bf = Battlefield(
        terrain=rng.choice(list(TerrainKind)), ground=rng.choice(list(GroundKind)),
        weather=rng.choice(list(Weather)), river=rng.random() < 0.35,
        forest=rng.random() < 0.3, mountains=rng.random() < 0.25, marsh=rng.random() < 0.1,
        night=rng.random() < 0.15,
    )
    bf.tidal = bf.river and rng.random() < 0.3
    return Situation(own, enemy, bf, defending_homeland=rng.random() < 0.5,
                     popular_support=rng.random())


@dataclass
class Sample:
    situation: Situation
    win_rates: Dict[str, float]


def build_dataset(n: int = 30, runs: int = 40, seed: int = 7) -> List[Sample]:
    rng = random.Random(seed)
    out = []
    for i in range(n):
        s = random_situation(rng)
        out.append(Sample(s, compare_formations(s, runs=runs, seed=seed + i)))
    return out


def regret(samples: List[Sample], weights: Optional[Weights] = None) -> float:
    """Trung bình (tỉ lệ thắng tốt nhất − tỉ lệ thắng của trận đồ được xếp đầu)."""
    total = 0.0
    for smp in samples:
        stance = strategic_stance(smp.situation)
        recs = score_formations(smp.situation, weights, stance)
        top = recs[0].id
        total += max(smp.win_rates.values()) - smp.win_rates.get(top, 0.0)
    return total / max(1, len(samples))


def _l2(delta: Weights) -> float:
    return sum(v * v for fw in delta.values() for v in fw.values())


def tune(samples: List[Sample], iterations: int = 1500, step: float = 0.5, l2: float = 0.002,
         seed: int = 0) -> Dict[str, object]:
    """Leo đồi ngẫu nhiên. Trả về trọng số mới và lịch sử sai số."""
    rng = random.Random(seed)
    feature_names = [k for k in feat.extract(samples[0].situation)]
    delta: Weights = {fid: {} for fid in FORMATIONS}

    def to_weights(d: Weights) -> Weights:
        return {fid: {k: FORMATIONS[fid].weights.get(k, 0.0) + v for k, v in fw.items()}
                for fid, fw in d.items() if fw}

    def objective(d: Weights) -> float:
        return regret(samples, to_weights(d)) + l2 * _l2(d)

    best = objective(delta)
    start = regret(samples)
    history = [best]
    for _ in range(iterations):
        fid = rng.choice(list(FORMATIONS))
        k = rng.choice(feature_names)
        cand = {f: dict(v) for f, v in delta.items()}
        cand[fid][k] = cand[fid].get(k, 0.0) + rng.gauss(0, step)
        val = objective(cand)
        if val <= best:
            delta, best = cand, val
        history.append(best)
    learned = to_weights(delta)
    return {"weights": learned, "regret_before": start, "regret_after": regret(samples, learned),
            "history": history}


def save_weights(weights: Weights, path: str | Path) -> None:
    Path(path).write_text(json.dumps(weights, ensure_ascii=False, indent=2), encoding="utf-8")


def load_weights(path: str | Path) -> Weights:
    return json.loads(Path(path).read_text(encoding="utf-8"))
