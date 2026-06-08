(function (global) {
  var ChapterMolecules = {
    ethanol: {
      atoms: [
        { element: 'C', x: -1.5, y: 0.0, z: 0.0 },
        { element: 'H', x: -2.17, y: 0.83, z: 0.0 },
        { element: 'H', x: -2.17, y: -0.83, z: 0.0 },
        { element: 'H', x: -1.5, y: 0.0, z: 1.0 },
        { element: 'C', x: 0.0, y: 0.6, z: 0.0 },
        { element: 'H', x: 0.0, y: 1.25, z: 0.87 },
        { element: 'H', x: 0.0, y: 1.25, z: -0.87 },
        { element: 'O', x: 1.3, y: -0.2, z: 0.0 },
        { element: 'H', x: 2.0, y: 0.4, z: 0.0 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1 },
        { a: 0, b: 2, order: 1 },
        { a: 0, b: 3, order: 1 },
        { a: 0, b: 4, order: 1 },
        { a: 4, b: 5, order: 1 },
        { a: 4, b: 6, order: 1 },
        { a: 4, b: 7, order: 1 },
        { a: 7, b: 8, order: 1 }
      ]
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChapterMolecules;
  } else {
    global.ChapterMolecules = ChapterMolecules;
  }
})(typeof window !== 'undefined' ? window : globalThis);
