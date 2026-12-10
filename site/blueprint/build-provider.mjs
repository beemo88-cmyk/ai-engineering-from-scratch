import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SVG_DIR = join(HERE, 'svg');
const OUT = join(HERE, '..', 'figures-bp.js');

const files = readdirSync(SVG_DIR).filter((f) => f.endsWith('.svg')).sort();
const entries = files.map((file) => {
  const id = file.replace(/\.svg$/, '');
  const svg = readFileSync(join(SVG_DIR, file), 'utf8').trim();
  return `  ${JSON.stringify(id)}: function (host) {\n    if (!document.querySelector('style[data-bp-style]')) {\n      var style = document.createElement('style');\n      style.setAttribute('data-bp-style', '');\n      style.textContent = '.lesson-figure[data-bp]{background:#fafaf5;border:1px solid #e4e1d4;padding:14px 14px 10px;border-radius:4px}.lesson-figure[data-bp] svg{display:block;width:100%;height:auto;max-width:760px;margin:0 auto}.lesson-figure[data-bp] text.m-serif{font-family:Georgia,serif !important}';\n      document.head.appendChild(style);\n    }\n    host.setAttribute('data-bp', '');\n    host.innerHTML = ${JSON.stringify(svg)};\n  }`;
});

const source = `(function () {
  'use strict';
  if (!window.LF || typeof window.LF.register !== 'function') return;
  var FIGS = {
${entries.join(',\n')}
  };
  window.LF.register(FIGS);
  window.AIFS_BLUEPRINT_FIGURES = Object.keys(FIGS);
})();
`;

writeFileSync(OUT, source);
console.log(`wrote ${OUT} with ${entries.length} figure(s)`);
