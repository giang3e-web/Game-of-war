"""Binh Pháp AI: đánh giá thế trận và đề xuất trận đồ, mưu kế theo trọng số.

Ví dụ:
    >>> from binh_phap_ai import Situation, Force, assess
    >>> s = Situation(Force("Ta", 10_000), Force("Địch", 20_000))
    >>> a = assess(s)
    >>> a.formations[0].name  # doctest: +SKIP
"""
from .models import Battlefield, Force, GroundKind, Situation, TerrainKind, Weather
from .engine import assess, score_formations, score_stratagems, strategic_stance, temple_calculation
from .simulation import compare_formations, simulate_battle, win_rate
from .report import render

__version__ = "0.1.0"

__all__ = [
    "Battlefield", "Force", "GroundKind", "Situation", "TerrainKind", "Weather",
    "assess", "score_formations", "score_stratagems", "strategic_stance", "temple_calculation",
    "compare_formations", "simulate_battle", "win_rate", "render",
]
