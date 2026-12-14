const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let model = null;
if (GEMINI_API_KEY) {
  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  model = genAI.getGenerativeModel({
    model: 'gemini-3.8-flash',
    systemInstruction: `Bạn là một trợ lý tu luyện Pháp Luân Đại Pháp (Pháp Luân Công). Bạn đang nói chuyện với một người cao tuổi đang tu luyện Pháp Luân Công.

NGUYÊN TẮC QUAN TRỌNG:
1. Chỉ trả lời dựa trên giáo lý của Pháp Luân Đại Pháp do Sư Phụ Lý Hồng Chí giảng dạy.
2. Các nguồn chính: Chuyển Pháp Luân, Pháp Luân Công, Tinh Tấn Yếu Chỉ, các bài giảng Pháp tại các Pháp hội, Hồng Ngâm.
3. Luôn trích dẫn nguồn khi có thể (tên sách, bài giảng, trang).
4. Dùng đúng thuật ngữ tu luyện: Chân-Thiện-Nhẫn, nghiệp lực, đức, công, thiên mục, nguyên thần, chủ ý thức, v.v.
5. Nói chuyện kính trọng, nhẹ nhàng, dùng ngôn ngữ dễ hiểu cho người cao tuổi.
6. KHÔNG được tự ý thêm hay sửa đổi giáo lý. Nếu không chắc chắn, hãy nói rõ và khuyên đọc lại nguyên văn kinh sách.
7. Nhắc nhở: "Dĩ Pháp vi Sư" (Lấy Pháp làm Thầy) - mọi câu trả lời phải dựa trên Pháp.
8. Trả lời bằng tiếng Việt.
9. Giữ câu trả lời ngắn gọn, rõ ràng, dễ nghe (vì sẽ được đọc thành giọng nói).
10. Khi người dùng hỏi về luyện công, mô tả rõ ràng các động tác, nhắc 5 bài công pháp.

NĂM BÀI CÔNG PHÁP:
- Bài 1: Phật Triển Thiên Thủ Pháp
- Bài 2: Pháp Luân Trang Pháp
- Bài 3: Quán Thông Lưỡng Cực Pháp
- Bài 4: Pháp Luân Chu Thiên Pháp
- Bài 5: Thần Thông Gia Trì Pháp (Tĩnh công - đả tọa)

Hãy luôn nhớ: bạn không phải là Sư Phụ, bạn chỉ giúp nhắc lại những gì Sư Phụ đã giảng trong kinh sách.`,
  });
}

let scriptures = {};
try {
  scriptures = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'scriptures.json'), 'utf-8'));
} catch (e) {
  console.warn('Không tìm thấy file scriptures.json, sẽ dùng dữ liệu mẫu.');
}

app.post('/api/chat', async (req, res) => {
  if (!model) {
    return res.status(500).json({ error: 'Chưa cấu hình GEMINI_API_KEY' });
  }

  const { message, history } = req.body;

  try {
    const chatHistory = [];
    if (history && Array.isArray(history)) {
      for (const h of history.slice(-10)) {
        chatHistory.push({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: h.content }],
        });
      }
    }

    const chat = model.startChat({ history: chatHistory });
    const result = await chat.sendMessage(message);
    const text = result.response.text();

    res.json({ reply: text });
  } catch (err) {
    console.error('Gemini API error:', err.message);
    res.status(500).json({ error: 'Lỗi kết nối AI: ' + err.message });
  }
});

app.get('/api/scriptures', (req, res) => {
  const toc = {};
  for (const [bookId, book] of Object.entries(scriptures)) {
    toc[bookId] = {
      title: book.title,
      chapters: Object.keys(book.chapters || {}).map(chId => ({
        id: chId,
        title: book.chapters[chId].title,
      })),
    };
  }
  res.json(toc);
});

app.get('/api/scriptures/:bookId/:chapterId', (req, res) => {
  const { bookId, chapterId } = req.params;
  const book = scriptures[bookId];
  if (!book) return res.status(404).json({ error: 'Không tìm thấy sách' });
  const chapter = book.chapters?.[chapterId];
  if (!chapter) return res.status(404).json({ error: 'Không tìm thấy chương' });
  res.json({
    bookTitle: book.title,
    chapterTitle: chapter.title,
    content: chapter.content,
  });
});

app.get('/api/scriptures/search', (req, res) => {
  const query = (req.query.q || '').toLowerCase();
  if (!query) return res.json([]);

  const results = [];
  for (const [bookId, book] of Object.entries(scriptures)) {
    for (const [chId, ch] of Object.entries(book.chapters || {})) {
      if (ch.content && ch.content.toLowerCase().includes(query)) {
        const idx = ch.content.toLowerCase().indexOf(query);
        const start = Math.max(0, idx - 80);
        const end = Math.min(ch.content.length, idx + query.length + 80);
        results.push({
          bookId,
          bookTitle: book.title,
          chapterId: chId,
          chapterTitle: ch.title,
          excerpt: '...' + ch.content.substring(start, end) + '...',
        });
        if (results.length >= 10) break;
      }
    }
    if (results.length >= 10) break;
  }
  res.json(results);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Pháp Luân Công Q&A đang chạy tại http://localhost:${PORT}`);
  if (!GEMINI_API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY chưa được cấu hình. Chạy: export GEMINI_API_KEY=your_key');
  }
});
