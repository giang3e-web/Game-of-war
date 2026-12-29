import json
from pathlib import Path

import pytest

from binh_phap_ai import (Battlefield, Force, GroundKind, Situation, TerrainKind, Weather, assess,
                          score_formations, score_stratagems, strategic_stance, temple_calculation)
from binh_phap_ai.knowledge import FORMATIONS, SOURCES, STRATAGEMS

ROOT = Path(__file__).resolve().parent.parent


def sit(own_troops=10_000, enemy_troops=10_000, **bf):
    return Situation(Force("Ta", own_troops), Force("Địch", enemy_troops), Battlefield(**bf))


def test_knowledge_has_valid_sources():
    for f in FORMATIONS.values():
        assert f.source in SOURCES
    for s in STRATAGEMS.values():
        assert s.source in SOURCES


def test_temple_symmetric_when_equal():
    t = temple_calculation(sit())
    assert t.win_probability == pytest.approx(0.5, abs=0.01)


def test_temple_favours_better_side():
    s = sit()
    s.own.general = s.own.unity = s.own.discipline = 0.9
    assert temple_calculation(s).win_probability > 0.7


@pytest.mark.parametrize("ratio, rule", [(12, "vay"), (6, "danh"), (2.5, "chia"), (1, "giao_chien"),
                                         (0.6, "giu"), (0.2, "tranh")])
def test_muu_cong_ratio_rules(ratio, rule):
    s = sit(own_troops=int(10_000 * ratio))
    assert strategic_stance(s).rule["stance"] == rule


def test_death_ground_means_fight():
    s = sit(ground=GroundKind.TU)
    assert strategic_stance(s).posture == "quyet_chien"


def test_river_required_for_back_to_water():
    ids = [r.id for r in score_formations(sit())]
    assert "boi_thuy" not in ids and "phong_tuyen_song" not in ids
    ids = [r.id for r in score_formations(sit(river=True))]
    assert "boi_thuy" in ids and "phong_tuyen_song" in ids


def test_probabilities_sum_to_one():
    a = assess(sit(river=True, forest=True))
    assert sum(r.probability for r in a.formations) == pytest.approx(1.0)
    assert sum(r.probability for r in a.stratagems) == pytest.approx(1.0)


def test_ambush_preferred_in_forest_pass():
    s = sit(own_troops=5_000, enemy_troops=15_000, terrain=TerrainKind.AI, forest=True)
    s.own.terrain_familiarity, s.enemy.terrain_familiarity = 0.9, 0.2
    assert score_formations(s)[0].id == "mai_phuc"


def test_fire_attack_needs_dry_wind_and_concentrated_enemy():
    s = sit(weather=Weather.GIO_LON)
    s.enemy.camps_concentrated = True
    assert score_stratagems(s)[0].id == "hoa_cong"
    s.battlefield.weather = Weather.MUA
    assert score_stratagems(s)[0].id != "hoa_cong"


def test_override_weights_changes_ranking():
    s = sit()
    base = score_formations(s)[0].id
    other = next(f for f in FORMATIONS if f != base and not FORMATIONS[f].requires)
    boosted = score_formations(s, {other: {"bias": 10.0}})
    assert boosted[0].id == other


def test_explanations_are_present():
    rec = score_formations(sit(river=True))[0]
    assert rec.contributions
    assert all(isinstance(k, str) for k, _ in rec.contributions)


@pytest.mark.parametrize("path", sorted((ROOT / "scenarios").glob("*.json")))
def test_historical_scenarios_match_top3(path):
    d = json.loads(path.read_text(encoding="utf-8"))
    a = assess(Situation.from_dict(d["situation"]))
    hist = d.get("historical", {})
    if hist.get("formation"):
        assert hist["formation"] in [r.id for r in a.formations[:3]]
    if hist.get("stratagem"):
        assert hist["stratagem"] in [r.id for r in a.stratagems[:3]]


def test_force_rejects_negative_troops():
    with pytest.raises(ValueError):
        Force("x", -1)


def test_values_are_clamped():
    f = Force("x", 10, morale=3, training=-1)
    assert f.morale == 1.0 and f.training == 0.0


def test_every_formation_has_guide_and_shape():
    from binh_phap_ai.diagrams import SHAPES, formation_svg
    from binh_phap_ai.knowledge import GUIDE
    for fid in FORMATIONS:
        assert set(GUIDE[fid]) == {"when", "strengths", "weaknesses", "counters"}
        assert fid in SHAPES
        assert formation_svg(fid).startswith("<svg")
