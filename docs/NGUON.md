# Nguồn tri thức

Toàn bộ nội dung trong `binh_phap_ai/knowledge/` là lời diễn giải ngắn của dự án,
không chép nguyên văn các bản dịch. Bảng dưới cho biết mỗi phần lấy ý từ sách nào.

| Phần trong mã | Ý rút ra | Sách |
|---|---|---|
| `NGU_SU`, `THAT_KE` | Năm việc (đạo, thiên, địa, tướng, pháp) và bảy câu so sánh trước khi đánh | Tôn Tử Binh Pháp, thiên Kế |
| `MUU_CONG_RULES`, mưu kế `phat_muu`, `phat_giao` | Gấp mười thì vây, gấp năm thì đánh, gấp đôi thì chia; không đánh mà thắng là giỏi nhất | Tôn Tử, thiên Mưu Công |
| `DIA_HINH` | Sáu hình đất: thông, vướng, chống, hẹp, hiểm, xa | Tôn Tử, thiên Địa Hình |
| `CUU_DIA`, mưu kế `tu_dia` | Chín loại đất và cách xử trí; đất chết thì đánh | Tôn Tử, thiên Cửu Địa |
| Trận `truong_xa`, `bat_tran` | Rắn Suất Nhiên đầu đuôi cứu nhau; phép kỳ chính | Tôn Tử (thiên Thế, Cửu Địa và chú giải); 10 Đại Mưu Lược Gia (Tôn Tẫn) |
| Mưu kế `hoa_cong`, `dung_gian` | Năm cách đánh lửa, điều kiện thời tiết; năm hạng gián | Tôn Tử, thiên Hỏa Công, Dụng Gián |
| Mưu kế `vay_nguy_cuu_trieu`, `giam_bep` | Đánh vào chỗ địch bỏ trống; giả yếu dụ tướng kiêu | 10 Đại Mưu Lược Gia Trung Quốc (Tôn Tẫn) |
| Trận `boi_thuy` | Bày trận dựa lưng vào sông, kèm kỳ binh chiếm trại địch | 12 Tướng Soái Trung Hoa (Hàn Tín) |
| Mưu kế `hoa_cong` (ví dụ) | Xích Bích | 12 Tướng Soái Trung Hoa (Chu Du) |
| Trận `hac_duc` | Bao vây hai cánh ở Cannae | 100 Nhà Quân Sự Có Ảnh Hưởng Nhất (Hannibal) |
| `DOCTRINES`, trận `mai_phuc`, `rang_luoc`, `phong_tuyen_song`, mưu kế `tien_phat`, `di_dat_dai_lao`, `vuon_khong`, `vay_thanh_diet_vien`, `doan_binh`, `danh_lau_dai`, `coc_bach_dang` | Lấy ít địch nhiều, lấy đoản binh thắng trường trận, tiên phát chế nhân, vườn không nhà trống, dĩ dật đãi lao, Như Nguyệt, Bạch Đằng, chiến tranh nhân dân | Nghệ thuật đánh giặc giữ nước của dân tộc Việt Nam |
| Mưu kế `khich_le`, học thuyết `si_khi` | Khích lệ tướng sĩ, rèn luyện, bỏ thói ham vui | Hịch Tướng Sĩ (Trần Quốc Tuấn) |
| `ELEMENT_COUNTERS` | Lớp khắc chế ngũ hành giữa các trận hình (chỉ để làm trò chơi thú vị hơn) | Cảm hứng từ cách Kê Kinh phân văn/võ và ngũ hành |

## Ghi chú về từng sách

- **Kê Kinh** của Tả quân Lê Văn Duyệt là sách về chọn và đá gà chọi (phân gà văn, gà võ,
  ngũ hành, vảy chân), không phải sách mưu kế quân sự. Dự án chỉ mượn ý "khắc chế theo
  ngũ hành" cho một lớp điều chỉnh nhỏ, có thể tắt bằng `counter_weight=0`.
- **Nữ Tướng Thời Trưng Vương** chủ yếu là truyện về các nữ tướng; ít nguyên tắc chiến thuật
  cụ thể nên chưa có mục riêng. Có thể bổ sung các thế trận mẫu từ sách này về sau.
- Bản **Tôn Ngô Binh Pháp** được gửi thực chất là Tôn Tử 13 thiên kèm chú giải của các nhà
  bình chú (Tào Công, Đỗ Mục, Trương Dự...), không có phần Ngô Tử riêng.
