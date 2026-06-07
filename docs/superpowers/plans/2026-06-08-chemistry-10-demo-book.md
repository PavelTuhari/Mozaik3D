# Демо-книга «Химия 10 класс» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a portable, framework-free HTML/CSS/JS demo book for 10th-grade chemistry (chapters: hydrocarbons, alcohols) where page text comes from JS functions returning JSON, chemical formulas render via a standalone formula library, and molecules render via a standalone Three.js-based 3D viewer library — all easily editable by changing JSON data.

**Architecture:** Static folder `chemistry-10-book/` opened directly via `file://index.html`. Shared logic lives in `lib/` (formula renderer, page-rendering core, 3D molecule viewer, table of contents, styles) using a tiny UMD pattern (`module.exports` in Node, `window.X` in the browser) so pure-logic modules can be unit-tested with Node's built-in test runner while still working as plain `<script>` globals in the browser. Each content page is a thin HTML shell that defines `getPageData()` returning a JSON description of its blocks and hands it to `BookCore.renderPage`.

**Tech Stack:** Vanilla HTML/CSS/JS (ES5-compatible, no build step), Three.js r128 + OrbitControls via jsDelivr CDN, Node.js built-in test runner (`node --test` + `node:assert`) for pure-logic unit tests, manual/Playwright browser verification for DOM and WebGL rendering.

---

## Before you start

All commands below assume the working directory is the repo root:
`/Users/pt/Projects.AI/Mozaik3D.html`. The book lives in `chemistry-10-book/`.
Git is already initialized; the design spec is committed as `64a9452`.

Run Node unit tests for a single file with:
`node --test path/to/file.test.js`

---

### Task 1: Скелет книги — папки, стили, оглавление, обложка

**Files:**
- Create: `chemistry-10-book/lib/book-style.css`
- Create: `chemistry-10-book/lib/toc.js`
- Create: `chemistry-10-book/index.html`

- [ ] **Step 1: Create the directory layout**

Run:
```bash
mkdir -p "chemistry-10-book/lib" \
         "chemistry-10-book/chapter-1-hydrocarbons/data" \
         "chemistry-10-book/chapter-2-alcohols/data"
```
Expected: command exits with status 0, three new directory trees exist under `chemistry-10-book/`.

- [ ] **Step 2: Write the shared stylesheet**

Create `chemistry-10-book/lib/book-style.css`:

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

.book-cover, .book-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 4rem;
}

.book-cover h1 {
  font-size: 2.2rem;
  margin-bottom: 0.25rem;
}

.book-subtitle {
  color: var(--muted);
  margin-top: 0;
}

.toc-chapter h2 {
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
  color: var(--accent);
}

.toc-pages {
  list-style: none;
  padding: 0;
  margin: 0 0 2rem;
}

.toc-pages li + li {
  margin-top: 0.4rem;
}

.toc-pages a, .nav-link {
  color: var(--accent);
  text-decoration: none;
  font-weight: 600;
}

.toc-pages a:hover, .nav-link:hover {
  text-decoration: underline;
}

.book-title {
  font-size: 1.9rem;
  margin-bottom: 1.5rem;
}

.book-heading {
  font-size: 1.3rem;
  margin-top: 2rem;
  color: var(--accent);
}

.book-text {
  margin: 0.75rem 0;
}

.book-list {
  margin: 0.75rem 0;
  padding-left: 1.4rem;
}

.book-list li + li {
  margin-top: 0.4rem;
}

.book-formula {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 1.1rem;
}

.formula sub, .formula sup {
  font-size: 0.7em;
}

.molecule-box {
  margin: 1.5rem 0;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
}

.molecule-caption {
  margin: 0;
  padding: 0.6rem 1rem;
  font-size: 0.95rem;
  color: var(--muted);
  border-bottom: 1px solid var(--border);
}

.molecule-viewport {
  width: 100%;
  height: 320px;
}

.book-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
}

