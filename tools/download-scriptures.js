#!/usr/bin/env node
/**
 * Script tải toàn bộ kinh văn Pháp Luân Đại Pháp tiếng Việt
 * từ trang chính thức và chuyển thành scriptures.json
 *
 * Cách dùng:
 *   node tools/download-scriptures.js
 *
 * Yêu cầu: Node.js >= 18 (dùng built-in fetch)
 */

const fs = require('fs');
const path = require('path');

const SOURCES = {
  // ===== SÁCH CHÍNH =====
  'chuyen-phap-luan': {
    title: 'Chuyển Pháp Luân',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vn.falundafa.org/book/zfl_2024_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vn.falundafa.org/book/zfl_2024_html/',
  },
  'phap-luan-cong': {
    title: 'Pháp Luân Công',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/flg_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/flg_html/',
    fallbackUrl: 'https://vn.falundafa.org/book/flg_html/index.html',
  },
  'chuyen-phap-luan-2': {
    title: 'Chuyển Pháp Luân (Quyển II)',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/zfl2_hv_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/zfl2_hv_html/',
  },
  'chuyen-phap-luan-phap-giai': {
    title: 'Chuyển Pháp Luân Pháp Giải',
    author: 'Lý Hồng Chí',
    pdfUrl: 'https://vn.falundafa.org/book/phap_giai_2025.pdf',
    type: 'pdf',
  },
  'dai-vien-man-phap': {
    title: 'Đại Viên Mãn Pháp',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/dymf_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/dymf_html/',
  },
  'phap-luan-dai-phap-nghia-giai': {
    title: 'Pháp Luân Đại Pháp Nghĩa Giải',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/nghia_giai_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/nghia_giai_html/',
  },

  // ===== TINH TẤN YẾU CHỈ =====
  'tinh-tan-yeu-chi': {
    title: 'Tinh Tấn Yếu Chỉ',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/jjyz_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/jjyz_html/',
  },
  'tinh-tan-yeu-chi-2': {
    title: 'Tinh Tấn Yếu Chỉ II',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/jjyz2_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/jjyz2_html/',
  },
  'tinh-tan-yeu-chi-3': {
    title: 'Tinh Tấn Yếu Chỉ III',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/jjyz3_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/jjyz3_html/',
  },

  // ===== HỒNG NGÂM =====
  'hong-ngam': {
    title: 'Hồng Ngâm',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/hongyin_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/hongyin_html/',
  },
  'hong-ngam-2': {
    title: 'Hồng Ngâm II',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/hongyin2_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/hongyin2_html/',
  },
  'hong-ngam-3': {
    title: 'Hồng Ngâm III',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/hongyin3_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/hongyin3_html/',
  },
  'hong-ngam-4': {
    title: 'Hồng Ngâm IV',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/hongyin4_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/hongyin4_html/',
  },

  // ===== GIẢNG PHÁP TẠI CÁC NƠI =====
  'giang-phap-1': {
    title: 'Giảng Pháp tại các nơi I',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn1_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn1_html/',
  },
  'giang-phap-2': {
    title: 'Giảng Pháp tại các nơi II',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn2_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn2_html/',
  },
  'giang-phap-3': {
    title: 'Giảng Pháp tại các nơi III',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn3_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn3_html/',
  },
  'giang-phap-4': {
    title: 'Giảng Pháp tại các nơi IV',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn4_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn4_html/',
  },
  'giang-phap-5': {
    title: 'Giảng Pháp tại các nơi V',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn5_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn5_html/',
  },
  'giang-phap-6': {
    title: 'Giảng Pháp tại các nơi VI',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn6_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn6_html/',
  },
  'giang-phap-7': {
    title: 'Giảng Pháp tại các nơi VII',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn7_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn7_html/',
  },
  'giang-phap-8': {
    title: 'Giảng Pháp tại các nơi VIII',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn8_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn8_html/',
  },
  'giang-phap-9': {
    title: 'Giảng Pháp tại các nơi IX',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn9_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn9_html/',
  },
  'giang-phap-10': {
    title: 'Giảng Pháp tại các nơi X',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn10_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn10_html/',
  },
  'giang-phap-11': {
    title: 'Giảng Pháp tại các nơi XI',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/gpcn11_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/gpcn11_html/',
  },

  // ===== ĐẠO HÀNG =====
  'dao-hang': {
    title: 'Đạo Hàng',
    author: 'Lý Hồng Chí',
    indexUrl: 'https://vi.falundafa.org/book/daohang_html/index.html',
    type: 'html-index',
    baseUrl: 'https://vi.falundafa.org/book/daohang_html/',
  },
};

// ===== HTML to Text =====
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
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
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
    if (href.endsWith('.html') && href !== 'index.html' && !href.startsWith('http')) {
      links.push({
        url: new URL(href, baseUrl).href,
        title: text || href.replace('.html', ''),
        id: href.replace('.html', '').replace(/[^a-zA-Z0-9-]/g, '-'),
      });
    }
  }
  return links;
}

