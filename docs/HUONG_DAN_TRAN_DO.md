# Hướng dẫn trận đồ

Tài liệu này được sinh tự động từ kho tri thức bằng `python tools/tao_huong_dan.py`.

Trong mỗi sơ đồ, quân ta màu xanh đứng bên trái, mặt hướng sang phải; quân địch màu đỏ bày phương trận bên phải. Ô viền đứt là quân mai phục hoặc kỳ binh. Mũi tên là hướng tiến của ta.

## Mục lục

- [Nhất tự trường xà trận](#truong_xa)
- [Phương trận](#phuong_tran)
- [Viên trận](#vien_tran)
- [Hạc dực trận (gọng kìm)](#hac_duc)
- [Nhạn hành trận](#nhan_hanh)
- [Phong thỉ trận (mũi tên)](#phong_thi)
- [Yển nguyệt trận (trăng khuyết)](#yen_nguyet)
- [Ngư lân trận (vảy cá)](#ngu_lan)
- [Bối thủy trận (dựa lưng vào sông)](#boi_thuy)
- [Bát trận đồ](#bat_tran)
- [Thế trận mai phục](#mai_phuc)
- [Thế trận cài răng lược](#rang_luoc)
- [Phòng tuyến sông](#phong_tuyen_song)

## AI chấm điểm một trận đồ thế nào

Điểm của mỗi trận đồ = tổng (trọng số × đặc trưng của thế trận) + điểm thưởng nếu hợp với thế chiến lược + điều chỉnh khắc chế ngũ hành nếu biết trận hình địch. Đặc trưng là các con số như tỉ lệ binh lực, sĩ khí hơn địch, độ trống trải của địa hình, có sông, có rừng... Trọng số dương nghĩa là đặc trưng đó càng lớn thì trận đồ càng hợp; trọng số âm là ngược lại. Trận đồ có điều kiện bắt buộc (ví dụ phải có sông) sẽ bị loại khi không đủ điều kiện. Cuối cùng các điểm được đổi thành "độ phù hợp" (tổng 100%) bằng hàm softmax.

Điểm thưởng theo thế chiến lược:

- **Tiến công:** Phong thỉ trận (mũi tên) (+0.3), Hạc dực trận (gọng kìm) (+0.3), Nhạn hành trận (+0.3), Bát trận đồ (+0.2)
- **Phòng ngự, chờ thời:** Phương trận (+0.3), Yển nguyệt trận (trăng khuyết) (+0.3), Phòng tuyến sông (+0.3), Thế trận mai phục (+0.2), Thế trận cài răng lược (+0.2)
- **Tránh giao chiến:** Thế trận cài răng lược (+0.4), Thế trận mai phục (+0.3)
- **Quyết chiến:** Bối thủy trận (dựa lưng vào sông) (+0.5), Phong thỉ trận (mũi tên) (+0.3)
- **Dùng mưu thoát thế:** Viên trận (+0.4), Thế trận mai phục (+0.2)

Lớp khắc chế ngũ hành (Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim) chỉ cộng hoặc trừ 0.4 điểm, mang tính trò chơi. Ý này lấy cảm hứng từ cách Kê Kinh phân gà văn, gà võ theo ngũ hành; không phải nguyên tắc binh pháp.

<a id="truong_xa"></a>
## Nhất tự trường xà trận

![Sơ đồ Nhất tự trường xà trận](tran_do/truong_xa.svg)

Đội hình dài như rắn: đánh đầu thì đuôi cứu, đánh đuôi thì đầu cứu, đánh giữa thì cả hai cùng cứu.

- **Khi nào dùng:** Đất trống, quân có kỷ luật, cần vừa hành quân vừa sẵn sàng đánh.
- **Điểm mạnh:** Linh hoạt, đầu đuôi cứu nhau, dễ chuyển sang đội hình khác.
- **Điểm yếu:** Hàng mỏng, dễ bị đánh thọc vào giữa; kém ở đất hẹp và khi bị vây.
- **Cách khắc chế:** Phong thỉ trận đánh thẳng vào giữa trước khi hai đầu kịp quay về cứu.
- **AI cộng điểm khi:** kỷ luật quân ta (+0.9), địa hình trống trải (+0.8), kỵ binh, lực lượng cơ động (+0.4)
- **AI trừ điểm khi:** bị vây (-0.6), đất hẹp, hiểm (-0.5)
- **Hành:** Mộc
- **Tích xưa:** Tôn Tử ví với rắn Suất Nhiên (thiên Cửu Địa); Tôn Tẫn nhắc trường xà trận (10 Đại Mưu Lược Gia).
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="phuong_tran"></a>
## Phương trận

![Sơ đồ Phương trận](tran_do/phuong_tran.svg)

Khối vuông dày, bốn mặt có hàng giáo; chắc chắn, chống kỵ binh tốt nhưng chậm.

- **Khi nào dùng:** Đất trống, đối phương mạnh về kỵ binh, quân ta kỷ luật tốt và cần giữ vững.
- **Điểm mạnh:** Chắc chắn, bốn mặt đều có hàng giáo, khó bị phá bằng xung kích.
- **Điểm yếu:** Chậm, khó đuổi địch; dồn đặc nên chịu thiệt trước cung nỏ và lửa.
- **Cách khắc chế:** Nhạn hành trận dùng cung nỏ bắn từ xa, hỏa công, hoặc vây lâu cho cạn lương.
- **AI cộng điểm khi:** kỷ luật quân ta (+1.0), địa hình trống trải (+0.4), ta ít quân hơn (+0.3)
- **AI trừ điểm khi:** kỵ binh hơn địch (-0.8), ta đông hơn hẳn (-0.3)
- **Hành:** Kim
- **Tích xưa:** Đội hình cơ bản trong các binh thư cổ; hợp khi pháp lệnh nghiêm.
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="vien_tran"></a>
## Viên trận

![Sơ đồ Viên trận](tran_do/vien_tran.svg)

Đội hình tròn, phòng ngự mọi hướng, dùng khi bị vây hoặc chưa rõ địch đến từ đâu.

- **Khi nào dùng:** Bị vây, chưa rõ địch đánh từ hướng nào, cần che chở chỉ huy hoặc lương thảo.
- **Điểm mạnh:** Phòng ngự đều mọi hướng, không có sườn hở.
- **Điểm yếu:** Thụ động, không phát huy được quân số, dễ bị vây chặt hơn.
- **Cách khắc chế:** Vây kín, dùng hỏa lực tầm xa, chờ quân trong vòng tròn hết sức.
- **AI cộng điểm khi:** bị vây (+1.4), ta ít quân hơn (+0.5), kỷ luật quân ta (+0.4)
- **AI trừ điểm khi:** ta đông hơn hẳn (-0.8), tình báo hơn địch (-0.5)
- **Hành:** Thổ
- **Tích xưa:** Hợp với đất vây (vi địa) trong thiên Cửu Địa.
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="hac_duc"></a>
## Hạc dực trận (gọng kìm)

![Sơ đồ Hạc dực trận (gọng kìm)](tran_do/hac_duc.svg)

Giữa mỏng lùi dần, hai cánh mạnh khép lại bao vây hai bên sườn địch.

- **Khi nào dùng:** Đất trống, có kỵ binh mạnh ở hai cánh, tướng giỏi, địch hăng hái dồn vào giữa.
- **Điểm mạnh:** Khép được vòng vây, có thể tiêu diệt cả đạo quân lớn hơn mình (Cannae).
- **Điểm yếu:** Giữa mỏng có thể vỡ trước khi hai cánh khép lại; cần phối hợp rất nhịp nhàng; vô dụng ở đất hẹp.
- **Cách khắc chế:** Phong thỉ trận phá nhanh trung tâm, giữ quân dự bị chặn hai cánh, hoặc kéo trận vào đất hẹp.
- **AI cộng điểm khi:** kỵ binh, lực lượng cơ động (+1.4), kỵ binh hơn địch (+1.2), địa hình trống trải (+1.0), kỷ luật quân ta (+0.8)
- **AI trừ điểm khi:** đất hẹp, hiểm (-1.5)
- **Hành:** Mộc
- **Tích xưa:** Hannibal ở Cannae (216 TCN) dùng khoảng 4 vạn quân bao vây hơn 8 vạn quân La Mã.
- **Nguồn:** 100 Nhà Quân Sự Có Ảnh Hưởng Nhất Lịch Sử Thế Giới (Michael Lee Lanning)

<a id="nhan_hanh"></a>
## Nhạn hành trận

![Sơ đồ Nhạn hành trận](tran_do/nhan_hanh.svg)

Hàng ngang rộng như đàn nhạn bay, phát huy cung nỏ và hỏa lực, dễ chuyển sang bao vây.

- **Khi nào dùng:** Đông quân hơn, nhiều cung nỏ, đất trống.
- **Điểm mạnh:** Mặt trận rộng, hỏa lực mạnh, dễ chuyển thành thế bao vây.
- **Điểm yếu:** Chiều sâu mỏng, dễ bị một mũi nhọn chọc thủng.
- **Cách khắc chế:** Phong thỉ trận hoặc ngư lân trận dồn sức vào một điểm.
- **AI cộng điểm khi:** cung nỏ, hỏa lực tầm xa (+1.0), ta đông hơn hẳn (+0.9), địa hình trống trải (+0.8)
- **AI trừ điểm khi:** đất hẹp, hiểm (-1.2), ta ít quân hơn (-0.8)
- **Hành:** Mộc
- **Tích xưa:** Đội hình hàng ngang cổ điển, hợp khi đông quân trên đất trống.
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="phong_thi"></a>
## Phong thỉ trận (mũi tên)

![Sơ đồ Phong thỉ trận (mũi tên)](tran_do/phong_thi.svg)

Dồn tinh binh thành mũi nhọn, đánh thọc vào một điểm để xé đội hình địch.

- **Khi nào dùng:** Sĩ khí cao, quân tinh, cần phá vỡ đội hình địch ở một điểm yếu.
- **Điểm mạnh:** Dồn sức vào một điểm, xé đội hình, làm địch rối loạn.
- **Điểm yếu:** Hai sườn hở; nếu không phá được thì mũi nhọn bị kẹp và kẹt lại.
- **Cách khắc chế:** Hạc dực hoặc yển nguyệt trận: lùi giữa, khép hai cánh vào sườn mũi nhọn.
- **AI cộng điểm khi:** sĩ khí hơn địch (+1.2), huấn luyện (+0.8), tướng giỏi hơn (+0.6), đất hẹp, hiểm (+0.3)
- **AI trừ điểm khi:** sĩ khí ta thấp (-1.2)
- **Hành:** Hỏa
- **Tích xưa:** Gần với tư tưởng lấy đoản binh thắng trường trận của Trần Quốc Tuấn.
- **Nguồn:** Nghệ thuật đánh giặc giữ nước của dân tộc Việt Nam

<a id="yen_nguyet"></a>
## Yển nguyệt trận (trăng khuyết)

![Sơ đồ Yển nguyệt trận (trăng khuyết)](tran_do/yen_nguyet.svg)

Hình trăng khuyết, hai đầu tựa vào sông núi, giữa lõm đón địch rồi khép lại.

- **Khi nào dùng:** Có núi hoặc sông làm chỗ dựa cho hai đầu, ta đứng phòng ngự đón địch.
- **Điểm mạnh:** Đón địch vào chỗ lõm rồi khép hai đầu lại, tận dụng địa hình.
- **Điểm yếu:** Phụ thuộc địa hình, ít cơ động, khó chuyển sang tiến công.
- **Cách khắc chế:** Không đánh vào giữa; vòng ra sau chỗ dựa hoặc dùng hỏa công.
- **AI cộng điểm khi:** chiếm chỗ cao (+0.8), kỷ luật quân ta (+0.6), đất hẹp, hiểm (+0.5), có sông (+0.4)
- **AI trừ điểm khi:** không có
- **Hành:** Thổ
- **Tích xưa:** Lợi dụng chỗ dựa tự nhiên như lời khuyên chiếm chỗ cao, tựa núi ở thiên Hành Quân.
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="ngu_lan"></a>
## Ngư lân trận (vảy cá)

![Sơ đồ Ngư lân trận (vảy cá)](tran_do/ngu_lan.svg)

Nhiều khối nhỏ xếp so le như vảy cá, có chiều sâu, đánh trên mặt trận hẹp.

- **Khi nào dùng:** Đất hẹp, quân có kỷ luật, cần đánh nhiều lớp và thay quân luân phiên.
- **Điểm mạnh:** Có chiều sâu, lớp sau thay lớp trước, bền sức ở mặt trận hẹp.
- **Điểm yếu:** Mặt trận hẹp nên ở đất trống dễ bị bao hai bên.
- **Cách khắc chế:** Kéo trận ra đất rộng rồi dùng hạc dực hoặc nhạn hành trận bao vây.
- **AI cộng điểm khi:** đất hẹp, hiểm (+1.0), kỷ luật quân ta (+0.7), huấn luyện (+0.4)
- **AI trừ điểm khi:** địa hình trống trải (-0.4)
- **Hành:** Thủy
- **Tích xưa:** Hợp với đất hẹp, đánh luân phiên từng lớp.
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="boi_thuy"></a>
## Bối thủy trận (dựa lưng vào sông)

![Sơ đồ Bối thủy trận (dựa lưng vào sông)](tran_do/boi_thuy.svg)

Cố ý bày quân sau lưng là sông, không có đường lui, buộc quân phải liều chết; kèm một cánh kỳ binh đánh tập hậu.

- **Khi nào dùng:** Đường cùng, quân non hoặc sĩ khí thấp cần được ép phải liều chết; tướng rất giỏi và có kỳ binh đánh tập hậu.
- **Điểm mạnh:** Quân không còn đường lui nên đánh hết sức; địch kiêu dễ khinh suất.
- **Điểm yếu:** Thua là mất hết, không rút được; chỉ thành công khi có kỳ binh phối hợp.
- **Cách khắc chế:** Đừng đánh vội vào quân đang liều chết; giữ chặt doanh trại, chừa lối thoát để quân ấy không liều mạng.
- **AI cộng điểm khi:** ở đất chết (+1.2), tướng giỏi hơn (+0.9), sĩ khí ta thấp (+0.6), tướng địch kiêu (+0.6)
- **AI trừ điểm khi:** ta đông hơn hẳn (-1.0)
- **Điều kiện bắt buộc:** phải có sông
- **Hành:** Thủy
- **Tích xưa:** Hàn Tín ở Tỉnh Hình: bày trận dựa lưng vào sông, đồng thời sai quân lẻn chiếm doanh trại địch.
- **Nguồn:** 12 Tướng Soái Trung Hoa (Huyền Cơ biên soạn)

<a id="bat_tran"></a>
## Bát trận đồ

![Sơ đồ Bát trận đồ](tran_do/bat_tran.svg)

Tám bộ phận xoay chuyển kỳ chính, lấy sau làm trước, đầu đuôi cứu nhau; mạnh nhưng đòi quân tinh luyện.

- **Khi nào dùng:** Quân tinh luyện, kỷ luật cao, tướng giỏi, cần thế trận vừa vững vừa biến hóa.
- **Điểm mạnh:** Kết hợp kỳ binh và chính binh, phòng ngự và phản công đều mạnh.
- **Điểm yếu:** Đòi hỏi huấn luyện và chỉ huy rất cao; quân non sẽ rối loạn.
- **Cách khắc chế:** Đánh nhanh trước khi kịp bày trận, gây rối loạn chỉ huy, dùng gián điệp.
- **AI cộng điểm khi:** kỷ luật quân ta (+1.1), huấn luyện (+0.9), tướng giỏi hơn (+0.8), tình báo hơn địch (+0.3)
- **AI trừ điểm khi:** không có
- **Hành:** Kim
- **Tích xưa:** Chú giải thiên Thế và Cửu Địa nhắc bát trận và phép kỳ chính.
- **Nguồn:** Tôn Tử Binh Pháp (Tôn Vũ, bản dịch Ngô Văn Triện, kèm chú giải Tào Công, Đỗ Mục...)

<a id="mai_phuc"></a>
## Thế trận mai phục

![Sơ đồ Thế trận mai phục](tran_do/mai_phuc.svg)

Giấu quân ở rừng núi, hẻm hẹp, bờ sông; dụ địch vào trận địa đã chuẩn bị rồi đánh từ nhiều phía.

- **Khi nào dùng:** Rừng núi, hẻm hẹp, bờ sông; ta thông thuộc địa hình; tướng địch kiêu hoặc đang đuổi gấp.
- **Điểm mạnh:** Bất ngờ, ít đánh được nhiều, đánh từ nhiều phía cùng lúc.
- **Điểm yếu:** Bị lộ thì bị diệt từng phần; cần tình báo tốt; vô dụng ở đất trống.
- **Cách khắc chế:** Trinh sát kỹ, không đuổi vào hẻm hẹp, hành quân chậm và có quân hộ sườn.
- **AI cộng điểm khi:** có chỗ ẩn quân (+1.6), thông thuộc địa hình (+1.0), sông có thủy triều (+0.8), tình báo hơn địch (+0.6)
- **AI trừ điểm khi:** địa hình trống trải (-0.8)
- **Hành:** Thủy
- **Tích xưa:** Bạch Đằng 1288: đóng cọc lòng sông, chờ thủy triều rút, mai phục hai bờ.
- **Nguồn:** Nghệ thuật đánh giặc giữ nước của dân tộc Việt Nam

<a id="rang_luoc"></a>
## Thế trận cài răng lược

![Sơ đồ Thế trận cài răng lược](tran_do/rang_luoc.svg)

Chia nhỏ lực lượng đan xen trong vùng địch, quân chủ lực, địa phương và dân cùng đánh, làm địch không có tiền tuyến rõ.

- **Khi nào dùng:** Đánh trên đất nhà, được dân ủng hộ, quân ít hơn địch nhiều.
- **Điểm mạnh:** Địch không có tiền tuyến rõ, bị hao mòn mọi nơi, khó dùng ưu thế quân số.
- **Điểm yếu:** Khó tạo trận quyết chiến nhanh; cần dân và chỉ huy phân tán tốt.
- **Cách khắc chế:** Rất khó khắc chế bằng quân sự đơn thuần; phải tách được quân khỏi dân, điều này thường thất bại.
- **AI cộng điểm khi:** lòng dân ủng hộ (+1.4), đánh trên đất nhà (+1.0), thông thuộc địa hình (+0.8), ta ít quân hơn (+0.5)
- **AI trừ điểm khi:** ta đông hơn hẳn (-0.6)
- **Hành:** Thủy
- **Tích xưa:** Thế trận chiến tranh nhân dân trong các cuộc kháng chiến 1945–1975.
- **Nguồn:** Nghệ thuật đánh giặc giữ nước của dân tộc Việt Nam

<a id="phong_tuyen_song"></a>
## Phòng tuyến sông

![Sơ đồ Phòng tuyến sông](tran_do/phong_tuyen_song.svg)

Dựa vào sông làm hào lớn, đắp lũy, cắm cọc chông bờ sông, giữ các bến vượt; khi địch mỏi thì phản công.

- **Khi nào dùng:** Có sông lớn chắn hướng tiến của địch, ta giữ nước, địch ở xa căn cứ.
- **Điểm mạnh:** Địch phải vượt sông dưới làn tên, mặt trận bị thu hẹp ở các bến.
- **Điểm yếu:** Tuyến dài nên dàn mỏng; một bến vỡ có thể làm cả tuyến lung lay.
- **Cách khắc chế:** Nghi binh vượt sông ở nhiều nơi, dùng thủy quân mạnh, hoặc vượt ở đoạn xa phòng tuyến.
- **AI cộng điểm khi:** có sông (+1.4), đánh trên đất nhà (+0.8), địch xa căn cứ (+0.5), ta ít quân hơn (+0.4)
- **AI trừ điểm khi:** không có
- **Điều kiện bắt buộc:** phải có sông
- **Hành:** Thổ
- **Tích xưa:** Phòng tuyến Như Nguyệt 1077 của Lý Thường Kiệt chặn quân Tống.
- **Nguồn:** Nghệ thuật đánh giặc giữ nước của dân tộc Việt Nam

## Cách đọc sơ đồ trận trên trang web

- Quân ta đứng bên trái, mặt hướng sang phải; quân địch đứng bên phải. Mũi tên vàng là hướng tiến của ta.
- Mỗi ô vuông là một khối quân. Ô càng to thì bên đó càng đông so với tổng quân hai bên.
- Ô viền đứt là quân giấu kín: mai phục, kỳ binh đánh tập hậu, hoặc lực lượng đan xen trong vùng địch.
- Dải xanh là sông (rộng hơn khi có thủy triều), vạch chéo trên sông là cọc. Vòng tròn xanh lá là rừng hoặc đầm lầy, tam giác xám là núi.
- Với Bối thủy trận, sông nằm ngay sau lưng quân ta; với các trận khác, sông nằm giữa hai bên.
- Ô chọn "Trận đồ của ta" phía trên sơ đồ đổi đội hình của ta; trận hình địch lấy từ mục "Trận hình địch" trong thẻ Quân địch.
- Sơ đồ chỉ minh họa hình dạng đội hình, không theo tỉ lệ thật của chiến trường.