.nav-toc {
  color: var(--muted);
  font-weight: 400;
}
```

- [ ] **Step 3: Write the table of contents module**

Create `chemistry-10-book/lib/toc.js`. This is the single source of truth for
chapter/page order — both `index.html` and every page's navigation read from it.

```js
(function (global) {
  var BookToc = {
    chapters: [
      {
        dir: 'chapter-1-hydrocarbons',
        title: 'Глава 1. Углеводороды',
        pages: [
          { file: 'page-1-intro.html', title: 'Классификация углеводородов' },
          { file: 'page-2-methane.html', title: 'Метан' },
          { file: 'page-3-ethylene-benzene.html', title: 'Этилен и бензол' }
        ]
      },
      {
        dir: 'chapter-2-alcohols',
        title: 'Глава 2. Спирты',
        pages: [
          { file: 'page-1-intro.html', title: 'Функциональная группа –OH' },
          { file: 'page-2-ethanol.html', title: 'Этанол' }
        ]
      }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BookToc;
  } else {
    global.BookToc = BookToc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Write the cover page**

Create `chemistry-10-book/index.html`:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Химия 10 класс — демо-книга</title>
  <link rel="stylesheet" href="lib/book-style.css">
  <script src="lib/toc.js"></script>
</head>
<body>
  <main class="book-cover">
    <h1>Химия. 10 класс</h1>
    <p class="book-subtitle">Интерактивная демо-книга с 3D-моделями молекул и химическими формулами</p>
    <div id="toc-root"></div>
  </main>
  <script>
    var root = document.getElementById('toc-root');
    root.innerHTML = BookToc.chapters.map(function (chapter) {
      var pages = chapter.pages.map(function (page) {
        return '<li><a href="' + chapter.dir + '/' + page.file + '">' + page.title + '</a></li>';
      }).join('');
      return '<section class="toc-chapter"><h2>' + chapter.title + '</h2>' +
             '<ul class="toc-pages">' + pages + '</ul></section>';
    }).join('');
  </script>
</body>
</html>
```

- [ ] **Step 5: Verify the cover renders**

Run: `open "chemistry-10-book/index.html"`
Expected: a browser window opens showing the title "Химия. 10 класс" and two
chapter sections with page links (the links will 404 until later tasks create
those pages — that's expected at this point).

- [ ] **Step 6: Commit**

```bash
git add chemistry-10-book/lib/book-style.css chemistry-10-book/lib/toc.js chemistry-10-book/index.html
git commit -m "feat: scaffold chemistry-10 book with cover page and shared styles"
```

---

### Task 2: `formula.js` — рендер химических формул (TDD)

**Files:**
- Create: `chemistry-10-book/lib/formula.js`
- Test: `chemistry-10-book/lib/formula.test.js`

- [ ] **Step 1: Write the failing test**

Create `chemistry-10-book/lib/formula.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const Formula = require('./formula.js');

test('renders simple molecular formula with subscripts', () => {
  assert.strictEqual(Formula.render('C2H6O'), 'C<sub>2</sub>H<sub>6</sub>O');
});

test('omits subscript for elements without a count', () => {
  assert.strictEqual(Formula.render('C6H6'), 'C<sub>6</sub>H<sub>6</sub>');
});

test('renders condensed structural formula from a segment list', () => {
  const html = Formula.render({
    segments: [
      { text: 'CH', sub: '3' },
      { text: '-CH' },
      { text: '', sub: '2' },
      { text: '-OH' }
    ]
  });
  assert.strictEqual(html, 'CH<sub>3</sub>-CH<sub>2</sub>-OH');
});

test('renders superscripts for ions', () => {
  assert.strictEqual(
    Formula.render({ segments: [{ text: 'OH', sup: '-' }] }),
    'OH<sup>-</sup>'
  );
});

test('throws a TypeError for an unsupported spec shape', () => {
  assert.throws(() => Formula.render(42), TypeError);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test chemistry-10-book/lib/formula.test.js`
Expected: FAIL — `Cannot find module './formula.js'` (the file does not exist yet).

- [ ] **Step 3: Implement `formula.js`**

Create `chemistry-10-book/lib/formula.js`:

```js
(function (global) {
  var ELEMENT_RE = /([A-Z][a-z]?)(\d*)/g;

  function renderFromString(formula) {
    var html = '';
    var match;
    ELEMENT_RE.lastIndex = 0;
    while ((match = ELEMENT_RE.exec(formula)) !== null) {
      var element = match[1];
      var count = match[2];
      if (!element) continue;
      html += element;
      if (count) html += '<sub>' + count + '</sub>';
    }
    return html;
  }

  function renderFromSegments(segments) {
    return segments.map(function (segment) {
      var html = segment.text || '';
      if (segment.sub) html += '<sub>' + segment.sub + '</sub>';
      if (segment.sup) html += '<sup>' + segment.sup + '</sup>';
      return html;
    }).join('');
  }

  function render(spec) {
    if (typeof spec === 'string') return renderFromString(spec);
    if (spec && Array.isArray(spec.segments)) return renderFromSegments(spec.segments);
    throw new TypeError('Formula.render: spec must be a string or { segments: [...] }');
  }

  var Formula = { render: render };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Formula;
  } else {
    global.Formula = Formula;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `node --test chemistry-10-book/lib/formula.test.js`
Expected: PASS — 5 tests, 0 failures.

- [ ] **Step 5: Commit**

```bash
git add chemistry-10-book/lib/formula.js chemistry-10-book/lib/formula.test.js
git commit -m "feat: add Formula.render for molecular and condensed structural formulas"
```

---

### Task 3: `book-core.js` — рендер страниц и навигация (TDD для чистых функций)

**Files:**
- Create: `chemistry-10-book/lib/book-core.js`
- Test: `chemistry-10-book/lib/book-core.test.js`

`renderPage` mounts to the live DOM and is verified visually in Task 9; the
pure helpers (`escapeHtml`, `blockToHtml`, `computeNav`, `relativeLink`) are
unit-tested here with Node.

- [ ] **Step 1: Write the failing test**

Create `chemistry-10-book/lib/book-core.test.js`:

```js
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

test('blockToHtml throws for an unknown block type', () => {
  assert.throws(() => BookCore.blockToHtml({ type: 'video' }), TypeError);
});

test('computeNav has no previous page on the first page of the book', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-1-hydrocarbons', 'page-1-intro.html');
  assert.strictEqual(nav.prev, null);
  assert.strictEqual(nav.next.file, 'page-2-methane.html');
});

test('computeNav crosses a chapter boundary', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-1-hydrocarbons', 'page-3-ethylene-benzene.html');
  assert.strictEqual(nav.next.dir, 'chapter-2-alcohols');
  assert.strictEqual(nav.next.file, 'page-1-intro.html');
});

test('computeNav has no next page on the last page of the book', () => {
  const nav = BookCore.computeNav(BookToc, 'chapter-2-alcohols', 'page-2-ethanol.html');
  assert.strictEqual(nav.next, null);
  assert.strictEqual(nav.prev.file, 'page-1-intro.html');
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
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test chemistry-10-book/lib/book-core.test.js`
Expected: FAIL — `Cannot find module './book-core.js'`.

- [ ] **Step 3: Implement `book-core.js`**

Create `chemistry-10-book/lib/book-core.js`:

```js
(function (global) {
  var isNode = typeof module !== 'undefined' && module.exports;
  var Formula = isNode ? require('./formula.js') : global.Formula;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function blockToHtml(block) {
    switch (block.type) {
      case 'heading':
        return '<h2 class="book-heading">' + escapeHtml(block.text) + '</h2>';
      case 'text':
        return '<p class="book-text">' + escapeHtml(block.text) + '</p>';
      case 'list':
        return '<ul class="book-list">' +
          block.items.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('') +
          '</ul>';
      case 'formula':
        return '<p class="book-formula">' +
          (block.label ? escapeHtml(block.label) + ': ' : '') +
          '<span class="formula">' + Formula.render(block.spec) + '</span></p>';
      case 'molecule':
        return '<div class="molecule-box" data-molecule-key="' + escapeHtml(block.key) + '">' +
          '<p class="molecule-caption">' + escapeHtml(block.caption || '') + '</p>' +
          '<div class="molecule-viewport"></div></div>';
      default:
        throw new TypeError('blockToHtml: unknown block type "' + block.type + '"');
    }
  }

  function flattenToc(toc) {
    var flat = [];
    toc.chapters.forEach(function (chapter) {
      chapter.pages.forEach(function (page) {
        flat.push({ dir: chapter.dir, file: page.file, title: page.title });
      });
    });
    return flat;
  }

  function computeNav(toc, currentDir, currentFile) {
    var flat = flattenToc(toc);
    var index = -1;
    flat.forEach(function (item, i) {
      if (item.dir === currentDir && item.file === currentFile) index = i;
    });
    if (index === -1) {
      throw new RangeError('computeNav: page "' + currentDir + '/' + currentFile + '" not found in table of contents');
    }
    return {
      prev: index > 0 ? flat[index - 1] : null,
      next: index < flat.length - 1 ? flat[index + 1] : null
    };
  }

  function relativeLink(fromDir, item) {
    return fromDir === item.dir ? item.file : '../' + item.dir + '/' + item.file;
  }

  function renderNav(currentDir, nav) {
    var prev = nav.prev
      ? '<a class="nav-link nav-prev" href="' + relativeLink(currentDir, nav.prev) + '">&larr; ' + escapeHtml(nav.prev.title) + '</a>'
      : '<span></span>';
    var next = nav.next
      ? '<a class="nav-link nav-next" href="' + relativeLink(currentDir, nav.next) + '">' + escapeHtml(nav.next.title) + ' &rarr;</a>'
      : '<span></span>';
    return '<nav class="book-nav">' + prev +
      '<a class="nav-link nav-toc" href="../index.html">Оглавление</a>' + next + '</nav>';
  }

  function renderPage(pageData, context) {
    var root = context.root;
    var nav = computeNav(context.toc, context.currentDir, context.currentFile);

    document.title = pageData.title + ' — Химия 10 класс';
    root.innerHTML =
      '<h1 class="book-title">' + escapeHtml(pageData.title) + '</h1>' +
      pageData.blocks.map(blockToHtml).join('\n') +
      renderNav(context.currentDir, nav);

    var molecules = context.molecules || {};
    var MoleculeViewer = context.MoleculeViewer;
    var boxes = root.querySelectorAll('[data-molecule-key]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var key = box.getAttribute('data-molecule-key');
      var data = molecules[key];
      var viewport = box.querySelector('.molecule-viewport');
      if (data && MoleculeViewer && viewport) {
        MoleculeViewer.mount(viewport, data);
      } else if (viewport) {
        viewport.textContent = 'Не удалось загрузить 3D-модель «' + key + '»';
      }
    }
  }

  var BookCore = {
    escapeHtml: escapeHtml,
    blockToHtml: blockToHtml,
    computeNav: computeNav,
    relativeLink: relativeLink,
    renderPage: renderPage
  };

  if (isNode) {
    module.exports = BookCore;
  } else {
    global.BookCore = BookCore;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `node --test chemistry-10-book/lib/book-core.test.js`
Expected: PASS — 11 tests, 0 failures.

- [ ] **Step 5: Commit**

```bash
git add chemistry-10-book/lib/book-core.js chemistry-10-book/lib/book-core.test.js
git commit -m "feat: add BookCore page renderer with tested nav and block helpers"
```

---

### Task 4: `molecule-viewer.js` — служебная 3D-библиотека на Three.js

**Files:**
- Create: `chemistry-10-book/lib/molecule-viewer.js`

This module wraps Three.js (loaded by the host page from CDN as the `THREE`
global). It cannot be unit-tested under Node (no WebGL/DOM); it is verified
visually in Task 9 once real pages exist.

- [ ] **Step 1: Implement `molecule-viewer.js`**

Create `chemistry-10-book/lib/molecule-viewer.js`:

```js
(function (global) {
  var ELEMENT_COLORS = { H: 0xffffff, C: 0x444444, O: 0xff3b3b, N: 0x3b6bff };
  var ELEMENT_RADII = { H: 0.32, C: 0.45, O: 0.42, N: 0.42 };
  var DEFAULT_COLOR = 0xcccccc;
  var DEFAULT_RADIUS = 0.4;
  var BOND_RADIUS = 0.12;
  var BOND_COLOR = 0x999999;

  function colorFor(element) {
    return ELEMENT_COLORS.hasOwnProperty(element) ? ELEMENT_COLORS[element] : DEFAULT_COLOR;
  }

  function radiusFor(element) {
    return ELEMENT_RADII.hasOwnProperty(element) ? ELEMENT_RADII[element] : DEFAULT_RADIUS;
  }

  function buildAtom(atom) {
    var geometry = new THREE.SphereGeometry(radiusFor(atom.element), 24, 16);
    var material = new THREE.MeshStandardMaterial({ color: colorFor(atom.element) });
    var mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(atom.x, atom.y, atom.z);
    return mesh;
  }

  function buildBond(from, to) {
    var start = new THREE.Vector3(from.x, from.y, from.z);
    var end = new THREE.Vector3(to.x, to.y, to.z);
    var direction = new THREE.Vector3().subVectors(end, start);
    var length = direction.length();

    var geometry = new THREE.CylinderGeometry(BOND_RADIUS, BOND_RADIUS, length, 12);
    var material = new THREE.MeshStandardMaterial({ color: BOND_COLOR });
    var mesh = new THREE.Mesh(geometry, material);

    mesh.position.copy(start).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
    return mesh;
  }

  function mount(container, moleculeData) {
    if (typeof THREE === 'undefined') {
      container.textContent = '3D-просмотрщик недоступен: библиотека Three.js не загрузилась (нужно подключение к интернету).';
      return null;
    }

    var width = container.clientWidth || 320;
    var height = container.clientHeight || 320;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f6fb);

    var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 6);

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    var keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
    keyLight.position.set(5, 5, 5);
    scene.add(keyLight);

    var group = new THREE.Group();
    moleculeData.atoms.forEach(function (atom) { group.add(buildAtom(atom)); });
    (moleculeData.bonds || []).forEach(function (bond) {
      group.add(buildBond(moleculeData.atoms[bond.a], moleculeData.atoms[bond.b]));
    });
    scene.add(group);

    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    var frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    return {
      dispose: function () {
        cancelAnimationFrame(frameId);
        controls.dispose();
        renderer.dispose();
        container.innerHTML = '';
      }
    };
  }

  var MoleculeViewer = { mount: mount };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoleculeViewer;
  } else {
    global.MoleculeViewer = MoleculeViewer;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 2: Commit**

```bash
git add chemistry-10-book/lib/molecule-viewer.js
git commit -m "feat: add standalone Three.js molecule viewer library"
```

---

### Task 5: Данные молекул главы 1 — метан, этилен, бензол

**Files:**
- Create: `chemistry-10-book/chapter-1-hydrocarbons/data/molecules.js`
- Test: `chemistry-10-book/chapter-1-hydrocarbons/data/molecules.test.js`

- [ ] **Step 1: Write the failing test**

Create `chemistry-10-book/chapter-1-hydrocarbons/data/molecules.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const molecules = require('./molecules.js');

function assertValidMolecule(name, molecule) {
  assert.ok(Array.isArray(molecule.atoms) && molecule.atoms.length > 0, name + ': atoms must be a non-empty array');
  molecule.atoms.forEach((atom, i) => {
    assert.strictEqual(typeof atom.element, 'string', name + ': atom ' + i + ' needs a string element');
    ['x', 'y', 'z'].forEach((axis) => {
      assert.strictEqual(typeof atom[axis], 'number', name + ': atom ' + i + '.' + axis + ' must be a number');
    });
  });
  assert.ok(Array.isArray(molecule.bonds), name + ': bonds must be an array');
  molecule.bonds.forEach((bond, i) => {
    assert.ok(bond.a >= 0 && bond.a < molecule.atoms.length, name + ': bond ' + i + '.a is out of range');
    assert.ok(bond.b >= 0 && bond.b < molecule.atoms.length, name + ': bond ' + i + '.b is out of range');
    assert.notStrictEqual(bond.a, bond.b, name + ': bond ' + i + ' connects an atom to itself');
  });
}

test('chapter 1 exposes methane, ethylene and benzene', () => {
  assert.deepStrictEqual(Object.keys(molecules).sort(), ['benzene', 'ethylene', 'methane']);
});

test('methane is a carbon centre with four hydrogens', () => {
  const methane = molecules.methane;
  assertValidMolecule('methane', methane);
  assert.strictEqual(methane.atoms.filter((a) => a.element === 'C').length, 1);
  assert.strictEqual(methane.atoms.filter((a) => a.element === 'H').length, 4);
  assert.strictEqual(methane.bonds.length, 4);
});

test('ethylene has a carbon-carbon double bond', () => {
  const ethylene = molecules.ethylene;
  assertValidMolecule('ethylene', ethylene);
  const ccBond = ethylene.bonds.find((b) =>
    ethylene.atoms[b.a].element === 'C' && ethylene.atoms[b.b].element === 'C');
  assert.ok(ccBond, 'expected a C-C bond');
  assert.strictEqual(ccBond.order, 2);
});

test('benzene is a six-carbon ring with six hydrogens', () => {
  const benzene = molecules.benzene;
  assertValidMolecule('benzene', benzene);
  assert.strictEqual(benzene.atoms.filter((a) => a.element === 'C').length, 6);
  assert.strictEqual(benzene.atoms.filter((a) => a.element === 'H').length, 6);
  assert.strictEqual(benzene.bonds.length, 12);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test chemistry-10-book/chapter-1-hydrocarbons/data/molecules.test.js`
Expected: FAIL — `Cannot find module './molecules.js'`.

- [ ] **Step 3: Write the molecule data**

Create `chemistry-10-book/chapter-1-hydrocarbons/data/molecules.js`:

```js
(function (global) {
  var ChapterMolecules = {
    methane: {
      atoms: [
        { element: 'C', x: 0, y: 0, z: 0 },
        { element: 'H', x: 0.63, y: 0.63, z: 0.63 },
        { element: 'H', x: 0.63, y: -0.63, z: -0.63 },
        { element: 'H', x: -0.63, y: 0.63, z: -0.63 },
        { element: 'H', x: -0.63, y: -0.63, z: 0.63 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1 },
        { a: 0, b: 2, order: 1 },
        { a: 0, b: 3, order: 1 },
        { a: 0, b: 4, order: 1 }
      ]
    },

    ethylene: {
      atoms: [
        { element: 'C', x: -0.67, y: 0, z: 0 },
        { element: 'C', x: 0.67, y: 0, z: 0 },
        { element: 'H', x: -1.24, y: 0.93, z: 0 },
        { element: 'H', x: -1.24, y: -0.93, z: 0 },
        { element: 'H', x: 1.24, y: 0.93, z: 0 },
        { element: 'H', x: 1.24, y: -0.93, z: 0 }
      ],
      bonds: [
        { a: 0, b: 1, order: 2 },
        { a: 0, b: 2, order: 1 },
        { a: 0, b: 3, order: 1 },
        { a: 1, b: 4, order: 1 },
        { a: 1, b: 5, order: 1 }
      ]
    },

    benzene: {
      atoms: [
        { element: 'C', x: 1.4, y: 0, z: 0 },
        { element: 'C', x: 0.7, y: 1.212, z: 0 },
        { element: 'C', x: -0.7, y: 1.212, z: 0 },
        { element: 'C', x: -1.4, y: 0, z: 0 },
        { element: 'C', x: -0.7, y: -1.212, z: 0 },
        { element: 'C', x: 0.7, y: -1.212, z: 0 },
        { element: 'H', x: 2.5, y: 0, z: 0 },
        { element: 'H', x: 1.25, y: 2.165, z: 0 },
        { element: 'H', x: -1.25, y: 2.165, z: 0 },
        { element: 'H', x: -2.5, y: 0, z: 0 },
        { element: 'H', x: -1.25, y: -2.165, z: 0 },
        { element: 'H', x: 1.25, y: -2.165, z: 0 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1 },
        { a: 1, b: 2, order: 1 },
        { a: 2, b: 3, order: 1 },
        { a: 3, b: 4, order: 1 },
        { a: 4, b: 5, order: 1 },
        { a: 5, b: 0, order: 1 },
        { a: 0, b: 6, order: 1 },
        { a: 1, b: 7, order: 1 },
        { a: 2, b: 8, order: 1 },
        { a: 3, b: 9, order: 1 },
        { a: 4, b: 10, order: 1 },
        { a: 5, b: 11, order: 1 }
      ]
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChapterMolecules;
  } else {
    global.ChapterMolecules = ChapterMolecules;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `node --test chemistry-10-book/chapter-1-hydrocarbons/data/molecules.test.js`
Expected: PASS — 4 tests, 0 failures.

- [ ] **Step 5: Commit**

```bash
git add chemistry-10-book/chapter-1-hydrocarbons/data/molecules.js chemistry-10-book/chapter-1-hydrocarbons/data/molecules.test.js
git commit -m "feat: add validated 3D coordinates for methane, ethylene and benzene"
```

---

### Task 6: Страницы главы 1 — углеводороды

**Files:**
- Create: `chemistry-10-book/chapter-1-hydrocarbons/page-1-intro.html`
- Create: `chemistry-10-book/chapter-1-hydrocarbons/page-2-methane.html`
- Create: `chemistry-10-book/chapter-1-hydrocarbons/page-3-ethylene-benzene.html`

Every page follows the same shell: load CDN Three.js + OrbitControls, the
shared `lib/*` scripts, the chapter's `data/molecules.js`, then define
`getPageData()` and call `BookCore.renderPage`.

- [ ] **Step 1: Write `page-1-intro.html`**

Create `chemistry-10-book/chapter-1-hydrocarbons/page-1-intro.html`:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Классификация углеводородов — Химия 10 класс</title>
  <link rel="stylesheet" href="../lib/book-style.css">
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="../lib/formula.js"></script>
  <script src="../lib/molecule-viewer.js"></script>
  <script src="../lib/book-core.js"></script>
  <script src="../lib/toc.js"></script>
  <script src="data/molecules.js"></script>
</head>
<body>
  <main id="page-root" class="book-page"></main>
  <script>
    function getPageData() {
      return {
        title: 'Классификация углеводородов',
        blocks: [
          { type: 'heading', text: 'Что такое углеводороды' },
          { type: 'text', text: 'Углеводороды — органические соединения, молекулы которых состоят только из атомов углерода и водорода. Это самый обширный класс органических веществ и основа нефти и природного газа.' },
          { type: 'heading', text: 'Основные классы' },
          { type: 'list', items: [
            'Алканы (предельные углеводороды) — связи между атомами углерода только одинарные, общая формула CnH2n+2',
            'Алкены — содержат одну двойную связь C=C, общая формула CnH2n',
            'Алкины — содержат одну тройную связь C≡C, общая формула CnH2n-2',
            'Арены (ароматические углеводороды) — содержат бензольное кольцо с особой системой связей'
          ] },
          { type: 'text', text: 'В следующих параграфах мы рассмотрим конкретных представителей каждого класса и увидим, как устроены их молекулы в пространстве — для этого на страницах книги встроена интерактивная 3D-модель, которую можно вращать и масштабировать мышью.' }
        ]
      };
    }

    BookCore.renderPage(getPageData(), {
      root: document.getElementById('page-root'),
      toc: BookToc,
      currentDir: 'chapter-1-hydrocarbons',
      currentFile: 'page-1-intro.html',
      molecules: ChapterMolecules,
      MoleculeViewer: window.MoleculeViewer
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Write `page-2-methane.html`**

Create `chemistry-10-book/chapter-1-hydrocarbons/page-2-methane.html` (head is
identical to Step 1 — copy it verbatim, only `<title>` and the inline script differ):

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Метан — Химия 10 класс</title>
  <link rel="stylesheet" href="../lib/book-style.css">
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="../lib/formula.js"></script>
  <script src="../lib/molecule-viewer.js"></script>
  <script src="../lib/book-core.js"></script>
  <script src="../lib/toc.js"></script>
  <script src="data/molecules.js"></script>
</head>
<body>
  <main id="page-root" class="book-page"></main>
  <script>
    function getPageData() {
      return {
        title: 'Метан',
        blocks: [
          { type: 'heading', text: 'Метан CH4 — простейший алкан' },
          { type: 'text', text: 'Метан — первый представитель гомологического ряда алканов и главный компонент природного газа. Его молекула состоит из одного атома углерода, связанного четырьмя одинарными связями с четырьмя атомами водорода.' },
          { type: 'formula', label: 'Молекулярная формула', spec: 'CH4' },
          { type: 'molecule', key: 'methane', caption: 'Молекула метана: атом углерода в центре правильного тетраэдра из атомов водорода' },
          { type: 'heading', text: 'Пространственное строение' },
          { type: 'text', text: 'Все четыре связи C–H равноценны и направлены к вершинам тетраэдра — угол между ними составляет приблизительно 109,5°. Такая форма обусловлена sp3-гибридизацией орбиталей атома углерода и взаимным отталкиванием электронных пар связей. Поверните модель мышью, чтобы увидеть тетраэдрическую симметрию молекулы со всех сторон.' }
        ]
      };
    }

    BookCore.renderPage(getPageData(), {
      root: document.getElementById('page-root'),
      toc: BookToc,
      currentDir: 'chapter-1-hydrocarbons',
      currentFile: 'page-2-methane.html',
      molecules: ChapterMolecules,
      MoleculeViewer: window.MoleculeViewer
    });
  </script>
</body>
</html>
```

- [ ] **Step 3: Write `page-3-ethylene-benzene.html`**

Create `chemistry-10-book/chapter-1-hydrocarbons/page-3-ethylene-benzene.html`:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Этилен и бензол — Химия 10 класс</title>
  <link rel="stylesheet" href="../lib/book-style.css">
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="../lib/formula.js"></script>
  <script src="../lib/molecule-viewer.js"></script>
  <script src="../lib/book-core.js"></script>
  <script src="../lib/toc.js"></script>
  <script src="data/molecules.js"></script>
</head>
<body>
  <main id="page-root" class="book-page"></main>
  <script>
    function getPageData() {
      return {
        title: 'Этилен и бензол',
        blocks: [
          { type: 'heading', text: 'Этилен C2H4' },
          { type: 'text', text: 'Этилен — простейший алкен. Между двумя атомами углерода образуется двойная связь, а сама молекула — плоская: все шесть атомов лежат в одной плоскости.' },
          { type: 'formula', label: 'Молекулярная формула', spec: 'C2H4' },
          { type: 'molecule', key: 'ethylene', caption: 'Молекула этилена: плоское строение, двойная связь C=C между атомами углерода' },
          { type: 'text', text: 'Двойная связь состоит из одной σ- и одной π-связи и делает молекулу более реакционноспособной, чем у алканов: этилен легко вступает в реакции присоединения, например, присоединяет бром или водород по месту разрыва π-связи.' },
          { type: 'heading', text: 'Бензол C6H6' },
          { type: 'text', text: 'Бензол — родоначальник ароматических углеводородов. Шесть атомов углерода образуют правильное шестиугольное кольцо, а химические связи между ними равноценны и занимают промежуточное положение между одинарными и двойными — π-электроны делокализованы по всему кольцу.' },
          { type: 'formula', label: 'Молекулярная формула', spec: 'C6H6' },
          { type: 'molecule', key: 'benzene', caption: 'Молекула бензола: плоское шестиугольное кольцо с делокализованными π-связями' },
          { type: 'text', text: 'Из-за делокализации электронной плотности все связи C–C в кольце имеют одинаковую длину. На 3D-модели они показаны одинарными линиями для простоты, хотя в действительности это особый, ароматический тип связи — именно поэтому бензол гораздо устойчивее к реакциям присоединения, чем этилен.' }
        ]
      };
    }

    BookCore.renderPage(getPageData(), {
      root: document.getElementById('page-root'),
      toc: BookToc,
      currentDir: 'chapter-1-hydrocarbons',
      currentFile: 'page-3-ethylene-benzene.html',
      molecules: ChapterMolecules,
      MoleculeViewer: window.MoleculeViewer
    });
  </script>
</body>
</html>
```

- [ ] **Step 4: Open the chapter in a browser and sanity-check it**

Run: `open "chemistry-10-book/chapter-1-hydrocarbons/page-2-methane.html"`
Expected: page shows the title "Метан", the formula CH₄ with a subscript, a
white box with a rotating/zoomable 3D tetrahedral molecule, and working
"← Классификация углеводородов" / "Оглавление" / "Этилен и бензол →" links.
(Full systematic check across every page happens in Task 9.)

- [ ] **Step 5: Commit**

```bash
git add chemistry-10-book/chapter-1-hydrocarbons/page-1-intro.html \
        chemistry-10-book/chapter-1-hydrocarbons/page-2-methane.html \
        chemistry-10-book/chapter-1-hydrocarbons/page-3-ethylene-benzene.html
git commit -m "feat: add chapter 1 pages (classification, methane, ethylene/benzene)"
```

---

### Task 7: Данные молекулы главы 2 — этанол

**Files:**
- Create: `chemistry-10-book/chapter-2-alcohols/data/molecules.js`
- Test: `chemistry-10-book/chapter-2-alcohols/data/molecules.test.js`

- [ ] **Step 1: Write the failing test**

Create `chemistry-10-book/chapter-2-alcohols/data/molecules.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const molecules = require('./molecules.js');

function assertValidMolecule(name, molecule) {
  assert.ok(Array.isArray(molecule.atoms) && molecule.atoms.length > 0, name + ': atoms must be a non-empty array');
  molecule.atoms.forEach((atom, i) => {
    assert.strictEqual(typeof atom.element, 'string', name + ': atom ' + i + ' needs a string element');
    ['x', 'y', 'z'].forEach((axis) => {
      assert.strictEqual(typeof atom[axis], 'number', name + ': atom ' + i + '.' + axis + ' must be a number');
    });
  });
  assert.ok(Array.isArray(molecule.bonds), name + ': bonds must be an array');
  molecule.bonds.forEach((bond, i) => {
    assert.ok(bond.a >= 0 && bond.a < molecule.atoms.length, name + ': bond ' + i + '.a is out of range');
    assert.ok(bond.b >= 0 && bond.b < molecule.atoms.length, name + ': bond ' + i + '.b is out of range');
    assert.notStrictEqual(bond.a, bond.b, name + ': bond ' + i + ' connects an atom to itself');
  });
}

test('chapter 2 exposes ethanol', () => {
  assert.deepStrictEqual(Object.keys(molecules), ['ethanol']);
});

test('ethanol has a C-C-O backbone with a hydroxyl hydrogen', () => {
  const ethanol = molecules.ethanol;
  assertValidMolecule('ethanol', ethanol);
  assert.strictEqual(ethanol.atoms.filter((a) => a.element === 'C').length, 2);
  assert.strictEqual(ethanol.atoms.filter((a) => a.element === 'O').length, 1);
  assert.strictEqual(ethanol.atoms.filter((a) => a.element === 'H').length, 6);

  const oxygenIndex = ethanol.atoms.findIndex((a) => a.element === 'O');
  const hydroxylBond = ethanol.bonds.find((b) =>
    (b.a === oxygenIndex && ethanol.atoms[b.b].element === 'H') ||
    (b.b === oxygenIndex && ethanol.atoms[b.a].element === 'H'));
  assert.ok(hydroxylBond, 'expected an O-H (hydroxyl) bond');

  const carbonOxygenBond = ethanol.bonds.find((b) =>
    (ethanol.atoms[b.a].element === 'C' && b.b === oxygenIndex) ||
    (ethanol.atoms[b.b].element === 'C' && b.a === oxygenIndex));
  assert.ok(carbonOxygenBond, 'expected a C-O bond linking the hydroxyl group to the carbon chain');
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node --test chemistry-10-book/chapter-2-alcohols/data/molecules.test.js`
Expected: FAIL — `Cannot find module './molecules.js'`.

- [ ] **Step 3: Write the molecule data**

Create `chemistry-10-book/chapter-2-alcohols/data/molecules.js`:

```js
(function (global) {
  var ChapterMolecules = {
    ethanol: {
      atoms: [
        { element: 'C', x: -1.5, y: 0.0, z: 0.0 },
        { element: 'H', x: -2.17, y: 0.83, z: 0.0 },
        { element: 'H', x: -2.17, y: -0.83, z: 0.0 },
        { element: 'H', x: -1.5, y: 0.0, z: 1.0 },
        { element: 'C', x: 0.0, y: 0.6, z: 0.0 },
        { element: 'H', x: 0.0, y: 1.25, z: 0.87 },
        { element: 'H', x: 0.0, y: 1.25, z: -0.87 },
        { element: 'O', x: 1.3, y: -0.2, z: 0.0 },
        { element: 'H', x: 2.0, y: 0.4, z: 0.0 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1 },
        { a: 0, b: 2, order: 1 },
        { a: 0, b: 3, order: 1 },
        { a: 0, b: 4, order: 1 },
        { a: 4, b: 5, order: 1 },
        { a: 4, b: 6, order: 1 },
        { a: 4, b: 7, order: 1 },
        { a: 7, b: 8, order: 1 }
      ]
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChapterMolecules;
  } else {
    global.ChapterMolecules = ChapterMolecules;
  }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `node --test chemistry-10-book/chapter-2-alcohols/data/molecules.test.js`
Expected: PASS — 2 tests, 0 failures.

- [ ] **Step 5: Commit**

```bash
git add chemistry-10-book/chapter-2-alcohols/data/molecules.js chemistry-10-book/chapter-2-alcohols/data/molecules.test.js
git commit -m "feat: add validated 3D coordinates for ethanol"
```

---

### Task 8: Страницы главы 2 — спирты

**Files:**
- Create: `chemistry-10-book/chapter-2-alcohols/page-1-intro.html`
- Create: `chemistry-10-book/chapter-2-alcohols/page-2-ethanol.html`

- [ ] **Step 1: Write `page-1-intro.html`**

Create `chemistry-10-book/chapter-2-alcohols/page-1-intro.html`:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Функциональная группа –OH — Химия 10 класс</title>
  <link rel="stylesheet" href="../lib/book-style.css">
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="../lib/formula.js"></script>
  <script src="../lib/molecule-viewer.js"></script>
  <script src="../lib/book-core.js"></script>
  <script src="../lib/toc.js"></script>
  <script src="data/molecules.js"></script>
</head>
<body>
  <main id="page-root" class="book-page"></main>
  <script>
    function getPageData() {
      return {
        title: 'Функциональная группа –OH',
        blocks: [
          { type: 'heading', text: 'Что такое спирты' },
          { type: 'text', text: 'Спирты — органические соединения, в молекулах которых один или несколько атомов водорода углеводорода замещены на гидроксильную группу –OH. Именно эта группа определяет характерные химические свойства спиртов и называется функциональной группой.' },
          { type: 'heading', text: 'Классификация' },
          { type: 'list', items: [
            'По числу групп –OH: одноатомные (одна группа) и многоатомные (несколько групп, например, этиленгликоль и глицерин)',
            'По типу атома углерода, связанного с группой –OH: первичные, вторичные и третичные спирты',
            'По строению углеводородного радикала: предельные, непредельные и ароматические спирты'
          ] },
          { type: 'text', text: 'Дальше мы подробно рассмотрим простейший предельный одноатомный спирт — этанол — и посмотрим, как расположена в его молекуле гидроксильная группа.' }
        ]
      };
    }

    BookCore.renderPage(getPageData(), {
      root: document.getElementById('page-root'),
      toc: BookToc,
      currentDir: 'chapter-2-alcohols',
      currentFile: 'page-1-intro.html',
      molecules: ChapterMolecules,
      MoleculeViewer: window.MoleculeViewer
    });
  </script>
</body>
</html>
```

- [ ] **Step 2: Write `page-2-ethanol.html`**

Create `chemistry-10-book/chapter-2-alcohols/page-2-ethanol.html`. Note the
second `formula` block uses the segment-list spec (`{ segments: [...] }`) to
render a condensed structural formula — exercising the branch of
`Formula.render` that the molecular-formula pages don't:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Этанол — Химия 10 класс</title>
  <link rel="stylesheet" href="../lib/book-style.css">
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script src="../lib/formula.js"></script>
  <script src="../lib/molecule-viewer.js"></script>
  <script src="../lib/book-core.js"></script>
  <script src="../lib/toc.js"></script>
  <script src="data/molecules.js"></script>
</head>
<body>
  <main id="page-root" class="book-page"></main>
  <script>
    function getPageData() {
      return {
        title: 'Этанол',
        blocks: [
          { type: 'heading', text: 'Строение молекулы этанола' },
          { type: 'text', text: 'Этанол (этиловый спирт) — простейший представитель предельных одноатомных спиртов. Его молекула состоит из углеводородного радикала –C2H5 и гидроксильной группы –OH, связанной с атомом углерода одинарной связью.' },
          { type: 'formula', label: 'Молекулярная формула', spec: 'C2H6O' },
          { type: 'formula', label: 'Структурная формула', spec: { segments: [
            { text: 'CH', sub: '3' },
            { text: '-CH' },
            { text: '', sub: '2' },
            { text: '-OH' }
          ] } },
          { type: 'molecule', key: 'ethanol', caption: 'Молекула этанола: гидроксильная группа –OH на конце углеродной цепи' },
          { type: 'heading', text: 'Свойства, связанные с группой –OH' },
          { type: 'text', text: 'Атом кислорода в группе –OH оттягивает на себя электронную плотность связи O–H, что делает эту связь полярной. Благодаря этому молекулы этанола образуют водородные связи друг с другом и с молекулами воды — этим объясняется его неограниченная растворимость в воде и сравнительно высокая температура кипения для столь небольшой молекулы.' }
        ]
      };
    }

    BookCore.renderPage(getPageData(), {
      root: document.getElementById('page-root'),
      toc: BookToc,
      currentDir: 'chapter-2-alcohols',
      currentFile: 'page-2-ethanol.html',
      molecules: ChapterMolecules,
      MoleculeViewer: window.MoleculeViewer
    });
  </script>
</body>
</html>
```

- [ ] **Step 3: Open the chapter in a browser and sanity-check it**

Run: `open "chemistry-10-book/chapter-2-alcohols/page-2-ethanol.html"`
Expected: page shows "Этанол", a molecular formula C₂H₆O, a condensed
structural formula rendered as CH₃-CH₂-OH (with the "3" and "2" as
subscripts), a rotatable 3D model with a red oxygen atom, and "← Функциональная
группа –OH" / "Оглавление" navigation links (no "next" link — this is the last
page in the book).

- [ ] **Step 4: Commit**

```bash
git add chemistry-10-book/chapter-2-alcohols/page-1-intro.html chemistry-10-book/chapter-2-alcohols/page-2-ethanol.html
git commit -m "feat: add chapter 2 pages (functional group intro, ethanol)"
```

---

### Task 9: Сквозная проверка книги в браузере

**Files:** none created — verification only, using the Playwright browser tools.

- [ ] **Step 1: Walk every page and capture the DOM + console**

For each of the 6 pages below, navigate to it with
`mcp__plugin_playwright_playwright__browser_navigate` (file:// URL under
`chemistry-10-book/`), then call
`mcp__plugin_playwright_playwright__browser_snapshot` and
`mcp__plugin_playwright_playwright__browser_console_messages`:

1. `index.html`
2. `chapter-1-hydrocarbons/page-1-intro.html`
3. `chapter-1-hydrocarbons/page-2-methane.html`
4. `chapter-1-hydrocarbons/page-3-ethylene-benzene.html`
5. `chapter-2-alcohols/page-1-intro.html`
6. `chapter-2-alcohols/page-2-ethanol.html`

Expected for each page:
- The snapshot shows the expected `<h1>` title, all body text blocks, formula
  spans containing `<sub>`/`<sup>` where applicable, and a `.molecule-viewport`
  containing a `<canvas>` element (proof Three.js mounted a WebGL scene).
- `browser_console_messages` contains no `error`-level entries (no
  "THREE is not defined", no 404s for `lib/*` or CDN scripts, no thrown
  exceptions from `BookCore.renderPage`).
- Navigation links (`← prev`, `Оглавление`, `next →`) point at the files
  predicted by `BookToc`/`computeNav` (first page has no prev, last page has
  no next, the boundary page `page-3-ethylene-benzene.html` links forward to
  `../chapter-2-alcohols/page-1-intro.html`).

- [ ] **Step 2: Visually confirm the 3D viewer is interactive**

On `chapter-1-hydrocarbons/page-2-methane.html`, use
`mcp__plugin_playwright_playwright__browser_take_screenshot` to capture the
molecule viewport, then use
`mcp__plugin_playwright_playwright__browser_drag` across the `.molecule-viewport`
canvas and take a second screenshot. Expected: the two screenshots show the
molecule rotated to a different orientation (OrbitControls responding to
mouse drag), confirming the viewer is interactive and not a static image.

- [ ] **Step 3: Fix anything Step 1 or Step 2 surfaced**

If the snapshot, console, navigation, or screenshots reveal a problem (missing
block, console error, broken link, static/non-rotating viewer), open the
relevant file from Tasks 1–8, fix it, and re-run the affected check from
Step 1 or Step 2 until everything passes. Do not move on with a known-broken
page.

- [ ] **Step 4: Final commit**

If Step 3 required fixes:
```bash
git add chemistry-10-book/
git commit -m "fix: address issues found during end-to-end browser verification"
```
If Step 3 required no fixes, no commit is needed — the book is complete as of
the Task 8 commit.

---

## Summary of what you'll have at the end

A `chemistry-10-book/` folder that opens via `file://index.html`, contains two
chapters (5 content pages total) covering hydrocarbons and alcohols, where:
- every page's text lives in a `getPageData()` JSON literal inside its own
  HTML file,
- `lib/molecule-viewer.js` is a standalone Three.js-based 3D library any page
  can call via `MoleculeViewer.mount(element, json)`,
- `lib/formula.js` is a standalone formula renderer any page can call via
  `Formula.render(spec)`,
- editing the book means editing JSON (page blocks, molecule coordinates, the
  table of contents) — no HTML/CSS changes required for routine content edits.
