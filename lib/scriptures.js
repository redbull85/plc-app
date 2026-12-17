const source = require('../data/scriptures.json');
const { 'chuyen-phap-luan-2': excludedBook, ...scriptures } = source;

function cleanContent(content) {
  return content.replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.split('\n').map(line => line.trim())
      .filter(line => !/^(?:falundafa\.org|\[\s*(?:về đầu trang|trang chủ)\s*\])$/iu.test(line)).join('\n').trim())
    .filter(Boolean)
    .join('\n\n');
}

const books = Object.fromEntries(Object.entries(scriptures).map(([id, book]) => [
  id, {
    title: book.title,
    chapters: Object.fromEntries(Object.entries(book.chapters || {})
      .filter(([key, chapter]) => key !== '------falun-dafa-books' && chapter.content?.trim())),
  },
]));

function catalog() {
  return Object.fromEntries(Object.entries(books).map(([id, book]) => [
    id, {
      title: book.title,
      chapters: Object.entries(book.chapters).map(([chapterId, chapter]) => ({
        id: chapterId, title: chapter.title,
      })),
    },
  ]));
}

function readChapter(bookId, chapterId) {
  if (!Object.hasOwn(books, bookId)) return null;
  const book = books[bookId];
  if (!Object.hasOwn(book.chapters, chapterId)) return null;
  const chapter = book.chapters[chapterId];
  return { bookTitle: book.title, chapterTitle: chapter.title, content: cleanContent(chapter.content) };
}

const stopWords = new Set('ban bo cai cho con cua da dang dau day de do duoc gi hai hay hien hoi khi khong la lam lien luc minh mot nao nay neu nghe nguoi nhieu nhung noi nua o qua sao se su tai the theo thi toi trong tu va ve voi'.split(' '));
function terms(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .match(/[a-z0-9]+/g)?.filter(word => !stopWords.has(word)) || [];
}

let passages;
function findPassages(question) {
  const words = [...new Set(terms(question))].slice(0, 18);
  if (!words.length) return [];
  passages ??= Object.entries(books).flatMap(([bookId, book]) =>
    Object.keys(book.chapters).flatMap(chapterId => {
      const { chapterTitle, content } = readChapter(bookId, chapterId);
      return content.split('\n\n').filter(text => text.length >= 90)
        .flatMap(text => text.match(/.{1,850}(?:\s|$)|\S+/gsu) || [])
        .map(text => ({
          source: `${book.title} — ${chapterTitle}`,
          text,
          terms: ' ' + terms(text).join(' ') + ' ',
        }));
    }));

  const phrase = words.join(' ');
  return passages.map(passage => {
    const hits = words.filter(word => passage.terms.includes(` ${word} `)).length;
    const exact = words.length > 1 && passage.terms.includes(` ${phrase} `);
    return { passage, score: hits >= Math.min(2, words.length) ? hits + (exact ? 4 : 0) : 0 };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ passage: { source, text } }) => ({ source, text }));
}

module.exports = { catalog, readChapter, findPassages, scriptures };
