(function (global) {
  var BookToc = {
    chapters: [
      {
        dir: 'chapter-1-hydrocarbons',
        titles: {
          ru: 'Глава 1. Углеводороды',
          ro: 'Capitolul 1. Hidrocarburi',
          en: 'Chapter 1. Hydrocarbons'
        },
        pages: [
          {
            file: 'page-1-intro.html',
            titles: {
              ru: 'Классификация углеводородов',
              ro: 'Clasificarea hidrocarburilor',
              en: 'Classification of hydrocarbons'
            }
          },
          {
            file: 'page-2-methane.html',
            titles: { ru: 'Метан', ro: 'Metan', en: 'Methane' }
          },
          {
            file: 'page-3-ethylene-benzene.html',
            titles: {
              ru: 'Этилен и бензол',
              ro: 'Etilenă și benzen',
              en: 'Ethylene and benzene'
            }
          }
        ]
      },
      {
        dir: 'chapter-2-alcohols',
        titles: {
          ru: 'Глава 2. Спирты',
          ro: 'Capitolul 2. Alcooli',
          en: 'Chapter 2. Alcohols'
        },
        pages: [
          {
            file: 'page-1-intro.html',
            titles: {
              ru: 'Функциональная группа –OH',
              ro: 'Grupa funcțională –OH',
              en: 'The –OH functional group'
            }
          },
          {
            file: 'page-2-ethanol.html',
            titles: { ru: 'Этанол', ro: 'Etanol', en: 'Ethanol' }
          }
        ]
      },
      {
        dir: 'chapter-3-molecular-orbitals',
        titles: {
          ru: 'Глава 3. Молекулярные орбитали',
          ro: 'Capitolul 3. Orbitale moleculare',
          en: 'Chapter 3. Molecular Orbitals'
        },
        pages: [
          {
            file: 'page-1-theory.html',
            titles: {
              ru: 'Теория молекулярных орбиталей',
              ro: 'Teoria orbitalelor moleculare',
              en: 'Molecular orbital theory'
            }
          }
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
