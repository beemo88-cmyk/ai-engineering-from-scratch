import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'plan-dependency-graph';

const svg = figure(id, {
  height: 440,
  title: 'A contract-first execution plan as a dependency graph',
  desc: 'The contract C1 defines the behavior first. Implementation I1 and documentation D1 depend only on C1, so they run in parallel. Integration gate G1 waits for both proofs. Each node carries evidence and proof.',
}, (f) => {
  f.kicker(20, 26, 'EXECUTION PLAN');
  f.text(20, 52, 'Dependencies, not prose sequence', { size: 15, weight: 700 });

  const C = f.box({ x: 320, y: 78, w: 240, h: 66, hue: 'blue', title: 'C1 CONTRACT', sub: 'POST /accounts, 409 shape', center: true });
  const I = f.box({ x: 150, y: 210, w: 220, h: 66, hue: 'green', title: 'I1 IMPLEMENTATION', sub: 'app/accounts.py', center: true });
  const D = f.box({ x: 490, y: 210, w: 220, h: 66, hue: 'violet', title: 'D1 DOCUMENTATION', sub: 'docs/api.md', center: true });
  const G = f.box({ x: 320, y: 350, w: 260, h: 66, hue: 'amber', title: 'G1 INTEGRATION GATE', sub: 'runs both proofs', center: true });

  f.arrow([C.cx - 50, C.y + C.h], [I.cx + 40, I.y], { style: 'call', label: 'defines' });
  f.arrow([C.cx + 50, C.y + C.h], [D.cx - 40, D.y], { style: 'call', label: 'defines' });
  f.arrow([I.cx, I.y + I.h], [G.cx - 60, G.y], { style: 'call', label: 'proof' });
  f.arrow([D.cx, D.y + D.h], [G.cx + 60, G.y], { style: 'call', label: 'proof' });

  f.text(20, 288, 'I1 and D1 run', { size: 11, serif: true, hue: 'ink-soft' });
  f.text(20, 304, 'together after C1.', { size: 11, serif: true, hue: 'ink-soft' });
  f.text(468, 300, 'G1 waits for', { size: 11, serif: true, hue: 'ink-soft' });
  f.text(468, 316, 'both proofs.', { size: 11, serif: true, hue: 'ink-soft' });
  f.text(20, 430, 'Each work item carries repository evidence and one proof command.', { size: 11, serif: true, hue: 'ink-soft' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
