# Project Site (Открытые 3D-учебники) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `project-site/` — a self-contained static site (RU/RO/EN) presenting `chemistry-10-book/` as a demo-concept schools project with three guides.

**Architecture:** Mirrors `chemistry-10-book/` exactly: UMD modules (`site-i18n.js`, `site-core.js`), page content as `PAGE_CONTENT={ru,ro,en}` dictionaries, language persisted in `localStorage` key `school-site-lang`, switching reloads the page. All content pages are thin HTML wrappers that call `SiteCore.renderPage(PAGE_CONTENT[lang], {root,lang,currentPage})`.

**Tech Stack:** Vanilla HTML/CSS/JS, no build step. Tests: `node:test` + `node:assert` (Node.js built-in). Test runner: `node --test "project-site/lib/*.test.js"`.

---

## File Map

| File | Action | Purpose |
|------|--------|---------|
| `project-site/lib/site-i18n.js` | Create | Language state, switcher, UI strings |
| `project-site/lib/site-i18n.test.js` | Create | Unit tests for site-i18n.js |
| `project-site/lib/site-core.js` | Create | Page renderer, block-to-HTML, nav |
| `project-site/lib/site-core.test.js` | Create | Unit tests for site-core.js |
| `project-site/lib/site-style.css` | Create | Site styles (reuses book palette) |
| `project-site/index.html` | Create | Home / About page |
| `project-site/guide-technical.html` | Create | Technical guide |
| `project-site/guide-teacher.html` | Create | Teacher's guide |
| `project-site/guide-student.html` | Create | Student's guide |

---

### Task 1: `lib/site-i18n.js` — language library (TDD)

**Files:**
- Create: `project-site/lib/site-i18n.js`
- Create: `project-site/lib/site-i18n.test.js`

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p project-site/lib
```

- [ ] **Step 2: Write the failing test**

Create `project-site/lib/site-i18n.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const SiteI18n = require('./site-i18n.js');

test('LANGUAGES lists ru, ro and en with short labels', () => {
  const codes = SiteI18n.LANGUAGES.map((lang) => lang.code);
  assert.deepStrictEqual(codes, ['ru', 'ro', 'en']);
  SiteI18n.LANGUAGES.forEach((lang) => {
    assert.strictEqual(typeof lang.label, 'string');
    assert.ok(lang.label.length > 0);
  });
});

test('DEFAULT_LANG is ru', () => {
  assert.strictEqual(SiteI18n.DEFAULT_LANG, 'ru');
});

test('STORAGE_KEY is school-site-lang', () => {
  assert.strictEqual(SiteI18n.STORAGE_KEY, 'school-site-lang');
});

test('t returns titleSuffix in all three languages', () => {
  assert.strictEqual(SiteI18n.t('titleSuffix', 'ru'), '— Открытые 3D-учебники');
  assert.strictEqual(SiteI18n.t('titleSuffix', 'ro'), '— Manuale 3D deschise');
  assert.strictEqual(SiteI18n.t('titleSuffix', 'en'), '— Open 3D Textbooks');
});

test('t returns disclaimerShort in all three languages', () => {
  assert.strictEqual(
    SiteI18n.t('disclaimerShort', 'ru'),
    'Демо-концепт: организации в сценарии — иллюстрация, не реальное партнёрство.'
  );
  assert.strictEqual(
    SiteI18n.t('disclaimerShort', 'ro'),
    'Proiect-concept demonstrativ: organizațiile din scenariu sunt ilustrative, nu un parteneriat real.'
  );
  assert.strictEqual(
    SiteI18n.t('disclaimerShort', 'en'),
    'Demo concept project: the organisations in this scenario are illustrative, not a real partnership.'
  );
});

test('t falls back to ru for an unknown language code', () => {
  assert.strictEqual(SiteI18n.t('titleSuffix', 'fr'), SiteI18n.t('titleSuffix', 'ru'));
});

test('renderSwitcher marks the active language and links the others', () => {
  const html = SiteI18n.renderSwitcher('ro');
  assert.match(html, /<nav class="lang-switcher">/);
  assert.match(html, /<span class="lang-link lang-active">RO<\/span>/);
  assert.match(html, /<a href="#" class="lang-link" data-lang="ru">RU<\/a>/);
  assert.match(html, /<a href="#" class="lang-link" data-lang="en">EN<\/a>/);
  assert.match(html, /<span class="lang-sep"> · <\/span>/);
});

test('getLang returns the default language when localStorage has no value', () => {
  const fakeStorage = { getItem: () => null, setItem: () => {} };
  assert.strictEqual(SiteI18n.getLang(fakeStorage), 'ru');
});

test('getLang returns the stored language when it is a known code', () => {
  const fakeStorage = { getItem: () => 'en', setItem: () => {} };
  assert.strictEqual(SiteI18n.getLang(fakeStorage), 'en');
});

