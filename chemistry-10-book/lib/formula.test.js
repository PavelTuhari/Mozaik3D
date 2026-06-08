const test = require('node:test');
const assert = require('node:assert');
const Formula = require('./formula.js');

test('renders simple molecular formula with subscripts', () => {
  assert.strictEqual(Formula.render('C2H6O'), 'C<sub>2</sub>H<sub>6</sub>O');
});

test('omits subscript for elements without a count', () => {
  assert.strictEqual(Formula.render('C6H6'), 'C<sub>6</sub>H<sub>6</sub>');
});

test('renders condensed structural formula from a segment list', () => {
  const html = Formula.render({
    segments: [
      { text: 'CH', sub: '3' },
      { text: '-CH' },
      { text: '', sub: '2' },
      { text: '-OH' }
    ]
  });
  assert.strictEqual(html, 'CH<sub>3</sub>-CH<sub>2</sub>-OH');
});

test('renders superscripts for ions', () => {
  assert.strictEqual(
    Formula.render({ segments: [{ text: 'OH', sup: '-' }] }),
    'OH<sup>-</sup>'
  );
});

test('throws a TypeError for an unsupported spec shape', () => {
  assert.throws(() => Formula.render(42), TypeError);
});
