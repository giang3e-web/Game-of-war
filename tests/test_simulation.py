import random

from binh_phap_ai import Battlefield, Force, Situation, TerrainKind, simulate_battle, win_rate
from binh_phap_ai.learning import build_dataset, regret, tune


def base():
    return Situation(Force("Ta", 10_000), Force("Địch", 10_000), Battlefield())


def test_simulation_is_deterministic_with_seed():
    a = simulate_battle(base(), "phuong_tran", rng=random.Random(3))
    b = simulate_battle(base(), "phuong_tran", rng=random.Random(3))
    assert a == b


def test_more_troops_win_more():
    s = base()
    s.own.troops = 30_000
    assert win_rate(s, "phuong_tran", runs=60) > 0.8


def test_narrow_pass_helps_the_few():
    open_s = Situation(Force("Ta", 5_000, training=0.9, morale=0.8), Force("Địch", 15_000), Battlefield())
    narrow_s = Situation(Force("Ta", 5_000, training=0.9, morale=0.8), Force("Địch", 15_000),
                         Battlefield(terrain=TerrainKind.AI))
    assert win_rate(narrow_s, "ngu_lan", runs=80) > win_rate(open_s, "ngu_lan", runs=80)


def test_stratagem_requirements_checked():
    res = simulate_battle(base(), "phuong_tran", "coc_bach_dang", rng=random.Random(0))
    assert res.stratagem_success is False


def test_learning_does_not_get_worse():
    data = build_dataset(6, runs=15, seed=1)
    res = tune(data, iterations=80, seed=1)
    assert res["regret_after"] <= res["regret_before"] + 1e-9
    assert regret(data, res["weights"]) == res["regret_after"]
