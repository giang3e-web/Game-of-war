"""Giao diện dòng lệnh.

    python -m binh_phap_ai danh-gia scenarios/bach_dang_1288.json --mo-phong
    python -m binh_phap_ai demo
    python -m binh_phap_ai hoc --luu weights.json
    python -m binh_phap_ai tri-thuc
    python -m binh_phap_ai web
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import List, Optional

from .engine import assess
from .knowledge import CUU_DIA, DIA_HINH, DOCTRINES, FORMATIONS, NGU_SU, SOURCES, STRATAGEMS
from .models import Situation
from .report import render
from .simulation import compare_formations

SCENARIO_DIR = Path(__file__).resolve().parent.parent / "scenarios"


def load_situation(path: str | Path) -> Situation:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    return Situation.from_dict(data["situation"] if "situation" in data else data)


def _print_sim(s: Situation, runs: int, stratagem: Optional[str]) -> None:
    plain = compare_formations(s, runs=runs)
    with_st = compare_formations(s, runs=runs, stratagem=stratagem) if stratagem else {}
    head = "\n5. Mô phỏng Monte Carlo (tỉ lệ thắng của từng trận đồ"
    head += f"; cột sau: kèm mưu kế '{STRATAGEMS[stratagem].name}')" if stratagem else ")"
    print(head)
    for fid, r in sorted(plain.items(), key=lambda kv: -max(kv[1], with_st.get(kv[0], 0))):
        extra = f" | {with_st[fid]:.0%}" if fid in with_st else ""
        print(f"   - {FORMATIONS[fid].name}: {r:.0%}{extra}")


def cmd_assess(args: argparse.Namespace) -> int:
    weights = None
    if args.trong_so:
        weights = json.loads(Path(args.trong_so).read_text(encoding="utf-8"))
    s = load_situation(args.file)
    a = assess(s, formation_weights=weights)
    print(render(a, top=args.top))
    if args.mo_phong:
        _print_sim(s, args.so_lan, a.stratagems[0].id if a.stratagems else None)
    return 0


def cmd_demo(args: argparse.Namespace) -> int:
    for p in sorted(SCENARIO_DIR.glob("*.json")):
        data = json.loads(p.read_text(encoding="utf-8"))
        print(f"\n##### {data.get('title', p.stem)}")
        if data.get("note"):
            print(f"({data['note']})")
        s = Situation.from_dict(data["situation"])
        a = assess(s)
        print(render(a, top=2))
        hist = data.get("historical")
        if hist:
            top_f = [r.id for r in a.formations[:3]]
            top_s = [r.id for r in a.stratagems[:3]]
            parts = []
            for key, label, ids in (("formation", "trận đồ", top_f), ("stratagem", "mưu kế", top_s)):
                if hist.get(key):
                    parts.append(f"{label} {'có' if hist[key] in ids else 'không có'} trong top 3")
            print("   Đối chiếu lịch sử: " + ", ".join(parts) + ".")
    return 0


def cmd_learn(args: argparse.Namespace) -> int:
    from .learning import build_dataset, regret, save_weights, tune
    print(f"Đang sinh {args.so_the_tran} thế trận để học và {args.so_the_tran // 2} thế trận để kiểm tra...")
    data = build_dataset(args.so_the_tran, runs=args.so_lan, seed=args.seed)
    holdout = build_dataset(max(1, args.so_the_tran // 2), runs=args.so_lan, seed=args.seed + 1000)
    res = tune(data, iterations=args.vong_lap, seed=args.seed)
    print("Độ hụt = tỉ lệ thắng của trận đồ tốt nhất trừ tỉ lệ thắng của trận đồ được xếp đầu.")
    print(f"Tập học:      trước {res['regret_before']:.3f}  ->  sau {res['regret_after']:.3f}")
    print(f"Tập kiểm tra: trước {regret(holdout):.3f}  ->  sau {regret(holdout, res['weights']):.3f}")
    if args.luu:
        save_weights(res["weights"], args.luu)
        print(f"Đã lưu trọng số vào {args.luu}")
    return 0


def cmd_knowledge(args: argparse.Namespace) -> int:
    print("NGŨ SỰ:")
    for x in NGU_SU:
        print(f"  - {x['name']}: {x['meaning']}")
    print("\nSÁU HÌNH ĐẤT:")
    for v in DIA_HINH.values():
        print(f"  - {v['name']}: {v['advice']}")
    print("\nCHÍN LOẠI ĐẤT:")
    for v in CUU_DIA.values():
        print(f"  - {v['name']}: {v['advice']}")
    print("\nHỌC THUYẾT VIỆT NAM:")
    for d in DOCTRINES:
        print(f"  - {d['name']}: {d['summary']} [{SOURCES[d['source']]}]")
    print("\nTRẬN ĐỒ:")
    for f in FORMATIONS.values():
        print(f"  - {f.name}: {f.description} [{SOURCES[f.source]}]")
    print("\nMƯU KẾ:")
    for st in STRATAGEMS.values():
        print(f"  - {st.name}: {st.description} [{SOURCES[st.source]}]")
    return 0


def cmd_web(args: argparse.Namespace) -> int:
    from .web.server import run
    run(args.host, args.port)
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="binh_phap_ai", description="AI binh pháp: bày binh bố trận theo trọng số")
    sub = p.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("danh-gia", help="Đánh giá một thế trận từ tệp JSON")
    a.add_argument("file")
    a.add_argument("--top", type=int, default=3)
    a.add_argument("--mo-phong", action="store_true", help="Chạy thêm mô phỏng Monte Carlo")
    a.add_argument("--so-lan", type=int, default=200, help="Số lần mô phỏng mỗi trận đồ")
    a.add_argument("--trong-so", help="Tệp trọng số đã học (JSON)")
    a.set_defaults(func=cmd_assess)
    d = sub.add_parser("demo", help="Chạy các thế trận lịch sử mẫu")
    d.set_defaults(func=cmd_demo)
    lr = sub.add_parser("hoc", help="Học lại trọng số từ mô phỏng")
    lr.add_argument("--so-the-tran", type=int, default=40)
    lr.add_argument("--so-lan", type=int, default=60)
    lr.add_argument("--vong-lap", type=int, default=1500)
    lr.add_argument("--seed", type=int, default=7)
    lr.add_argument("--luu", help="Lưu trọng số ra tệp JSON")
    lr.set_defaults(func=cmd_learn)
    k = sub.add_parser("tri-thuc", help="In kho tri thức")
    k.set_defaults(func=cmd_knowledge)
    w = sub.add_parser("web", help="Chạy giao diện web")
    w.add_argument("--host", default="127.0.0.1")
    w.add_argument("--port", type=int, default=8000)
    w.set_defaults(func=cmd_web)
    return p


def main(argv: Optional[List[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    return args.func(args)
