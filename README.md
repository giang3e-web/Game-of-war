# Game of war: Trận Đồ

Trò chơi chiến lược bày binh bố trận chạy ngay trên trình duyệt (máy tính và điện thoại), không
cần máy chủ. Bạn chọn thế đất, bày trận, dùng mưu, rồi đấu với một vị tướng AI biết đọc binh pháp.

- **Chơi:** mở `web/index.html` bằng trình duyệt. Khi GitHub Pages được bật, trò chơi ở
  <https://giang3e-web.github.io/Game-of-war/>.
- **Hướng dẫn chơi:** [docs/HUONG_DAN_CHOI.md](docs/HUONG_DAN_CHOI.md).
- **Hướng dẫn trận đồ và bộ AI binh pháp:** kho [Art-of-war](https://github.com/giang3e-web/Art-of-war).

## Có gì trong trò chơi

- 7 màn chơi từ dễ đến khó (trận tập, Như Nguyệt, Bạch Đằng, Mã Lăng, Cannae, Xích Bích, Tỉnh Hình)
  và trận tự chọn: tự đặt hình đất, loại đất, thời tiết, sông, rừng, núi, đêm, chỉ số hai đạo quân.
- Miếu toán (bảy phép so sánh, phần thắng ước tính, thế chiến lược), 13 trận đồ, 15 mưu kế.
- Bàn cờ 12 × 12 ô, 4 loại quân, địa hình, vùng khống chế, đánh kẹp, đánh sau lưng, xung phong,
  mai phục, doanh trại.
- Quân sư khuyên bạn và tướng địch quyết định đều dùng cùng một bộ chấm điểm theo trọng số, viết lại
  bằng JavaScript từ bộ AI Python ở kho Art-of-war, có kiểm thử bảo đảm kết quả khớp nhau.
- 3 độ khó; nút "Quân sư đánh hộ lượt này" để xem AI tính nước đi.
- Hình quân tự vẽ (bộ binh cầm giáo, cung nỏ, kỵ binh cưỡi ngựa, tướng cầm cờ) và địa hình có hình cây, đồi, núi, sông.
- Giao diện 8 ngôn ngữ: Việt, Anh, Trung, Hàn, Nhật, Nga, Ả Rập (viết từ phải sang trái), Pháp. Các bản dịch do máy
  viết, nên nhờ người bản ngữ đọc lại.

## Cấu trúc

```
web/                  Trang web tĩnh (đưa lên GitHub Pages)
  index.html
  css/giao_dien.css
  js/du_lieu.js       Kho tri thức, sinh từ kho Art-of-war (đừng sửa tay)
  js/dong_co.js       Bộ chấm điểm theo trọng số
  js/tro_choi.js      Luật chơi và AI điều quân
  js/man_choi.js      Các màn chơi
  js/giao_dien.js     Giao diện
  js/hinh_ve.js       Hình SVG của quân và doanh trại
  js/ngon_ngu.js      Chọn ngôn ngữ, tra chữ theo khóa
  i18n/               Chữ giao diện của 8 ngôn ngữ (vi.js là gốc)
  tran_do/            Sơ đồ 13 trận đồ
docs/HUONG_DAN_CHOI.md
tools/lay_du_lieu.py  Lấy lại kho tri thức từ kho Art-of-war
tests/                Kiểm thử (Node)
.github/workflows/    Kiểm thử tự động và đưa web/ lên GitHub Pages
```

## Phát triển

```bash
npm install          # chỉ để cài jsdom cho kiểm thử giao diện
npm test             # kiểm thử động cơ, luật chơi và giao diện
npm run can-bang     # cho AI đánh hộ cả hai bên để xem các màn có cân bằng không

# Khi kho tri thức bên Art-of-war thay đổi:
git clone https://github.com/giang3e-web/Art-of-war ../Art-of-war
python tools/lay_du_lieu.py --nguon ../Art-of-war
```

Nội dung tri thức là lời diễn giải ngắn của dự án, không chép nguyên văn sách. Số liệu các thế trận
lịch sử chỉ mang tính minh họa.
