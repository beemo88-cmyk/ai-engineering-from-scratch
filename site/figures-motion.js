/* figures-motion.js — SMIL and slider versions for figures whose lesson
   has a time axis or a numeric input. Loads after other providers, so a
   name registered here replaces the earlier static version. ES5, no deps. */
(function () {
  'use strict';
  var LF = window.LF;
  if (!LF) { return; }
  var el = LF.el, svgEl = LF.svgEl, slider = LF.slider;
  var SPL = '0.23 1 0.32 1';
  var INK = 'var(--ink,#1a1a1a)', MUTE = 'var(--ink-mute,#6f6f6a)';
  var BP = 'var(--blueprint,#3553ff)', WARN = 'var(--warn,#b8870f)';
  var SURF = 'var(--bg-surface,#f3f1e8)', RULE = 'var(--rule-soft,rgba(26,26,26,0.16))';

  function txt(x, y, s, fill, size, anchor) {
    return svgEl('text', {
      x: x, y: y, 'text-anchor': anchor || 'middle',
      'font-family': 'var(--font-mono,monospace)', 'font-size': size || 13, fill: fill || INK
    }, [document.createTextNode(s)]);
  }
  function enter(node, begin) {
    node.appendChild(svgEl('animate', {
      attributeName: 'opacity', values: '0;1', keyTimes: '0;1', dur: '0.55s', begin: begin,
      fill: 'freeze', calcMode: 'spline', keySplines: SPL
    }));
    node.appendChild(svgEl('animateTransform', {
      attributeName: 'transform', type: 'scale', additive: 'sum', values: '0.95;1',
      keyTimes: '0;1', dur: '0.55s', begin: begin, fill: 'freeze', calcMode: 'spline', keySplines: SPL
    }));
  }
  function card(host, label, hint, svg, caption) {
    host.appendChild(el('div', { class: 'lf' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, [label]), el('span', {}, [hint])]),
      el('div', { class: 'lf-body' }, [el('div', { class: 'lf-out' }, [svg])]),
      el('div', { class: 'lf-cap' }, [caption])
    ]));
  }

  // Tier 1: SMIL. A fixed window slides over a token stream by one stride.
  function slidingWindow(host) {
    var W = 520, H = 200, N = 16, CW = 26, GAP = 4, X0 = 40, Y = 74, T = 8, STRIDE = 4;
    var titleId = LF.uid('lf-slide-title'), descId = LF.uid('lf-slide-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Sliding window over a token id stream')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('Sixteen token ids in a row. A window of eight ids moves by a stride of four, so consecutive training examples overlap by four ids.')]));
    svg.appendChild(txt(X0, 34, 'token id stream', MUTE, 13, 'start'));
    for (var i = 0; i < N; i++) {
      var x = X0 + i * (CW + GAP);
      svg.appendChild(svgEl('rect', { x: x, y: Y, width: CW, height: 38, rx: 3, fill: SURF, stroke: RULE, 'stroke-width': 1.2 }));
      if (i % STRIDE === 0) svg.appendChild(txt(x + CW / 2, Y + 24, 't' + i, MUTE, 12));
    }
    var win = svgEl('g', { transform: 'translate(0 0)' });
    win.appendChild(svgEl('rect', { x: X0 - 5, y: Y - 9, width: T * (CW + GAP) - GAP + 10, height: 56, rx: 5, fill: BP, 'fill-opacity': '0.16' }));
    win.appendChild(svgEl('animateTransform', {
      attributeName: 'transform', type: 'translate',
      values: '0 0;112 0;112 0;0 0', keyTimes: '0;0.72;0.9;1', dur: '5s', repeatCount: 'indefinite'
    }));
    svg.appendChild(win);
    svg.appendChild(txt(260, 160, 'T = 8 ids · stride = 4 ids · overlap = 4 ids', MUTE, 13));
    svg.appendChild(txt(260, 180, 'each window yields input ids and the same ids shifted by one', MUTE, 12));
    card(host, 'SLIDING WINDOW', 'one stride per loop', svg,
      'Blue is one training window of eight ids. It advances by a stride of four, so neighbours share four ids. The loop is five seconds; the static frame shows the window mid-slide.');
  }

  // Tier 1: SMIL. One hit and one miss through a semantic cache.
  function semanticCacheHit(host) {
    var W = 520, H = 240;
    var titleId = LF.uid('lf-sc-title'), descId = LF.uid('lf-sc-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('A semantic cache hit and a miss')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A query with similarity 0.97 over the threshold returns from the cache. A query with similarity 0.41 misses and goes to the model, which writes a new entry.')]));
    function box(x, y, w, label, sub, hue) {
      var g = svgEl('g', { transform: 'translate(' + x + ' ' + y + ')' });
      g.appendChild(svgEl('rect', { x: -w / 2, y: -28, width: w, height: 56, rx: 4, fill: hue || SURF, stroke: RULE, 'stroke-width': 1.4 }));
      g.appendChild(txt(0, -4, label, INK, 13));
      if (sub) g.appendChild(txt(0, 14, sub, MUTE, 12));
      return g;
    }
    svg.appendChild(svgEl('path', { d: 'M135 92 H188', stroke: RULE, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M292 92 H356', stroke: RULE, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M240 120 V150 H356', stroke: RULE, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', fill: 'none' }));
    var q = box(70, 92, 130, 'QUERY', 'reset password');
    var c = box(240, 64, 104, 'CACHE', '0.97 ≥ 0.95');
    var m = box(240, 178, 104, 'MODEL', '0.41 < 0.95');
    var a = box(420, 92, 116, 'ANSWER', 'returned');
    enter(q, '0.1s'); enter(c, '0.25s'); enter(m, '0.4s'); enter(a, '0.55s');
    svg.appendChild(q); svg.appendChild(c); svg.appendChild(m); svg.appendChild(a);

    var hit = svgEl('circle', { r: 6, fill: BP, opacity: '0' });
    hit.appendChild(svgEl('animateMotion', { path: 'M135 92 H240', dur: '3s', begin: '0.8s', repeatCount: 'indefinite', calcMode: 'linear' }));
    hit.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0;0', keyTimes: '0;0.05;0.45;0.5;0.55;1', dur: '3s', begin: '0.8s', repeatCount: 'indefinite' }));
    svg.appendChild(hit);

    var miss = svgEl('circle', { r: 6, fill: WARN, opacity: '0' });
    miss.appendChild(svgEl('animateMotion', { path: 'M135 92 H240 V178 H356', dur: '6s', begin: '1.4s', repeatCount: 'indefinite', calcMode: 'linear' }));
    miss.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;1;0;0', keyTimes: '0;0.03;0.4;0.6;0.72;0.76;1', dur: '6s', begin: '1.4s', repeatCount: 'indefinite' }));
    svg.appendChild(miss);

    svg.appendChild(txt(70, 210, 'lookup', MUTE, 12));
    svg.appendChild(txt(420, 210, 'hit skips the model', MUTE, 12));
    card(host, 'SEMANTIC CACHE', 'one hit, one miss', svg,
      'Blue is a hit at similarity 0.97, above the 0.95 threshold. Amber is a miss at 0.41, so the request goes to the model and a new cache entry is written. The two paths loop every six seconds.');
  }

  // Tier 1: slider. Latency tolerance picks the dispatch lane.
  function batchLaneTriage(host) {
    var W = 520, H = 150, X0 = 30, BAR = 460, Y = 62;
    var titleId = LF.uid('lf-lane-title'), descId = LF.uid('lf-lane-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Latency tolerance picks the batch lane')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A latency tolerance in hours places the workload in the interactive, semi-interactive or batch lane, with the matching relative price.')]));
    var state = { hours: 6 };
    var num = el('span', { class: 'lf-num' });
    var meta = el('div', { class: 'lf-meta' });
    var formula = el('div', { class: 'lf-formula' });

    state._render = function () {
      var hours = state.hours;
      var lane = hours < 0.02 ? 'interactive' : hours < 1 ? 'semi-interactive' : 'batch';
      var price = lane === 'interactive' ? '1.00' : lane === 'semi-interactive' ? '0.50' : '0.09 (batch + cache)';
      var pos = X0 + Math.min(1, hours / 24) * BAR;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Latency tolerance picks the batch lane')]));
      svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('Tolerance ' + hours + ' hours falls in the ' + lane + ' lane with relative cost ' + price + '.')]));
      var bands = [['#0f4bd8', 0, 1 / 24], ['#b8870f', 1 / 24, 2 / 24], ['#5f5f5b', 2 / 24, 1]];
      for (var b = 0; b < 3; b++) {
        var from = bands[b][1], to = bands[b][2];
        svg.appendChild(svgEl('path', { d: 'M' + (X0 + from * BAR).toFixed(1) + ' ' + Y + 'h' + ((to - from) * BAR).toFixed(1), stroke: bands[b][0], 'stroke-width': '18', fill: 'none' }));
      }
      svg.appendChild(svgEl('line', { x1: pos.toFixed(1), y1: Y - 18, x2: pos.toFixed(1), y2: Y + 18, stroke: INK, 'stroke-width': 2 }));
      svg.appendChild(txt(X0, 24, 'latency tolerance', MUTE, 12, 'start'));
      svg.appendChild(txt(X0 + BAR, 24, hours + ' h', INK, 13, 'end'));
      svg.appendChild(txt(X0, Y + 42, 'interactive < 1 min', MUTE, 12, 'start'));
      svg.appendChild(txt(210, Y + 42, 'semi < 1 h', MUTE, 12, 'start'));
      svg.appendChild(txt(390, Y + 42, 'batch 1 h +', MUTE, 12, 'start'));
      num.innerHTML = lane;
      meta.textContent = 'relative cost ' + price + ' of synchronous uncached';
      formula.textContent = 'batch API: 50% discount · shared prompt cache stacked: about 9% of baseline';
    };

    var grid = el('div', { class: 'lf-grid' }, [slider(state, 'hours', 'latency tolerance (hours)', 0, 24, 0.5)]);
    host.appendChild(el('div', { class: 'lf' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, ['BATCH LANE']), el('span', {}, ['drag the tolerance'])]),
      el('div', { class: 'lf-body' }, [grid, el('div', { class: 'lf-out' }, [svg, el('div', { style: 'margin-top:10px' }, [num]), meta, formula])]),
      el('div', { class: 'lf-cap' }, ['Blue is interactive work under one minute, amber is semi-interactive under an hour, and grey is batch. Batch halves the price; adding a shared prompt cache drops it to about 9% of synchronous uncached cost.'])
    ]));
    state._render();
  }

  LF.register({
    'cap-sliding-window': slidingWindow,
    'semantic-cache-hit': semanticCacheHit,
    'batch-lane-triage': batchLaneTriage
  });
})();
