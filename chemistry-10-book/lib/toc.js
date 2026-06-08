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
