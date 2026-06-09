(function (global) {
  var isNode = typeof module !== 'undefined' && module.exports;

  var DEFAULT_LANG = 'ru';
  var GLTF_CDN = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';

  var LABELS = {
    loading: {
      ru: 'Загрузка 3D-модели…',
      ro: 'Se încarcă modelul 3D…',
      en: 'Loading 3D model…'
    },
    error: {
      ru: 'Не удалось загрузить 3D-модель.',
      ro: 'Modelul 3D nu a putut fi încărcat.',
      en: 'Failed to load the 3D model.'
    },
    close: {
      ru: 'Закрыть',
      ro: 'Închide',
      en: 'Close'
    },
    unavailable: {
      ru: '3D-просмотр недоступен: библиотека Three.js не загружена.',
      ro: 'Vizualizarea 3D nu este disponibilă: Three.js nu este încărcat.',
      en: '3D viewer unavailable: Three.js library not loaded.'
    },
    hint: {
      ru: 'Перетащите для вращения · Колесо мыши — масштаб',
      ro: 'Trageți pentru rotire · Rotița mouse-ului — zoom',
      en: 'Drag to rotate · Mouse wheel to zoom'
    }
  };

  function t(key, lang) {
    var entry = LABELS[key] || {};
    return entry[lang] || entry[DEFAULT_LANG] || '';
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function injectStyles() {
    if (isNode || !global.document || global.document.getElementById('glb-viewer-css')) return;
    var el = global.document.createElement('style');
    el.id = 'glb-viewer-css';
    el.textContent =
      '.glb-slot{margin:1.5rem 0;padding:1rem 1.25rem;background:#fff;border:1px solid #d8deeb;' +
        'border-radius:8px;display:flex;align-items:center;gap:1rem;flex-wrap:wrap}' +
      '.glb-slot-info{flex:1;min-width:0}' +
      '.glb-slot-title{font-weight:600;color:#1f2733;font-size:1rem;margin-bottom:.25rem}' +
      '.glb-slot-desc{font-size:.88rem;color:#5b6573}' +
      '.glb-open-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.5rem 1.2rem;' +
        'background:#2f6fed;color:#fff;border:none;border-radius:6px;font-size:.9rem;' +
        'cursor:pointer;transition:background .15s;white-space:nowrap;flex-shrink:0}' +
      '.glb-open-btn:hover{background:#1a5ad4}' +
      '.glb-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:9999;' +
        'display:flex;align-items:center;justify-content:center}' +
      '.glb-modal{background:#111827;border-radius:12px;' +
        'width:min(92vw,920px);height:min(88vh,680px);' +
        'display:flex;flex-direction:column;overflow:hidden;' +
        'box-shadow:0 24px 64px rgba(0,0,0,.65)}' +
      '.glb-modal-hdr{display:flex;justify-content:space-between;align-items:center;' +
        'padding:.65rem 1rem;background:#1f2937;color:#f9fafb;font-size:.95rem;font-weight:600;gap:.5rem;' +
        'flex-shrink:0}' +
      '.glb-modal-close{background:none;border:none;color:#9ca3af;font-size:1.5rem;' +
        'line-height:1;cursor:pointer;padding:.15rem .5rem;border-radius:4px;transition:all .15s}' +
      '.glb-modal-close:hover{color:#f9fafb;background:#374151}' +
      '.glb-canvas-wrap{flex:1;position:relative;overflow:hidden;background:#060b14;min-height:0}' +
      '.glb-canvas-wrap canvas{display:block!important;width:100%!important;height:100%!important}' +
      '.glb-loader{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;' +
        'color:#9ca3af;font-size:.9rem}' +
      '.glb-modal-foot{padding:.4rem 1rem;background:#1f2937;color:#6b7280;font-size:.76rem;' +
        'text-align:center;flex-shrink:0}' +
      '.glb-annotation{position:absolute;pointer-events:none;display:flex;align-items:center;' +
        'gap:.35rem;transform:translate(-50%,-50%);white-space:nowrap;transition:opacity .2s}' +
      '.glb-annot-dot{width:9px;height:9px;border-radius:50%;background:#fbbf24;' +
        'border:2px solid rgba(255,255,255,.8);flex-shrink:0;box-shadow:0 0 6px rgba(251,191,36,.6)}' +
      '.glb-annot-lbl{background:rgba(0,0,0,.82);color:#fde68a;font-size:.76rem;' +
        'padding:.18rem .5rem;border-radius:4px;border:1px solid rgba(251,191,36,.3);' +
        'backdrop-filter:blur(4px)}';
    global.document.head.appendChild(el);
  }

  // Decode a base64 data URI to an ArrayBuffer without XHR
  function dataUriToBuffer(dataUri) {
    var base64 = dataUri.indexOf(',') !== -1 ? dataUri.split(',')[1] : dataUri;
    var binaryStr = atob(base64);
    var bytes = new Uint8Array(binaryStr.length);
    for (var i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function loadGlb(loader, url, onLoad, onError) {
    if (url.indexOf('data:') === 0) {
      // data URI: decode inline — no XHR, works on file:// protocol
      try {
        var buffer = dataUriToBuffer(url);
        loader.parse(buffer, '', onLoad, onError);
      } catch (e) {
        onError(e);
      }
    } else {
      loader.load(url, onLoad, undefined, onError);
    }
  }

  function ensureGltfLoader(callback, onError) {
    if (typeof THREE === 'undefined') { onError('no-three'); return; }
    if (typeof THREE.GLTFLoader !== 'undefined') { callback(); return; }
    var script = global.document.createElement('script');
    script.src = GLTF_CDN;
    script.onload = callback;
    script.onerror = function () { onError('cdn-fail'); };
    global.document.head.appendChild(script);
  }

  function projectAnnotation(pos, camera, W, H) {
    var v = new THREE.Vector3(pos.x, pos.y, pos.z);
    v.project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * W,
      y: (v.y * -0.5 + 0.5) * H,
      behind: v.z > 1
    };
  }

  function buildAnnotEl(annot, lang) {
    var lbl = annot.labels[lang] || annot.labels[DEFAULT_LANG] || '';
    var div = global.document.createElement('div');
    div.className = 'glb-annotation';
    div.innerHTML =
      '<span class="glb-annot-dot"></span>' +
      '<span class="glb-annot-lbl">' + escapeHtml(lbl) + '</span>';
    return div;
  }

  function openViewer(slot, lang) {
    injectStyles();
    var activeLang = lang || DEFAULT_LANG;
    var url = slot.getAttribute('data-glb-url');
    var title = slot.getAttribute('data-glb-title') || '';
    var annotScript = slot.querySelector('.glb-annotations-data');
    var annotations = [];
    try {
      annotations = annotScript ? JSON.parse(annotScript.textContent || '[]') : [];
    } catch (e) { /* use empty list */ }

    // --- Build modal DOM ---
    var backdrop = global.document.createElement('div');
    backdrop.className = 'glb-backdrop';

    var modal = global.document.createElement('div');
    modal.className = 'glb-modal';

    var hdr = global.document.createElement('div');
    hdr.className = 'glb-modal-hdr';
    var titleSpan = global.document.createElement('span');
    titleSpan.textContent = title;
    var closeBtn = global.document.createElement('button');
    closeBtn.className = 'glb-modal-close';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', t('close', activeLang));
    hdr.appendChild(titleSpan);
    hdr.appendChild(closeBtn);

    var canvasWrap = global.document.createElement('div');
    canvasWrap.className = 'glb-canvas-wrap';

    var loaderEl = global.document.createElement('div');
    loaderEl.className = 'glb-loader';
    loaderEl.textContent = t('loading', activeLang);
    canvasWrap.appendChild(loaderEl);

    var foot = global.document.createElement('div');
    foot.className = 'glb-modal-foot';
    foot.textContent = t('hint', activeLang);

    modal.appendChild(hdr);
    modal.appendChild(canvasWrap);
    modal.appendChild(foot);
    backdrop.appendChild(modal);
    global.document.body.appendChild(backdrop);
    global.document.body.style.overflow = 'hidden';

    // --- Cleanup registry ---
    var cleanups = [];

    function close() {
      for (var i = 0; i < cleanups.length; i++) {
        try { cleanups[i](); } catch (e) { /* ignore */ }
      }
      global.document.body.style.overflow = '';
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    }

    cleanups.push(function () {
      global.document.body.style.overflow = '';
    });

    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close();
    });

    // --- Load Three.js GLTFLoader, then model ---
    ensureGltfLoader(function () {
      var W = canvasWrap.clientWidth || 800;
      var H = canvasWrap.clientHeight || 500;

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x060b14);

      var camera = new THREE.PerspectiveCamera(45, W / H, 0.001, 10000);
      camera.position.set(0, 0, 5);

      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(global.devicePixelRatio || 1);
      renderer.setSize(W, H);
      canvasWrap.replaceChild(renderer.domElement, loaderEl);
      cleanups.push(function () { renderer.dispose(); });

      scene.add(new THREE.AmbientLight(0xffffff, 0.65));
      var key = new THREE.DirectionalLight(0xffffff, 0.9);
      key.position.set(5, 8, 5);
      scene.add(key);
      var fill = new THREE.DirectionalLight(0x8080ff, 0.3);
      fill.position.set(-5, -3, -5);
      scene.add(fill);

      var controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      cleanups.push(function () { controls.dispose(); });

      // Build annotation elements
      var annotEls = annotations.map(function (a) {
        var el = buildAnnotEl(a, activeLang);
        canvasWrap.appendChild(el);
        return el;
      });

      // Handle resize
      function onResize() {
        var nW = canvasWrap.clientWidth;
        var nH = canvasWrap.clientHeight;
        if (!nW || !nH) return;
        camera.aspect = nW / nH;
        camera.updateProjectionMatrix();
        renderer.setSize(nW, nH);
      }
      global.window.addEventListener('resize', onResize);
      cleanups.push(function () { global.window.removeEventListener('resize', onResize); });

      // Load GLB
      var glbGroup = new THREE.Group();
      scene.add(glbGroup);

      var frameId;
      cleanups.push(function () { if (frameId) cancelAnimationFrame(frameId); });

      var gltfLoader = new THREE.GLTFLoader();
      loadGlb(gltfLoader, url, function (gltf) {
        glbGroup.add(gltf.scene);

        // Auto-fit camera to model bounding box
        var box = new THREE.Box3().setFromObject(glbGroup);
        var center = box.getCenter(new THREE.Vector3());
        var size = box.getSize(new THREE.Vector3());
        var maxDim = Math.max(size.x, size.y, size.z) || 1;

        controls.target.copy(center);
        camera.position.set(
          center.x,
          center.y + maxDim * 0.2,
          center.z + maxDim * 2.2
        );
        camera.near = maxDim * 0.001;
        camera.far = maxDim * 100;
        camera.updateProjectionMatrix();
        controls.update();

      }, undefined, function () {
        foot.textContent = t('error', activeLang);
      });

      function animate() {
        frameId = requestAnimationFrame(animate);
        controls.update();

        // Project annotations from 3D → 2D each frame
        var cW = canvasWrap.clientWidth;
        var cH = canvasWrap.clientHeight;
        for (var i = 0; i < annotations.length; i++) {
          var proj = projectAnnotation(annotations[i].position, camera, cW, cH);
          if (proj.behind) {
            annotEls[i].style.opacity = '0';
          } else {
            annotEls[i].style.opacity = '1';
            annotEls[i].style.left = proj.x + 'px';
            annotEls[i].style.top = proj.y + 'px';
          }
        }
        renderer.render(scene, camera);
      }
      animate();

    }, function (errType) {
      loaderEl.textContent = errType === 'no-three'
        ? t('unavailable', activeLang)
        : t('error', activeLang);
    });
  }

  function initAll(root, lang) {
    if (!root || !root.querySelectorAll) return;
    injectStyles();
    var slots = root.querySelectorAll('.glb-slot');
    for (var i = 0; i < slots.length; i++) {
      (function (slot) {
        var btn = slot.querySelector('.glb-open-btn');
        if (!btn) return;
        btn.addEventListener('click', function () {
          openViewer(slot, lang || DEFAULT_LANG);
        });
      })(slots[i]);
    }
  }

  var GlbViewer = {
    initAll: initAll,
    openViewer: openViewer,
    LABELS: LABELS,
    DEFAULT_LANG: DEFAULT_LANG
  };

  if (isNode) { module.exports = GlbViewer; }
  else { global.GlbViewer = GlbViewer; }
})(typeof window !== 'undefined' ? window : globalThis);
