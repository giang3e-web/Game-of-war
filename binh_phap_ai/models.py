"""Mô hình dữ liệu của thế trận: lực lượng, địa hình, thời tiết, tình huống.

Mọi chỉ số định tính (sĩ khí, kỷ luật, tài tướng...) đều nằm trong khoảng 0..1.
"""
from __future__ import annotations

from dataclasses import dataclass, field as dc_field, asdict
from enum import Enum
from typing import Optional


def _clamp01(x: float) -> float:
    return max(0.0, min(1.0, float(x)))


class TerrainKind(str, Enum):
    """Sáu loại hình đất (Tôn Tử, thiên Địa Hình)."""

    THONG = "thong"   # đất thông: ta đi được, địch lại được
    QUAI = "quai"     # đất vướng: dễ vào khó ra
    CHI = "chi"       # đất chống: bên nào ra trước cũng bất lợi
    AI = "ai"         # đất hẹp: hẻm, cửa ải
    HIEM = "hiem"     # đất hiểm: núi cao, gò, vách
    VIEN = "vien"     # đất xa: hai bên cách xa nhau, thế ngang nhau


class GroundKind(str, Enum):
    """Chín loại đất theo vị trí chiến lược (Tôn Tử, thiên Cửu Địa)."""

    TAN = "tan"       # đất tan: đánh trên đất mình
    KHINH = "khinh"   # đất nhẹ: mới vào đất địch chưa sâu
    TRANH = "tranh"   # đất tranh: ai chiếm được cũng lợi
    GIAO = "giao"     # đất giao: ta đi được, địch lại được
    CU = "cu"         # đất thông (ngã ba chư hầu)
    TRONG = "trong"   # đất nặng: vào sâu đất địch
    BI = "bi"         # đất lội: núi rừng, đầm lầy, khó đi
    VI = "vi"         # đất vây: vào hẹp, ra quanh co
    TU = "tu"         # đất chết: đánh gấp thì còn, không đánh thì mất


class Weather(str, Enum):
    QUANG = "quang"       # trời quang
    MUA = "mua"           # mưa
    SUONG_MU = "suong_mu" # sương mù
    GIO_LON = "gio_lon"   # gió lớn, khô
    NONG = "nong"         # nóng bức
    RET = "ret"           # rét


@dataclass
class Force:
    """Một đạo quân. Chỉ số 0..1 trừ quân số."""

    name: str
    troops: int
    training: float = 0.5        # sĩ tốt có luyện tập không
    morale: float = 0.5          # sĩ khí
    discipline: float = 0.5      # pháp lệnh, kỷ luật
    general: float = 0.5         # tài tướng (trí, tín, nhân, dũng, nghiêm)
    unity: float = 0.5           # "đạo": trên dưới đồng lòng, lòng dân
    supply: float = 0.5          # lương thảo, hậu cần
    intel: float = 0.5           # tình báo, dụng gián
    cavalry: float = 0.0         # tỉ lệ kỵ binh / lực lượng cơ động 0..1
    archers: float = 0.2         # tỉ lệ cung nỏ / hỏa lực tầm xa
    navy: float = 0.0            # sức mạnh thủy quân 0..1
    terrain_familiarity: float = 0.5  # thông thuộc địa hình
    rewards_fair: float = 0.5    # thưởng phạt nghiêm minh
    holds_high_ground: bool = False
    formation: Optional[str] = None   # trận hình đang dùng (nếu đã biết)
    arrogant: bool = False       # tướng kiêu, dễ bị khích (dùng cho mưu kế)
    wants_quick_victory: bool = False  # cần đánh nhanh thắng nhanh
    far_from_base: bool = False  # đường tiếp tế dài
    camps_concentrated: bool = False  # doanh trại / thuyền bè dồn sát nhau
    has_allies: bool = False
    base_undefended: bool = False  # căn cứ, kinh đô bỏ trống

    def __post_init__(self) -> None:
        if self.troops < 0:
            raise ValueError("Quân số không thể âm")
        for k in ("training", "morale", "discipline", "general", "unity", "supply",
                  "intel", "cavalry", "archers", "navy", "terrain_familiarity",
                  "rewards_fair"):
            setattr(self, k, _clamp01(getattr(self, k)))

    @property
    def quality(self) -> float:
        """Chất lượng chiến đấu của một người lính (0.5..1.5)."""
        return 0.5 + 0.4 * self.training + 0.3 * self.discipline + 0.3 * self.general

    @property
    def strength(self) -> float:
        """Sức mạnh hiệu dụng = quân số × chất lượng."""
        return self.troops * self.quality


@dataclass
class Battlefield:
    terrain: TerrainKind = TerrainKind.THONG
    ground: GroundKind = GroundKind.GIAO
    weather: Weather = Weather.QUANG
    river: bool = False          # có sông lớn
    tidal: bool = False          # sông có thủy triều (như Bạch Đằng)
    forest: bool = False         # rừng rậm, lau sậy che khuất
    mountains: bool = False
    marsh: bool = False
    night: bool = False

    @property
    def openness(self) -> float:
        """Mức độ trống trải (1 = đồng bằng rộng)."""
        base = {
            TerrainKind.THONG: 1.0, TerrainKind.VIEN: 0.9, TerrainKind.CHI: 0.6,
            TerrainKind.QUAI: 0.5, TerrainKind.HIEM: 0.25, TerrainKind.AI: 0.1,
        }[self.terrain]
        if self.forest:
            base -= 0.3
        if self.mountains:
            base -= 0.2
        if self.marsh:
            base -= 0.2
        return _clamp01(base)

    @property
    def cover(self) -> float:
        """Khả năng ẩn quân, mai phục."""
        c = 0.0
        c += 0.4 if self.forest else 0.0
        c += 0.3 if self.mountains else 0.0
        c += 0.2 if self.marsh else 0.0
        c += 0.2 if self.terrain in (TerrainKind.AI, TerrainKind.HIEM, TerrainKind.QUAI) else 0.0
        c += 0.2 if self.weather == Weather.SUONG_MU or self.night else 0.0
        return _clamp01(c)


@dataclass
class Situation:
    """Toàn bộ thế trận nhìn từ phía ta (`own`)."""

    own: Force
    enemy: Force
    battlefield: Battlefield = dc_field(default_factory=Battlefield)
    defending_homeland: bool = False   # ta giữ nước trên đất mình
    popular_support: float = 0.5       # lòng dân ủng hộ ta
    enemy_unaccustomed_climate: bool = False  # địch không quen thủy thổ, khí hậu

    def to_dict(self) -> dict:
        return asdict(self)

    @staticmethod
    def from_dict(d: dict) -> "Situation":
        f = dict(d.get("battlefield", {}))
        for key, enum in (("terrain", TerrainKind), ("ground", GroundKind), ("weather", Weather)):
            if key in f:
                f[key] = enum(f[key])
        return Situation(
            own=Force(**d["own"]),
            enemy=Force(**d["enemy"]),
            battlefield=Battlefield(**f),
            defending_homeland=d.get("defending_homeland", False),
            popular_support=_clamp01(d.get("popular_support", 0.5)),
            enemy_unaccustomed_climate=d.get("enemy_unaccustomed_climate", False),
        )
