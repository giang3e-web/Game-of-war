"""Hướng dẫn dùng từng trận đồ: khi nào dùng, mạnh, yếu, cách khắc chế."""

GUIDE = {
    "truong_xa": {
        "when": "Đất trống, quân có kỷ luật, cần vừa hành quân vừa sẵn sàng đánh.",
        "strengths": "Linh hoạt, đầu đuôi cứu nhau, dễ chuyển sang đội hình khác.",
        "weaknesses": "Hàng mỏng, dễ bị đánh thọc vào giữa; kém ở đất hẹp và khi bị vây.",
        "counters": "Phong thỉ trận đánh thẳng vào giữa trước khi hai đầu kịp quay về cứu.",
    },
    "phuong_tran": {
        "when": "Đất trống, đối phương mạnh về kỵ binh, quân ta kỷ luật tốt và cần giữ vững.",
        "strengths": "Chắc chắn, bốn mặt đều có hàng giáo, khó bị phá bằng xung kích.",
        "weaknesses": "Chậm, khó đuổi địch; dồn đặc nên chịu thiệt trước cung nỏ và lửa.",
        "counters": "Nhạn hành trận dùng cung nỏ bắn từ xa, hỏa công, hoặc vây lâu cho cạn lương.",
    },
    "vien_tran": {
        "when": "Bị vây, chưa rõ địch đánh từ hướng nào, cần che chở chỉ huy hoặc lương thảo.",
        "strengths": "Phòng ngự đều mọi hướng, không có sườn hở.",
        "weaknesses": "Thụ động, không phát huy được quân số, dễ bị vây chặt hơn.",
        "counters": "Vây kín, dùng hỏa lực tầm xa, chờ quân trong vòng tròn hết sức.",
    },
    "hac_duc": {
        "when": "Đất trống, có kỵ binh mạnh ở hai cánh, tướng giỏi, địch hăng hái dồn vào giữa.",
        "strengths": "Khép được vòng vây, có thể tiêu diệt cả đạo quân lớn hơn mình (Cannae).",
        "weaknesses": "Giữa mỏng có thể vỡ trước khi hai cánh khép lại; cần phối hợp rất nhịp nhàng; vô dụng ở đất hẹp.",
        "counters": "Phong thỉ trận phá nhanh trung tâm, giữ quân dự bị chặn hai cánh, hoặc kéo trận vào đất hẹp.",
    },
    "nhan_hanh": {
        "when": "Đông quân hơn, nhiều cung nỏ, đất trống.",
        "strengths": "Mặt trận rộng, hỏa lực mạnh, dễ chuyển thành thế bao vây.",
        "weaknesses": "Chiều sâu mỏng, dễ bị một mũi nhọn chọc thủng.",
        "counters": "Phong thỉ trận hoặc ngư lân trận dồn sức vào một điểm.",
    },
    "phong_thi": {
        "when": "Sĩ khí cao, quân tinh, cần phá vỡ đội hình địch ở một điểm yếu.",
        "strengths": "Dồn sức vào một điểm, xé đội hình, làm địch rối loạn.",
        "weaknesses": "Hai sườn hở; nếu không phá được thì mũi nhọn bị kẹp và kẹt lại.",
        "counters": "Hạc dực hoặc yển nguyệt trận: lùi giữa, khép hai cánh vào sườn mũi nhọn.",
    },
    "yen_nguyet": {
        "when": "Có núi hoặc sông làm chỗ dựa cho hai đầu, ta đứng phòng ngự đón địch.",
        "strengths": "Đón địch vào chỗ lõm rồi khép hai đầu lại, tận dụng địa hình.",
        "weaknesses": "Phụ thuộc địa hình, ít cơ động, khó chuyển sang tiến công.",
        "counters": "Không đánh vào giữa; vòng ra sau chỗ dựa hoặc dùng hỏa công.",
    },
    "ngu_lan": {
        "when": "Đất hẹp, quân có kỷ luật, cần đánh nhiều lớp và thay quân luân phiên.",
        "strengths": "Có chiều sâu, lớp sau thay lớp trước, bền sức ở mặt trận hẹp.",
        "weaknesses": "Mặt trận hẹp nên ở đất trống dễ bị bao hai bên.",
        "counters": "Kéo trận ra đất rộng rồi dùng hạc dực hoặc nhạn hành trận bao vây.",
    },
    "boi_thuy": {
        "when": "Đường cùng, quân non hoặc sĩ khí thấp cần được ép phải liều chết; tướng rất giỏi và có kỳ binh đánh tập hậu.",
        "strengths": "Quân không còn đường lui nên đánh hết sức; địch kiêu dễ khinh suất.",
        "weaknesses": "Thua là mất hết, không rút được; chỉ thành công khi có kỳ binh phối hợp.",
        "counters": "Đừng đánh vội vào quân đang liều chết; giữ chặt doanh trại, chừa lối thoát để quân ấy không liều mạng.",
    },
    "bat_tran": {
        "when": "Quân tinh luyện, kỷ luật cao, tướng giỏi, cần thế trận vừa vững vừa biến hóa.",
        "strengths": "Kết hợp kỳ binh và chính binh, phòng ngự và phản công đều mạnh.",
        "weaknesses": "Đòi hỏi huấn luyện và chỉ huy rất cao; quân non sẽ rối loạn.",
        "counters": "Đánh nhanh trước khi kịp bày trận, gây rối loạn chỉ huy, dùng gián điệp.",
    },
    "mai_phuc": {
        "when": "Rừng núi, hẻm hẹp, bờ sông; ta thông thuộc địa hình; tướng địch kiêu hoặc đang đuổi gấp.",
        "strengths": "Bất ngờ, ít đánh được nhiều, đánh từ nhiều phía cùng lúc.",
        "weaknesses": "Bị lộ thì bị diệt từng phần; cần tình báo tốt; vô dụng ở đất trống.",
        "counters": "Trinh sát kỹ, không đuổi vào hẻm hẹp, hành quân chậm và có quân hộ sườn.",
    },
    "rang_luoc": {
        "when": "Đánh trên đất nhà, được dân ủng hộ, quân ít hơn địch nhiều.",
        "strengths": "Địch không có tiền tuyến rõ, bị hao mòn mọi nơi, khó dùng ưu thế quân số.",
        "weaknesses": "Khó tạo trận quyết chiến nhanh; cần dân và chỉ huy phân tán tốt.",
        "counters": "Rất khó khắc chế bằng quân sự đơn thuần; phải tách được quân khỏi dân, điều này thường thất bại.",
    },
    "phong_tuyen_song": {
        "when": "Có sông lớn chắn hướng tiến của địch, ta giữ nước, địch ở xa căn cứ.",
        "strengths": "Địch phải vượt sông dưới làn tên, mặt trận bị thu hẹp ở các bến.",
        "weaknesses": "Tuyến dài nên dàn mỏng; một bến vỡ có thể làm cả tuyến lung lay.",
        "counters": "Nghi binh vượt sông ở nhiều nơi, dùng thủy quân mạnh, hoặc vượt ở đoạn xa phòng tuyến.",
    },
}
