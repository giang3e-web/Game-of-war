# Hướng dẫn chơi Trận Đồ

Trận Đồ là trò chơi chiến lược theo lượt chạy ngay trên trình duyệt, trên máy tính lẫn điện thoại.
Bạn chọn thế đất, bày trận, dùng mưu, rồi đấu với một vị tướng AI. Tướng AI và "quân sư" khuyên
bạn dùng chung một bộ chấm điểm theo trọng số, lấy từ bộ AI binh pháp ở kho
[Art-of-war](https://github.com/giang3e-web/Art-of-war).

- Hướng dẫn đầy đủ từng trận đồ (khi nào dùng, mạnh, yếu, cách khắc chế, sơ đồ):
  [Art-of-war/docs/HUONG_DAN_TRAN_DO.md](https://github.com/giang3e-web/Art-of-war/blob/main/docs/HUONG_DAN_TRAN_DO.md).
- Trong trò chơi, mục **Trận đồ** ở góc trên có sơ đồ và ghi chú của cả 13 trận.

## Ngôn ngữ

Ô chọn ở góc trên bên phải đổi giao diện sang Tiếng Việt, English, 中文, 한국어, 日本語, Русский,
العربية hoặc Français. Trò chơi nhớ lựa chọn cho lần sau. Tiếng Ả Rập hiển thị từ phải sang trái,
riêng bàn cờ giữ nguyên chiều. Các bản dịch do máy viết, nên nhờ người bản ngữ đọc lại; tài liệu
hướng dẫn này chỉ có tiếng Việt.

## Một trận đánh gồm bốn bước

### 1. Miếu toán

Trước khi đánh, người xưa "tính ở miếu đường". Màn hình này cho thấy:

- **Bảy phép so sánh (thất kế):** lòng người, tài tướng, thiên thời địa lợi, pháp lệnh, binh lực,
  sĩ tốt, thưởng phạt. Vạch xanh là ta hơn, vạch đỏ là địch hơn.
- **Ước tính phần thắng** gộp từ bảy mặt trên.
- **Thế chiến lược** nên theo: tiến công, phòng ngự, tránh giao chiến lớn, quyết chiến hay dùng mưu.
  Thế này đến từ tỉ lệ binh lực (gấp mười thì vây, gấp năm thì đánh, gấp đôi thì chia, ngang sức
  thì có thể đánh, ít hơn thì giữ, kém xa thì tránh), cộng với loại đất (đất chết thì phải quyết
  chiến, đất vây thì dùng mưu).
- **Tình báo:** bên nào có tình báo hơn hẳn sẽ biết trước trận đồ của bên kia. Nếu ta hơn, quân địch
  hiện rõ trên bàn cờ và quân sư tính cả phép khắc chế. Nếu chưa, quân địch là dấu hỏi.

### 2. Chọn trận đồ

Danh sách xếp theo điểm quân sư chấm, kèm phần trăm (softmax của điểm), lý do có lợi (+) và bất
lợi (−). Chạm một trận để bàn cờ bày lại quân theo trận ấy. Bạn có thể chạm một đạo quân rồi chạm
ô khác trong vùng sáng để đổi chỗ.

Hai trận cần có sông: **Bối thủy** (bày ngay trước sông, sông ở sau lưng) và **Phòng tuyến sông**
(bày sát bờ, địch phải lội qua bến). Sông luôn nằm phía quân ta, nên tướng địch không dùng hai trận này.

### 3. Chọn mưu kế

Mỗi trận dùng được một mưu, hoặc không dùng. Cơ hội thành công = cơ hội gốc của mưu + 0,15 × điểm
phù hợp với thế trận (tối thiểu 5%, tối đa 95%). Mưu thành thì có thể làm địch mất quân, mất sĩ
khí, làm ta mạnh thêm, hay làm địch hao sĩ khí mỗi lượt. Mưu hỏng thì sĩ khí ta giảm nhẹ. Tướng địch
cũng chọn một mưu.

### 4. Giao chiến

Hai bên đi luân phiên, tối đa 18 lượt. Trong lượt của mình, mỗi đạo quân đi một lần và đánh một lần.

- Chạm một đạo quân xanh: **ô xanh** là chỗ đi tới được, **ô viền đỏ** là quân địch đánh được.
- Chạm ô xanh để đi. Chạm thẳng vào quân địch viền đỏ: quân ta tự tìm chỗ đứng tốt nhất rồi đánh.
- Đi xong mà không muốn đánh thì bấm **Đạo này đứng yên**. Xong cả lượt thì bấm **Kết thúc lượt**.
- Bí nước thì bấm **Quân sư đánh hộ lượt này**: AI đánh thay bạn đúng một lượt, bạn xem nó tính ra sao.

## Thắng, thua và sao

- **Thắng** khi quân địch mất hơn 60% quân, sĩ khí trung bình dưới 15%, hoặc không còn đạo nào.
- **Hết 18 lượt:** bên đang giữ nước (chống xâm lược) mà chưa vỡ thì thắng. Nếu không bên nào giữ
  đất, so tỉ lệ quân còn lại nhân sĩ khí; chênh dưới 5% là hòa.
- **Sao:** 1 sao khi thắng, thêm 1 sao nếu còn từ 60% quân trở lên, thêm 1 sao nếu đánh tan địch
  trong 12 lượt đầu. Sao được lưu trong trình duyệt của bạn.

## Quân

| Hình | Loại quân | Đi | Tầm đánh | Ghi chú |
|---|---|---|---|---|
| Người cầm giáo và khiên | Bộ binh | 3 ô | 1 | Nòng cốt, làm tường chắn. |
| Người giương cung | Cung nỏ | 3 ô | 3 | Bắn không bị đánh trả. Trên đồi bắn xa 4 ô; mưa, sương mù, đêm thì kém đi 1 ô. Bắn vào quân trong rừng, trên đồi thì yếu hơn. |
| Người cưỡi ngựa cầm thương | Kỵ binh | 5 ô | 1 | Xông vào cung nỏ rất mạnh. Đánh kém trong rừng, đầm lầy. Gặp bộ binh của phương trận thì bị hàng giáo chặn. |
| Người mặc giáp vàng cầm cờ | Tướng và thân binh | 3 ô | 1 | Quân trong vòng 2 ô quanh tướng đánh mạnh hơn và hồi sĩ khí. Mất tướng thì toàn quân dao động mạnh. |

Mỗi bên có từ 5 đến 11 đạo; bên đông nhất có 11 đạo, các đạo của hai bên to gần bằng nhau. Tỉ lệ kỵ
binh, cung nỏ lấy theo chỉ số của mỗi bên. Quân ta là ô vuông xanh, quân địch là ô tròn đỏ. Dưới mỗi đạo có hai
vạch: vạch trên là quân số còn lại (xanh, vàng rồi đỏ khi hao dần), vạch dưới là sĩ khí. Trên máy tính, góc mỗi
đạo còn ghi số quân.

## Địa hình

| Ô | Đi tốn | Ghi chú |
|---|---|---|
| Đồng bằng | 1 | Không có lợi gì thêm. |
| Rừng | 2 | Phòng ngự tốt, giấu được phục binh, kỵ binh đánh kém. |
| Đồi | 2 | Phòng ngự tốt, đánh từ trên xuống mạnh hơn, cung nỏ bắn xa thêm 1 ô, giấu được phục binh. |
| Đầm lầy | 2 (kỵ binh 3) | Đứng trong đầm dễ bị đánh. |
| Bến lội | 2 | Chỗ duy nhất qua được sông. Đứng giữa bến rất dễ bị đánh. |
| Sông, núi | không qua được | |

**Doanh trại** (hình lều cắm cờ ở giữa hàng cuối mỗi bên): chiếm được trại đối phương thì toàn quân bên ấy
mất 20 sĩ khí, nếu căn cứ của họ bỏ trống thì mất 35. Bên chiếm được thêm 10 sĩ khí.

## Những luật làm nên chiến thuật

- **Vùng khống chế:** đi vào ô kề quân địch thì phải dừng. Bộ binh đứng thành hàng sẽ chặn đường
  đến cung nỏ và tướng ở phía sau.
- **Đánh kẹp:** mỗi đạo quân của ta đứng kề mục tiêu (ngoài đạo đang đánh) cộng 12% sức đánh, nhân
  thêm theo độ "bao vây" của trận đồ. Hạc dực, nhạn hành, yển nguyệt kẹp rất mạnh.
- **Đánh sau lưng:** quân ta quay mặt lên, quân địch quay mặt xuống. Đánh từ phía sau lưng cộng 25%,
  trừ khi trận của bên bị đánh phòng ngự bốn mặt (phương trận, viên trận, bát trận).
- **Xung phong:** bộ binh, kỵ binh đi từ 2 ô trở lên rồi đánh thì mạnh hơn, càng mạnh nếu trận đồ
  có độ đột phá cao (phong thỉ, ngư lân).
- **Giữ hàng:** đạo quân có từ 2 đạo bạn đứng kề thì chịu đòn tốt hơn, theo độ phòng ngự của trận.
- **Đánh trả:** đòn cận chiến luôn bị đánh trả nếu bên bị đánh chưa vỡ. Cung nỏ bắn xa thì không.
- **Tan vỡ:** đạo quân còn dưới 30% quân hoặc sĩ khí dưới 15% thì tan vỡ, rời bàn cờ, làm các đạo
  bạn đứng kề mất thêm sĩ khí.
- **Mai phục:** với thế trận mai phục và cài răng lược, quân đặt trên rừng, đồi trong nửa bàn cờ của
  mình được giấu kín: đối phương không thấy, AI không nhắm tới. Phục binh lộ ra khi đánh, khi có
  quân địch đứng kề, hoặc khi ra khỏi chỗ ẩn. Đòn đầu tiên của phục binh mạnh hơn hẳn và làm mục
  tiêu mất thêm sĩ khí. Quân đi vào đúng ô có phục binh thì bị chặn lại.
- **Bối thủy:** bày ngay trước sông; hai đạo ở hai đầu hàng trước là kỳ binh ẩn, hợp để vòng lên
  chiếm doanh trại địch. Ở đất chết, quân bối thủy được cộng 30 sĩ khí.
- **Hệ số trận hình:** ngoài các luật trên, mỗi bên còn có một hệ số sức chiến đấu (0,5 đến 1,8) tính
  từ đặc tính trận đồ trong đúng thế trận ấy: bao vây cần đất trống và kỵ binh, đột phá cần sĩ khí,
  mai phục cần chỗ ẩn và thông thuộc địa hình, trận phức tạp đòi kỷ luật cao. Con số này hiện trong
  chiến báo khi xuất quân.

## Các màn chơi

Thứ tự từ dễ đến khó. Số liệu chỉ mang tính minh họa, lấy từ bộ AI binh pháp.

1. **Luyện binh trên đồng trống:** trận tập có mẹo từng bước. Thử chọn trận quân sư khuyên, đánh kẹp
   và đánh sau lưng.
2. **Như Nguyệt 1077:** địch phải lội qua bến. Phòng tuyến sông và cung nỏ sau bờ là thế mạnh. Giữ
   đủ 18 lượt là thắng.
3. **Bạch Đằng 1288:** khúc sông hẹp hai bên rừng. Giấu quân trong rừng, chờ địch vào gần rồi đổ ra.
4. **Mã Lăng:** hẻm núi giữa đêm, cung nỏ bắn kém đi. Dụ địch vào sâu rồi đánh hai phía.
5. **Cannae:** đồng bằng rộng. Lùi giữa, khép hai cánh kỵ binh vào sườn và sau lưng địch.
6. **Xích Bích:** địch đông gấp ba, trại đóng sát, trời khô gió lớn. Hỏa công thành thì địch mất một
   phần tư quân và nhiều sĩ khí; giữ bờ sông phần còn lại.
7. **Tỉnh Hình:** quân non, sau lưng là sông, địch giữ đất nhà (hết giờ thì địch thắng). Phải liều
   chết và dùng kỳ binh chiếm doanh trại địch đang bỏ trống.

**Trận tự chọn:** tự đặt hình đất (6 loại của thiên Địa Hình), loại đất (9 loại của thiên Cửu Địa),
thời tiết, sông, rừng, núi, đầm, đêm, và chỉ số hai đạo quân.

## Độ khó

- **Dễ:** tướng địch chọn trận theo xác suất nên đôi khi chọn trận chưa hay, và hay quên dùng mưu.
- **Thường:** tướng địch chọn trận điểm cao nhất mà nó biết.
- **Khó:** gián điệp địch luôn dò được trận của bạn, nên địch đổi sang trận khắc chế trước giờ đánh.

## AI tính thế nào

**Chọn trận đồ và mưu kế.** Bộ AI rút khoảng 40 đặc trưng số từ thế trận (tỉ lệ binh lực, sĩ khí hơn
kém, đất hẹp, có sông, tướng địch kiêu...). Mỗi trận đồ, mỗi mưu kế có một bộ trọng số:

    điểm = Σ trọng số × đặc trưng
         + điểm hợp với thế chiến lược
         + điểm khắc chế ngũ hành (nếu biết trận đối phương)

Ngũ hành tương khắc: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim. Tướng
địch nhìn thế trận từ phía nó (đổi ta thành địch, đổi loại đất cho đúng phía) rồi chấm như quân sư.

**Điều quân trên bàn cờ.** Mỗi đạo quân của AI xét mọi ô đi tới được và chấm điểm:

    điểm ô = a × lợi khi đánh + b × tiến gần địch + c × giữ vị trí
           + d × địa hình phòng ngự + e × đứng cạnh quân mình − f × nguy cơ bị đánh

| Thế | a | b | c | d | e | f |
|---|---|---|---|---|---|---|
| Tiến công | 3,0 | 1,0 | 0 | 0,5 | 0,4 | 1,0 |
| Quyết chiến | 3,5 | 1,2 | 0 | 0,3 | 0,4 | 0,5 |
| Phòng ngự | 3,0 | 0,2 | 0,8 | 1,0 | 0,6 | 1,2 |
| Dùng mưu | 3,0 | 0,3 | 0,6 | 1,0 | 0,6 | 1,2 |
| Tránh giao chiến lớn | 2,5 | 0,1 | 0,8 | 1,0 | 0,5 | 1,6 |

"Lợi khi đánh" là thiệt hại ước tính gây cho địch trừ thiệt hại bị đánh trả, cộng thêm nếu đòn ấy
làm địch tan vỡ hoặc đánh trúng tướng. "Nguy cơ" là tổng thiệt hại mà các đạo địch nhìn thấy có thể
gây ra ở ô ấy trong lượt sau. Cung nỏ sợ nguy cơ gấp rưỡi, tướng gấp đôi. Phục binh được cộng điểm
khi nằm im cho tới lúc địch đến gần 2 ô. Kỵ binh và phục binh được cộng điểm khi tiến về doanh trại
trống của đối phương. Bên xâm lược luôn đánh theo thế tiến công; bên phòng ngự mà không phải giữ đất
thì từ lượt 9 chuyển sang tiến công.

## Chơi ở đâu

- **Trên mạng:** khi trang GitHub Pages của kho được bật, trò chơi ở
  <https://giang3e-web.github.io/Game-of-war/>.
- **Trên máy:** tải kho về rồi mở `web/index.html` bằng trình duyệt, không cần cài gì.

## Dành cho người phát triển

- `web/js/du_lieu.js`: kho tri thức (trận đồ, mưu kế, trọng số, thế trận mẫu), sinh tự động từ kho
  Art-of-war bằng `python tools/lay_du_lieu.py --nguon ../Art-of-war`.
- `web/js/dong_co.js`: bộ chấm điểm viết lại bằng JavaScript, kết quả khớp bản Python (có kiểm thử).
- `web/js/tro_choi.js`: luật chơi, bản đồ, bày trận, giao chiến, AI điều quân. Không dùng DOM.
- `web/js/man_choi.js`: các màn chơi. `web/js/giao_dien.js`: giao diện.
- Kiểm thử: `npm install` rồi `npm test`. Xem cân bằng các màn: `npm run can-bang`.
