const test = require('node:test');
const assert = require('node:assert');
const MoleculeViewer = require('./molecule-viewer.js');

test('mount uses a custom unavailable message when Three.js has not loaded', () => {
  const container = {};
  const result = MoleculeViewer.mount(container, { atoms: [], bonds: [] }, { unavailableMessage: 'Custom message' });
  assert.strictEqual(result, null);
  assert.strictEqual(container.textContent, 'Custom message');
});

test('mount falls back to the built-in Russian message when no override is given', () => {
  const container = {};
  const result = MoleculeViewer.mount(container, { atoms: [], bonds: [] });
  assert.strictEqual(result, null);
  assert.match(container.textContent, /Three\.js/);
});
