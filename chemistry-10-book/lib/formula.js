(function (global) {
  var ELEMENT_RE = /([A-Z][a-z]?)(\d*)/g;

  function renderFromString(formula) {
    var html = '';
    var match;
    ELEMENT_RE.lastIndex = 0;
    while ((match = ELEMENT_RE.exec(formula)) !== null) {
      var element = match[1];
      var count = match[2];
      if (!element) continue;
      html += element;
      if (count) html += '<sub>' + count + '</sub>';
    }
    return html;
  }

  function renderFromSegments(segments) {
    return segments.map(function (segment) {
      var html = segment.text || '';
      if (segment.sub) html += '<sub>' + segment.sub + '</sub>';
      if (segment.sup) html += '<sup>' + segment.sup + '</sup>';
      return html;
    }).join('');
  }

  function render(spec) {
    if (typeof spec === 'string') return renderFromString(spec);
    if (spec && Array.isArray(spec.segments)) return renderFromSegments(spec.segments);
    throw new TypeError('Formula.render: spec must be a string or { segments: [...] }');
  }

  var Formula = { render: render };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Formula;
  } else {
    global.Formula = Formula;
  }
})(typeof window !== 'undefined' ? window : globalThis);
