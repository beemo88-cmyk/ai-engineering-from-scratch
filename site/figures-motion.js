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

  LF.register({
    'cap-sliding-window': slidingWindow,
    'semantic-cache-hit': semanticCacheHit,
    'batch-lane-triage': batchLaneTriage,
    't3-dispatch-loop': dispatchLoop,
    'skill-discovery-pipeline': skillDiscovery,
    'mcp-reliability-race': reliabilityRace,
    'ce-voice-latency': voiceLatency,
    'cg-plan-replan': planReplan,
    'ci-chunk-boundaries': chunkBoundaries
  });
})();
