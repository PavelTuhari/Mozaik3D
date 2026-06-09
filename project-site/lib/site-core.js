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
    { id: 'guide-student',   file: 'guide-student.html',   titles: { ru: 'Руководство школьника',      ro: 'Ghid pentru elevi',      en: "Student's guide"   } },
    { id: 'news',            file: 'news.html',            titles: { ru: 'Новости',                    ro: 'Noutăți',               en: 'News'              } }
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
