"""Hình dạng các trận đồ và bộ vẽ sơ đồ SVG.

Mỗi trận đồ là danh sách khối quân {x, y, hidden} quanh tâm (0, 0), mặt hướng sang phải (+x).
`hidden=True` là quân mai phục / kỳ binh. Giao diện web và tài liệu hướng dẫn dùng chung dữ liệu này.
"""
from __future__ import annotations

import math
from html import escape
from typing import Dict, List

Unit = Dict[str, float]


def _u(x: float, y: float, hidden: bool = False) -> Unit:
    return {"x": round(x, 1), "y": round(y, 1), "hidden": hidden}


def _truong_xa() -> List[Unit]:
    return [_u(0, (i - 4) * 26) for i in range(9)]


def _phuong_tran() -> List[Unit]:
    return [_u((i - 1.5) * 26, (j - 1.5) * 26) for i in range(4) for j in range(4)
            if i in (0, 3) or j in (0, 3)]


def _vien_tran() -> List[Unit]:
    return [_u(55 * math.cos(i * math.pi / 5), 55 * math.sin(i * math.pi / 5)) for i in range(10)]


def _hac_duc() -> List[Unit]:
    center = [_u(-10, 0), _u(-10, 24), _u(-10, -24)]
    wings = [_u(15 + i * 22, s * (55 + i * 18)) for s in (1, -1) for i in range(4)]
    return center + wings


def _nhan_hanh() -> List[Unit]:
    return [_u(-abs(i - 4) * 12, (i - 4) * 28) for i in range(9)]


def _phong_thi() -> List[Unit]:
    out = [_u(60, 0)]
    for r in range(1, 4):
        for k in range(-r, r + 1, 2):
            out.append(_u(60 - r * 24, k * 14))
    return out


def _yen_nguyet() -> List[Unit]:
    out = []
    for i in range(9):
        a = (i - 4) * 0.33
        out.append(_u(40 - 70 * math.cos(a), 110 * math.sin(a)))
    return out


def _ngu_lan() -> List[Unit]:
    # các lớp so le 2-3-2-3-2 như vảy cá: mặt trận hẹp, chiều sâu lớn
    out = []
    for r in range(5):
        n = 2 + r % 2
        out += [_u(50 - r * 24, (k - (n - 1) / 2) * 28) for k in range(n)]
    return out


def _boi_thuy() -> List[Unit]:
    return [_u(0, (i - 3) * 28) for i in range(7)] + [_u(180, -150, True)]


def _bat_tran() -> List[Unit]:
    return [_u(0, 0)] + [_u(58 * math.cos(i * math.pi / 4), 58 * math.sin(i * math.pi / 4)) for i in range(8)]


def _mai_phuc() -> List[Unit]:
    return ([_u(0, 0), _u(-24, 0)] + [_u(120 + i * 50, -130, True) for i in range(3)]
            + [_u(120 + i * 50, 130, True) for i in range(3)])


def _rang_luoc() -> List[Unit]:
    return [_u(-30, -90), _u(10, 40), _u(-20, 110), _u(110, -140, True), _u(150, 150, True),
            _u(230, -60, True), _u(240, 90, True), _u(60, -20)]


def _phong_tuyen_song() -> List[Unit]:
    return [_u(70, (i - 3.5) * 32) for i in range(8)]


SHAPES = {
    "truong_xa": _truong_xa, "phuong_tran": _phuong_tran, "vien_tran": _vien_tran,
    "hac_duc": _hac_duc, "nhan_hanh": _nhan_hanh, "phong_thi": _phong_thi,
    "yen_nguyet": _yen_nguyet, "ngu_lan": _ngu_lan, "boi_thuy": _boi_thuy,
    "bat_tran": _bat_tran, "mai_phuc": _mai_phuc, "rang_luoc": _rang_luoc,
    "phong_tuyen_song": _phong_tuyen_song,
}

