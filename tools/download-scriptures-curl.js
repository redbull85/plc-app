#!/usr/bin/env node
/**
 * Tải toàn bộ kinh văn Pháp Luân Đại Pháp tiếng Việt
 * Dùng curl (tương thích proxy)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function curlFetch(url) {
  try {
    const result = execSync(
      `curl -sL --max-time 30 "${url}"`,
      { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 }
    );
    return result;
  } catch (e) {
    return null;
  }
}

function htmlToText(html) {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n)))
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractLinks(html, baseUrl) {
  const links = [];
  const regex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    const text = htmlToText(match[2]).trim();
    if (href.endsWith('.html') && href !== 'index.html' && !href.startsWith('http') && !href.startsWith('#')) {
      const fullUrl = baseUrl + href;
      links.push({
        url: fullUrl,
        title: text || href.replace('.html', ''),
        id: href.replace('.html', '').replace(/[^a-zA-Z0-9_-]/g, '-'),
      });
    }
  }
  return links;
}

function extractMainContent(html) {
  let content = html;
  content = content.replace(/<nav[\s\S]*?<\/nav>/gi, '');
  content = content.replace(/<header[\s\S]*?<\/header>/gi, '');
  content = content.replace(/<footer[\s\S]*?<\/footer>/gi, '');
  const bodyMatch = content.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (bodyMatch) content = bodyMatch[1];
  return htmlToText(content);
}

const BOOKS = [
  // SÁCH CHÍNH
  { id: 'chuyen-phap-luan', title: 'Chuyển Pháp Luân', base: 'https://vn.falundafa.org/book/zfl_2024_html/' },
  { id: 'phap-luan-cong', title: 'Pháp Luân Công', base: 'https://vn.falundafa.org/book/flg_html/' },
  { id: 'chuyen-phap-luan-2', title: 'Chuyển Pháp Luân (Quyển II)', base: 'https://vi.falundafa.org/book/zfl2_hv_html/' },
  { id: 'dai-vien-man-phap', title: 'Đại Viên Mãn Pháp', base: 'https://vi.falundafa.org/book/dymf_html/' },
  { id: 'nghia-giai', title: 'Pháp Luân Đại Pháp Nghĩa Giải', base: 'https://vi.falundafa.org/book/nghia_giai_html/' },
  // TINH TẤN YẾU CHỈ
  { id: 'tinh-tan-yeu-chi', title: 'Tinh Tấn Yếu Chỉ', base: 'https://vi.falundafa.org/book/jjyz_html/' },
  { id: 'tinh-tan-yeu-chi-2', title: 'Tinh Tấn Yếu Chỉ II', base: 'https://vi.falundafa.org/book/jjyz2_html/' },
  { id: 'tinh-tan-yeu-chi-3', title: 'Tinh Tấn Yếu Chỉ III', base: 'https://vi.falundafa.org/book/jjyz3_html/' },
  // HỒNG NGÂM
  { id: 'hong-ngam', title: 'Hồng Ngâm', base: 'https://vi.falundafa.org/book/hongyin_html/' },
  { id: 'hong-ngam-2', title: 'Hồng Ngâm II', base: 'https://vi.falundafa.org/book/hongyin2_html/' },
  { id: 'hong-ngam-3', title: 'Hồng Ngâm III', base: 'https://vi.falundafa.org/book/hongyin3_html/' },
  { id: 'hong-ngam-4', title: 'Hồng Ngâm IV', base: 'https://vi.falundafa.org/book/hongyin4_html/' },
  // GIẢNG PHÁP TẠI CÁC NƠI
  { id: 'giang-phap-1', title: 'Giảng Pháp tại các nơi I', base: 'https://vi.falundafa.org/book/gpcn1_html/' },
  { id: 'giang-phap-2', title: 'Giảng Pháp tại các nơi II', base: 'https://vi.falundafa.org/book/gpcn2_html/' },
  { id: 'giang-phap-3', title: 'Giảng Pháp tại các nơi III', base: 'https://vi.falundafa.org/book/gpcn3_html/' },
  { id: 'giang-phap-4', title: 'Giảng Pháp tại các nơi IV', base: 'https://vi.falundafa.org/book/gpcn4_html/' },
  { id: 'giang-phap-5', title: 'Giảng Pháp tại các nơi V', base: 'https://vi.falundafa.org/book/gpcn5_html/' },
  { id: 'giang-phap-6', title: 'Giảng Pháp tại các nơi VI', base: 'https://vi.falundafa.org/book/gpcn6_html/' },
  { id: 'giang-phap-7', title: 'Giảng Pháp tại các nơi VII', base: 'https://vi.falundafa.org/book/gpcn7_html/' },
  { id: 'giang-phap-8', title: 'Giảng Pháp tại các nơi VIII', base: 'https://vi.falundafa.org/book/gpcn8_html/' },
  { id: 'giang-phap-9', title: 'Giảng Pháp tại các nơi IX', base: 'https://vi.falundafa.org/book/gpcn9_html/' },
  { id: 'giang-phap-10', title: 'Giảng Pháp tại các nơi X', base: 'https://vi.falundafa.org/book/gpcn10_html/' },
  { id: 'giang-phap-11', title: 'Giảng Pháp tại các nơi XI', base: 'https://vi.falundafa.org/book/gpcn11_html/' },
  // KHÁC
  { id: 'dao-hang', title: 'Đạo Hàng', base: 'https://vi.falundafa.org/book/daohang_html/' },
];

console.log('═══════════════════════════════════════════════════');
console.log('  TẢI KINH VĂN PHÁP LUÂN ĐẠI PHÁP (curl)');
console.log('═══════════════════════════════════════════════════\n');

const scriptures = {};
let success = 0;
let failed = 0;

for (const book of BOOKS) {
  console.log(`\n📖 ${book.title}...`);

  const indexUrl = book.base + 'index.html';
  const indexHtml = curlFetch(indexUrl);

  if (!indexHtml) {
    console.log(`  ❌ Không tải được mục lục`);
    failed++;
    continue;
  }

  const links = extractLinks(indexHtml, book.base);

  if (links.length === 0) {
    // Possibly single-page book
    const content = extractMainContent(indexHtml);
    if (content.length > 200) {
      scriptures[book.id] = {
        title: book.title,
        author: 'Lý Hồng Chí',
        chapters: { 'noi-dung': { title: book.title, content } },
      };
      success++;
      console.log(`  ✅ Trang đơn (${content.length} ký tự)`);
    } else {
      console.log(`  ❌ Không tìm thấy nội dung`);
      failed++;
    }
    continue;
  }

  console.log(`  ${links.length} chương/bài`);
  const chapters = {};

  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    process.stdout.write(`  [${i + 1}/${links.length}] ${link.title.substring(0, 40)}...`);

    const html = curlFetch(link.url);
    if (!html) {
      console.log(' ❌');
      continue;
    }

    const content = extractMainContent(html);
    if (content.length > 50) {
      chapters[link.id] = { title: link.title, content };
      console.log(` ✅ (${content.length})`);
    } else {
      console.log(' ⚠️ quá ngắn');
    }
  }

  if (Object.keys(chapters).length > 0) {
    scriptures[book.id] = { title: book.title, author: 'Lý Hồng Chí', chapters };
    success++;
    console.log(`  ✅ Hoàn tất: ${Object.keys(chapters).length} chương`);
  } else {
    failed++;
    console.log(`  ❌ Không có nội dung`);
  }
}

// Save JSON
const outputPath = path.join(__dirname, '..', 'data', 'scriptures.json');
fs.writeFileSync(outputPath, JSON.stringify(scriptures, null, 2), 'utf-8');

// Save individual MD files
const mdDir = path.join(__dirname, '..', 'data', 'md');
fs.mkdirSync(mdDir, { recursive: true });

for (const [bookId, book] of Object.entries(scriptures)) {
  let md = `# ${book.title}\n\n**Tác giả:** ${book.author}\n\n---\n\n`;
  for (const [, chapter] of Object.entries(book.chapters)) {
    md += `## ${chapter.title}\n\n${chapter.content}\n\n---\n\n`;
  }
  fs.writeFileSync(path.join(mdDir, `${bookId}.md`), md, 'utf-8');
}

console.log('\n═══════════════════════════════════════════════════');
console.log(`  ✅ Thành công: ${success}/${BOOKS.length} quyển`);
console.log(`  ❌ Thất bại: ${failed}/${BOOKS.length} quyển`);
console.log(`  📁 JSON: ${outputPath}`);
console.log(`  📁 MD: ${mdDir}/`);

let totalChapters = 0;
let totalChars = 0;
for (const book of Object.values(scriptures)) {
  for (const ch of Object.values(book.chapters)) {
    totalChapters++;
    totalChars += ch.content.length;
  }
}
console.log(`  📄 Tổng: ${totalChapters} chương, ${(totalChars / 1024).toFixed(0)} KB nội dung`);
console.log('═══════════════════════════════════════════════════');
