import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'outcome-frame-six';

const svg = figure(id, {
  height: 420,
  title: 'The six-part outcome frame',
  desc: 'User, situation, current behavior, desired outcome, constraints and non-goals. The desired outcome names an observable state, not a solution, and the frame ends with an evidence question.',
}, (f) => {
  f.kicker(20, 26, 'OUTCOME BEFORE OUTPUT');
  f.text(20, 52, 'Six parts, no solution named', { size: 15, weight: 700 });

  const parts = [
    ['USER', 'who experiences the problem', 'blue'],
    ['SITUATION', 'when and where it occurs', 'violet'],
    ['CURRENT BEHAVIOR', 'what happens today, including workarounds', 'grey'],
    ['DESIRED OUTCOME', 'observable state that improves', 'teal'],
    ['CONSTRAINTS', 'safety, policy, cost, compatibility', 'amber'],
    ['NON-GOALS', 'tempting adjacent work excluded', 'rose'],
  ];
  parts.forEach(([title, sub, hue], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    f.box({ x: 20 + col * 310, y: 78 + row * 92, w: 290, h: 76, hue, title, sub });
  });

  f.box({ x: 20, y: 366, w: 600, h: 40, hue: 'grey', title: 'EVIDENCE QUESTION', sub: 'what would prove the outcome changed?' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