# Địa hình minh họa đi kèm mỗi trận đồ trong sơ đồ hướng dẫn.
TERRAIN_HINT = {
    "boi_thuy": {"river": "behind"}, "phong_tuyen_song": {"river": "front", "stakes": True},
    "mai_phuc": {"forest": True}, "rang_luoc": {"forest": True}, "yen_nguyet": {"mountains": True},
    "ngu_lan": {"mountains": True},
}

COLORS = {"land": "#efe8d6", "own": "#2f6fb5", "enemy": "#b23a2e", "river": "#7fb1d9",
          "forest": "#7fa36b", "mount": "#a59a86", "text": "#222222", "accent": "#8a5a14"}


def units(formation_id: str) -> List[Unit]:
    return SHAPES[formation_id]()


def formation_svg(formation_id: str, title: str = "", width: int = 520, height: int = 320) -> str:
    """Sơ đồ một trận đồ (quân ta màu xanh) đối diện một hàng quân địch (màu đỏ)."""
    c = COLORS
    hint = TERRAIN_HINT.get(formation_id, {})
    cx, cy = 170, height / 2
    shape = units(formation_id)
    # thu nhỏ cho vừa khung khi đội hình trải rộng
    scale = min(1.0, (height / 2 - 30) / max(1.0, max(abs(u["y"]) for u in shape)))
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">',
             f'<rect width="{width}" height="{height}" fill="{c["land"]}" rx="8"/>']
    if hint.get("mountains"):
        for y, d in ((8, 45), (height - 8, -45)):
            for x in range(10, width, 60):
                parts.append(f'<polygon points="{x},{y} {x + 30},{y + d} {x + 60},{y}" fill="{c["mount"]}" opacity=".8"/>')
    if hint.get("forest"):
        for i in range(12):
            x = 230 + (i % 6) * 45
            y = 30 if i < 6 else height - 30
            parts.append(f'<circle cx="{x}" cy="{y}" r="18" fill="{c["forest"]}" opacity=".85"/>')
    river = hint.get("river")
    if river:
        x = 70 if river == "behind" else 300
        parts.append(f'<path d="M{x} 0 C {x + 30} {height * .3}, {x - 30} {height * .7}, {x} {height}" '
                     f'stroke="{c["river"]}" stroke-width="30" fill="none"/>')
        if hint.get("stakes"):
            for y in range(20, height, 26):
                parts.append(f'<line x1="{x - 7}" y1="{y}" x2="{x + 7}" y2="{y - 9}" stroke="{c["text"]}" stroke-width="2"/>')
    # quân địch: một phương trận đơn giản bên phải
    for u in _phuong_tran():
        x, y = 430 - u["x"], cy + u["y"]
        parts.append(f'<rect x="{x - 8}" y="{y - 8}" width="16" height="16" fill="{c["enemy"]}" rx="2"/>')
    for u in shape:
        x, y = cx + u["x"] * scale, cy + u["y"] * scale
        if u["hidden"]:
            parts.append(f'<rect x="{x - 8}" y="{y - 8}" width="16" height="16" fill="none" stroke="{c["own"]}" '
                         f'stroke-width="2" stroke-dasharray="4 3"/>')
        else:
            parts.append(f'<rect x="{x - 8}" y="{y - 8}" width="16" height="16" fill="{c["own"]}" rx="2"/>')
    parts.append(f'<defs><marker id="a" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">'
                 f'<path d="M0,0 L10,5 L0,10 z" fill="{c["accent"]}"/></marker></defs>')
    parts.append(f'<line x1="250" y1="{cy}" x2="360" y2="{cy}" stroke="{c["accent"]}" stroke-width="3" marker-end="url(#a)" opacity=".7"/>')
    if title:
        parts.append(f'<text x="{width / 2}" y="{height - 10}" text-anchor="middle" font-family="sans-serif" '
                     f'font-size="15" fill="{c["text"]}">{escape(title)}</text>')
    parts.append("</svg>")
    return "".join(parts)
