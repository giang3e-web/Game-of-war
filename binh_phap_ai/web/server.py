"""Máy chủ web nhỏ dùng thư viện chuẩn của Python.

Chạy:  python -m binh_phap_ai web            (mặc định http://127.0.0.1:8000)
       python -m binh_phap_ai web --port 9000 --host 0.0.0.0

Các đường dẫn API:
  GET  /api/knowledge   kho tri thức
  GET  /api/scenarios   các thế trận lịch sử mẫu
  GET  /api/diagram/<id>.svg  sơ đồ một trận đồ
  POST /api/assess      {situation}                     -> đánh giá, trận đồ, mưu kế
  POST /api/simulate    {situation, stratagem?, runs?}  -> tỉ lệ thắng từng trận đồ
  POST /api/battle      {situation, formation, stratagem?, seed?} -> diễn biến một trận
"""
from __future__ import annotations

import json
import mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Callable, Dict, Tuple

from .. import api
from ..diagrams import formation_svg
from ..knowledge import FORMATIONS

STATIC = Path(__file__).resolve().parent / "static"
MAX_BODY = 200_000


class Handler(BaseHTTPRequestHandler):
    server_version = "BinhPhapAI/0.1"

    def _send(self, code: int, body: bytes, ctype: str) -> None:
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def _json(self, code: int, obj: Any) -> None:
        self._send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    def log_message(self, fmt: str, *args: Any) -> None:  # gọn log
        pass

    def do_GET(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if path == "/api/knowledge":
            return self._json(200, api.knowledge_dict())
        if path == "/api/scenarios":
            return self._json(200, api.scenarios_list())
        if path.startswith("/api/diagram/") and path.endswith(".svg"):
            fid = path[len("/api/diagram/"):-4]
            if fid not in FORMATIONS:
                return self._json(404, {"error": "Không có trận đồ này"})
            return self._send(200, formation_svg(fid).encode("utf-8"), "image/svg+xml; charset=utf-8")
        if path == "/":
            path = "/index.html"
        target = (STATIC / path.lstrip("/")).resolve()
        if STATIC not in target.parents or not target.is_file():
            return self._json(404, {"error": "Không tìm thấy"})
        ctype = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript",):
            ctype += "; charset=utf-8"
        self._send(200, target.read_bytes(), ctype)

    def do_POST(self) -> None:  # noqa: N802
        routes: Dict[str, Callable[[dict], Any]] = {
            "/api/assess": lambda b: api.assess_dict(b["situation"]),
            "/api/simulate": lambda b: api.simulate_dict(b["situation"], b.get("stratagem"), b.get("runs", 150)),
            "/api/battle": lambda b: api.battle_dict(b["situation"], b["formation"], b.get("stratagem"), int(b.get("seed", 0))),
        }
        fn = routes.get(self.path)
        if not fn:
            return self._json(404, {"error": "Không có API này"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > MAX_BODY:
                return self._json(413, {"error": "Dữ liệu quá lớn"})
            body = json.loads(self.rfile.read(length) or b"{}")
            return self._json(200, fn(body))
        except (KeyError, TypeError, ValueError) as exc:
            return self._json(400, {"error": f"Dữ liệu không hợp lệ: {exc}"})


def make_server(host: str = "127.0.0.1", port: int = 8000) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), Handler)


def run(host: str = "127.0.0.1", port: int = 8000) -> None:
    httpd = make_server(host, port)
    print(f"Binh Pháp AI đang chạy tại http://{host}:{port}  (Ctrl+C để dừng)")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