test('getLang falls back to the default when the stored value is unknown', () => {
  const fakeStorage = { getItem: () => 'fr', setItem: () => {} };
  assert.strictEqual(SiteI18n.getLang(fakeStorage), 'ru');
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
node --test "project-site/lib/site-i18n.test.js"
```

Expected: `FAIL` — "Cannot find module './site-i18n.js'"

- [ ] **Step 4: Implement `project-site/lib/site-i18n.js`**

```js
(function (global) {
  var STORAGE_KEY = 'school-site-lang';
  var DEFAULT_LANG = 'ru';

  var LANGUAGES = [
    { code: 'ru', label: 'RU' },
    { code: 'ro', label: 'RO' },
    { code: 'en', label: 'EN' }
  ];

  var STRINGS = {
    titleSuffix: {
      ru: '— Открытые 3D-учебники',
      ro: '— Manuale 3D deschise',
      en: '— Open 3D Textbooks'
    },
    disclaimerShort: {
      ru: 'Демо-концепт: организации в сценарии — иллюстрация, не реальное партнёрство.',
      ro: 'Proiect-concept demonstrativ: organizațiile din scenariu sunt ilustrative, nu un parteneriat real.',
      en: 'Demo concept project: the organisations in this scenario are illustrative, not a real partnership.'
    }
  };

  var KNOWN_CODES = LANGUAGES.map(function (lang) { return lang.code; });

  function isKnownCode(code) {
    return KNOWN_CODES.indexOf(code) !== -1;
  }

  function defaultStorage() {
    try { return global.localStorage || null; } catch (e) { return null; }
  }

  function getLang(storage) {
    var store = storage || defaultStorage();
    if (!store) return DEFAULT_LANG;
    try {
      var stored = store.getItem(STORAGE_KEY);
      return isKnownCode(stored) ? stored : DEFAULT_LANG;
    } catch (e) { return DEFAULT_LANG; }
  }

  function setLang(code, storage) {
    if (!isKnownCode(code)) return;
    var store = storage || defaultStorage();
    if (store) {
      try { store.setItem(STORAGE_KEY, code); } catch (e) {}
    }
    if (typeof global.location !== 'undefined' && global.location.reload) {
      global.location.reload();
    }
  }

  function t(key, lang) {
    var entry = STRINGS[key] || {};
    return entry[lang] || entry[DEFAULT_LANG] || '';
  }

  function renderSwitcher(lang) {
    var links = LANGUAGES.map(function (entry) {
      if (entry.code === lang) {
        return '<span class="lang-link lang-active">' + entry.label + '</span>';
      }
      return '<a href="#" class="lang-link" data-lang="' + entry.code + '">' + entry.label + '</a>';
    });
    return '<nav class="lang-switcher">' + links.join('<span class="lang-sep"> · </span>') + '</nav>';
  }

  function bindSwitcher(root, storage) {
    var links = root.querySelectorAll('[data-lang]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (event) {
        event.preventDefault();
        setLang(event.target.getAttribute('data-lang'), storage);
      });
    }
  }

  var SiteI18n = {
    LANGUAGES: LANGUAGES,
    DEFAULT_LANG: DEFAULT_LANG,
    STORAGE_KEY: STORAGE_KEY,
    STRINGS: STRINGS,
    getLang: getLang,
    setLang: setLang,
    t: t,
    renderSwitcher: renderSwitcher,
    bindSwitcher: bindSwitcher
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SiteI18n;
  } else {
    global.SiteI18n = SiteI18n;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
node --test "project-site/lib/site-i18n.test.js"
```

Expected: all 9 tests PASS.

- [ ] **Step 6: Commit**

```bash
git add project-site/lib/site-i18n.js project-site/lib/site-i18n.test.js
git commit -m "feat(project-site): add site-i18n library with language state and switcher"
```

---

### Task 2: `lib/site-core.js` + `lib/site-style.css` (TDD)

**Files:**
- Create: `project-site/lib/site-core.js`
- Create: `project-site/lib/site-core.test.js`
- Create: `project-site/lib/site-style.css`

- [ ] **Step 1: Write the failing test**

Create `project-site/lib/site-core.test.js`:

```js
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

test('renderNav renders all four pages', () => {
  const html = SiteCore.renderNav('en', 'guide-teacher');
  assert.match(html, /Home/);
  assert.match(html, /Technical guide/);
  assert.match(html, /Teacher's guide/);
  assert.match(html, /Student's guide/);
});

test('SITE_PAGES lists four pages in the correct order', () => {
  const ids = SiteCore.SITE_PAGES.map((p) => p.id);
  assert.deepStrictEqual(ids, ['home', 'guide-technical', 'guide-teacher', 'guide-student']);
});

test('SITE_NAME provides localized site names', () => {
  assert.strictEqual(SiteCore.SITE_NAME.ru, 'Открытые 3D-учебники');
  assert.strictEqual(SiteCore.SITE_NAME.ro, 'Manuale 3D deschise');
  assert.strictEqual(SiteCore.SITE_NAME.en, 'Open 3D Textbooks');
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
node --test "project-site/lib/site-core.test.js"
```

Expected: `FAIL` — "Cannot find module './site-core.js'"

- [ ] **Step 3: Implement `project-site/lib/site-core.js`**

```js
(function (global) {
  var isNode = typeof module !== 'undefined' && module.exports;
  var SiteI18n = isNode ? require('./site-i18n.js') : global.SiteI18n;

  var SITE_NAME = {
    ru: 'Открытые 3D-учебники',
    ro: 'Manuale 3D deschise',
    en: 'Open 3D Textbooks'
  };

  var SITE_PAGES = [
    { id: 'home',            file: 'index.html',           titles: { ru: 'Главная',                   ro: 'Acasă',                  en: 'Home'              } },
    { id: 'guide-technical', file: 'guide-technical.html', titles: { ru: 'Техническое руководство',    ro: 'Ghid tehnic',            en: 'Technical guide'   } },
    { id: 'guide-teacher',   file: 'guide-teacher.html',   titles: { ru: 'Руководство преподавателя',  ro: 'Ghid pentru profesori',  en: "Teacher's guide"   } },
    { id: 'guide-student',   file: 'guide-student.html',   titles: { ru: 'Руководство школьника',      ro: 'Ghid pentru elevi',      en: "Student's guide"   } }
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function localizedPageTitle(page, lang) {
    return page.titles[lang] || page.titles[SiteI18n.DEFAULT_LANG];
  }

  function blockToHtml(block) {
    switch (block.type) {
      case 'heading':
        return '<h2 class="site-heading">' + escapeHtml(block.text) + '</h2>';
      case 'text':
        return '<p class="site-text">' + escapeHtml(block.text) + '</p>';
      case 'list':
        return '<ul class="site-list">' +
          block.items.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('') +
          '</ul>';
      case 'note':
        return '<aside class="site-note">' + escapeHtml(block.text) + '</aside>';
      case 'link-card':
        return '<a class="site-link-card" href="' + escapeHtml(block.href) + '">' +
          '<strong>' + escapeHtml(block.title) + '</strong>' +
          '<span>' + escapeHtml(block.description) + '</span>' +
          '</a>';
      default:
        throw new TypeError('blockToHtml: unknown block type "' + block.type + '"');
    }
  }

  function renderNav(lang, currentPage) {
    var items = SITE_PAGES.map(function (page) {
      var title = escapeHtml(localizedPageTitle(page, lang));
      if (page.id === currentPage) {
        return '<span class="nav-link nav-current">' + title + '</span>';
      }
      return '<a class="nav-link" href="' + escapeHtml(page.file) + '">' + title + '</a>';
    });
    return '<nav class="site-nav">' + items.join('') + '</nav>';
  }

  function renderPage(pageData, context) {
    var root = context.root;
    var lang = context.lang || SiteI18n.DEFAULT_LANG;
    var currentPage = context.currentPage;
    var siteName = SITE_NAME[lang] || SITE_NAME[SiteI18n.DEFAULT_LANG];

    document.documentElement.lang = lang;
    document.title = pageData.title + ' ' + SiteI18n.t('titleSuffix', lang);

    root.innerHTML =
      '<header class="site-header">' +
        '<a class="site-brand" href="index.html">' + escapeHtml(siteName) + '</a>' +
        SiteI18n.renderSwitcher(lang) +
      '</header>' +
      renderNav(lang, currentPage) +
      '<main class="site-main">' +
        pageData.blocks.map(blockToHtml).join('\n') +
      '</main>' +
      '<footer class="site-footer">' + escapeHtml(SiteI18n.t('disclaimerShort', lang)) + '</footer>';

    SiteI18n.bindSwitcher(root);
  }

  var SiteCore = {
    escapeHtml: escapeHtml,
    blockToHtml: blockToHtml,
    renderNav: renderNav,
    renderPage: renderPage,
    SITE_PAGES: SITE_PAGES,
    SITE_NAME: SITE_NAME
  };

  if (isNode) {
    module.exports = SiteCore;
  } else {
    global.SiteCore = SiteCore;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
node --test "project-site/lib/site-core.test.js"
```

Expected: all 11 tests PASS.

- [ ] **Step 5: Create `project-site/lib/site-style.css`**

```css
:root {
  --accent: #2f6fed;
  --bg: #f4f6fb;
  --text: #1f2733;
  --muted: #5b6573;
  --border: #d8deeb;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
}

.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1.5rem;
  background: #fff;
  border-bottom: 1px solid var(--border);
  gap: 1rem;
}

.site-brand {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--accent);
  text-decoration: none;
}

.site-brand:hover { text-decoration: underline; }

.site-nav {
  display: flex;
  flex-wrap: wrap;
  padding: 0.5rem 1.5rem;
  background: #fff;
  border-bottom: 1px solid var(--border);
  font-size: 0.9rem;
  gap: 0;
}

.nav-link {
  color: var(--accent);
  text-decoration: none;
  padding: 0.25rem 0.8rem;
  border-radius: 4px;
}

.nav-link:hover { background: var(--bg); text-decoration: underline; }

.nav-current {
  color: var(--text);
  font-weight: 600;
  padding: 0.25rem 0.8rem;
  pointer-events: none;
}

.site-main {
  max-width: 760px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}

.site-heading {
  font-size: 1.3rem;
  margin-top: 2rem;
  color: var(--accent);
}

.site-text { margin: 0.75rem 0; }

.site-list {
  margin: 0.75rem 0;
  padding-left: 1.4rem;
}

.site-list li + li { margin-top: 0.4rem; }

.site-note {
  margin: 1.5rem 0;
  padding: 1rem 1.25rem;
  background: #fff8e6;
  border: 1px solid #f0c060;
  border-radius: 8px;
  font-size: 0.95rem;
  color: #7a5200;
}

.site-link-card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem 1.25rem;
  margin: 0.75rem 0;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 8px;
  text-decoration: none;
  color: var(--text);
  transition: border-color 0.15s;
}

.site-link-card:hover { border-color: var(--accent); }
.site-link-card strong { color: var(--accent); font-size: 1.05rem; }
.site-link-card span { font-size: 0.9rem; color: var(--muted); }

.site-footer {
  text-align: center;
  padding: 1.5rem;
  font-size: 0.85rem;
  color: var(--muted);
  border-top: 1px solid var(--border);
  margin-top: 2rem;
}

.lang-switcher { font-size: 0.9rem; color: var(--muted); white-space: nowrap; }
.lang-link { color: var(--muted); text-decoration: none; }
.lang-link:hover { text-decoration: underline; }
.lang-active { color: var(--accent); font-weight: 600; }
.lang-sep { color: var(--border); }
```

- [ ] **Step 6: Run all project-site tests**

```bash
node --test "project-site/lib/*.test.js"
```

Expected: all 20 tests (9 + 11) PASS.

- [ ] **Step 7: Commit**

```bash
git add project-site/lib/site-core.js project-site/lib/site-core.test.js project-site/lib/site-style.css
git commit -m "feat(project-site): add site-core renderer and site styles"
```

---

### Task 3: `index.html` — home page (RU/RO/EN)

**Files:**
- Create: `project-site/index.html`

- [ ] **Step 1: Create `project-site/index.html`**

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Открытые 3D-учебники</title>
  <link rel="stylesheet" href="lib/site-style.css">
  <script src="lib/site-i18n.js"></script>
  <script src="lib/site-core.js"></script>
</head>
<body>
  <div id="page-root"></div>
  <script>
    var PAGE_CONTENT = {
      ru: {
        title: 'Открытые 3D-учебники',
        blocks: [
          { type: 'note', text: 'Это демонстрационный проект-концепт. Названия организаций и сценарий сотрудничества используются как иллюстрация возможной модели и не означают существования реального партнёрства или официальной программы.' },
          { type: 'heading', text: 'Идея проекта' },
          { type: 'text', text: 'Группа лицеев и гимназий совместно создаёт и использует открытые интерактивные учебники: текст, 3D-модели молекул и химические формулы — на чистом HTML/CSS/JS, без проприетарных форматов и специального программного обеспечения.' },
          { type: 'heading', text: 'Участники сценария' },
          { type: 'list', items: [
            'Группа школ — авторы и тестировщики содержания учебников',
            'Министерство просвещения — условный методический куратор и ориентир стандартов',
            'Tekwill Academy — условный партнёр по цифровым компетенциям и наставничеству для школьных команд разработки'
          ] },
          { type: 'heading', text: 'Демо-учебник' },
          { type: 'link-card', href: '../chemistry-10-book/index.html', title: 'Химия. 10 класс', description: 'Интерактивный учебник с 3D-моделями молекул и химическими формулами — глава 1 (углеводороды) и глава 2 (спирты). Доступен на трёх языках: RU / RO / EN.' },
          { type: 'heading', text: 'Руководства' },
          { type: 'link-card', href: 'guide-technical.html', title: 'Техническое руководство', description: 'Как создавать и редактировать книги: архитектура, типы блоков, добавление глав, локализация.' },
          { type: 'link-card', href: 'guide-teacher.html', title: 'Руководство преподавателя', description: 'Как использовать учебник на уроке: работа с 3D-моделями, переключение языков, идеи для обсуждения.' },
          { type: 'link-card', href: 'guide-student.html', title: 'Руководство школьника', description: 'Как самостоятельно работать с учебником: навигация, 3D-модели, формулы, вопросы для самопроверки.' }
        ]
      },
      ro: {
        title: 'Manuale 3D deschise',
        blocks: [
          { type: 'note', text: 'Acesta este un proiect-concept demonstrativ. Denumirile organizațiilor și scenariul de colaborare sunt utilizate ca ilustrare a unui model posibil și nu implică existența unui parteneriat real sau a unui program oficial.' },
          { type: 'heading', text: 'Ideea proiectului' },
          { type: 'text', text: 'Un grup de licee și gimnazii creează și utilizează în comun manuale interactive deschise: text, modele 3D ale moleculelor și formule chimice — în HTML/CSS/JS simplu, fără formate proprietare sau software specializat.' },
          { type: 'heading', text: 'Participanții scenariului' },
          { type: 'list', items: [
            'Grupul de școli — autori și testeri ai conținutului manualelor',
            'Ministerul Educației — curator metodologic ipotetic și referință pentru standarde',
            'Tekwill Academy — partener ipotetic pentru competențe digitale și mentorat pentru echipele școlare de dezvoltare'
          ] },
          { type: 'heading', text: 'Manual demonstrativ' },
          { type: 'link-card', href: '../chemistry-10-book/index.html', title: 'Chimie. Clasa a X-a', description: 'Manual interactiv cu modele 3D ale moleculelor și formule chimice — capitolul 1 (hidrocarburi) și capitolul 2 (alcooli). Disponibil în trei limbi: RU / RO / EN.' },
          { type: 'heading', text: 'Ghiduri' },
          { type: 'link-card', href: 'guide-technical.html', title: 'Ghid tehnic', description: 'Cum să creezi și să editezi manuale: arhitectură, tipuri de blocuri, adăugarea capitolelor, localizare.' },
          { type: 'link-card', href: 'guide-teacher.html', title: 'Ghid pentru profesori', description: 'Cum să utilizezi manualul la lecție: lucrul cu modele 3D, schimbarea limbilor, idei de discuție.' },
          { type: 'link-card', href: 'guide-student.html', title: 'Ghid pentru elevi', description: 'Cum să lucrezi independent cu manualul: navigare, modele 3D, formule, întrebări de autoevaluare.' }
        ]
      },
      en: {
        title: 'Open 3D Textbooks',
        blocks: [
          { type: 'note', text: 'This is a demonstration concept project. The names of organisations and the collaboration scenario are used as an illustration of a possible model and do not imply the existence of a real partnership or official programme.' },
          { type: 'heading', text: 'The project idea' },
          { type: 'text', text: 'A group of secondary schools collaborates on creating and using open interactive textbooks: text, 3D molecule models and chemical formulas — in plain HTML/CSS/JS, with no proprietary formats or specialist software.' },
          { type: 'heading', text: 'Scenario participants' },
          { type: 'list', items: [
            'Group of schools — authors and testers of textbook content',
            'Ministry of Education — hypothetical methodological supervisor and standards reference',
            'Tekwill Academy — hypothetical partner for digital competencies and mentoring of school development teams'
          ] },
          { type: 'heading', text: 'Demo textbook' },
          { type: 'link-card', href: '../chemistry-10-book/index.html', title: 'Chemistry. Grade 10', description: 'An interactive textbook with 3D molecule models and chemical formulas — chapter 1 (hydrocarbons) and chapter 2 (alcohols). Available in three languages: RU / RO / EN.' },
          { type: 'heading', text: 'Guides' },
          { type: 'link-card', href: 'guide-technical.html', title: 'Technical guide', description: 'How to create and edit textbooks: architecture, block types, adding chapters, localisation.' },
          { type: 'link-card', href: 'guide-teacher.html', title: "Teacher's guide", description: 'How to use the textbook in class: working with 3D models, switching languages, discussion ideas.' },
          { type: 'link-card', href: 'guide-student.html', title: "Student's guide", description: 'How to work with the textbook independently: navigation, 3D models, formulas, self-check questions.' }
        ]
      }
    };

    var lang = SiteI18n.getLang();
    SiteCore.renderPage(PAGE_CONTENT[lang] || PAGE_CONTENT[SiteI18n.DEFAULT_LANG], {
      root: document.getElementById('page-root'),
      lang: lang,
      currentPage: 'home'
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Verify the file exists and tests still pass**

```bash
node --test "project-site/lib/*.test.js"
```

Expected: all 20 tests PASS (no regressions).

- [ ] **Step 3: Commit**

```bash
git add project-site/index.html
git commit -m "feat(project-site): add localized home page (RU/RO/EN)"
```

---

### Task 4: `guide-technical.html` — technical guide (RU/RO/EN)

**Files:**
- Create: `project-site/guide-technical.html`

- [ ] **Step 1: Create `project-site/guide-technical.html`**

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Техническое руководство</title>
  <link rel="stylesheet" href="lib/site-style.css">
  <script src="lib/site-i18n.js"></script>
  <script src="lib/site-core.js"></script>
</head>
<body>
  <div id="page-root"></div>
  <script>
    var PAGE_CONTENT = {
      ru: {
        title: 'Техническое руководство',
        blocks: [
          { type: 'heading', text: 'Архитектура учебника' },
          { type: 'text', text: 'Каждый учебник — самодостаточная папка (например, chemistry-10-book/), которая открывается через index.html без сборки, без сервера и без внешних зависимостей на этапе разработки. Весь контент хранится как JSON-данные внутри JS-файлов.' },
          { type: 'heading', text: 'Из чего состоит учебник' },
          { type: 'list', items: [
            'lib/book-core.js — движок: рендерит блоки страницы, строит навигацию по оглавлению',
            'lib/molecule-viewer.js — 3D-просмотр молекул через Three.js (загружается с CDN)',
            'lib/formula.js — рендер химических формул в HTML с подстрочными и надстрочными индексами',
            'lib/i18n.js — управление языком, переключатель, строки интерфейса',
            'lib/toc.js — таблица содержания с локализованными заголовками',
            'lib/book-style.css — стили'
          ] },
          { type: 'heading', text: 'Контракт страницы' },
          { type: 'text', text: 'Каждая страница объявляет переменную PAGE_CONTENT — словарь {ru, ro, en}, где каждый язык содержит {title, blocks}. Функция getPageData(lang) возвращает нужный вариант. Редактирование содержания = редактирование только JSON в PAGE_CONTENT, без изменения структуры HTML.' },
          { type: 'heading', text: 'Типы блоков контента' },
          { type: 'list', items: [
            'heading — заголовок второго уровня',
            'text — абзац текста',
            'list — маркированный список (поле items: [...])',
            'formula — химическая формула (поле spec: "C2H6O" или {segments:[...]})',
            'molecule — 3D-модель молекулы (поля key: "methane", caption: "подпись")'
          ] },
          { type: 'heading', text: 'Как добавить новую главу' },
          { type: 'list', items: [
            '1. Создать папку chapter-N-name/ рядом с существующими главами',
            '2. Добавить файл chapter-N-name/data/molecules.js с молекулярными данными (словарь {ключ: {atoms, bonds}})',
            '3. Создать файлы page-1-*.html, page-2-*.html и т.д. по образцу существующих страниц',
            '4. Зарегистрировать главу и её страницы в lib/toc.js (поля dir, titles {ru,ro,en}, pages с полями file и titles {ru,ro,en})'
          ] },
          { type: 'heading', text: 'Локализация' },
          { type: 'text', text: 'Каждая страница определяет полный текст для всех трёх языков в PAGE_CONTENT. Переключатель языка сохраняет выбор в localStorage (ключ chem10-lang) и перезагружает страницу. I18n.t(key, lang) возвращает строки интерфейса (навигация, подписи).' },
          { type: 'heading', text: 'Проверка' },
          { type: 'text', text: 'Модульные тесты: node --test "chemistry-10-book/lib/*.test.js". Браузерная проверка: открыть index.html через локальный HTTP-сервер (python3 -m http.server 8080), пройти все страницы на трёх языках, убедиться в корректности 3D-моделей и формул.' }
        ]
      },
      ro: {
        title: 'Ghid tehnic',
        blocks: [
          { type: 'heading', text: 'Arhitectura manualului' },
          { type: 'text', text: 'Fiecare manual este un dosar de sine stătător (de exemplu, chemistry-10-book/), care se deschide prin index.html fără compilare, fără server și fără dependențe externe în faza de dezvoltare. Tot conținutul este stocat ca date JSON în interiorul fișierelor JS.' },
          { type: 'heading', text: 'Componentele manualului' },
          { type: 'list', items: [
            'lib/book-core.js — motor: randează blocurile paginii, construiește navigarea după cuprins',
            'lib/molecule-viewer.js — vizualizare 3D a moleculelor prin Three.js (încărcat de pe CDN)',
            'lib/formula.js — randarea formulelor chimice în HTML cu indici subscript și superscript',
            'lib/i18n.js — gestionarea limbii, selector, șiruri de interfață',
            'lib/toc.js — tabelul de cuprins cu titluri localizate',
            'lib/book-style.css — stiluri'
          ] },
          { type: 'heading', text: 'Contractul paginii' },
          { type: 'text', text: 'Fiecare pagină declară variabila PAGE_CONTENT — un dicționar {ru, ro, en}, unde fiecare limbă conține {title, blocks}. Funcția getPageData(lang) returnează varianta necesară. Editarea conținutului înseamnă doar editarea JSON-ului din PAGE_CONTENT, fără a modifica structura HTML.' },
          { type: 'heading', text: 'Tipuri de blocuri de conținut' },
          { type: 'list', items: [
            'heading — titlu de nivel doi',
            'text — paragraf de text',
            'list — listă cu marcatori (câmpul items: [...])',
            'formula — formulă chimică (câmpul spec: "C2H6O" sau {segments:[...]})',
            'molecule — model 3D al moleculei (câmpurile key: "methane", caption: "legendă")'
          ] },
          { type: 'heading', text: 'Cum se adaugă un capitol nou' },
          { type: 'list', items: [
            '1. Creați dosarul chapter-N-name/ alături de capitolele existente',
            '2. Adăugați fișierul chapter-N-name/data/molecules.js cu datele moleculare (dicționar {cheie: {atoms, bonds}})',
            '3. Creați fișierele page-1-*.html, page-2-*.html etc. după modelul paginilor existente',
            '4. Înregistrați capitolul și paginile sale în lib/toc.js (câmpurile dir, titles {ru,ro,en}, pages cu câmpurile file și titles {ru,ro,en})'
          ] },
          { type: 'heading', text: 'Localizare' },
          { type: 'text', text: 'Fiecare pagină definește textul complet pentru toate cele trei limbi în PAGE_CONTENT. Selectorul de limbă salvează alegerea în localStorage (cheia chem10-lang) și reîncarcă pagina. I18n.t(key, lang) returnează șirurile de interfață (navigare, etichete).' },
          { type: 'heading', text: 'Verificare' },
          { type: 'text', text: 'Teste unitare: node --test "chemistry-10-book/lib/*.test.js". Verificare în browser: deschideți index.html printr-un server HTTP local (python3 -m http.server 8080), parcurgeți toate paginile în cele trei limbi, verificați corectitudinea modelelor 3D și a formulelor.' }
        ]
      },
      en: {
        title: 'Technical guide',
        blocks: [
          { type: 'heading', text: 'Textbook architecture' },
          { type: 'text', text: 'Each textbook is a self-contained folder (e.g. chemistry-10-book/) that opens via index.html with no build step, no server, and no external dependencies during development. All content is stored as JSON data inside JS files.' },
          { type: 'heading', text: 'What a textbook consists of' },
          { type: 'list', items: [
            'lib/book-core.js — engine: renders page blocks, builds navigation from the table of contents',
            'lib/molecule-viewer.js — 3D molecule viewer using Three.js (loaded from CDN)',
            'lib/formula.js — renders chemical formulas as HTML with subscript and superscript indices',
            'lib/i18n.js — language state, switcher, UI strings',
            'lib/toc.js — table of contents with localised titles',
            'lib/book-style.css — styles'
          ] },
          { type: 'heading', text: 'Page contract' },
          { type: 'text', text: 'Each page declares a PAGE_CONTENT variable — a dictionary {ru, ro, en} where each language entry contains {title, blocks}. The function getPageData(lang) returns the appropriate variant. Editing content means editing only the JSON in PAGE_CONTENT, without touching the HTML structure.' },
          { type: 'heading', text: 'Content block types' },
          { type: 'list', items: [
            'heading — second-level heading',
            'text — paragraph of text',
            'list — bulleted list (items: [...] field)',
            'formula — chemical formula (spec: "C2H6O" or {segments:[...]} field)',
            'molecule — 3D molecule model (key: "methane", caption: "label" fields)'
          ] },
          { type: 'heading', text: 'How to add a new chapter' },
          { type: 'list', items: [
            '1. Create a folder chapter-N-name/ alongside the existing chapters',
            '2. Add the file chapter-N-name/data/molecules.js with molecular data (dictionary {key: {atoms, bonds}})',
            '3. Create files page-1-*.html, page-2-*.html, etc. following the pattern of existing pages',
            '4. Register the chapter and its pages in lib/toc.js (fields: dir, titles {ru,ro,en}, pages with file and titles {ru,ro,en} fields)'
          ] },
          { type: 'heading', text: 'Localisation' },
          { type: 'text', text: 'Each page defines the complete text for all three languages in PAGE_CONTENT. The language switcher saves the choice to localStorage (key chem10-lang) and reloads the page. I18n.t(key, lang) returns UI strings (navigation labels, captions).' },
          { type: 'heading', text: 'Verification' },
          { type: 'text', text: 'Unit tests: node --test "chemistry-10-book/lib/*.test.js". Browser check: open index.html via a local HTTP server (python3 -m http.server 8080), navigate all pages in all three languages, and verify 3D models and formulas render correctly.' }
        ]
      }
    };

    var lang = SiteI18n.getLang();
    SiteCore.renderPage(PAGE_CONTENT[lang] || PAGE_CONTENT[SiteI18n.DEFAULT_LANG], {
      root: document.getElementById('page-root'),
      lang: lang,
      currentPage: 'guide-technical'
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Verify tests still pass**

```bash
node --test "project-site/lib/*.test.js"
```

Expected: all 20 tests PASS.

- [ ] **Step 3: Commit**

```bash
git add project-site/guide-technical.html
git commit -m "feat(project-site): add localized technical guide page (RU/RO/EN)"
```

---

### Task 5: `guide-teacher.html` — teacher's guide (RU/RO/EN)

**Files:**
- Create: `project-site/guide-teacher.html`

- [ ] **Step 1: Create `project-site/guide-teacher.html`**

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Руководство преподавателя</title>
  <link rel="stylesheet" href="lib/site-style.css">
  <script src="lib/site-i18n.js"></script>
  <script src="lib/site-core.js"></script>
</head>
<body>
  <div id="page-root"></div>
  <script>
    var PAGE_CONTENT = {
      ru: {
        title: 'Руководство преподавателя',
        blocks: [
          { type: 'heading', text: 'Навигация по учебнику' },
          { type: 'text', text: 'Учебник открывается через index.html — там расположено оглавление со ссылками на все страницы. На каждой странице — кнопки «Назад», «Оглавление» и «Далее». Переключатель языка (RU · RO · EN) — в правом верхнем углу каждой страницы; выбор сохраняется между страницами.' },
          { type: 'heading', text: 'Работа с 3D-моделями молекул на уроке' },
          { type: 'list', items: [
            'Спроецируйте страницу на экран или интерактивную доску',
            'Вращайте модель молекулы перетаскиванием мыши — покажите ученикам пространственную геометрию (тетраэдр метана, плоское кольцо бензола)',
            'Масштабируйте колесом мыши',
            'Если интернет недоступен, библиотека 3D не загрузится — учебник останется читаемым, вместо модели появится понятное сообщение'
          ] },
          { type: 'heading', text: 'Содержание курса' },
          { type: 'list', items: [
            'Глава 1. Углеводороды: классификация (алканы, алкены, алкины, арены), строение метана (3D), двойная связь и ароматическое кольцо (этилен, бензол, 3D)',
            'Глава 2. Спирты: функциональная группа –OH, классификация спиртов, строение этанола (3D, структурная формула CH₃-CH₂-OH)'
          ] },
          { type: 'heading', text: 'Идеи для обсуждения в классе' },
          { type: 'list', items: [
            'Чем алканы отличаются от алкенов по строению и химическим свойствам?',
            'Почему структуру бензола изображают шестиугольником с кольцом, а не с чередующимися двойными связями?',
            'Что означает гидроксильная группа –OH для физических свойств спиртов (растворимость в воде, температура кипения)?',
            'Как пространственная форма молекулы связана с её свойствами? (Пример: тетраэдрическая форма метана.)'
          ] },
          { type: 'heading', text: 'Технические требования' },
          { type: 'text', text: 'Современный браузер (Chrome, Firefox, Edge, Safari). Подключение к интернету при первой загрузке страницы с 3D-моделью (для загрузки библиотеки Three.js с CDN). При последующих посещениях библиотека обычно берётся из кэша браузера. В оффлайн-режиме учебник остаётся полностью функциональным, за исключением 3D-просмотра.' }
        ]
      },
      ro: {
        title: 'Ghid pentru profesori',
        blocks: [
          { type: 'heading', text: 'Navigarea în manual' },
          { type: 'text', text: 'Manualul se deschide prin index.html — acolo se află cuprinsul cu linkuri către toate paginile. Pe fiecare pagină există butoanele „Înapoi", „Cuprins" și „Înainte". Selectorul de limbă (RU · RO · EN) se află în colțul din dreapta sus al fiecărei pagini; alegerea se păstrează între pagini.' },
          { type: 'heading', text: 'Lucrul cu modelele 3D ale moleculelor la lecție' },
          { type: 'list', items: [
            'Proiectați pagina pe ecran sau tablă interactivă',
            'Rotiți modelul moleculei prin tragere cu mouse-ul — arătați elevilor geometria spațială (tetraedrul metanului, inelul plan al benzenului)',
            'Măriți/micșorați cu rotița mouse-ului',
            'Dacă internetul nu este disponibil, biblioteca 3D nu se va încărca — manualul rămâne lizibil, iar în locul modelului apare un mesaj informativ'
          ] },
          { type: 'heading', text: 'Conținutul cursului' },
          { type: 'list', items: [
            'Capitolul 1. Hidrocarburi: clasificare (alcani, alchene, alchine, arene), structura metanului (3D), legătura dublă și inelul aromatic (etilenă, benzen, 3D)',
            'Capitolul 2. Alcooli: grupa funcțională –OH, clasificarea alcoolilor, structura etanolului (3D, formula structurală CH₃-CH₂-OH)'
          ] },
          { type: 'heading', text: 'Idei de discuție în clasă' },
          { type: 'list', items: [
            'Prin ce diferă alcanii de alchene ca structură și proprietăți chimice?',
            'De ce structura benzenului este reprezentată printr-un hexagon cu inel, și nu cu legături duble alternante?',
            'Ce semnifică grupa hidroxil –OH pentru proprietățile fizice ale alcoolilor (solubilitate în apă, punct de fierbere)?',
            'Cum este legată forma spațială a moleculei de proprietățile sale? (Exemplu: forma tetraedrică a metanului.)'
          ] },
          { type: 'heading', text: 'Cerințe tehnice' },
          { type: 'text', text: 'Browser modern (Chrome, Firefox, Edge, Safari). Conexiune la internet la prima încărcare a paginii cu model 3D (pentru descărcarea bibliotecii Three.js de pe CDN). La vizitele ulterioare, biblioteca este de obicei preluată din cache-ul browserului. În modul offline, manualul rămâne complet funcțional, cu excepția vizualizării 3D.' }
        ]
      },
      en: {
        title: "Teacher's guide",
        blocks: [
          { type: 'heading', text: 'Navigating the textbook' },
          { type: 'text', text: 'The textbook opens at index.html, which contains the table of contents with links to all pages. Each page has Previous, Contents and Next buttons. The language switcher (RU · RO · EN) is in the top-right corner of every page; the selection is remembered across pages.' },
          { type: 'heading', text: 'Using 3D molecule models in class' },
          { type: 'list', items: [
            'Project the page onto a screen or interactive whiteboard',
            'Rotate the molecule model by dragging with the mouse — show students the spatial geometry (methane tetrahedron, flat benzene ring)',
            'Zoom in and out with the mouse wheel',
            "If no internet is available, the 3D library won't load — the textbook remains readable and a clear message appears in place of the model"
          ] },
          { type: 'heading', text: 'Course content' },
          { type: 'list', items: [
            'Chapter 1. Hydrocarbons: classification (alkanes, alkenes, alkynes, arenes), methane structure (3D), double bond and aromatic ring (ethylene, benzene, 3D)',
            'Chapter 2. Alcohols: the –OH functional group, classification of alcohols, ethanol structure (3D, structural formula CH₃–CH₂–OH)'
          ] },
          { type: 'heading', text: 'Ideas for classroom discussion' },
          { type: 'list', items: [
            'How do alkanes differ from alkenes in structure and chemical properties?',
            'Why is benzene drawn as a hexagon with a ring, rather than with alternating double bonds?',
            'What does the hydroxyl group –OH mean for the physical properties of alcohols (solubility in water, boiling point)?',
            'How is the spatial shape of a molecule related to its properties? (Example: the tetrahedral shape of methane.)'
          ] },
          { type: 'heading', text: 'Technical requirements' },
          { type: 'text', text: 'A modern browser (Chrome, Firefox, Edge, Safari). An internet connection on the first load of a page with a 3D model (to load the Three.js library from CDN). On subsequent visits the library is usually served from the browser cache. In offline mode the textbook remains fully functional except for 3D viewing.' }
        ]
      }
    };

    var lang = SiteI18n.getLang();
    SiteCore.renderPage(PAGE_CONTENT[lang] || PAGE_CONTENT[SiteI18n.DEFAULT_LANG], {
      root: document.getElementById('page-root'),
      lang: lang,
      currentPage: 'guide-teacher'
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Verify tests still pass**

```bash
node --test "project-site/lib/*.test.js"
```

Expected: all 20 tests PASS.

- [ ] **Step 3: Commit**

```bash
git add project-site/guide-teacher.html
git commit -m "feat(project-site): add localized teacher's guide page (RU/RO/EN)"
```

---

### Task 6: `guide-student.html` — student's guide (RU/RO/EN)

**Files:**
- Create: `project-site/guide-student.html`

- [ ] **Step 1: Create `project-site/guide-student.html`**

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Руководство школьника</title>
  <link rel="stylesheet" href="lib/site-style.css">
  <script src="lib/site-i18n.js"></script>
  <script src="lib/site-core.js"></script>
</head>
<body>
  <div id="page-root"></div>
  <script>
    var PAGE_CONTENT = {
      ru: {
        title: 'Руководство школьника',
        blocks: [
          { type: 'heading', text: 'Как переходить по учебнику' },
          { type: 'text', text: 'Начни с главной страницы учебника (index.html) — там оглавление со всеми темами. Можно переходить по порядку кнопками «Назад» и «Далее» внизу каждой страницы, или вернуться в оглавление кнопкой «Оглавление».' },
          { type: 'heading', text: 'Выбор языка' },
          { type: 'text', text: 'В правом верхнем углу каждой страницы — переключатель языка RU · RO · EN. Нажми на нужный язык, страница перезагрузится на этом языке. Выбор сохраняется — при следующем открытии учебника он будет на том же языке.' },
          { type: 'heading', text: 'Работа с 3D-моделью молекулы' },
          { type: 'list', items: [
            'Вращение: удерживай левую кнопку мыши и двигай мышь — модель вращается',
            'Масштаб: прокручивай колесо мыши — приближение и отдаление',
            'Цвета атомов: белый — водород (H), серый — углерод (C), красный — кислород (O), синий — азот (N)',
            'Палочки между шарами — химические связи между атомами'
          ] },
          { type: 'heading', text: 'Как читать химические формулы' },
          { type: 'list', items: [
            'Маленькие цифры внизу (подстрочные) — количество атомов этого элемента: CH₄ означает один углерод и четыре водорода',
            'Структурная формула CH₃-CH₂-OH показывает, как атомы соединены друг с другом в цепочку',
            'Знак = (двойная связь) означает, что два атома углерода соединены двумя парами электронов'
          ] },
          { type: 'heading', text: 'Вопросы для самопроверки' },
          { type: 'list', items: [
            'Глава 1: Назови три класса углеводородов и их общие формулы.',
            'Глава 1: Чем тетраэдрическая форма молекулы метана отличается от плоской формулы CH₄?',
            'Глава 2: Что общего между всеми спиртами по строению?',
            'Глава 2: Запиши структурную формулу этанола и объясни, что означает каждый фрагмент.'
          ] }
        ]
      },
      ro: {
        title: 'Ghid pentru elevi',
        blocks: [
          { type: 'heading', text: 'Cum să navighezi în manual' },
          { type: 'text', text: 'Începe cu pagina principală a manualului (index.html) — acolo se află cuprinsul cu toate temele. Poți parcurge paginile în ordine cu butoanele „Înapoi" și „Înainte" de la baza fiecărei pagini, sau reveni la cuprins cu butonul „Cuprins".' },
          { type: 'heading', text: 'Alegerea limbii' },
          { type: 'text', text: 'În colțul din dreapta sus al fiecărei pagini se află selectorul de limbă RU · RO · EN. Apasă pe limba dorită, pagina se va reîncărca în acea limbă. Alegerea se păstrează — la următoarea deschidere a manualului, acesta va fi în aceeași limbă.' },
          { type: 'heading', text: 'Lucrul cu modelul 3D al moleculei' },
          { type: 'list', items: [
            'Rotire: ține apăsat butonul stâng al mouse-ului și mișcă mouse-ul — modelul se rotește',
            'Zoom: rotește rotița mouse-ului — mărire și micșorare',
            'Culorile atomilor: alb — hidrogen (H), gri — carbon (C), roșu — oxigen (O), albastru — azot (N)',
            'Bețișoarele dintre sfere — legăturile chimice dintre atomi'
          ] },
          { type: 'heading', text: 'Cum să citești formulele chimice' },
          { type: 'list', items: [
            'Cifrele mici de jos (indici) — numărul de atomi ai acelui element: CH₄ înseamnă un carbon și patru hidrogeni',
            'Formula structurală CH₃-CH₂-OH arată cum sunt uniți atomii unul de altul în lanț',
            'Semnul = (legătură dublă) înseamnă că doi atomi de carbon sunt uniți prin două perechi de electroni'
          ] },
          { type: 'heading', text: 'Întrebări de autoevaluare' },
          { type: 'list', items: [
            'Capitolul 1: Numește trei clase de hidrocarburi și formulele lor generale.',
            'Capitolul 1: Prin ce diferă forma tetraedrică a moleculei de metan de formula plană CH₄?',
            'Capitolul 2: Ce au în comun toți alcoolii ca structură?',
            'Capitolul 2: Scrie formula structurală a etanolului și explică ce înseamnă fiecare fragment.'
          ] }
        ]
      },
      en: {
        title: "Student's guide",
        blocks: [
          { type: 'heading', text: 'How to navigate the textbook' },
          { type: 'text', text: 'Start at the textbook home page (index.html) — the table of contents lists all topics. You can move through pages in order using the Previous and Next buttons at the bottom of each page, or return to the contents with the Contents button.' },
          { type: 'heading', text: 'Choosing the language' },
          { type: 'text', text: 'The language switcher RU · RO · EN is in the top-right corner of every page. Click the language you want and the page reloads in that language. Your choice is saved — the next time you open the textbook it will be in the same language.' },
          { type: 'heading', text: 'Working with the 3D molecule model' },
          { type: 'list', items: [
            'Rotation: hold down the left mouse button and move the mouse — the model rotates',
            'Zoom: scroll the mouse wheel — zoom in and out',
            'Atom colours: white — hydrogen (H), grey — carbon (C), red — oxygen (O), blue — nitrogen (N)',
            'The sticks between the spheres are chemical bonds between atoms'
          ] },
          { type: 'heading', text: 'How to read chemical formulas' },
          { type: 'list', items: [
            'Small subscript numbers — the count of atoms of that element: CH₄ means one carbon and four hydrogens',
            'The structural formula CH₃–CH₂–OH shows how atoms are joined to each other in a chain',
            'The = sign (double bond) means two carbon atoms are connected by two pairs of electrons'
          ] },
          { type: 'heading', text: 'Self-check questions' },
          { type: 'list', items: [
            'Chapter 1: Name three classes of hydrocarbons and their general formulas.',
            'Chapter 1: How does the tetrahedral shape of a methane molecule differ from the flat formula CH₄?',
            'Chapter 2: What do all alcohols have in common in terms of structure?',
            'Chapter 2: Write the structural formula of ethanol and explain what each fragment means.'
          ] }
        ]
      }
    };

    var lang = SiteI18n.getLang();
    SiteCore.renderPage(PAGE_CONTENT[lang] || PAGE_CONTENT[SiteI18n.DEFAULT_LANG], {
      root: document.getElementById('page-root'),
      lang: lang,
      currentPage: 'guide-student'
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Verify tests still pass**

```bash
node --test "project-site/lib/*.test.js"
```

Expected: all 20 tests PASS.

- [ ] **Step 3: Commit**

```bash
git add project-site/guide-student.html
git commit -m "feat(project-site): add localized student's guide page (RU/RO/EN)"
```

---

### Task 7: Browser verification (all pages, all languages)

**Files:** None (verification only, no code changes expected)

- [ ] **Step 1: Start a local HTTP server**

```bash
cd /path/to/repo/root
python3 -m http.server 8750
```

(Replace `/path/to/repo/root` with the actual repo root containing both `project-site/` and `chemistry-10-book/`. The server must serve the repo root so that the link `../chemistry-10-book/index.html` from `project-site/` resolves correctly.)

- [ ] **Step 2: Verify the home page in Russian (default)**

Navigate to `http://localhost:8750/project-site/index.html`.

Verify:
- `document.title` contains "Открытые 3D-учебники"
- `document.documentElement.lang` is `"ru"`
- Disclaimer `note` block is visible and contains "Это демонстрационный проект-концепт"
- Site brand link reads "Открытые 3D-учебники"
- Nav shows "Главная" as non-clickable current, plus 3 guide links
- Three link-cards for guides and one for chemistry-10-book are visible
- Footer contains disclaimer short text
- Language switcher shows RU active

- [ ] **Step 3: Switch to Romanian on home page**

Click `RO` in the language switcher. Verify after reload:
- `document.documentElement.lang` is `"ro"`
- Title contains "Manuale 3D deschise"
- Disclaimer reads "Acesta este un proiect-concept demonstrativ"
- Nav current reads "Acasă"
- Footer contains Romanian disclaimer short

- [ ] **Step 4: Switch to English on home page**

Click `EN`. Verify after reload:
- `document.documentElement.lang` is `"en"`
- Title contains "Open 3D Textbooks"
- Disclaimer reads "This is a demonstration concept project"
- Nav current reads "Home"

- [ ] **Step 5: Verify language persists to guide pages**

While on English, click "Technical guide" in nav. Verify on `guide-technical.html`:
- Page renders in English (title "Technical guide — Open 3D Textbooks")
- Nav current reads "Technical guide"
- `document.documentElement.lang` is `"en"`
- Content blocks render correctly (headings, lists visible)

- [ ] **Step 6: Verify teacher's and student's guide pages**

Navigate to `guide-teacher.html` and `guide-student.html`. Verify on each:
- Nav current highlights the correct page
- All content blocks (headings, texts, lists) render in the active language
- Language switcher works and reloads in the new language

- [ ] **Step 7: Verify link to chemistry-10-book**

On home page, click the "Chemistry. Grade 10" (or RU/RO equivalent) link-card. Verify it navigates to `http://localhost:8750/chemistry-10-book/index.html` and the book loads correctly.

- [ ] **Step 8: Verify no console errors**

Open browser devtools console across all 4 site pages. Verify no JS errors (a favicon 404 is acceptable).

- [ ] **Step 9: Stop the server and clean up**

```bash
pkill -f "http.server 8750"
```

No commit needed — this task makes no code changes.
