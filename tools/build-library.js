const fs = require('node:fs');
const path = require('node:path');
const { catalog, readChapter } = require('../lib/scriptures');

const root = path.join(__dirname, '..', 'public', 'library');
const books = catalog();
fs.mkdirSync(root, { recursive: true });
fs.writeFileSync(path.join(root, 'catalog.json'), JSON.stringify(books));
for (const [bookId, book] of Object.entries(books)) {
  const folder = path.join(root, bookId);
  fs.mkdirSync(folder, { recursive: true });
  for (const { id } of book.chapters) {
    fs.writeFileSync(path.join(folder, id + '.json'), JSON.stringify(readChapter(bookId, id)));
  }
}
