"""Lấy kho tri thức của bộ AI binh pháp (kho Art-of-war) thành tệp JavaScript cho trò chơi.

Trò chơi chạy hoàn toàn trong trình duyệt nên không cần Python. Khi kho tri thức bên
Art-of-war thay đổi (thêm trận đồ, sửa trọng số...), chạy lại công cụ này:

    git clone https://github.com/giang3e-web/Art-of-war ../Art-of-war
    python tools/lay_du_lieu.py --nguon ../Art-of-war

Công cụ ghi ra `web/js/du_lieu.js` và chép sơ đồ trận đồ vào `web/tran_do/`.
"""
from __future__ import annotations

import argparse
import dataclasses
import json
import shutil
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--nguon", required=True, help="Thư mục chứa gói binh_phap_ai (kho Art-of-war)")
    ap.add_argument("--kiem-tra", action="store_true",
                    help="Chỉ kiểm tra web/js/du_lieu.js có khớp với nguồn không, không ghi")
    args = ap.parse_args()
    nguon = Path(args.nguon).resolve()
    sys.path.insert(0, str(nguon))
    from binh_phap_ai import engine  # noqa: E402
    from binh_phap_ai.knowledge import (CUU_DIA, DIA_HINH, DOCTRINES, ELEMENT_COUNTERS,  # noqa: E402
                                        FORMATIONS, GUIDE, MUU_CONG_RULES, NGU_SU, SOURCES,
                                        STRATAGEMS, THAT_KE)

    def enum_keys(d):
        return {k.value: v for k, v in d.items()}

    data = {
        "sources": SOURCES,
        "nguSu": NGU_SU,
        "thatKe": THAT_KE,
        "diaHinh": enum_keys(DIA_HINH),
        "cuuDia": enum_keys(CUU_DIA),
        "muuCong": MUU_CONG_RULES,
        "doctrines": DOCTRINES,
        "elementCounters": ELEMENT_COUNTERS,
        "formations": {k: dataclasses.asdict(v) for k, v in FORMATIONS.items()},
        "stratagems": {k: dataclasses.asdict(v) for k, v in STRATAGEMS.items()},
        "guide": GUIDE,
        "postureAffinity": engine.POSTURE_AFFINITY,
        "featureLabels": engine.FEATURE_LABELS,
        "scenarios": {},
    }
    for p in sorted((nguon / "scenarios").glob("*.json")):
        data["scenarios"][p.stem] = json.loads(p.read_text(encoding="utf-8"))

    text = ("// Tệp sinh tự động bằng tools/lay_du_lieu.py từ kho Art-of-war. Đừng sửa tay.\n"
            "(function (g) {\n  var DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
            "  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;\n"
            "  else g.BP_DATA = DATA;\n})(this);\n")
    out = GOC / "web" / "js" / "du_lieu.js"
    if args.kiem_tra:
        ok = out.exists() and out.read_text(encoding="utf-8") == text
        print("Khớp với nguồn." if ok else "KHÔNG khớp: hãy chạy lại công cụ.")
        return 0 if ok else 1
    out.write_text(text, encoding="utf-8")
    svg_dir = GOC / "web" / "tran_do"
    svg_dir.mkdir(exist_ok=True)
    for svg in (nguon / "docs" / "tran_do").glob("*.svg"):
        shutil.copy(svg, svg_dir / svg.name)
    print(f"Đã ghi {out.relative_to(GOC)} ({len(data['formations'])} trận đồ, "
          f"{len(data['stratagems'])} mưu kế, {len(data['scenarios'])} thế trận) và sơ đồ vào web/tran_do/.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
