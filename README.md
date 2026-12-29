# Game of war · Binh Pháp AI

Bộ AI chiến lược quân sự viết bằng Python: nhập một thế trận (quân số, sĩ khí, tướng, địa hình,
thời tiết...), hệ thống đánh giá theo **Tôn Tử Binh Pháp** và **nghệ thuật quân sự Việt Nam**, rồi đề
xuất **trận đồ** và **mưu kế** kèm điểm số, lời giải thích và tích xưa. Có bộ mô phỏng trận đánh,
bộ học lại trọng số, giao diện dòng lệnh và **giao diện web**.

Không cần cài thư viện ngoài (chỉ cần Python 3.9 trở lên). `pytest` dùng để chạy kiểm thử.

## Chạy nhanh

```bash
# Giao diện web, mở http://127.0.0.1:8000
python -m binh_phap_ai web

# Chạy 6 thế trận lịch sử mẫu và đối chiếu với lựa chọn thật trong lịch sử
python -m binh_phap_ai demo

# Đánh giá một thế trận, kèm mô phỏng Monte Carlo
python -m binh_phap_ai danh-gia scenarios/bach_dang_1288.json --mo-phong

# Học lại trọng số từ mô phỏng và lưu ra tệp
python -m binh_phap_ai hoc --luu trong_so.json
python -m binh_phap_ai danh-gia scenarios/cannae_216tcn.json --trong-so trong_so.json

# Xem toàn bộ kho tri thức
python -m binh_phap_ai tri-thuc

# Kiểm thử
pip install pytest && python -m pytest
```

## Giao diện web

`python -m binh_phap_ai web` chạy một máy chủ nhỏ bằng thư viện chuẩn của Python, gồm trang web
tĩnh và API JSON. Trên trang web có thể:

- chọn một thế trận lịch sử mẫu hoặc tự nhập số liệu cho quân ta, quân địch và chiến trường,
- xem miếu toán (bảy phép so sánh và xác suất thắng), thế chiến lược nên chọn,
- xem các trận đồ và mưu kế đề xuất với độ phù hợp, lý do có lợi, bất lợi và nguồn sách,
- xem **sơ đồ trận**: hình đội hình hai bên, sông, rừng, núi, quân mai phục,
- chạy mô phỏng Monte Carlo để so tỉ lệ thắng của từng trận đồ, có và không có mưu kế.

API (dùng được cho ứng dụng khác):

| Đường dẫn | Mô tả |
|---|---|
| `GET /api/knowledge` | Kho tri thức |
| `GET /api/scenarios` | Thế trận mẫu |
| `GET /api/diagram/<id>.svg` | Sơ đồ một trận đồ |
| `POST /api/assess` `{situation}` | Đánh giá, trận đồ, mưu kế |
| `POST /api/simulate` `{situation, stratagem?, runs?}` | Tỉ lệ thắng từng trận đồ |
| `POST /api/battle` `{situation, formation, stratagem?, seed?}` | Diễn biến từng lượt của một trận |

Đưa lên mạng: chạy `python -m binh_phap_ai web --host 0.0.0.0 --port 8000` trên máy chủ, hoặc
dùng `Dockerfile` có sẵn: `docker build -t binh-phap-ai . && docker run -p 8000:8000 binh-phap-ai`.

## Dùng trong Python

```python
from binh_phap_ai import Situation, Force, Battlefield, TerrainKind, assess, render

s = Situation(
    own=Force("Quân ta", 8_000, morale=0.8, terrain_familiarity=0.9),
    enemy=Force("Quân địch", 20_000, arrogant=True),
    battlefield=Battlefield(terrain=TerrainKind.AI, forest=True),
    defending_homeland=True, popular_support=0.8,
)
print(render(assess(s)))
```

## Kiến trúc

```
binh_phap_ai/
  models.py        Lực lượng, chiến trường, thế trận (chỉ số 0..1)
  features.py      Rút ~40 đặc trưng số từ thế trận
  knowledge/       Kho tri thức: ngũ sự, thất kế, 6 hình đất, 9 loại đất,
                   13 trận đồ, 15 mưu kế, học thuyết Việt Nam (có ghi nguồn),
                   hướng dẫn dùng từng trận đồ
  engine.py        Miếu toán, thế chiến lược, chấm điểm theo trọng số, giải thích
  simulation.py    Mô phỏng trận đánh (Lanchester, mặt trận, sĩ khí, mưu kế)
  learning.py      Học lại trọng số bằng leo đồi ngẫu nhiên trên kết quả mô phỏng
  report.py        Báo cáo tiếng Việt
  diagrams.py      Hình dạng trận đồ và bộ vẽ sơ đồ SVG
  api.py           Lớp API dạng dict/JSON
  web/             Máy chủ web và trang web tĩnh
scenarios/         Thế trận lịch sử mẫu (JSON)
docs/              Hướng dẫn trận đồ, thuật toán, nguồn tri thức
tools/             Công cụ sinh tài liệu hướng dẫn
tests/             Kiểm thử
```

**Hướng dẫn từng trận đồ** (khi nào dùng, mạnh, yếu, cách khắc chế, cách AI chấm điểm, sơ đồ, cách đọc
sơ đồ trên web): [docs/HUONG_DAN_TRAN_DO.md](docs/HUONG_DAN_TRAN_DO.md). Tài liệu này sinh tự động bằng
`python tools/tao_huong_dan.py`; trang web cũng có mục "Hướng dẫn trận đồ" ở cuối trang.

Chi tiết thuật toán: [docs/THUAT_TOAN.md](docs/THUAT_TOAN.md). Nguồn của từng nguyên tắc:
[docs/NGUON.md](docs/NGUON.md).

## Trận đồ có sẵn

Nhất tự trường xà, Phương trận, Viên trận, Hạc dực (gọng kìm), Nhạn hành, Phong thỉ (mũi tên),
Yển nguyệt (trăng khuyết), Ngư lân (vảy cá), Bối thủy (dựa lưng vào sông), Bát trận đồ,
Thế trận mai phục, Thế trận cài răng lược, Phòng tuyến sông.

## Mưu kế có sẵn

Đánh mưu (không đánh mà khuất phục), cắt đồng minh, Vây Ngụy cứu Triệu, giảm bếp dụ địch,
dĩ dật đãi lao, vườn không nhà trống, tiên phát chế nhân, hỏa công, dụng gián, vây thành diệt
viện, lấy đoản binh thắng trường trận, đánh lâu dài, đặt quân vào đất chết, khích lệ sĩ khí,
trận địa cọc và thủy triều.

## Thế trận lịch sử mẫu

Như Nguyệt 1077, Bạch Đằng 1288, Cannae 216 TCN, Tỉnh Hình 204 TCN, Mã Lăng, Xích Bích 208.
Với cả 6 trận, trận đồ và mưu kế người xưa đã dùng đều nằm trong 3 gợi ý đầu của hệ thống
(có kiểm thử tự động). Số liệu chỉ mang tính minh họa.

## Thêm trận đồ hoặc mưu kế

Thêm một mục `Formation(...)` vào `binh_phap_ai/knowledge/formations.py` (hoặc `Stratagem(...)`
vào `stratagems.py`) với: tên, mô tả, nguồn, ví dụ lịch sử, `weights` trên các đặc trưng trong
`features.py`, `traits` cho mô phỏng và `requires` nếu có điều kiện bắt buộc.

## Lưu ý

Đây là công cụ học tập và nền cho trò chơi chiến thuật. Nội dung tri thức là lời diễn giải ngắn
của dự án, không chép nguyên văn sách.
