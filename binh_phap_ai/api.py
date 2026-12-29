"""Lớp API thuần Python: nhận/trả dữ liệu dạng dict (JSON), dùng cho web và các ứng dụng khác."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Optional

from .diagrams import units
from .engine import FEATURE_LABELS, Recommendation, assess
from .knowledge import (CUU_DIA, DIA_HINH, DOCTRINES, FORMATIONS, GUIDE, NGU_SU, SOURCES, STRATAGEMS,
                        THAT_KE)
from .models import Situation
from .report import POSTURE_NAMES
from .simulation import compare_formations, simulate_battle

SCENARIO_DIR = Path(__file__).resolve().parent.parent / "scenarios"


def _rec(r: Recommendation, kind: str) -> Dict[str, Any]:
    d = {
        "id": r.id, "name": r.name, "score": round(r.score, 3), "probability": round(r.probability, 4),
        "description": r.description, "example": r.example, "source": SOURCES[r.source],
        "pros": [{"feature": k, "label": FEATURE_LABELS.get(k, k), "value": round(v, 3)} for k, v in r.top_reasons(4, True)],
        "cons": [{"feature": k, "label": FEATURE_LABELS.get(k, k), "value": round(v, 3)} for k, v in r.top_reasons(3, False)],
    }
    if kind == "formation":
        d["element"] = FORMATIONS[r.id].element
    return d


def assess_dict(data: Dict[str, Any], formation_weights: Optional[dict] = None) -> Dict[str, Any]:
    s = Situation.from_dict(data)
    a = assess(s, formation_weights=formation_weights)
    q = {k["id"]: k["question"] for k in THAT_KE}
    return {
        "temple": {
            "comparisons": [{"id": k, "question": q[k], "value": round(v, 3)} for k, v in a.temple.comparisons.items()],
            "win_probability": round(a.temple.win_probability, 4),
        },
        "stance": {
            "ratio": round(a.stance.ratio, 3), "posture": a.stance.posture,
            "posture_name": POSTURE_NAMES[a.stance.posture],
            "rule": a.stance.rule, "terrain": a.stance.terrain_advice, "ground": a.stance.ground_advice,
            "notes": a.stance.notes,
        },
        "formations": [_rec(r, "formation") for r in a.formations],
        "stratagems": [_rec(r, "stratagem") for r in a.stratagems],
    }


def simulate_dict(data: Dict[str, Any], stratagem: Optional[str] = None, runs: int = 150,
                  seed: int = 0) -> Dict[str, Any]:
    runs = max(10, min(int(runs), 1000))
    s = Situation.from_dict(data)
    plain = compare_formations(s, runs=runs, seed=seed)
    with_st = compare_formations(s, runs=runs, seed=seed, stratagem=stratagem) if stratagem else {}
    rows = [{"id": fid, "name": FORMATIONS[fid].name, "win_rate": plain[fid],
             "with_stratagem": with_st.get(fid)} for fid in plain]
    rows.sort(key=lambda r: -max(r["win_rate"], r["with_stratagem"] or 0))
    return {"runs": runs, "stratagem": stratagem, "results": rows}


def battle_dict(data: Dict[str, Any], formation: str, stratagem: Optional[str] = None,
                seed: int = 0) -> Dict[str, Any]:
    import random
    s = Situation.from_dict(data)
    res = simulate_battle(s, formation, stratagem, random.Random(seed), verbose=True)
    return {"winner": res.winner, "rounds": res.rounds, "own_remaining": round(res.own_remaining),
            "enemy_remaining": round(res.enemy_remaining), "log": res.log}


def key_weights(formation_id: str, n: int = 4) -> Dict[str, List[Dict[str, Any]]]:
    """Các trọng số lớn nhất (dương và âm) của một trận đồ, kèm nhãn tiếng Việt."""
    w = {k: v for k, v in FORMATIONS[formation_id].weights.items() if k != "bias"}
    pos = sorted((kv for kv in w.items() if kv[1] > 0), key=lambda kv: -kv[1])[:n]
    neg = sorted((kv for kv in w.items() if kv[1] < 0), key=lambda kv: kv[1])[:n]
    fmt = lambda items: [{"feature": k, "label": FEATURE_LABELS.get(k, k), "weight": v} for k, v in items]
    return {"positive": fmt(pos), "negative": fmt(neg)}


def knowledge_dict() -> Dict[str, Any]:
    return {
        "sources": SOURCES,
        "ngu_su": NGU_SU,
        "dia_hinh": [{"id": k.value, **v, "source": SOURCES[v["source"]]} for k, v in DIA_HINH.items()],
        "cuu_dia": [{"id": k.value, **v, "source": SOURCES[v["source"]]} for k, v in CUU_DIA.items()],
        "doctrines": [{**d, "source": SOURCES[d["source"]]} for d in DOCTRINES],
        "formations": [{"id": f.id, "name": f.name, "description": f.description, "example": f.example,
                        "source": SOURCES[f.source], "element": f.element, "requires": f.requires,
                        "key_weights": key_weights(f.id), "units": units(f.id), **GUIDE.get(f.id, {})} for f in FORMATIONS.values()],
        "stratagems": [{"id": st.id, "name": st.name, "description": st.description, "example": st.example,
                        "source": SOURCES[st.source]} for st in STRATAGEMS.values()],
    }


def scenarios_list() -> List[Dict[str, Any]]:
    out = []
    for p in sorted(SCENARIO_DIR.glob("*.json")):
        d = json.loads(p.read_text(encoding="utf-8"))
        out.append({"id": p.stem, "title": d.get("title", p.stem), "note": d.get("note"),
                    "historical": d.get("historical"), "situation": d["situation"]})
    return out
