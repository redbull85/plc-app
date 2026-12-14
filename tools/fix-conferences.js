#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const BASE = 'https://vi.falundafa.org/lectures/';

function curlFetch(url) {
  try {
    return execSync(`curl -sL --max-time 60 "${url}"`, { encoding: 'utf-8', maxBuffer: 20*1024*1024 });
  } catch(e) { return null; }
}

function htmlToText(html) {
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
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

function extractMainContent(html) {
  let c = html;
  c = c.replace(/<nav[\s\S]*?<\/nav>/gi, '');
  c = c.replace(/<header[\s\S]*?<\/header>/gi, '');
  c = c.replace(/<footer[\s\S]*?<\/footer>/gi, '');
  const m = c.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (m) c = m[1];
  return htmlToText(c);
}

const outputPath = path.join(__dirname, '..', 'data', 'scriptures.json');
let scriptures = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));

console.log('═══════════════════════════════════════════════════');
console.log('  SỬA CÁC BÀI GIẢNG PHÁP HỘI (tải nội dung)');
console.log('═══════════════════════════════════════════════════\n');

for (let i = 1; i <= 11; i++) {
  const confId = `conference-${i}`;
  console.log(`\n📖 Giảng Pháp tại các nơi ${i}...`);

  const indexUrl = BASE + `conference${i}.html`;
  const html = curlFetch(indexUrl);
  if (!html) { console.log('  ❌ Không tải được'); continue; }

  // Extract title
  const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = titleMatch ? htmlToText(titleMatch[1]) : `Giảng Pháp tại các nơi ${i}`;

  // Extract links from the menu
  const links = [];
  const regex = /<a[^>]+href="([^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const href = match[1];
    const text = htmlToText(match[2]).trim();
    if (!href.includes('falun-dafa-books') && !href.includes('conference') && !href.startsWith('http') && !href.startsWith('#') && text.length > 5) {
      links.push({ url: BASE + href, title: text, id: href.replace('.html', '') });
    }
  }

  if (links.length === 0) {
    console.log('  ⚠️ Không tìm thấy link bài giảng');
    continue;
  }

  console.log(`  ${links.length} bài giảng`);
  const chapters = {};

  for (let j = 0; j < links.length; j++) {
    const link = links[j];
    process.stdout.write(`  [${j+1}/${links.length}] ${link.title.substring(0,50)}...`);
    const lhtml = curlFetch(link.url);
    if (!lhtml) { console.log(' ❌'); continue; }
    const content = extractMainContent(lhtml);
    if (content.length > 200) {
      chapters[link.id] = { title: link.title, content };
      console.log(` ✅ (${content.length})`);
    } else {
      console.log(` ⚠️ ngắn`);
    }
  }

  if (Object.keys(chapters).length > 0) {
    scriptures[confId] = { title, author: 'Lý Hồng Chí', chapters };
    console.log(`  ✅ ${Object.keys(chapters).length} bài`);
  }
}

// Also clean up: remove duplicate chapters in chuyen-phap-luan
if (scriptures['chuyen-phap-luan']) {
  const cpl = scriptures['chuyen-phap-luan'];
  const cleaned = {};
  const seenTitles = new Set();
  for (const [id, ch] of Object.entries(cpl.chapters)) {
    if (id.includes('falun-dafa-books') || id === 'lecture1') continue;
    // Skip duplicate subchapter entries that are same as full lecture
    if (seenTitles.has(ch.content.length)) continue;
    seenTitles.add(ch.content.length);
    cleaned[id] = ch;
  }
  cpl.chapters = cleaned;
}

// Remove short music_fine_art entries if too small
for (const key of Object.keys(scriptures)) {
  const book = scriptures[key];
  if (book.chapters) {
    for (const [cid, ch] of Object.entries(book.chapters)) {
      if (ch.content && ch.content.length < 100) {
        delete book.chapters[cid];
      }
    }
    // Remove book if no chapters left
    if (Object.keys(book.chapters).length === 0) {
      delete scriptures[key];
    }
  }
}

fs.writeFileSync(outputPath, JSON.stringify(scriptures, null, 2), 'utf-8');

// Regenerate MD files
const mdDir = path.join(__dirname, '..', 'data', 'md');
fs.mkdirSync(mdDir, { recursive: true });
for (const [bookId, book] of Object.entries(scriptures)) {
  let md = `# ${book.title}\n\n**Tác giả:** ${book.author}\n\n---\n\n`;
  for (const [, ch] of Object.entries(book.chapters)) {
    md += `## ${ch.title}\n\n${ch.content}\n\n---\n\n`;
  }
  fs.writeFileSync(path.join(mdDir, `${bookId}.md`), md, 'utf-8');
}

let totalChapters = 0, totalChars = 0;
for (const book of Object.values(scriptures)) {
  for (const ch of Object.values(book.chapters)) { totalChapters++; totalChars += ch.content.length; }
}

console.log('\n═══════════════════════════════════════════════════');
console.log(`  📚 Tổng: ${Object.keys(scriptures).length} quyển, ${totalChapters} chương`);
console.log(`  📄 ${(totalChars / 1024).toFixed(0)} KB nội dung`);
console.log('═══════════════════════════════════════════════════');
