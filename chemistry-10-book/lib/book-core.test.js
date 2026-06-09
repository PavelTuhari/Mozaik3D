const test = require('node:test');
const assert = require('node:assert');
const BookCore = require('./book-core.js');
const BookToc = require('./toc.js');

test('escapeHtml escapes angle brackets and ampersands', () => {
  assert.strictEqual(BookCore.escapeHtml('A & <B>'), 'A &amp; &lt;B&gt;');
});

test('blockToHtml renders heading, text and list blocks', () => {
  assert.strictEqual(
    BookCore.blockToHtml({ type: 'heading', text: 'Заголовок' }),
    '<h2 class="book-heading">Заголовок</h2>'
  );
  assert.strictEqual(
    BookCore.blockToHtml({ type: 'text', text: 'Привет <мир>' }),
    '<p class="book-text">Привет &lt;мир&gt;</p>'
  );
  assert.strictEqual(
    BookCore.blockToHtml({ type: 'list', items: ['А', 'Б'] }),
    '<ul class="book-list"><li>А</li><li>Б</li></ul>'
  );
});

test('blockToHtml delegates formula rendering to Formula.render', () => {
  assert.strictEqual(
    BookCore.blockToHtml({ type: 'formula', label: 'Формула', spec: 'C2H6O' }),
    '<p class="book-formula">Формула: <span class="formula">C<sub>2</sub>H<sub>6</sub>O</span></p>'
  );
});

test('blockToHtml renders a molecule placeholder carrying the data key', () => {
  const html = BookCore.blockToHtml({ type: 'molecule', key: 'methane', caption: 'Метан' });
  assert.match(html, /data-molecule-key="methane"/);
  assert.match(html, /class="molecule-viewport"/);
  assert.match(html, /Метан/);
});

test('blockToHtml renders a glb block with url, title, button label and annotations data', () => {
  const html = BookCore.blockToHtml({
    type: 'glb',
    url: 'models/mol.glb',
    title: 'Молекулярные орбитали',
    buttonLabel: 'Открыть 3D',
    description: 'Интерактивная 3D-модель',
    annotations: [{ id: 's1', position: { x: 0, y: 1, z: 0 }, labels: { ru: 'σ', ro: 'σ', en: 'σ' } }]
  });
  assert.match(html, /class="glb-slot"/);
  assert.match(html, /data-glb-url="models\/mol\.glb"/);
  assert.match(html, /data-glb-title="Молекулярные орбитали"/);
  assert.match(html, /class="glb-annotations-data"/);
  assert.match(html, /Открыть 3D/);
  assert.match(html, /class="glb-open-btn"/);
});

test('blockToHtml throws for an unknown block type', () => {
  assert.throws(() => BookCore.blockToHtml({ type: 'video' }), TypeError);
});

test('computeNav has no previous page on the first page of the book', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-1-hydrocarbons', 'page-1-intro.html');
  assert.strictEqual(nav.prev, null);
  assert.strictEqual(nav.next.file, 'page-2-methane.html');
});

test('computeNav exposes localized titles for neighbouring pages', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-1-hydrocarbons', 'page-1-intro.html');
  assert.deepStrictEqual(nav.next.titles, { ru: 'Метан', ro: 'Metan', en: 'Methane' });
});

test('computeNav crosses a chapter boundary', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-1-hydrocarbons', 'page-3-ethylene-benzene.html');
  assert.strictEqual(nav.next.dir, 'chapter-2-alcohols');
  assert.strictEqual(nav.next.file, 'page-1-intro.html');
});

test('computeNav has no next page on the last page of the book', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-3-molecular-orbitals', 'page-1-theory.html');
  assert.strictEqual(nav.next, null);
  assert.strictEqual(nav.prev.file, 'page-2-ethanol.html');
});

test('computeNav throws for a page absent from the table of contents', () => {
  assert.throws(
    () => BookCore.computeNav(BookToc, 'chapter-1-hydrocarbons', 'page-9-missing.html'),
    RangeError
  );
});

test('relativeLink stays within the same chapter directory', () => {
  assert.strictEqual(
    BookCore.relativeLink('chapter-1-hydrocarbons', { dir: 'chapter-1-hydrocarbons', file: 'page-2-methane.html' }),
    'page-2-methane.html'
  );
});

test('relativeLink crosses into a sibling chapter directory', () => {
  assert.strictEqual(
    BookCore.relativeLink('chapter-1-hydrocarbons', { dir: 'chapter-2-alcohols', file: 'page-1-intro.html' }),
    '../chapter-2-alcohols/page-1-intro.html'
  );
});
