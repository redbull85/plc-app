#!/usr/bin/env node
/**
 * Tải nốt tất cả kinh văn còn lại từ vi.falundafa.org
 * Bao gồm: các bài giảng riêng lẻ, Pháp Giải, Yj, Hồng Ngâm (PDF)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const BASE = 'https://vi.falundafa.org/';

function curlFetch(url) {
  try {
    return execSync(`curl -sL --max-time 60 "${url}"`, { encoding: 'utf-8', maxBuffer: 20 * 1024 * 1024 });
  } catch (e) {
    return null;
  }
}

function curlBinary(url, outPath) {
  try {
    execSync(`curl -sL --max-time 120 -o "${outPath}" "${url}"`, { maxBuffer: 50 * 1024 * 1024 });
    return fs.existsSync(outPath) && fs.statSync(outPath).size > 100;
  } catch (e) {
    return false;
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

function extractTitle(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (m) return htmlToText(m[1]).trim();
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) return htmlToText(h1[1]).trim();
  return '';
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

// Load existing scriptures
const outputPath = path.join(__dirname, '..', 'data', 'scriptures.json');
let scriptures = {};
try { scriptures = JSON.parse(fs.readFileSync(outputPath, 'utf-8')); } catch(e) {}

console.log('═══════════════════════════════════════════════════');
console.log('  TẢI BỔ SUNG KINH VĂN CÒN LẠI');
console.log(`  Đã có: ${Object.keys(scriptures).length} quyển`);
console.log('═══════════════════════════════════════════════════\n');

// ===== 1. THÊM CÁC SÁCH HTML CÒN THIẾU =====

const additionalBooks = [
  { id: 'phap-giai', title: 'Chuyển Pháp Luân Pháp Giải', url: BASE + 'book/phap_giai_vn_2017.html' },
  { id: 'yj', title: 'Pháp Luân Đại Pháp Nghĩa Giải (Ý Giải)', url: BASE + 'book/yj_html/index.html' },
  { id: 'giang-phap-sydney', title: 'Giảng Pháp tại Sydney', url: BASE + 'lectures/19960000_sydney/19960000_sydney_vn_2017.html' },
  { id: 'giang-phap-myquoc', title: 'Giảng Pháp tại Mỹ quốc', url: BASE + 'lectures/19970000_myquoc/19970000_myquoc_vn_2017.html' },
];

// Conference lectures = Giảng Pháp tại Pháp hội
for (let i = 1; i <= 11; i++) {
  additionalBooks.push({
    id: `conference-${i}`,
    title: `Giảng Pháp tại Pháp hội lần ${i}`,
    url: BASE + `lectures/conference${i}.html`,
  });
}

// Individual lectures
const individualLectures = [
  { id: 'lecture-19961012', date: '1996-10-12', url: 'lectures/19961012L.html' },
  { id: 'lecture-19980329', date: '1998-03-29', url: 'lectures/19980329L.html' },
  { id: 'lecture-19980530', date: '1998-05-30', url: 'lectures/19980530L.html' },
  { id: 'lecture-19980726', date: '1998-07-26', url: 'lectures/19980726L.html' },
  { id: 'lecture-19980822', date: '1998-08-22', url: 'lectures/19980822L.html' },
  { id: 'lecture-19980904', date: '1998-09-04', url: 'lectures/19980904L.html' },
  { id: 'lecture-19990221', date: '1999-02-21', url: 'lectures/19990221L.html' },
  { id: 'lecture-19990327', date: '1999-03-27', url: 'lectures/19990327L.html' },
  { id: 'lecture-19990502', date: '1999-05-02', url: 'lectures/19990502L.html' },
  { id: 'lecture-19990508', date: '1999-05-08', url: 'lectures/19990508L.html' },
  { id: 'lecture-19990523', date: '1999-05-23', url: 'lectures/19990523L.html' },
  { id: 'lecture-19990626', date: '1999-06-26', url: 'lectures/19990626L.html' },
  { id: 'lecture-200203', date: '2002-03', url: 'lectures/200203L.html' },
  { id: 'lecture-20030215', date: '2003-02-15', url: 'lectures/20030215L-full.html' },
  { id: 'lecture-20041121', date: '2004-11-21', url: 'lectures/20041121L.html' },
  { id: 'lecture-20051105', date: '2005-11-05', url: 'lectures/20051105L.html' },
  { id: 'lecture-20060225', date: '2006-02-25', url: 'lectures/20060225L.html' },
  { id: 'music-fine-art', date: '', url: 'lectures/music_fine_art.html' },
];

for (const lec of individualLectures) {
  additionalBooks.push({
    id: lec.id,
    title: `Bài giảng ${lec.date}`,
    url: BASE + lec.url,
  });
}

let newCount = 0;

for (const book of additionalBooks) {
  if (scriptures[book.id]) {
    console.log(`  ⏭️  ${book.title} (đã có)`);
    continue;
  }

  process.stdout.write(`  📖 ${book.title}...`);
  const html = curlFetch(book.url);
  if (!html || html.includes('404 Not Found')) {
    console.log(' ❌ 404');
    continue;
  }

  const title = extractTitle(html) || book.title;
  const content = extractMainContent(html);

  if (content.length < 200) {
    // Check if it's an index page with links
    const links = [];
    const regex = /<a[^>]+href="([^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
      const href = match[1];
      if (!href.startsWith('http') && href !== 'index.html' && !href.startsWith('#') && !href.includes('falun-dafa-books')) {
        const baseUrl = book.url.substring(0, book.url.lastIndexOf('/') + 1);
        links.push({ url: baseUrl + href, title: htmlToText(match[2]).trim() });
      }
    }

    if (links.length > 0) {
      const chapters = {};
      for (const link of links) {
        const chHtml = curlFetch(link.url);
        if (chHtml) {
          const chContent = extractMainContent(chHtml);
          if (chContent.length > 100) {
            const chId = link.title.substring(0, 40).toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
            chapters[chId || `ch-${Object.keys(chapters).length}`] = {
              title: link.title,
              content: chContent,
            };
          }
        }
      }
      if (Object.keys(chapters).length > 0) {
        scriptures[book.id] = { title, author: 'Lý Hồng Chí', chapters };
        newCount++;
        console.log(` ✅ ${Object.keys(chapters).length} chương`);
        continue;
      }
    }
    console.log(' ⚠️ quá ngắn');
    continue;
  }

  scriptures[book.id] = {
    title,
    author: 'Lý Hồng Chí',
    chapters: { 'noi-dung': { title, content } },
  };
  newCount++;
  console.log(` ✅ (${content.length} ký tự)`);
}

// ===== 2. TẢI HỒNG NGÂM PDF =====
console.log('\n📜 Tải Hồng Ngâm (PDF)...');

const hongNgamPdfs = [
  { id: 'hong-ngam', title: 'Hồng Ngâm', url: BASE + 'book/hongyin_html/Hongngam_2026.pdf' },
  { id: 'hong-ngam-2', title: 'Hồng Ngâm II', url: BASE + 'book/HongYinPdf/Hongngam2_2026.pdf' },
  { id: 'hong-ngam-3', title: 'Hồng Ngâm III', url: BASE + 'book/HongYinPdf/Hongngam3_2026.pdf' },
  { id: 'hong-ngam-4', title: 'Hồng Ngâm IV', url: BASE + 'book/HongYinPdf/Hongngam4_2026.pdf' },
  { id: 'hong-ngam-5', title: 'Hồng Ngâm V', url: BASE + 'book/HongYinPdf/Hongngam5_2026.pdf' },
  { id: 'hong-ngam-6', title: 'Hồng Ngâm VI', url: BASE + 'book/HongYinPdf/Hongngam6_2026.pdf' },
];

const pdfDir = path.join(__dirname, '..', 'data', 'pdf');
fs.mkdirSync(pdfDir, { recursive: true });

for (const pdf of hongNgamPdfs) {
  if (scriptures[pdf.id]) {
    console.log(`  ⏭️  ${pdf.title} (đã có)`);
    continue;
  }

  process.stdout.write(`  📄 ${pdf.title}...`);
  const pdfPath = path.join(pdfDir, `${pdf.id}.pdf`);
  if (curlBinary(pdf.url, pdfPath)) {
    const size = (fs.statSync(pdfPath).size / 1024).toFixed(0);
    console.log(` ✅ (${size} KB) → ${pdfPath}`);

    // Try to extract text with pdftotext if available
    try {
      const text = execSync(`pdftotext "${pdfPath}" - 2>/dev/null`, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });
      if (text.trim().length > 200) {
        scriptures[pdf.id] = {
          title: pdf.title,
          author: 'Lý Hồng Chí',
          chapters: { 'noi-dung': { title: pdf.title, content: text.trim() } },
        };
        newCount++;
        console.log(`    → Chuyển text thành công (${text.trim().length} ký tự)`);
      }
    } catch (e) {
      console.log(`    → PDF đã lưu, cần chuyển text thủ công`);
    }
  } else {
    console.log(' ❌');
  }
}

// Save
fs.writeFileSync(outputPath, JSON.stringify(scriptures, null, 2), 'utf-8');

// Save MD files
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
console.log(`  🆕 Mới tải: ${newCount} quyển/bài`);
console.log(`  📚 Tổng cộng: ${Object.keys(scriptures).length} quyển sách`);

let totalChapters = 0;
let totalChars = 0;
for (const book of Object.values(scriptures)) {
  for (const ch of Object.values(book.chapters)) {
    totalChapters++;
    totalChars += ch.content.length;
  }
}
console.log(`  📄 Tổng: ${totalChapters} chương, ${(totalChars / 1024).toFixed(0)} KB nội dung`);
console.log(`  📁 JSON: ${outputPath}`);
console.log(`  📁 MD: ${mdDir}/`);
console.log('═══════════════════════════════════════════════════');
