(function (global) {
  var STORAGE_KEY = 'chem10-lang';
  var DEFAULT_LANG = 'ru';

  var LANGUAGES = [
    { code: 'ru', label: 'RU' },
    { code: 'ro', label: 'RO' },
    { code: 'en', label: 'EN' }
  ];

  var STRINGS = {
    toc: {
      ru: 'Оглавление',
      ro: 'Cuprins',
      en: 'Contents'
    },
    titleSuffix: {
      ru: '— Химия 10 класс',
      ro: '— Chimie, clasa a X-a',
      en: '— Chemistry, Grade 10'
    },
    moleculeLoadError: {
      ru: 'Не удалось загрузить 3D-модель «{key}»',
      ro: 'Nu s-a putut încărca modelul 3D „{key}”',
      en: 'Failed to load the 3D model "{key}"'
    },
    moleculeViewerUnavailable: {
      ru: '3D-просмотрщик недоступен: библиотека Three.js не загрузилась (нужно подключение к интернету).',
      ro: 'Vizualizatorul 3D nu este disponibil: biblioteca Three.js nu s-a încărcat (este necesară o conexiune la internet).',
      en: '3D viewer unavailable: the Three.js library failed to load (an internet connection is required).'
    }
  };

  var KNOWN_CODES = LANGUAGES.map(function (lang) { return lang.code; });

  function isKnownCode(code) {
    return KNOWN_CODES.indexOf(code) !== -1;
  }

  function defaultStorage() {
    try {
      return global.localStorage || null;
    } catch (e) {
      return null;
    }
  }

  function getLang(storage) {
    var store = storage || defaultStorage();
    if (!store) return DEFAULT_LANG;
    try {
      var stored = store.getItem(STORAGE_KEY);
      return isKnownCode(stored) ? stored : DEFAULT_LANG;
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function setLang(code, storage) {
    if (!isKnownCode(code)) return;
    var store = storage || defaultStorage();
    if (store) {
      try {
        store.setItem(STORAGE_KEY, code);
      } catch (e) {
        // Ignore storage failures (e.g. private browsing) — switcher still reloads.
      }
    }
    if (typeof global.location !== 'undefined' && global.location.reload) {
      global.location.reload();
    }
  }

  function t(key, lang, vars) {
    var entry = STRINGS[key] || {};
    var template = entry[lang] || entry[DEFAULT_LANG] || '';
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, function (match, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match;
    });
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

  var I18n = {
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
    module.exports = I18n;
  } else {
    global.I18n = I18n;
  }
})(typeof window !== 'undefined' ? window : globalThis);
