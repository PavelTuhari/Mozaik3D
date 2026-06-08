(function (global) {
  var ChapterMolecules = {
    methane: {
      atoms: [
        { element: 'C', x: 0, y: 0, z: 0 },
        { element: 'H', x: 0.63, y: 0.63, z: 0.63 },
        { element: 'H', x: 0.63, y: -0.63, z: -0.63 },
        { element: 'H', x: -0.63, y: 0.63, z: -0.63 },
        { element: 'H', x: -0.63, y: -0.63, z: 0.63 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1 },
        { a: 0, b: 2, order: 1 },
        { a: 0, b: 3, order: 1 },
        { a: 0, b: 4, order: 1 }
      ]
    },

    ethylene: {
      atoms: [
        { element: 'C', x: -0.67, y: 0, z: 0 },
        { element: 'C', x: 0.67, y: 0, z: 0 },
        { element: 'H', x: -1.24, y: 0.93, z: 0 },
        { element: 'H', x: -1.24, y: -0.93, z: 0 },
        { element: 'H', x: 1.24, y: 0.93, z: 0 },
        { element: 'H', x: 1.24, y: -0.93, z: 0 }
      ],
      bonds: [
        { a: 0, b: 1, order: 2 },
        { a: 0, b: 2, order: 1 },
        { a: 0, b: 3, order: 1 },
        { a: 1, b: 4, order: 1 },
        { a: 1, b: 5, order: 1 }
      ]
    },

    benzene: {
      atoms: [
        { element: 'C', x: 1.4, y: 0, z: 0 },
        { element: 'C', x: 0.7, y: 1.212, z: 0 },
        { element: 'C', x: -0.7, y: 1.212, z: 0 },
        { element: 'C', x: -1.4, y: 0, z: 0 },
        { element: 'C', x: -0.7, y: -1.212, z: 0 },
        { element: 'C', x: 0.7, y: -1.212, z: 0 },
        { element: 'H', x: 2.5, y: 0, z: 0 },
        { element: 'H', x: 1.25, y: 2.165, z: 0 },
        { element: 'H', x: -1.25, y: 2.165, z: 0 },
        { element: 'H', x: -2.5, y: 0, z: 0 },
        { element: 'H', x: -1.25, y: -2.165, z: 0 },
        { element: 'H', x: 1.25, y: -2.165, z: 0 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1 },
        { a: 1, b: 2, order: 1 },
        { a: 2, b: 3, order: 1 },
        { a: 3, b: 4, order: 1 },
        { a: 4, b: 5, order: 1 },
        { a: 5, b: 0, order: 1 },
        { a: 0, b: 6, order: 1 },
        { a: 1, b: 7, order: 1 },
        { a: 2, b: 8, order: 1 },
        { a: 3, b: 9, order: 1 },
        { a: 4, b: 10, order: 1 },
        { a: 5, b: 11, order: 1 }
      ]
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChapterMolecules;
  } else {
    global.ChapterMolecules = ChapterMolecules;
  }
})(typeof window !== 'undefined' ? window : globalThis);
