# Thuật toán

## 1. Đặc trưng (`features.py`)
Từ một `Situation`, hệ thống rút khoảng 40 đặc trưng số trong khoảng -1..1 hoặc 0..1, ví dụ:
`log_ratio` (log10 của tỉ lệ sức mạnh), `morale_adv`, `cover` (khả năng ẩn quân), `tidal`,
`enemy_arrogant`, `desperate` (đất chết)...

Sức mạnh hiệu dụng của một đạo quân = quân số × chất lượng, trong đó
chất lượng = 0.5 + 0.4·huấn luyện + 0.3·kỷ luật + 0.3·tài tướng.

## 2. Miếu toán (`temple_calculation`)
Bảy phép so sánh của thiên Kế, mỗi phép cho giá trị -1..1 (dương là ta hơn), nhân với trọng số
(lòng người 1.4, binh lực 1.3, tướng 1.2...). Tổng được chuẩn hóa rồi đưa qua hàm sigmoid
để ra xác suất thắng ước tính.

## 3. Thế chiến lược (`strategic_stance`)
- Chọn quy tắc Mưu Công theo tỉ lệ binh lực (gấp 10, 5, 2, ngang, ít hơn, kém xa).
- Ghép lời khuyên của hình đất (6 loại) và loại đất (9 loại).
- Đất chết luôn cho thế quyết chiến, đất vây cho thế dùng mưu.
- Học thuyết lấy ít địch nhiều: ít quân nhưng miếu toán ≥ 60% thì không bỏ chạy mà giữ thế phòng ngự chủ động.

## 4. Chấm điểm trận đồ và mưu kế
Với mỗi phương án i:

    điểm_i = Σ_k w_ik · f_k  +  thưởng_thế_chiến_lược  ±  khắc_chế_ngũ_hành

Phương án nào không đủ điều kiện cứng (`requires`, ví dụ bối thủy cần có sông) thì bị loại.
Điểm được chuẩn hóa bằng softmax (nhiệt độ 0.7) thành "độ phù hợp". Mỗi phần đóng góp
`w_ik · f_k` được giữ lại để giải thích vì sao phương án được chọn.

## 5. Mô phỏng (`simulation.py`)
Mô hình Lanchester chạy theo lượt, có giới hạn bề rộng mặt trận (đất hẹp thì ít người giáp
chiến cùng lúc, nên quân ít mà tinh có thể chống quân đông). Hệ số trận hình phụ thuộc đặc
tính của đội hình (tấn công, phòng ngự, bao vây, đột phá, cơ động, mai phục, đòi hỏi kỷ luật)
và điều kiện chiến trường. Mưu kế thành công theo xác suất và gây hiệu ứng (giảm quân,
giảm sĩ khí địch, tăng sức ta, làm địch hao mòn mỗi lượt). Bên nào sĩ khí dưới 0.15 hoặc
mất quá 60% quân thì tan vỡ.

## 6. Học trọng số (`learning.py`)
1. Sinh ngẫu nhiên nhiều thế trận.
2. Mô phỏng Monte Carlo để có tỉ lệ thắng của từng trận đồ.
3. Leo đồi ngẫu nhiên trên phần chênh của trọng số, giảm "độ hụt" = tỉ lệ thắng của trận đồ
   tốt nhất trừ tỉ lệ thắng của trận đồ được xếp đầu, có phạt L2 để không xa rời tri thức sách.
4. Đánh giá lại trên một tập thế trận kiểm tra riêng.

Trọng số học được lưu ra JSON và nạp lại bằng `--trong-so` (dòng lệnh) hoặc
`assess(s, formation_weights=...)` (Python).
