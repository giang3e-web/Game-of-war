"""Sinh tài liệu hướng dẫn trận đồ (docs/HUONG_DAN_TRAN_DO.md) và sơ đồ SVG (docs/tran_do/).

Chạy lại mỗi khi sửa kho tri thức:  python tools/tao_huong_dan.py
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from binh_phap_ai.api import key_weights  # noqa: E402
from binh_phap_ai.diagrams import formation_svg  # noqa: E402
from binh_phap_ai.engine import POSTURE_AFFINITY  # noqa: E402
from binh_phap_ai.knowledge import ELEMENT_COUNTERS, FORMATIONS, GUIDE, SOURCES  # noqa: E402
from binh_phap_ai.report import POSTURE_NAMES  # noqa: E402

ELEMENT_NAMES = {"kim": "Kim", "moc": "Mộc", "thuy": "Thủy", "hoa": "Hỏa", "tho": "Thổ"}


def _weights(items):
    return ", ".join(f"{x['label']} ({x['weight']:+.1f})" for x in items) or "không có"


def build() -> str:
    out = ["# Hướng dẫn trận đồ", "",
           "Tài liệu này được sinh tự động từ kho tri thức bằng `python tools/tao_huong_dan.py`.", "",
           "Trong mỗi sơ đồ, quân ta màu xanh đứng bên trái, mặt hướng sang phải; quân địch màu đỏ "
           "bày phương trận bên phải. Ô viền đứt là quân mai phục hoặc kỳ binh. Mũi tên là hướng tiến của ta.", "",
           "## Mục lục", ""]
    for f in FORMATIONS.values():
        out.append(f"- [{f.name}](#{f.id})")
    out += ["", "## AI chấm điểm một trận đồ thế nào", "",
            "Điểm của mỗi trận đồ = tổng (trọng số × đặc trưng của thế trận) + điểm thưởng nếu hợp với thế "
            "chiến lược + điều chỉnh khắc chế ngũ hành nếu biết trận hình địch. Đặc trưng là các con số như "
            "tỉ lệ binh lực, sĩ khí hơn địch, độ trống trải của địa hình, có sông, có rừng... Trọng số dương "
            "nghĩa là đặc trưng đó càng lớn thì trận đồ càng hợp; trọng số âm là ngược lại. Trận đồ có điều "
            "kiện bắt buộc (ví dụ phải có sông) sẽ bị loại khi không đủ điều kiện. Cuối cùng các điểm được "
            "đổi thành \"độ phù hợp\" (tổng 100%) bằng hàm softmax.", "",
            "Điểm thưởng theo thế chiến lược:", ""]
    for posture, bonus in POSTURE_AFFINITY.items():
        names = ", ".join(f"{FORMATIONS[k].name} (+{v})" for k, v in bonus.items())
        out.append(f"- **{POSTURE_NAMES[posture]}:** {names}")
    cyc = ", ".join(f"{ELEMENT_NAMES[a]} khắc {ELEMENT_NAMES[b]}" for a, b in ELEMENT_COUNTERS.items())
    out += ["", f"Lớp khắc chế ngũ hành ({cyc}) chỉ cộng hoặc trừ 0.4 điểm, mang tính trò chơi. Ý này lấy cảm "
            "hứng từ cách Kê Kinh phân gà văn, gà võ theo ngũ hành; không phải nguyên tắc binh pháp.", ""]
    for f in FORMATIONS.values():
        g = GUIDE[f.id]
        kw = key_weights(f.id)
        out += [f'<a id="{f.id}"></a>', f"## {f.name}", "", f"![Sơ đồ {f.name}](tran_do/{f.id}.svg)", "",
                f.description, "",
                f"- **Khi nào dùng:** {g['when']}",
                f"- **Điểm mạnh:** {g['strengths']}",
                f"- **Điểm yếu:** {g['weaknesses']}",
                f"- **Cách khắc chế:** {g['counters']}",
                f"- **AI cộng điểm khi:** {_weights(kw['positive'])}",
                f"- **AI trừ điểm khi:** {_weights(kw['negative'])}"]
        if f.requires:
            out.append("- **Điều kiện bắt buộc:** phải có sông" if "river" in f.requires
                       else f"- **Điều kiện bắt buộc:** {', '.join(f.requires)}")
        out += [f"- **Hành:** {ELEMENT_NAMES[f.element]}",
                f"- **Tích xưa:** {f.example}", f"- **Nguồn:** {SOURCES[f.source]}", ""]
    out += ["## Cách đọc sơ đồ trận trên trang web", "",
            "- Quân ta đứng bên trái, mặt hướng sang phải; quân địch đứng bên phải. Mũi tên vàng là hướng tiến của ta.",
            "- Mỗi ô vuông là một khối quân. Ô càng to thì bên đó càng đông so với tổng quân hai bên.",
            "- Ô viền đứt là quân giấu kín: mai phục, kỳ binh đánh tập hậu, hoặc lực lượng đan xen trong vùng địch.",
            "- Dải xanh là sông (rộng hơn khi có thủy triều), vạch chéo trên sông là cọc. Vòng tròn xanh lá là rừng "
            "hoặc đầm lầy, tam giác xám là núi.",
            "- Với Bối thủy trận, sông nằm ngay sau lưng quân ta; với các trận khác, sông nằm giữa hai bên.",
            "- Ô chọn \"Trận đồ của ta\" phía trên sơ đồ đổi đội hình của ta; trận hình địch lấy từ mục "
            "\"Trận hình địch\" trong thẻ Quân địch.",
            "- Sơ đồ chỉ minh họa hình dạng đội hình, không theo tỉ lệ thật của chiến trường.", ""]
    return "\n".join(out)


def main() -> None:
    (ROOT / "docs" / "tran_do").mkdir(parents=True, exist_ok=True)
    for fid, f in FORMATIONS.items():
        (ROOT / "docs" / "tran_do" / f"{fid}.svg").write_text(formation_svg(fid, f.name), encoding="utf-8")
    (ROOT / "docs" / "HUONG_DAN_TRAN_DO.md").write_text(build(), encoding="utf-8")
    print("Đã sinh docs/HUONG_DAN_TRAN_DO.md và", len(FORMATIONS), "sơ đồ.")


if __name__ == "__main__":
    main()
