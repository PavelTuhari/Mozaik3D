(function (global) {
  var ELEMENT_COLORS = { H: 0xffffff, C: 0x444444, O: 0xff3b3b, N: 0x3b6bff };
  var ELEMENT_RADII = { H: 0.32, C: 0.45, O: 0.42, N: 0.42 };
  var DEFAULT_COLOR = 0xcccccc;
  var DEFAULT_RADIUS = 0.4;
  var BOND_RADIUS = 0.12;
  var BOND_COLOR = 0x999999;

  function colorFor(element) {
    return ELEMENT_COLORS.hasOwnProperty(element) ? ELEMENT_COLORS[element] : DEFAULT_COLOR;
  }

  function radiusFor(element) {
    return ELEMENT_RADII.hasOwnProperty(element) ? ELEMENT_RADII[element] : DEFAULT_RADIUS;
  }

  function buildAtom(atom) {
    var geometry = new THREE.SphereGeometry(radiusFor(atom.element), 24, 16);
    var material = new THREE.MeshStandardMaterial({ color: colorFor(atom.element) });
    var mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(atom.x, atom.y, atom.z);
    return mesh;
  }

  function buildBond(from, to) {
    var start = new THREE.Vector3(from.x, from.y, from.z);
    var end = new THREE.Vector3(to.x, to.y, to.z);
    var direction = new THREE.Vector3().subVectors(end, start);
    var length = direction.length();

    var geometry = new THREE.CylinderGeometry(BOND_RADIUS, BOND_RADIUS, length, 12);
    var material = new THREE.MeshStandardMaterial({ color: BOND_COLOR });
    var mesh = new THREE.Mesh(geometry, material);

    mesh.position.copy(start).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
    return mesh;
  }

  function mount(container, moleculeData, options) {
    if (typeof THREE === 'undefined') {
      var message = (options && options.unavailableMessage) ||
        '3D-просмотрщик недоступен: библиотека Three.js не загрузилась (нужно подключение к интернету).';
      container.textContent = message;
      return null;
    }

    var width = container.clientWidth || 320;
    var height = container.clientHeight || 320;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f6fb);

    var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 6);

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    var keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
    keyLight.position.set(5, 5, 5);
    scene.add(keyLight);

    var group = new THREE.Group();
    moleculeData.atoms.forEach(function (atom) { group.add(buildAtom(atom)); });
    (moleculeData.bonds || []).forEach(function (bond) {
      group.add(buildBond(moleculeData.atoms[bond.a], moleculeData.atoms[bond.b]));
    });
    scene.add(group);

    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    var frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    return {
      dispose: function () {
        cancelAnimationFrame(frameId);
        controls.dispose();
        renderer.dispose();
        container.innerHTML = '';
      }
    };
  }

  var MoleculeViewer = { mount: mount };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoleculeViewer;
  } else {
    global.MoleculeViewer = MoleculeViewer;
  }
})(typeof window !== 'undefined' ? window : globalThis);
