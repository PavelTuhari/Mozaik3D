const test = require('node:test');
const assert = require('node:assert');
const SiteCore = require('./site-core.js');

test('escapeHtml escapes angle brackets and ampersands', () => {
  assert.strictEqual(SiteCore.escapeHtml('A & <B>'), 'A &amp; &lt;B&gt;');
});

test('blockToHtml renders a heading block', () => {
  assert.strictEqual(
    SiteCore.blockToHtml({ type: 'heading', text: 'Заголовок' }),
    '<h2 class="site-heading">Заголовок</h2>'
  );
});

test('blockToHtml renders a text block', () => {
  assert.strictEqual(
    SiteCore.blockToHtml({ type: 'text', text: 'Hello <world>' }),
    '<p class="site-text">Hello &lt;world&gt;</p>'
  );
});

test('blockToHtml renders a list block', () => {
  assert.strictEqual(
    SiteCore.blockToHtml({ type: 'list', items: ['А', 'Б'] }),
    '<ul class="site-list"><li>А</li><li>Б</li></ul>'
  );
});

test('blockToHtml renders a note block', () => {
  const html = SiteCore.blockToHtml({ type: 'note', text: 'Важно!' });
  assert.match(html, /class="site-note"/);
  assert.match(html, /Важно!/);
});

test('blockToHtml renders a link-card block', () => {
  const html = SiteCore.blockToHtml({
    type: 'link-card',
    href: 'guide-teacher.html',
    title: 'Руководство',
    description: 'Для преподавателей'
  });
  assert.match(html, /class="site-link-card"/);
  assert.match(html, /href="guide-teacher\.html"/);
  assert.match(html, /Руководство/);
  assert.match(html, /Для преподавателей/);
});

test('blockToHtml throws for an unknown block type', () => {
  assert.throws(() => SiteCore.blockToHtml({ type: 'video' }), TypeError);
});

test('renderNav marks the current page as a non-link span with nav-current class', () => {
  const html = SiteCore.renderNav('ru', 'home');
  assert.match(html, /<span class="nav-link nav-current">Главная<\/span>/);
  assert.match(html, /<a class="nav-link" href="guide-technical\.html">Техническое руководство<\/a>/);
});

test('renderNav renders all five pages', () => {
  const html = SiteCore.renderNav('en', 'guide-teacher');
  assert.match(html, /Home/);
  assert.match(html, /Technical guide/);
  assert.match(html, /Teacher's guide/);
  assert.match(html, /Student's guide/);
  assert.match(html, /News/);
});

test('SITE_PAGES lists five pages in the correct order', () => {
  const ids = SiteCore.SITE_PAGES.map((p) => p.id);
  assert.deepStrictEqual(ids, ['home', 'guide-technical', 'guide-teacher', 'guide-student', 'news']);
});

test('SITE_NAME provides localized site names', () => {
  assert.strictEqual(SiteCore.SITE_NAME.ru, 'Открытые 3D-учебники');
  assert.strictEqual(SiteCore.SITE_NAME.ro, 'Manuale 3D deschise');
  assert.strictEqual(SiteCore.SITE_NAME.en, 'Open 3D Textbooks');
});
