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

test('chapter 1 exposes methane, ethylene and benzene', () => {
  assert.deepStrictEqual(Object.keys(molecules).sort(), ['benzene', 'ethylene', 'methane']);
});

test('methane is a carbon centre with four hydrogens', () => {
  const methane = molecules.methane;
  assertValidMolecule('methane', methane);
  assert.strictEqual(methane.atoms.filter((a) => a.element === 'C').length, 1);
  assert.strictEqual(methane.atoms.filter((a) => a.element === 'H').length, 4);
  assert.strictEqual(methane.bonds.length, 4);
});

test('ethylene has a carbon-carbon double bond', () => {
  const ethylene = molecules.ethylene;
  assertValidMolecule('ethylene', ethylene);
  const ccBond = ethylene.bonds.find((b) =>
    ethylene.atoms[b.a].element === 'C' && ethylene.atoms[b.b].element === 'C');
  assert.ok(ccBond, 'expected a C-C bond');
  assert.strictEqual(ccBond.order, 2);
});

test('benzene is a six-carbon ring with six hydrogens', () => {
  const benzene = molecules.benzene;
  assertValidMolecule('benzene', benzene);
  assert.strictEqual(benzene.atoms.filter((a) => a.element === 'C').length, 6);
  assert.strictEqual(benzene.atoms.filter((a) => a.element === 'H').length, 6);
  assert.strictEqual(benzene.bonds.length, 12);
});
