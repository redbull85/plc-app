const express = require('express');
const path = require('node:path');
const scriptures = require('./data/scriptures.json');
const chat = require('./api/chat');

const app = express();
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.post('/api/chat', chat);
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
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY chưa được cấu hình. Chạy: export GEMINI_API_KEY=your_key');
  }
});
