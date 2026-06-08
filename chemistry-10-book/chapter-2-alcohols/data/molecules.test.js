const test = require('node:test');
const assert = require('node:assert');
const molecules = require('./molecules.js');

function assertValidMolecule(name, molecule) {
  assert.ok(Array.isArray(molecule.atoms) && molecule.atoms.length > 0, name + ': atoms must be a non-empty array');
  molecule.atoms.forEach((atom, i) => {
    assert.strictEqual(typeof atom.element, 'string', name + ': atom ' + i + ' needs a string element');
    ['x', 'y', 'z'].forEach((axis) => {
      assert.strictEqual(typeof atom[axis], 'number', name + ': atom ' + i + '.' + axis + ' must be a number');
    });
  });
  assert.ok(Array.isArray(molecule.bonds), name + ': bonds must be an array');
  molecule.bonds.forEach((bond, i) => {
    assert.ok(bond.a >= 0 && bond.a < molecule.atoms.length, name + ': bond ' + i + '.a is out of range');
    assert.ok(bond.b >= 0 && bond.b < molecule.atoms.length, name + ': bond ' + i + '.b is out of range');
    assert.notStrictEqual(bond.a, bond.b, name + ': bond ' + i + ' connects an atom to itself');
  });
}

test('chapter 2 exposes ethanol', () => {
  assert.deepStrictEqual(Object.keys(molecules), ['ethanol']);
});

test('ethanol has a C-C-O backbone with a hydroxyl hydrogen', () => {
  const ethanol = molecules.ethanol;
  assertValidMolecule('ethanol', ethanol);
  assert.strictEqual(ethanol.atoms.filter((a) => a.element === 'C').length, 2);
  assert.strictEqual(ethanol.atoms.filter((a) => a.element === 'O').length, 1);
  assert.strictEqual(ethanol.atoms.filter((a) => a.element === 'H').length, 6);

  const oxygenIndex = ethanol.atoms.findIndex((a) => a.element === 'O');
  const hydroxylBond = ethanol.bonds.find((b) =>
    (b.a === oxygenIndex && ethanol.atoms[b.b].element === 'H') ||
    (b.b === oxygenIndex && ethanol.atoms[b.a].element === 'H'));
  assert.ok(hydroxylBond, 'expected an O-H (hydroxyl) bond');

  const carbonOxygenBond = ethanol.bonds.find((b) =>
    (ethanol.atoms[b.a].element === 'C' && b.b === oxygenIndex) ||
    (ethanol.atoms[b.b].element === 'C' && b.a === oxygenIndex));
  assert.ok(carbonOxygenBond, 'expected a C-O bond linking the hydroxyl group to the carbon chain');
});
