import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'slice-eligibility-gate';

const svg = figure(id, {
  height: 470,
  title: 'The eligibility gate before slice scoring',
  desc: 'The highest-risk assumptions define a required proof set. A candidate slice is eligible only if it covers that set, then it is compared on outcome value, uncertainty reduced, effort, consequence and reversibility. The smallest slice that changes the decision wins.',
}, (f) => {
  f.kicker(20, 26, 'SMALLEST TESTABLE SLICE');
  f.text(20, 52, 'Proof set first, score second', { size: 15, weight: 700 });

  f.box({ x: 20, y: 78, w: 290, h: 58, hue: 'violet', title: 'RISKIEST ASSUMPTIONS', sub: 'from the assumption map' });
  f.arrow([310, 107], [344, 107], { style: 'call' });
  f.box({ x: 344, y: 78, w: 276, h: 58, hue: 'teal', title: 'REQUIRED PROOF SET', sub: 'what the slice must show' });

  f.arrow([320, 136], [320, 168], { style: 'call' });
  f.box({ x: 20, y: 174, w: 600, h: 44, hue: 'amber', title: 'ELIGIBLE ONLY IF IT COVERS THE PROOF SET' });

  const slices = [
    ['A · REPLAY', 'read-only, ten incidents', 'green'],
    ['B · DASHBOARD', 'synthetic data, polished', 'grey'],
    ['C · AUTO-REMEDIATE', 'production write authority', 'rose'],
  ];
  slices.forEach(([title, sub, hue], i) => {
    f.box({ x: 20 + i * 206, y: 246, w: 192, h: 66, hue, title, sub });
  });
  f.text(20, 336, 'B fails the data-feasibility proof. C fails the consequence gate.', { size: 11, serif: true, hue: 'ink-soft' });

  f.text(20, 372, 'Then compare eligible slices:', { size: 11, hue: 'ink-mute' });
  const dims = ['outcome value', 'uncertainty cut', 'effort', 'consequence', 'reversibility'];
  dims.forEach((dim, i) => {
    f.text(20 + i * 124, 394, dim, { size: 11, max: 118 });
  });

  f.arrow([320, 410], [320, 434], { style: 'call' });
  f.text(320, 452, 'Choose the smallest slice that can change the decision.', { size: 11.5, anchor: 'middle', weight: 700 });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
