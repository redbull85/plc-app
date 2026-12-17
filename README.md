# Pháp Luân Đại Pháp - Ứng Dụng Hỏi Đáp

Ứng dụng hỏi đáp bằng giọng nói về Pháp Luân Công, thiết kế cho người cao tuổi.

## Deploy nhanh (1 nút bấm)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/redbull85/plc-app)

> Sau khi bấm nút trên, đăng nhập Render bằng GitHub, nhập `GEMINI_API_KEY` (lấy miễn phí tại [aistudio.google.com/apikey](https://aistudio.google.com/apikey)), bấm **Deploy**.

## Tính năng

- **Hỏi đáp bằng giọng nói** - Nhấn microphone, nói câu hỏi, nhận câu trả lời bằng giọng tiếng Việt
- **Đọc kinh văn** - Yêu cầu đọc bất kỳ phần nào trong 46 quyển kinh văn
- **AI trả lời theo giáo lý** - Dựa trên giáo lý Pháp Luân Đại Pháp (Google Gemini API - miễn phí)
- **Giao diện thân thiện** - Chữ to, nút lớn, màu vàng kim, dễ dùng cho người cao tuổi
- **PWA** - Cài đặt trên Android như app thường

## Kinh văn có sẵn (46 quyển)

- Chuyển Pháp Luân (11 chương)
- Pháp Luân Công
- Đại Viên Mãn Pháp
- Tinh Tấn Yếu Chỉ I, II, III
- Đạo Hàng
- Chuyển Pháp Luân Pháp Giải
- Pháp Luân Đại Pháp Nghĩa Giải
- Giảng Pháp tại các nơi I-XI
- Giảng Pháp tại Sydney, Mỹ Quốc
- 17 bài giảng Pháp riêng lẻ (1996-2006)
- Hồng Ngâm I-VI

## Cài đặt local

```bash
git clone https://github.com/redbull85/plc-app.git
cd plc-app
npm install
export GEMINI_API_KEY=your_key_here
npm start
```

Mở http://localhost:3000 trên Chrome.

## Cách sử dụng

### Hỏi đáp
1. Nhấn nút microphone (vàng)
2. Nói câu hỏi: "Thế nào là Chân Thiện Nhẫn?", "Nghiệp lực là gì?"
3. Chờ AI trả lời bằng giọng nói

### Đọc kinh văn bằng giọng nói
1. Nhấn nút microphone
2. Nói: "Đọc Chuyển Pháp Luân bài giảng thứ nhất"
3. App sẽ mở và đọc kinh văn

### Đọc kinh văn bằng tay
1. Nhấn tab "Kinh Văn"
2. Chọn sách → Chọn chương
3. Nhấn nút "Đọc" ở góc phải

### Nút điều khiển
- **Nút tròn vàng** - Nhấn để nói
- **Nút vuông** - Dừng đọc
- **Nút mũi tên** - Nghe lại câu trả lời trước

## Deploy

### Render.com (khuyên dùng, miễn phí)
Bấm nút "Deploy to Render" ở trên, hoặc:
1. Vào [render.com](https://render.com) → New Web Service
2. Connect repo `redbull85/plc-app`
3. Thêm biến `GEMINI_API_KEY`
4. Deploy

### Railway.app
1. Vào [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Chọn repo, thêm biến `GEMINI_API_KEY`
3. Deploy

### Docker
```bash
docker build -t plc-app .
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key plc-app
```

## Cài trên điện thoại Android
1. Mở link app trên Chrome
2. Nhấn menu (⋮) → "Thêm vào màn hình chính"
3. App sẽ xuất hiện trên màn hình như app thường

### Vercel Hobby

Import kho mã vào Vercel và dùng cấu hình trong `vercel.json`. Thêm biến môi trường `GEMINI_API_KEY` trong phần cài đặt dự án để bật hỏi đáp. Có thể đặt `GEMINI_MODEL` để chọn model khác. Mặc định app dùng `gemini-3.5-flash-lite` với mức suy luận tối thiểu và gửi dần câu trả lời.

Quá trình build tạo danh mục và các tệp chương trong `public/library`. Vercel phục vụ chúng cùng giao diện dưới dạng tệp tĩnh. Chức năng hỏi đáp dùng `/api/chat`. Kinh văn vẫn mở và đọc được bằng bộ giọng chạy trên thiết bị khi chưa cài khóa Gemini.

Thử trên Chrome Android bằng hai câu: “Đọc Chuyển Pháp Luân bài giảng thứ hai” và “Thế nào là Chân Thiện Nhẫn?”. Kiểm tra nút Tạm dừng và Đọc tiếp trong trang kinh văn. Khi đổi sang tên miền Vercel, mở link mới rồi thêm lại biểu tượng app trên màn hình chính nếu bố đang dùng PWA.


### Giọng đọc Kinh văn

Bộ giọng Piper tạo âm thanh tiếng Việt trên thiết bị. Lần đầu cần kết nối mạng để tải mô hình và bộ xử lý. Văn bản Kinh văn không được gửi đến dịch vụ chuyển văn bản thành giọng nói.

Giọng [vi_VN-vais1000-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/vi/vi_VN/vais1000/medium/MODEL_CARD) sử dụng bộ dữ liệu VAIS 1000 theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ứng dụng dùng [Piper TTS Web](https://github.com/Mintplex-Labs/piper-tts-web) để chạy mô hình trong trình duyệt.
