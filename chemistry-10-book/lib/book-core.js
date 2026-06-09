(function (global) {
  var isNode = typeof module !== 'undefined' && module.exports;
  var Formula = isNode ? require('./formula.js') : global.Formula;
  var I18n = isNode ? require('./i18n.js') : global.I18n;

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
      case 'glb': {
        var annotJson = JSON.stringify(block.annotations || [])
          .replace(/<\/script/gi, '<\\/script');
        return '<div class="glb-slot"' +
          ' data-glb-url="' + escapeHtml(block.url) + '"' +
          ' data-glb-title="' + escapeHtml(block.title || '') + '">' +
          '<script type="application/json" class="glb-annotations-data">' +
          annotJson + '<\/script>' +
          '<div class="glb-slot-info">' +
          '<div class="glb-slot-title">' + escapeHtml(block.title || '') + '</div>' +
          (block.description ? '<div class="glb-slot-desc">' + escapeHtml(block.description) + '</div>' : '') +
          '</div>' +
          '<button class="glb-open-btn">' + escapeHtml(block.buttonLabel) + '</button>' +
          '</div>';
      }
      default:
        throw new TypeError('blockToHtml: unknown block type "' + block.type + '"');
    }
  }

  function flattenToc(toc) {
    var flat = [];
    toc.chapters.forEach(function (chapter) {
      chapter.pages.forEach(function (page) {
        flat.push({ dir: chapter.dir, file: page.file, titles: page.titles });
      });
    });
    return flat;
  }

  function localizedTitle(titles, lang) {
    return titles[lang] || titles[I18n.DEFAULT_LANG];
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

  function renderNav(currentDir, nav, lang) {
    var prev = nav.prev
      ? '<a class="nav-link nav-prev" href="' + relativeLink(currentDir, nav.prev) + '">&larr; ' + escapeHtml(localizedTitle(nav.prev.titles, lang)) + '</a>'
      : '<span></span>';
    var next = nav.next
      ? '<a class="nav-link nav-next" href="' + relativeLink(currentDir, nav.next) + '">' + escapeHtml(localizedTitle(nav.next.titles, lang)) + ' &rarr;</a>'
      : '<span></span>';
    return '<nav class="book-nav">' + prev +
      '<a class="nav-link nav-toc" href="../index.html">' + escapeHtml(I18n.t('toc', lang)) + '</a>' + next + '</nav>';
  }

  function renderPage(pageData, context) {
    var root = context.root;
    var nav = computeNav(context.toc, context.currentDir, context.currentFile);
    var lang = context.lang || I18n.DEFAULT_LANG;

    document.documentElement.lang = lang;
    document.title = pageData.title + ' ' + I18n.t('titleSuffix', lang);
    root.innerHTML =
      '<div class="book-header"><h1 class="book-title">' + escapeHtml(pageData.title) + '</h1>' +
      I18n.renderSwitcher(lang) + '</div>' +
      pageData.blocks.map(blockToHtml).join('\n') +
      renderNav(context.currentDir, nav, lang);

    I18n.bindSwitcher(root);

    if (!isNode && typeof global.GlbViewer !== 'undefined') {
      global.GlbViewer.initAll(root, lang);
    }

    var molecules = context.molecules || {};
    var MoleculeViewer = context.MoleculeViewer;
    var unavailableMessage = I18n.t('moleculeViewerUnavailable', lang);
    var boxes = root.querySelectorAll('[data-molecule-key]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var key = box.getAttribute('data-molecule-key');
      var data = molecules[key];
      var viewport = box.querySelector('.molecule-viewport');
      if (data && MoleculeViewer && viewport) {
        MoleculeViewer.mount(viewport, data, { unavailableMessage: unavailableMessage });
      } else if (viewport) {
        viewport.textContent = I18n.t('moleculeLoadError', lang, { key: key });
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
