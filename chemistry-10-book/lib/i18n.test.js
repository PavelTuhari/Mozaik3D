const test = require('node:test');
const assert = require('node:assert');
const I18n = require('./i18n.js');

test('LANGUAGES lists ru, ro and en with short labels', () => {
  const codes = I18n.LANGUAGES.map((lang) => lang.code);
  assert.deepStrictEqual(codes, ['ru', 'ro', 'en']);
  I18n.LANGUAGES.forEach((lang) => {
    assert.strictEqual(typeof lang.label, 'string');
    assert.ok(lang.label.length > 0);
  });
});

test('DEFAULT_LANG is ru', () => {
  assert.strictEqual(I18n.DEFAULT_LANG, 'ru');
});

test('t looks up a string in the requested language', () => {
  assert.strictEqual(I18n.t('toc', 'ru'), 'Оглавление');
  assert.strictEqual(I18n.t('toc', 'ro'), 'Cuprins');
  assert.strictEqual(I18n.t('toc', 'en'), 'Contents');
});

test('t falls back to the default language for an unknown language code', () => {
  assert.strictEqual(I18n.t('toc', 'fr'), I18n.t('toc', I18n.DEFAULT_LANG));
});

test('t substitutes {placeholder} variables from the vars argument', () => {
  assert.strictEqual(
    I18n.t('moleculeLoadError', 'en', { key: 'methane' }),
    'Failed to load the 3D model "methane"'
  );
  assert.strictEqual(
    I18n.t('moleculeLoadError', 'ru', { key: 'methane' }),
    'Не удалось загрузить 3D-модель «methane»'
  );
});

test('renderSwitcher marks the active language and links the others', () => {
  const html = I18n.renderSwitcher('ro');
  assert.match(html, /<nav class="lang-switcher">/);
  assert.match(html, /<span class="lang-link lang-active">RO<\/span>/);
  assert.match(html, /<a href="#" class="lang-link" data-lang="ru">RU<\/a>/);
  assert.match(html, /<a href="#" class="lang-link" data-lang="en">EN<\/a>/);
  assert.match(html, /<span class="lang-sep"> · <\/span>/);
});

test('getLang returns the default language when localStorage has no value', () => {
  const fakeStorage = {
    getItem: () => null,
    setItem: () => {}
  };
  assert.strictEqual(I18n.getLang(fakeStorage), 'ru');
});

test('getLang returns the stored language when it is a known code', () => {
  const fakeStorage = {
    getItem: () => 'en',
    setItem: () => {}
  };
  assert.strictEqual(I18n.getLang(fakeStorage), 'en');
});

test('getLang falls back to the default language when the stored value is unknown', () => {
  const fakeStorage = {
    getItem: () => 'fr',
    setItem: () => {}
  };
  assert.strictEqual(I18n.getLang(fakeStorage), 'ru');
});
