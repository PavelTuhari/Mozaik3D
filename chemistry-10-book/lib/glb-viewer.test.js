const test = require('node:test');
const assert = require('node:assert');
const GlbViewer = require('./glb-viewer.js');

test('GlbViewer exports initAll, openViewer, LABELS and DEFAULT_LANG', () => {
  assert.strictEqual(typeof GlbViewer.initAll, 'function');
  assert.strictEqual(typeof GlbViewer.openViewer, 'function');
  assert.strictEqual(typeof GlbViewer.LABELS, 'object');
  assert.strictEqual(GlbViewer.DEFAULT_LANG, 'ru');
});

test('LABELS has required keys in all three languages', () => {
  var keys = ['loading', 'error', 'close', 'unavailable', 'hint'];
  var langs = ['ru', 'ro', 'en'];
  keys.forEach(function (key) {
    langs.forEach(function (lang) {
      assert.ok(
        GlbViewer.LABELS[key][lang] && GlbViewer.LABELS[key][lang].length > 0,
        'LABELS.' + key + '.' + lang + ' must be a non-empty string'
      );
    });
  });
});

test('LABELS strings are distinct across languages for each key', () => {
  Object.keys(GlbViewer.LABELS).forEach(function (key) {
    var entry = GlbViewer.LABELS[key];
    assert.notStrictEqual(entry.ru, entry.en, key + ': ru and en must differ');
    assert.notStrictEqual(entry.ru, entry.ro, key + ': ru and ro must differ');
  });
});

test('initAll does nothing when root has no querySelectorAll (Node env)', () => {
  assert.doesNotThrow(function () {
    GlbViewer.initAll(null, 'ru');
    GlbViewer.initAll(undefined, 'en');
    GlbViewer.initAll({}, 'ro');
  });
});