function extractMainContent(html) {
  // Try to find the main content area
  let content = html;

  // Remove navigation, headers, footers
  content = content.replace(/<nav[\s\S]*?<\/nav>/gi, '');
  content = content.replace(/<header[\s\S]*?<\/header>/gi, '');
  content = content.replace(/<footer[\s\S]*?<\/footer>/gi, '');

  // Try to get body content
  const bodyMatch = content.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (bodyMatch) content = bodyMatch[1];

  return htmlToText(content);
}

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; scripture-downloader/1.0)' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      console.error(`  Lỗi tải ${url}: ${err.message} (thử ${i + 1}/${retries})`);
      if (i < retries - 1) await new Promise(r => setTimeout(r, 2000));
    }
  }
  return null;
}

async function downloadBook(bookId, source) {
  console.log(`\n📖 Đang tải: ${source.title}...`);

  if (source.type === 'pdf') {
    console.log(`  ⚠️  ${source.title} chỉ có dạng PDF: ${source.pdfUrl}`);
    console.log('  → Bạn cần tải PDF và chuyển thủ công.');
    return null;
  }

  // Fetch index page
  let indexHtml = await fetchWithRetry(source.indexUrl);
  if (!indexHtml && source.fallbackUrl) {
    console.log('  Thử URL dự phòng...');
    indexHtml = await fetchWithRetry(source.fallbackUrl);
  }
  if (!indexHtml) {
    console.log(`  ❌ Không tải được mục lục: ${source.indexUrl}`);
    return null;
  }

  const links = extractLinks(indexHtml, source.baseUrl || source.indexUrl);
  if (links.length === 0) {
    // Single page book - extract content directly
    const content = extractMainContent(indexHtml);
    if (content.length > 100) {
      return {
        title: source.title,
        author: source.author,
        chapters: {
          'noi-dung': { title: source.title, content },
        },
      };
    }
    console.log(`  ❌ Không tìm thấy link chương nào trong mục lục`);
    return null;
  }

  console.log(`  Tìm thấy ${links.length} chương/bài`);

  const chapters = {};
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    console.log(`  [${i + 1}/${links.length}] ${link.title}`);

    const html = await fetchWithRetry(link.url);
    if (!html) {
      console.log(`    ❌ Không tải được`);
      continue;
    }

    const content = extractMainContent(html);
    if (content.length > 50) {
      chapters[link.id] = {
        title: link.title,
        content,
      };
    }

    // Rate limiting
    await new Promise(r => setTimeout(r, 500));
  }

  if (Object.keys(chapters).length === 0) {
    console.log(`  ❌ Không tải được nội dung nào`);
    return null;
  }

  console.log(`  ✅ Đã tải ${Object.keys(chapters).length} chương`);
  return {
    title: source.title,
    author: source.author,
    chapters,
  };
}

async function main() {
  console.log('═══════════════════════════════════════════════════');
  console.log('  CÔNG CỤ TẢI KINH VĂN PHÁP LUÂN ĐẠI PHÁP');
  console.log('  Nguồn: vi.falundafa.org / vn.falundafa.org');
  console.log('═══════════════════════════════════════════════════\n');

  const scriptures = {};
  const bookIds = Object.keys(SOURCES);
  let success = 0;
  let failed = 0;

  for (const bookId of bookIds) {
    const result = await downloadBook(bookId, SOURCES[bookId]);
    if (result) {
      scriptures[bookId] = result;
      success++;
    } else {
      failed++;
    }
  }

  // Save result
  const outputPath = path.join(__dirname, '..', 'data', 'scriptures.json');
  fs.writeFileSync(outputPath, JSON.stringify(scriptures, null, 2), 'utf-8');

  console.log('\n═══════════════════════════════════════════════════');
  console.log(`  ✅ Thành công: ${success} quyển`);
  console.log(`  ❌ Thất bại: ${failed} quyển`);
  console.log(`  📁 Đã lưu: ${outputPath}`);
  console.log('═══════════════════════════════════════════════════\n');

  // Also save as individual markdown files
  const mdDir = path.join(__dirname, '..', 'data', 'md');
  fs.mkdirSync(mdDir, { recursive: true });

  for (const [bookId, book] of Object.entries(scriptures)) {
    let md = `# ${book.title}\n\n**Tác giả:** ${book.author}\n\n---\n\n`;

    for (const [chId, chapter] of Object.entries(book.chapters)) {
      md += `## ${chapter.title}\n\n${chapter.content}\n\n---\n\n`;
    }

    const mdPath = path.join(mdDir, `${bookId}.md`);
    fs.writeFileSync(mdPath, md, 'utf-8');
    console.log(`  📝 ${mdPath}`);
  }

  console.log('\nHoàn tất! Các file .md nằm trong thư mục data/md/');
}

main().catch(console.error);
