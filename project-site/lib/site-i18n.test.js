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
