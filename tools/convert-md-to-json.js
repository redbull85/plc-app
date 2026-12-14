#!/usr/bin/env node
/**
 * Chuyển đổi các file .md trong data/md/ thành data/scriptures.json
 *
 * Mỗi file .md có cấu trúc:
 *   # Tên Sách
 *   **Tác giả:** Lý Hồng Chí
 *   ---
 *   ## Tên Chương 1
 *   Nội dung chương 1...
 *   ---
 *   ## Tên Chương 2
 *   Nội dung chương 2...
 *
 * Cách dùng: node tools/convert-md-to-json.js
 */

const fs = require('fs');
const path = require('path');

const mdDir = path.join(__dirname, '..', 'data', 'md');
const outputPath = path.join(__dirname, '..', 'data', 'scriptures.json');

if (!fs.existsSync(mdDir)) {
  console.error('❌ Thư mục data/md/ không tồn tại.');
  console.log('Hãy tạo thư mục data/md/ và đặt các file .md vào đó.');
  process.exit(1);
}

const files = fs.readdirSync(mdDir).filter(f => f.endsWith('.md'));
if (files.length === 0) {
  console.error('❌ Không tìm thấy file .md nào trong data/md/');
  process.exit(1);
}

console.log(`Tìm thấy ${files.length} file .md\n`);

const scriptures = {};

for (const file of files) {
  const bookId = file.replace('.md', '');
  const content = fs.readFileSync(path.join(mdDir, file), 'utf-8');

  // Parse markdown
  const lines = content.split('\n');
  let title = bookId;
  let author = 'Lý Hồng Chí';
  const chapters = {};
  let currentChapter = null;
  let currentContent = [];

  for (const line of lines) {
    // Book title
    if (line.startsWith('# ') && !line.startsWith('## ')) {
      title = line.replace('# ', '').trim();
      continue;
    }

    // Author
    const authorMatch = line.match(/\*\*Tác giả:\*\*\s*(.+)/);
    if (authorMatch) {
      author = authorMatch[1].trim();
      continue;
    }

    // Chapter heading
    if (line.startsWith('## ')) {
      // Save previous chapter
      if (currentChapter) {
        chapters[currentChapter.id] = {
          title: currentChapter.title,
          content: currentContent.join('\n').trim(),
        };
      }

      const chTitle = line.replace('## ', '').trim();
      const chId = chTitle
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .substring(0, 50);

      currentChapter = { id: chId || `chuong-${Object.keys(chapters).length + 1}`, title: chTitle };
      currentContent = [];
      continue;
    }

    // Skip separators
    if (line.trim() === '---') continue;

    // Accumulate content
    if (currentChapter) {
      currentContent.push(line);
    }
  }

  // Save last chapter
  if (currentChapter) {
    chapters[currentChapter.id] = {
      title: currentChapter.title,
      content: currentContent.join('\n').trim(),
    };
  }

  if (Object.keys(chapters).length > 0) {
    scriptures[bookId] = { title, author, chapters };
    console.log(`✅ ${title}: ${Object.keys(chapters).length} chương`);
  } else {
    // If no ## headings, treat the whole file as one chapter
    const fullContent = content
      .replace(/^#[^#].*\n/m, '')
      .replace(/\*\*Tác giả:\*\*.*/m, '')
      .replace(/---/g, '')
      .trim();

    if (fullContent.length > 100) {
      scriptures[bookId] = {
        title,
        author,
        chapters: {
          'noi-dung': { title, content: fullContent },
        },
      };
      console.log(`✅ ${title}: 1 phần (không có chương)`);
    } else {
      console.log(`⚠️  ${file}: Không có nội dung`);
    }
  }
}

// Merge with existing if any
let existing = {};
if (fs.existsSync(outputPath)) {
  try {
    existing = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));
    console.log(`\nĐã có ${Object.keys(existing).length} sách trong scriptures.json`);
  } catch (e) {}
}

const merged = { ...existing, ...scriptures };
fs.writeFileSync(outputPath, JSON.stringify(merged, null, 2), 'utf-8');

console.log(`\n════════════════════════════════════════════`);
console.log(`📁 Đã lưu: ${outputPath}`);
console.log(`📚 Tổng cộng: ${Object.keys(merged).length} quyển sách`);

let totalChapters = 0;
for (const book of Object.values(merged)) {
  totalChapters += Object.keys(book.chapters || {}).length;
}
console.log(`📄 Tổng số chương: ${totalChapters}`);
console.log(`════════════════════════════════════════════`);
