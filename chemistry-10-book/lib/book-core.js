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
