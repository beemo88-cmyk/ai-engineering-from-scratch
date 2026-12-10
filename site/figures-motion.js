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


  // Phase 13: one request through the MCP dispatch loop.
  function dispatchLoop(host) {
    var W = 520, H = 210;
    var titleId = LF.uid('lf-dispatch-title'), descId = LF.uid('lf-dispatch-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('One request through the MCP dispatch loop')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A JSON-RPC request is parsed, routed by method to a handler, and answered. The dispatch stage and the handler light up while the request is inside them.')]));
    function box(cx, cy, label, sub, hue) {
      var g = svgEl('g', { transform: 'translate(' + cx + ' ' + cy + ')' });
      g.appendChild(svgEl('rect', { x: -58, y: -28, width: 116, height: 56, rx: 4, fill: SURF, stroke: RULE, 'stroke-width': 1.3 }));
      g.appendChild(txt(0, -8, label, INK, 12.5));
      if (sub) g.appendChild(txt(0, 10, sub, MUTE, 11.5));
      return g;
    }
    svg.appendChild(svgEl('path', { d: 'M148 92 H212', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M328 92 H392', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(box(90, 92, 'REQUEST', 'tools/call'));
    var dispatch = box(270, 92, 'DISPATCH', 'by method');
    var handler = box(450, 92, 'HANDLER', 'run tool');
    var lit1 = svgEl('rect', { x: -58, y: -28, width: 116, height: 56, rx: 4, fill: BP, 'fill-opacity': '0' });
    lit1.appendChild(svgEl('animate', { attributeName: 'fill-opacity', values: '0;0;0.18;0.18;0;0', keyTimes: '0;0.2;0.28;0.5;0.58;1', dur: '4s', repeatCount: 'indefinite' }));
    dispatch.insertBefore(lit1, dispatch.lastChild);
    var lit2 = svgEl('rect', { x: -58, y: -28, width: 116, height: 56, rx: 4, fill: BP, 'fill-opacity': '0' });
    lit2.appendChild(svgEl('animate', { attributeName: 'fill-opacity', values: '0;0;0.18;0.18;0;0', keyTimes: '0;0.5;0.58;0.78;0.86;1', dur: '4s', repeatCount: 'indefinite' }));
    handler.insertBefore(lit2, handler.lastChild);
    svg.appendChild(dispatch); svg.appendChild(handler);
    var dot = svgEl('circle', { r: 5, fill: BP, opacity: '0' });
    dot.appendChild(svgEl('animateMotion', { path: 'M148 116 H392', dur: '4s', repeatCount: 'indefinite', calcMode: 'linear' }));
    dot.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0;0', keyTimes: '0;0.05;0.75;0.8;0.85;1', dur: '4s', repeatCount: 'indefinite' }));
    svg.appendChild(dot);
    svg.appendChild(txt(260, 176, 'parse · route · call handler · serialize reply', MUTE, 12));
    card(host, 'MCP DISPATCH', 'one request, one method', svg,
      'Blue is the request. It is parsed, routed by its method name, and handed to the tool handler. The blue tint marks the stage that owns the request at that moment. The loop is four seconds.');
  }

  // Phase 13: progressive disclosure across three scopes.
  function skillDiscovery(host) {
    var W = 520, H = 210;
    var titleId = LF.uid('lf-sd-title'), descId = LF.uid('lf-sd-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Skill discovery loads the body only after a match')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('The catalog holds a name and description. A task is matched against the description, and only then is the skill body loaded and its deeper files opened.')]));
    function stage(cx, label, sub, hue) {
      var g = svgEl('g', { transform: 'translate(' + cx + ' 92)' });
      g.appendChild(svgEl('rect', { x: -68, y: -30, width: 136, height: 60, rx: 4, fill: SURF, stroke: RULE, 'stroke-width': 1.3 }));
      g.appendChild(txt(0, -5, label, INK, 12.5));
      g.appendChild(txt(0, 13, sub, MUTE, 11.5));
      var lit = svgEl('rect', { x: -68, y: -30, width: 136, height: 60, rx: 4, fill: hue, 'fill-opacity': '0' });
      g.insertBefore(lit, g.lastChild);
      return { g: g, lit: lit };
    }
    var cat = stage(90, 'CATALOG', 'name + description');
    var match = stage(270, 'MATCH', 'task vs description');
    var body = stage(450, 'BODY', 'loaded on demand');
    cat.lit.appendChild(svgEl('animate', { attributeName: 'fill-opacity', values: '0.16;0.16;0;0', keyTimes: '0;0.2;0.3;1', dur: '5s', repeatCount: 'indefinite' }));
    match.lit.appendChild(svgEl('animate', { attributeName: 'fill-opacity', values: '0;0;0.16;0.16;0;0', keyTimes: '0;0.25;0.32;0.5;0.58;1', dur: '5s', repeatCount: 'indefinite' }));
    body.lit.appendChild(svgEl('animate', { attributeName: 'fill-opacity', values: '0;0;0.16;0.16;0', keyTimes: '0;0.5;0.58;0.82;0.9', dur: '5s', repeatCount: 'indefinite' }));
    svg.appendChild(svgEl('path', { d: 'M158 92 H202', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M338 92 H382', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(cat.g); svg.appendChild(match.g); svg.appendChild(body.g);
    var dot = svgEl('circle', { r: 5, fill: BP, opacity: '0' });
    dot.appendChild(svgEl('animateMotion', { path: 'M158 92 H402', dur: '5s', repeatCount: 'indefinite', calcMode: 'linear' }));
    dot.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0;0', keyTimes: '0;0.05;0.75;0.8;0.85;1', dur: '5s', repeatCount: 'indefinite' }));
    svg.appendChild(dot);
    svg.appendChild(txt(260, 172, 'discover by description, load the body only after a match', MUTE, 12));
    card(host, 'SKILL DISCOVERY', 'catalog then body', svg,
      'Blue marks the scope that owns the task. The catalog exposes only a name and a description. The body is loaded after the match, so unused skills never spend context. The loop is five seconds.');
  }

  // Phase 13: a request that completes before the deadline and one that is cancelled.
  function reliabilityRace(host) {
    var W = 520, H = 220;
    var titleId = LF.uid('lf-race-title'), descId = LF.uid('lf-race-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('One request beats the deadline, one is cancelled')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A request starts at the left. One reply arrives before the deadline line; a slow call reaches the deadline and is cancelled with an error.')]));
    svg.appendChild(txt(60, 40, 'request', MUTE, 12, 'start'));
    svg.appendChild(txt(430, 40, 'deadline', MUTE, 12, 'middle'));
    svg.appendChild(svgEl('line', { x1: 430, y1: 54, x2: 430, y2: 176, stroke: WARN, 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
    svg.appendChild(svgEl('path', { d: 'M60 90 H392', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M60 140 H430', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(txt(392, 78, '200 OK', MUTE, 12, 'end'));
    svg.appendChild(txt(438, 188, 'cancel', WARN, 12, 'start'));
    var fast = svgEl('circle', { r: 5, fill: BP, opacity: '0' });
    fast.appendChild(svgEl('animateMotion', { path: 'M60 90 H392', dur: '2s', repeatCount: 'indefinite', calcMode: 'linear' }));
    fast.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;0;0', keyTimes: '0;0.1;0.85;0.95;1', dur: '2s', repeatCount: 'indefinite' }));
    svg.appendChild(fast);
    var slow = svgEl('circle', { r: 5, fill: WARN, opacity: '0' });
    slow.appendChild(svgEl('animateMotion', { path: 'M60 140 H430', dur: '4s', repeatCount: 'indefinite', calcMode: 'linear' }));
    slow.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0', keyTimes: '0;0.1;0.9;0.95;1', dur: '4s', repeatCount: 'indefinite' }));
    svg.appendChild(slow);
    svg.appendChild(svgEl('text', { x: 430, y: 160, 'text-anchor': 'middle', 'font-size': '16', fill: WARN }, [document.createTextNode('×')]));
    card(host, 'RELIABILITY RACE', 'reply vs deadline', svg,
      'Blue finishes before the amber deadline and returns 200. Amber reaches the deadline and is cancelled. The deadline is a wall-clock budget, not a retry count. The fast loop is two seconds and the slow one four.');
  }

  // Phase 19: latency budget across the voice pipeline.
  function voiceLatency(host) {
    var W = 520, H = 140, X0 = 30, BAR = 460, Y = 58;
    var titleId = LF.uid('lf-voice-title'), descId = LF.uid('lf-voice-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Voice pipeline latency against the 800 ms budget')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('ASR, LLM first token, TTS first audio and network are fixed costs. The slider changes the end-to-end budget and the verdict says whether the sum fits.')]));
    var state = { budget: 800 };
    var num = el('span', { class: 'lf-num' });
    var meta = el('div', { class: 'lf-meta' });
    var formula = el('div', { class: 'lf-formula' });
    var parts = [['asr', 200, '#0f4bd8'], ['llm', 250, '#5b4fa3'], ['tts', 150, '#18696a'], ['net', 60, '#6f6f6a']];
    state._render = function () {
      var sum = 0; for (var i = 0; i < parts.length; i++) sum += parts[i][1];
      var over = sum - state.budget;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Voice pipeline latency against the 800 ms budget')]));
      var dtext = 'Fixed costs total ' + sum + ' ms against a ' + state.budget + ' ms budget. ' + (over > 0 ? 'Over by ' + over + ' ms.' : (state.budget - sum) + ' ms headroom.');
      svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode(dtext)]));
      var scale = Math.max(state.budget, sum) || 1;
      var x = X0;
      for (var k = 0; k < parts.length; k++) {
        var w = parts[k][1] / scale * BAR;
        svg.appendChild(svgEl('path', { d: 'M' + x.toFixed(1) + ' ' + Y + 'h' + w.toFixed(1), stroke: parts[k][2], 'stroke-width': '18', fill: 'none' }));
        x += w;
      }
      svg.appendChild(svgEl('line', { x1: (X0 + state.budget / scale * BAR).toFixed(1), y1: Y - 20, x2: (X0 + state.budget / scale * BAR).toFixed(1), y2: Y + 20, stroke: INK, 'stroke-width': 2 }));
      svg.appendChild(txt(X0, 24, 'fixed hop costs', MUTE, 12, 'start'));
      svg.appendChild(txt(X0 + BAR, 24, state.budget + ' ms', INK, 13, 'end'));
      svg.appendChild(txt(X0, Y + 42, 'asr 200 · llm first token 250 · tts first audio 150 · network 60', MUTE, 12, 'start'));
      num.innerHTML = over > 0 ? 'over by ' + over + ' ms' : (state.budget - sum) + ' ms headroom';
      meta.textContent = over > 0 ? 'the budget does not fit: cut a hop or stream earlier' : 'the sum fits inside the budget';
      formula.textContent = 'sum = 200 + 250 + 150 + 60 = ' + sum + ' ms';
    };
    var grid = el('div', { class: 'lf-grid' }, [slider(state, 'budget', 'end-to-end budget (ms)', 300, 1500, 50)]);
    host.appendChild(el('div', { class: 'lf' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, ['VOICE LATENCY']), el('span', {}, ['drag the budget'])]),
      el('div', { class: 'lf-body' }, [grid, el('div', { class: 'lf-out' }, [svg, el('div', { style: 'margin-top:10px' }, [num]), meta, formula])]),
      el('div', { class: 'lf-cap' }, ['Each band is one fixed hop: ASR 200 ms, LLM first token 250 ms, TTS first audio 150 ms, network 60 ms. The line is the budget. When the sum crosses it the line marker sits inside the last band and the verdict says how far over the budget is.'])
    ]));
    state._render();
  }

  // Phase 19: plan, fail, replan from the cursor.
  function planReplan(host) {
    var W = 520, H = 220;
    var titleId = LF.uid('lf-replan-title'), descId = LF.uid('lf-replan-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Plan, execute, fail, replan from the cursor')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A plan runs its steps. A failed step returns to the planner with the cursor, which produces a new plan for the remaining work instead of restarting.')]));
    function box(cx, cy, label, sub) {
      var g = svgEl('g', { transform: 'translate(' + cx + ' ' + cy + ')' });
      g.appendChild(svgEl('rect', { x: -58, y: -28, width: 116, height: 56, rx: 4, fill: SURF, stroke: RULE, 'stroke-width': 1.3 }));
      g.appendChild(txt(0, -8, label, INK, 12.5));
      g.appendChild(txt(0, 10, sub, MUTE, 11.5));
      return g;
    }
    svg.appendChild(svgEl('path', { d: 'M138 94 H192', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M308 94 H362', stroke: RULE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M420 100 C420 176 120 176 120 100', stroke: WARN, 'stroke-width': 1.6, 'stroke-dasharray': '5 4', fill: 'none' }));
    svg.appendChild(txt(270, 186, 'replan from the cursor', WARN, 12));
    svg.appendChild(box(80, 70, 'PLAN', 'remaining work'));
    svg.appendChild(box(250, 70, 'STEP', 'execute one'));
    svg.appendChild(box(420, 70, 'CHECK', 'pass or fail'));
    var dot = svgEl('circle', { r: 5, fill: BP, opacity: '0' });
    dot.appendChild(svgEl('animateMotion', { path: 'M80 94 H420 C420 150 120 150 120 94', dur: '6s', repeatCount: 'indefinite', calcMode: 'linear', keyPoints: '0;0.35;0.6;1', keyTimes: '0;0.45;0.7;1' }));
    dot.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0', keyTimes: '0;0.05;0.9;0.95;1', dur: '6s', repeatCount: 'indefinite' }));
    svg.appendChild(dot);
    card(host, 'PLAN-EXECUTE', 'fail, then replan', svg,
      'Blue is the cursor. It moves through plan, step and check. An amber dashed edge returns to the planner when a step fails, which replans the remaining work instead of restarting the finished part. The loop is six seconds.');
  }

  // Phase 19: chunk size and overlap set the number of chunks.
  function chunkBoundaries(host) {
    var W = 520, H = 170, X0 = 30, BAR = 460, Y = 62, N = 4096;
    var titleId = LF.uid('lf-chunk-title'), descId = LF.uid('lf-chunk-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Chunk size and overlap set the chunk count')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A 4096-token document is cut into chunks. Each chunk starts one stride after the previous one, and the overlap is repeated at both ends.')]));
    var state = { size: 512, overlap: 64 };
    var num = el('span', { class: 'lf-num' });
    var meta = el('div', { class: 'lf-meta' });
    state._render = function () {
      var stride = Math.max(1, state.size - state.overlap);
      var count = Math.ceil((N - state.overlap) / stride);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Chunk size and overlap set the chunk count')]));
      svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('Size ' + state.size + ' and overlap ' + state.overlap + ' give ' + count + ' chunks with stride ' + stride + '.')]));
      svg.appendChild(svgEl('path', { d: 'M' + X0 + ' ' + Y + 'h' + BAR, stroke: RULE, 'stroke-width': '14', fill: 'none' }));
      var strideW = stride / N * BAR;
      var sizeW = state.size / N * BAR;
      var colours = ['#0f4bd8', '#5b4fa3', '#18696a'];
      var draw = Math.min(count, 12);
      for (var i = 0; i < draw; i++) {
        var x = X0 + i * strideW;
        if (x > X0 + BAR) break;
        svg.appendChild(svgEl('path', { d: 'M' + x.toFixed(1) + ' ' + Y + 'h' + Math.min(sizeW, X0 + BAR - x).toFixed(1), stroke: colours[i % 3], 'stroke-width': i % 2 ? '10' : '14', 'stroke-opacity': '0.55', fill: 'none' }));
      }
      svg.appendChild(txt(X0, 24, '4096 tokens', MUTE, 12, 'start'));
      svg.appendChild(txt(X0 + BAR, 24, count + ' chunks', INK, 13, 'end'));
      svg.appendChild(txt(X0, Y + 44, 'stride ' + stride + ' · overlap ' + state.overlap + ' · size ' + state.size, MUTE, 12, 'start'));
      if (count > draw) svg.appendChild(txt(X0 + BAR, Y + 44, 'first ' + draw + ' of ' + count + ' chunks', MUTE, 12, 'end'));
      num.innerHTML = count + ' <small>chunks</small>';
      meta.textContent = 'stride = size - overlap = ' + stride;
    };
    var grid = el('div', { class: 'lf-grid' }, [
      slider(state, 'size', 'chunk size (tokens)', 128, 1024, 64),
      slider(state, 'overlap', 'overlap (tokens)', 0, 256, 16)
    ]);
    host.appendChild(el('div', { class: 'lf' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, ['CHUNK BOUNDARIES']), el('span', {}, ['drag size and overlap'])]),
      el('div', { class: 'lf-body' }, [grid, el('div', { class: 'lf-out' }, [svg, el('div', { style: 'margin-top:10px' }, [num]), meta])]),
      el('div', { class: 'lf-cap' }, ['Each band is one chunk. The next chunk starts after the stride, so neighbouring chunks repeat the overlap. More overlap means more chunks and more repeated tokens to embed.'])
    ]));
    state._render();
  }


  // Shared stage pipeline: N named boxes, a growing underline and one dot.
  function flowFigure(host, o) {
    var W = 520, H = 204, X0 = 20, SPAN = 480, n = o.stages.length;
    var bw = Math.min(112, SPAN / n - 10);
    var gap = n > 1 ? (SPAN - bw * n) / (n - 1) : 0;
    var y = 78, h = 56, lineY = 146;
    var titleId = LF.uid('lf-flow-title'), descId = LF.uid('lf-flow-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode(o.title)]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode(o.desc)]));
    var centres = [];
    for (var i = 0; i < n; i++) {
      var cx = X0 + bw / 2 + i * (bw + gap);
      centres.push(cx);
      svg.appendChild(svgEl('rect', { x: cx - bw / 2, y: y, width: bw, height: h, rx: 4, fill: SURF, stroke: RULE, 'stroke-width': 1.3 }));
      svg.appendChild(txt(cx, y + h / 2 + 4, o.stages[i], INK, 11.5));
    }
    var x1 = centres[0], x2 = centres[n - 1];
    svg.appendChild(svgEl('line', { x1: x1, y1: lineY, x2: x2, y2: lineY, stroke: RULE, 'stroke-width': 2 }));
    var track = svgEl('path', { d: 'M' + x1 + ' ' + lineY + ' H' + x2, stroke: BP, 'stroke-width': 2, fill: 'none' });
    track.appendChild(svgEl('animate', { attributeName: 'stroke-dasharray', values: '0 ' + (x2 - x1) + ';' + (x2 - x1) + ' 0', keyTimes: '0;1', dur: o.dur || '4s', repeatCount: 'indefinite' }));
    svg.appendChild(track);
    var dot = svgEl('circle', { r: 5, fill: BP, opacity: '0' });
    dot.appendChild(svgEl('animateMotion', { path: 'M' + x1 + ' ' + lineY + ' H' + x2, dur: o.dur || '4s', repeatCount: 'indefinite', calcMode: 'linear' }));
    dot.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0', keyTimes: '0;0.05;0.9;0.95;1', dur: o.dur || '4s', repeatCount: 'indefinite' }));
    svg.appendChild(dot);
    svg.appendChild(txt(260, 180, o.note, MUTE, 12));
    card(host, o.kicker, o.hint, svg, o.caption);
  }


  // Phase 14: crews (role agents) beside flows (event handlers).
  function crewVsFlow(host) {
    var W = 520, H = 220;
    var titleId = LF.uid('lf-crew-title'), descId = LF.uid('lf-crew-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('A crew lane and a flow lane for the same task')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('The top lane runs a task through role agents that collaborate. The bottom lane routes events through deterministic handlers. Both end at one result.')]));
    var xs = [70, 200, 330, 460];
    function lane(y, labels, laneLabel, colour) {
      svg.appendChild(txt(20, y - 12, laneLabel, MUTE, 12, 'start'));
      for (var i = 0; i < labels.length; i++) {
        svg.appendChild(svgEl('rect', { x: xs[i] - 48, y: y, width: 96, height: 36, rx: 4, fill: SURF, stroke: RULE, 'stroke-width': 1.3 }));
        svg.appendChild(txt(xs[i], y + 23, labels[i], INK, 11.5));
      }
      var dot = svgEl('circle', { r: 5, fill: colour, opacity: '0' });
      dot.appendChild(svgEl('animateMotion', { path: 'M' + xs[0] + ' ' + (y + 46) + ' H' + xs[3], dur: '5s', repeatCount: 'indefinite', calcMode: 'linear' }));
      dot.appendChild(svgEl('animate', { attributeName: 'opacity', values: '0;1;1;1;0', keyTimes: '0;0.05;0.9;0.95;1', dur: '5s', repeatCount: 'indefinite' }));
      svg.appendChild(dot);
    }
    lane(64, ['TASK', 'ROLE AGENT', 'CREW', 'RESULT'], 'CREW · autonomous roles', BP);
    lane(140, ['EVENT', 'HANDLER', 'FLOW', 'RESULT'], 'FLOW · event-driven edges', WARN);
    svg.appendChild(txt(260, 206, 'start with a Flow; use a Crew only where roles must negotiate', MUTE, 12));
    card(host, 'CREW VS FLOW', 'two shapes, one task', svg,
      'The top lane is a Crew: role agents collaborate on a task. The bottom lane is a Flow: events travel fixed edges to handlers. The lesson recommends starting with a Flow. Blue is the crew task and amber is the event path.');
  }

  var FLOWS = [
    ['tp-schema-routing', ['SCHEMA', 'VALIDATE', 'ROUTE', 'TOOL'], 'TOOL SCHEMA', 'one schema, one route',
      'schema → validate → route → tool', 'The schema names the tool and its parameters. Validation rejects a call before it reaches routing, and the route picks the handler. Blue is the call moving through the four stages.'],
    ['t3-sampling-flip', ['REQUEST', 'SAMPLE', 'HOST', 'RESULT'], 'SAMPLING', 'model input moves to the host',
      'request → sample → host → result', 'A sampling request is created by the server, answered by the host model, and returned as a result. The flip moves model input from the server to the host. Blue is one sampling round.'],
    ['skill-invocation-stages', ['DISCOVER', 'MATCH', 'LOAD', 'RUN'], 'SKILL INVOCATION', 'discover to run',
      'discover → match → load → run', 'Discovery reads names and descriptions, matching chooses one skill, loading spends context on its body, and running executes its instructions. Blue is the invocation.'],
    ['skill-routing-abstention', ['CANDIDATES', 'SCORE', 'ABSTAIN', 'RUN'], 'SKILL ROUTING', 'when not to route',
      'candidates → score → abstain or run', 'Candidates are scored against the task. When no candidate clears the threshold the router abstains instead of forcing a skill, and the run stage stays closed. Blue is the routing decision.'],
    ['skill-argument-boundaries', ['ARGS', 'VALIDATE', 'BOUND', 'CALL'], 'ARGUMENT BOUNDS', 'arguments have limits',
      'args → validate → bound → call', 'Arguments are validated against the declared schema, bounded to the allowed range, and only then passed to the call. Blue is one argument set.'],
    ['skill-host-adapter', ['HOST', 'ADAPT', 'SKILL', 'EVENT'], 'HOST ADAPTER', 'one skill, many hosts',
      'host → adapt → skill → event', 'The host supplies its own event shape. The adapter translates it into the skill contract, and the skill returns one event the host can render. Blue is one host event.'],
    ['skill-authoring-loop', ['AUTHOR', 'EVAL', 'PACKAGE', 'RELEASE'], 'AUTHORING LOOP', 'write, test, ship',
      'author → eval → package → release', 'A skill is authored, evaluated against its fixtures, packaged with its companion files, and released. A failed eval sends the author back before packaging. Blue is one release cycle.'],
    ['mcp-contract-pipeline', ['DESCRIBE', 'SCHEMA', 'RESULT', 'VERIFY'], 'MCP CONTRACT', 'describe to verify',
      'describe → schema → result → verify', 'A tool is described, its schema validates the call, the result is shaped as content, and the verifier checks the whole exchange. Blue is one tool call.'],
    ['mcp-registry-admission', ['SUBMIT', 'SCAN', 'ADMIT', 'PIN', 'ROLLBACK'], 'REGISTRY ADMISSION', 'admit, pin, roll back',
      'submit → scan → admit → pin → rollback', 'A release is submitted, scanned for supply-chain evidence, admitted, pinned to a version, and rolled back if drift appears. Blue is one release.'],
    ['re-33-sweep-vs-descent', ['BYTES', 'DISASM', 'CFG', 'SWEEP'], 'SWEEP VS DESCENT', 'linear sweep or recursive',
      'bytes → disasm → cfg → sweep', 'A linear sweep walks every byte; a recursive descent follows control flow. Both produce a graph you can check against the binary. Blue is one pass over the code.'],
    ['re-36-prove-equal', ['REBUILD', 'MASK', 'COMPARE', 'GRID'], 'PROVE EQUAL', 'rebuild and compare',
      'rebuild → mask → compare → grid', 'The emitted C is rebuilt, relocation fields are masked, bytes are compared, and a differential input grid proves behavior. Blue is one proof run.'],
    ['ce-finetune-stages', ['DATA', 'SFT', 'DPO', 'SERVE'], 'FINE-TUNE STAGES', 'data to served model',
      'data → SFT → DPO → serve', 'Cleaned data feeds supervised fine-tuning, then preference tuning, then a served checkpoint. Each stage has its own eval gate before the next. Blue is one model build.'],
    ['cf-scene-index', ['SCENES', 'EMBED', 'INDEX', 'ANSWER'], 'VIDEO INDEX', 'scenes to answers',
      'scenes → embed → index → answer', 'A long video is cut into scenes, each scene is embedded, the vectors are indexed, and a question retrieves timestamped evidence. Blue is one query.'],
    ['cf-tutor-loop', ['ASSESS', 'TEACH', 'QUIZ', 'ADAPT'], 'TUTOR LOOP', 'assess, teach, quiz, adapt',
      'assess → teach → quiz → adapt', 'The tutor estimates mastery, teaches the next concept, quizzes it, and adapts the plan from the result. The four stages repeat for the next concept. Blue is one cycle.'],
    ['cf-loop-contract', ['PLAN', 'ACT', 'CHECK', 'STOP'], 'LOOP CONTRACT', 'every turn has a stop',
      'plan → act → check → stop', 'Each turn plans one action, acts through an allowlisted tool, checks the evidence, and stops on success, failure or budget. Blue is one turn.'],
    ['cg-gate-chain', ['SCOPE', 'RULE', 'FEEDBACK', 'VERDICT'], 'GATE CHAIN', 'four gates, one verdict',
      'scope → rule → feedback → verdict', 'Scope checks the diff, rule checks the policy, feedback checks the commands, and the verdict aggregates every block. Blue is one candidate change.'],
    ['cc-sft-loss-mask', ['PROMPT', 'MASK', 'LOSS', 'UPDATE'], 'SFT LOSS MASK', 'score the answer only',
      'prompt → mask → loss → update', 'The prompt tokens are masked out of the loss, so only the answer tokens produce gradients. Blue is one training example.'],
    ['cg-eval-quadrant', ['RUN', 'SCORE', 'CLASSIFY', 'DECIDE'], 'EVAL QUADRANT', 'score then decide',
      'run → score → classify → decide', 'A run is scored, each case is classified into the quadrant, and the decision follows the quadrant rather than the average. Blue is one evaluation batch.'],
    ['n5-patch-stream', ['IMAGE', 'PATCH', 'EMBED', 'TOKENS'], 'ViT PATCHES', 'one image becomes tokens',
      'image → patch → embed → tokens', 'The image is cut into patches, each patch is projected to an embedding, and the patch tokens enter the transformer like words. Blue is one image.'],
    ['mask-derivation', ['TOKENS', 'MASK', 'SCORES', 'SOFTMAX'], 'CAUSAL MASK', 'only the past is visible',
      'tokens → mask → scores → softmax', 'Query-key scores are masked so position t cannot see t+1 or later, and softmax turns the remaining scores into weights. Blue is one attention row.'],
    ['attention-matrix', ['Q·K', 'SCALE', 'MASK', 'SOFTMAX'], 'SELF-ATTENTION', 'scores to weights',
      'Q·K → scale → mask → softmax', 'Queries meet keys as a score matrix, the scores are scaled by the square root of d, masked, and normalized into attention weights. Blue is one attention head.'],
    ['expert-routing', ['TOKEN', 'ROUTER', 'TOP-2', 'COMBINE'], 'MoE ROUTING', 'sparse per token',
      'token → router → top-2 → combine', 'Each token is scored by the router, sent to its top-2 experts, and their outputs are combined by weight. Only the selected experts run. Blue is one token.'],
    ['voice-pipeline', ['VAD', 'STT', 'LLM', 'TTS', 'SEND'], 'VOICE PIPELINE', 'speech to speech',
      'VAD → STT → LLM → TTS → transport', 'Voice activity detection closes the turn, speech becomes text, the model answers, and text becomes audio sent over the transport. Blue is one utterance.'],
    ['wb-feedback-loop', ['RUN', 'STDOUT', 'RECORD', 'NEXT TURN'], 'FEEDBACK LOOP', 'facts, not predictions',
      'run → stdout → record → next turn', 'A command runs, its stdout, stderr, exit code and timing become one record, and the next turn reads that record instead of guessing. Blue is one command.'],
    ['feedback-promotion-ladder', ['CORRECTION', 'CAUSE', 'OWNER', 'CONTROL'], 'CORRECTION → CONTROL', 'promote to a durable layer',
      'correction → cause → owner → control', 'A correction is traced to its root cause and promoted to the earliest layer that owns it: test, policy, automation, example or decision record. Blue is one correction.'],
    ['feedback-ratchet', ['SIGNAL', 'OWNER', 'CHANGE', 'VERIFY', 'REVIEW'], 'FEEDBACK RATCHET', 'observe to retirement',
      'signal → owner → change → verify → review', 'A signal is routed to the owning layer, becomes a bounded change, is verified against recurrence, and is reviewed for retirement. Blue is one signal.'],
    ['topic-drift', ['CORPUS', 'TOPICS', 'DRIFT', 'ALERT'], 'TOPIC DRIFT', 'topics move over time',
      'corpus → topics → drift → alert', 'Each time slice produces its own topics. Comparing consecutive slices shows drift, and a threshold turns drift into an alert. Blue is one corpus window.'],
    ['nli-router', ['PREMISE', 'NLI', 'LABEL', 'ROUTE'], 'NLI ROUTER', 'entail, contradict or neutral',
      'premise → NLI → label → route', 'A premise and a hypothesis are classified as entailment, contradiction or neutral, and the label routes the request. Blue is one pair.'],
    ['n5-chunk-cuts', ['DOC', 'CUTS', 'EMBED', 'INDEX'], 'CHUNK CUTS', 'split before embedding',
      'document → cuts → embed → index', 'A document is cut into chunks, each chunk is embedded, and the vectors are indexed. The cut boundaries decide what retrieval can find. Blue is one document.'],
    ['inpaint-mask-reinject', ['IMAGE', 'MASK', 'INPAINT', 'REINJECT'], 'INPAINTING', 'mask, fill, reinject',
      'image → mask → inpaint → reinject', 'The edit region is masked, the model fills only the hole, and the result is reinjected into the original frame. Blue is one edit.'],
    ['video-diffusion-denoise', ['NOISE', 'DENOISE', 'FRAMES', 'VIDEO'], 'VIDEO DIFFUSION', 'noise to frames',
      'noise → denoise → frames → video', 'A noise latent is denoised step by step, decoded into frames, and muxed into a clip. Blue is one generation pass.'],
    ['gx-var-next-scale', ['SCALES', 'TOKENS', 'PREDICT', 'IMAGE'], 'VAR SCALES', 'coarse to fine',
      'scales → tokens → predict → image', 'VAR predicts one scale of tokens at a time, from coarse to fine, instead of raster order. Blue is one next-scale pass.'],
    ['cold-start-pipeline', ['NODE', 'IMAGE', 'WEIGHTS', 'ENGINE', 'TOKEN'], 'COLD START', 'node to first token',
      'node → image → weights → engine → first token', 'A cold request pays for a node, an image, the weights, the engine start, and the first forward pass. Each stage has its own mitigation. Blue is one cold request.'],
    ['cache-aware-router', ['REQUEST', 'CACHE', 'REGION', 'REPLY'], 'CACHE-AWARE ROUTER', 'route to the warm cache',
      'request → cache → region → reply', 'The router checks where the prefix cache is warm and sends the request to that region, so the prompt is not recomputed. Blue is one request.'],
    ['model-cascade-router', ['QUERY', 'SMALL', 'CHECK', 'LARGE'], 'MODEL CASCADE', 'escalate only when needed',
      'query → small model → check → large model', 'The small model answers first, a check decides whether the answer clears the bar, and only failures escalate to the large model. Blue is one query.'],
    ['i4-canary-ramp', ['SHADOW', 'CANARY', 'A/B', '100%'], 'CANARY RAMP', 'shadow to full traffic',
      'shadow → canary → A/B → 100%', 'Traffic is mirrored to the new model, then a small slice, then a split test, then all of it. Each gate can roll back. Blue is one rollout.'],
    ['mx-research-loop', ['IDEA', 'EXPERIMENT', 'RESULT', 'PAPER', 'REVIEW'], 'RESEARCH LOOP', 'idea to reviewed paper',
      'idea → experiment → result → paper → review', 'An idea becomes an experiment, the result becomes a paper, and review sends the next idea back into the loop. Every stage has a sandbox and a cost cap. Blue is one research cycle.'],
    ['cost-governor-stack', ['ACTION', 'STEP CAP', 'BUDGET', 'HALT'], 'COST GOVERNORS', 'caps before spend',
      'action → step cap → budget → halt', 'Every action is counted against a step cap and a token budget. When either is exhausted the loop halts instead of retrying. Blue is one action.'],
    ['mx-propose-then-commit', ['PROPOSE', 'REVIEW', 'APPROVE', 'COMMIT'], 'PROPOSE THEN COMMIT', 'human approves the write',
      'propose → review → approve → commit', 'The agent proposes a change, a human reviews it, and only an explicit approval commits the write. Blue is one proposal.'],
    ['a5-four-risks', ['CBRN', 'CYBER', 'AUTONOMY', 'SOCIETAL'], 'SOCIETAL RISK', 'four risk classes',
      'CBRN → cyber → autonomy → societal', 'The CAIS framework separates four societal-scale risks: CBRN uplift, cyber offense, loss of control, and societal erosion. Each has its own evidence standard. Blue is one assessment pass.'],
    ['sw-handoff-routing', ['REQUEST', 'ROUTER', 'AGENT', 'HANDOFF'], 'HANDOFF ROUTING', 'stateless orchestration',
      'request → router → agent → handoff', 'A request is routed to one agent, which either answers or hands the task to another agent with explicit context. State lives in the handoff, not the process. Blue is one request.'],
    ['a5-retry-cascade', ['FAIL', 'RETRY', 'STORM', 'BREAKER'], 'RETRY CASCADE', 'when retries amplify failure',
      'failure → retry → storm → breaker', 'One failure retries, the retries multiply load, and the cascade only stops at a circuit breaker or budget. Blue is one failed call.'],
    ['a5-orchestrator-scale', ['SUPERVISOR', 'WORKERS', 'MERGE', 'SCALE'], 'ORCHESTRATOR SCALE', 'fan out then merge',
      'supervisor → workers → merge → scale', 'A supervisor fans work to parallel workers, merges their outputs, and the topology scales until coordination cost dominates. Blue is one fan-out.'],
    ['l5-onevision-budget', ['IMAGE', 'TOKENS', 'BUDGET', 'ANSWER'], 'ONEVISION BUDGET', 'visual tokens have a price',
      'image → tokens → budget → answer', 'An image becomes visual tokens, the token budget decides how many survive, and only the kept tokens reach the answer. Blue is one image.'],
    ['l5-emu3-next-token', ['PIXELS', 'TOKENS', 'PREDICT', 'IMAGE'], 'EMU3 NEXT TOKEN', 'images as tokens',
      'pixels → tokens → predict → image', 'Pixels are tokenized into the same vocabulary as text, the model predicts the next visual token, and the sequence decodes back to an image. Blue is one generation.'],
    ['masked-diffusion-unmask', ['MASK', 'UNMASK', 'VERIFY', 'IMAGE'], 'MASKED DIFFUSION', 'unmask in confidence order',
      'mask → unmask → verify → image', 'Tokens start masked, the model unmasks the most confident positions first, and the result is verified before it becomes an image. Blue is one unmasking pass.'],
    ['cv3-latent-compression', ['PIXELS', 'VAE', 'LATENT', 'DENOISE', 'IMAGE'], 'LATENT DIFFUSION', 'pixels to latent and back',
      'pixels → VAE → latent → denoise → image', 'The VAE compresses pixels into a latent, diffusion denoises in that smaller space, and the decoder turns the latent back into an image. Blue is one generation.'],
    ['v4-world-rollout', ['FRAME', 'ACTION', 'PREDICT', 'FRAME'], 'WORLD ROLLOUT', 'predict the next frame',
      'frame → action → predict → frame', 'A world model takes the current frame and an action, predicts the next frame, and feeds that frame back in. The loop is the rollout. Blue is one step.'],
    ['sp-asr-attention', ['AUDIO', 'MEL', 'ENCODER', 'DECODER', 'TEXT'], 'WHISPER', 'audio to text',
      'audio → mel → encoder → decoder → text', 'Audio becomes a mel spectrogram, the encoder reads it, and the decoder emits text tokens with timestamps. Blue is one utterance.'],
    ['sp-tts-stack', ['TEXT', 'ACOUSTIC', 'VOCODER', 'AUDIO'], 'TTS STACK', 'text to waveform',
      'text → acoustic model → vocoder → audio', 'Text is normalized, the acoustic model predicts frames, and the vocoder turns frames into a waveform. Blue is one sentence.'],
    ['multi-token-predict', ['TOKEN', 'MTP HEADS', 'TOKENS', 'LOSS'], 'MULTI-TOKEN', 'predict more than one',
      'token → MTP heads → tokens → loss', 'The main head predicts the next token and the MTP heads predict several future tokens, each contributing to the loss. Blue is one position.'],
    ['activation-recompute', ['FORWARD', 'DROP', 'RECOMPUTE', 'GRAD'], 'ACTIVATION RECOMPUTE', 'trade compute for memory',
      'forward → drop activations → recompute → gradient', 'The forward pass keeps only checkpoints, drops the rest of the activations, and recomputes them during the backward pass. Blue is one training step.'],
    ['mx-tool-call-loop', ['MODEL', 'CALL', 'TOOL', 'RESULT'], 'TOOL LOOP', 'call, run, read',
      'model → call → tool → result', 'The model emits a tool call, the runtime validates and executes it, and the result returns to the model for the next turn. Blue is one call.'],
    ['al-pair-loop', ['TARGET', 'ATTACKER', 'JUDGE', 'REFINE'], 'PAIR LOOP', 'attack, judge, refine',
      'target → attacker → judge → refine', 'An attacker model proposes a prompt, the target answers, a judge scores the response, and the attacker refines the next attempt. Blue is one attempt.'],
  ];
  function flowFor(key, stages, kicker, hint, note, caption, dur) {
    return function (host) {
      flowFigure(host, { stages: stages, kicker: kicker, hint: hint, note: note, caption: caption, dur: dur,
        title: kicker + ': ' + note, desc: 'Stages: ' + stages.join(', ') + '. ' + caption });
    };
  }
  var flows = {};
  for (var fi = 0; fi < FLOWS.length; fi++) {
    var f = FLOWS[fi];
    flows[f[0]] = flowFor(f[0], f[1], f[2], f[3], f[4], f[5], f[6]);
  }

  // Attention head count changes the per-head dimension.
  function multiheadSplit(host) {
    var W = 520, H = 140, X0 = 30, BAR = 460, Y = 64;
    var titleId = LF.uid('lf-mha-title'), descId = LF.uid('lf-mha-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Attention heads split the model dimension')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('A model dimension of 512 is split across the chosen number of heads. Each head gets an equal slice of the dimension.')]));
    var state = { heads: 8 };
    var num = el('span', { class: 'lf-num' });
    var meta = el('div', { class: 'lf-meta' });
    state._render = function () {
      var heads = state.heads, dim = 512 / heads;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Attention heads split the model dimension')]));
      svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode(heads + ' heads of ' + dim + ' dimensions each cover the 512-dim model.')]));
      var bw = BAR / heads;
      for (var i = 0; i < heads; i++) {
        svg.appendChild(svgEl('rect', { x: X0 + i * bw, y: Y, width: Math.max(1, bw - 2), height: 28, fill: i % 2 ? '#5b4fa3' : '#0f4bd8', 'fill-opacity': '0.75' }));
      }
      svg.appendChild(txt(X0, 24, '512 model dimensions', MUTE, 12, 'start'));
      svg.appendChild(txt(X0 + BAR, 24, heads + ' heads', INK, 13, 'end'));
      svg.appendChild(txt(X0, Y + 50, 'each head: 512 / ' + heads + ' = ' + dim + ' dimensions', MUTE, 12, 'start'));
      num.innerHTML = dim + ' <small>dims per head</small>';
      meta.textContent = 'total parameters per head scale with d_model × d_head';
    };
    var grid = el('div', { class: 'lf-grid' }, [slider(state, 'heads', 'attention heads', 1, 16, 1)]);
    host.appendChild(el('div', { class: 'lf' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, ['MULTI-HEAD']), el('span', {}, ['drag the head count'])]),
      el('div', { class: 'lf-body' }, [grid, el('div', { class: 'lf-out' }, [svg, el('div', { style: 'margin-top:10px' }, [num]), meta])]),
      el('div', { class: 'lf-cap' }, ['The 512-dim model is split evenly across the heads. More heads means a smaller slice per head; the total width stays 512. Blue and violet alternate only to make the slices countable.'])
    ]));
    state._render();
  }

  // Gradient accumulation: micro-batches form one effective batch.
  function gradAccumulation(host) {
    var W = 520, H = 140, X0 = 30, BAR = 460, Y = 64;
    var titleId = LF.uid('lf-ga-title'), descId = LF.uid('lf-ga-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Gradient accumulation builds one effective batch')]));
    svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('Each micro-batch of eight contributes a scaled gradient. The optimizer steps once per window, so the effective batch is micro-batches times eight.')]));
    var state = { micro: 4 };
    var num = el('span', { class: 'lf-num' });
    var meta = el('div', { class: 'lf-meta' });
    state._render = function () {
      var micro = state.micro, effective = micro * 8;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('Gradient accumulation builds one effective batch')]));
      svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode(micro + ' micro-batches of 8 give an effective batch of ' + effective + '.')]));
      var bw = BAR / micro;
      for (var i = 0; i < micro; i++) {
        svg.appendChild(svgEl('rect', { x: X0 + i * bw, y: Y, width: Math.max(1, bw - 2), height: 28, fill: '#0f4bd8', 'fill-opacity': '0.7' }));
      }
      svg.appendChild(txt(X0, 24, 'micro-batches of 8', MUTE, 12, 'start'));
      svg.appendChild(txt(X0 + BAR, 24, 'batch ' + effective, INK, 13, 'end'));
      svg.appendChild(txt(X0, Y + 50, 'one optimizer step per window · loss ÷ ' + micro, MUTE, 12, 'start'));
      num.innerHTML = effective + ' <small>effective batch</small>';
      meta.textContent = 'memory stays at one micro-batch; the step sees all ' + effective;
    };
    var grid = el('div', { class: 'lf-grid' }, [slider(state, 'micro', 'micro-batches', 1, 16, 1)]);
    host.appendChild(el('div', { class: 'lf' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, ['GRAD ACCUMULATION']), el('span', {}, ['drag the micro-batches'])]),
      el('div', { class: 'lf-body' }, [grid, el('div', { class: 'lf-out' }, [svg, el('div', { style: 'margin-top:10px' }, [num]), meta])]),
      el('div', { class: 'lf-cap' }, ['Each blue block is one micro-batch of eight samples. The loss is divided by the number of micro-batches, and the optimizer steps once per window. Memory holds one micro-batch, but the step sees the full effective batch.'])
    ]));
    state._render();
  }

  LF.register({
    'cap-sliding-window': slidingWindow,
    'semantic-cache-hit': semanticCacheHit,
    'batch-lane-triage': batchLaneTriage,
    't3-dispatch-loop': dispatchLoop,
    'skill-discovery-pipeline': skillDiscovery,
    'mcp-reliability-race': reliabilityRace,
    'ce-voice-latency': voiceLatency,
    'cg-plan-replan': planReplan,
    'ci-chunk-boundaries': chunkBoundaries,
    'cap-multihead-attention': multiheadSplit,
    'cc-grad-accumulation': gradAccumulation,
    'ae-crew-vs-flow': crewVsFlow
  });
  LF.register(flows);
})();
