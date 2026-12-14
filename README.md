# Pháp Luân Đại Pháp - Ứng Dụng Hỏi Đáp

Ứng dụng hỏi đáp bằng giọng nói về Pháp Luân Công, thiết kế cho người cao tuổi.

## Tính năng

- **Hỏi đáp bằng giọng nói**: Nhấn nút microphone, nói câu hỏi, nhận câu trả lời bằng giọng tiếng Việt
- **Đọc kinh văn**: Yêu cầu đọc bất kỳ phần nào của kinh văn bằng giọng nói
- **AI trả lời theo giáo lý**: Mọi câu trả lời đều dựa trên giáo lý Pháp Luân Đại Pháp
- **Giao diện thân thiện**: Chữ to, nút lớn, dễ sử dụng cho người cao tuổi
- **PWA**: Cài đặt trên màn hình điện thoại như app thường

## Cài đặt

### 1. Yêu cầu
- Node.js >= 18
- Anthropic API Key (lấy tại https://console.anthropic.com/)

### 2. Cài đặt

```bash
# Clone hoặc copy thư mục plc-app
cd plc-app

# Cài dependencies
npm install

# Cấu hình API key
export ANTHROPIC_API_KEY=sk-ant-api03-xxxxx

# Chạy server
npm start
```

### 3. Truy cập
- Mở trình duyệt Chrome trên điện thoại Android
- Truy cập `http://<IP-máy-chủ>:3000`
- Nhấn menu (3 chấm) → "Thêm vào màn hình chính" để cài như app

## Thêm kinh văn đầy đủ

File `data/scriptures.json` hiện chứa nội dung mẫu. Để thêm toàn văn:

1. Mở file `data/scriptures.json`
2. Thay nội dung mẫu `[Đây là nội dung mẫu...]` bằng toàn văn kinh sách
3. Mỗi đoạn văn cách nhau bằng 2 dấu xuống dòng (`\n\n`)
4. Restart server

### Cấu trúc file kinh văn:
```json
{
  "ten-sach": {
    "title": "Tên Sách",
    "author": "Lý Hồng Chí",
    "chapters": {
      "ten-chuong": {
        "title": "Tên Chương",
        "content": "Nội dung đầy đủ ở đây..."
      }
    }
  }
}
```

## Cách sử dụng

### Hỏi đáp
1. Nhấn nút microphone (vàng)
2. Nói câu hỏi, ví dụ:
   - "Thế nào là Chân Thiện Nhẫn?"
   - "Nghiệp lực là gì?"
   - "Làm sao để tu luyện tâm tính?"
3. Chờ AI trả lời bằng giọng nói

### Đọc kinh văn (bằng giọng nói)
1. Nhấn nút microphone
2. Nói: "Đọc Chuyển Pháp Luân bài giảng thứ nhất"
3. App sẽ mở và đọc kinh văn

### Đọc kinh văn (bằng tay)
1. Nhấn tab "Kinh Văn"
2. Chọn sách → Chọn chương
3. Nhấn nút "Đọc" ở góc phải trên

### Nút điều khiển
- **Nút tròn vàng**: Nhấn để nói
- **Nút vuông**: Dừng đọc
- **Nút mũi tên**: Nghe lại câu trả lời trước

## Deploy lên Internet

### Dùng ngrok (nhanh nhất)
```bash
# Cài ngrok: https://ngrok.com/download
ngrok http 3000
# → Copy link https://xxx.ngrok.io gửi cho bố
```

### Dùng Render.com (miễn phí)
1. Push code lên GitHub
2. Vào render.com → New Web Service
3. Chọn repo, thêm biến môi trường ANTHROPIC_API_KEY
4. Deploy

### Dùng Railway.app
1. Push code lên GitHub
2. Vào railway.app → New Project → Deploy from GitHub
3. Thêm biến ANTHROPIC_API_KEY
4. Deploy
