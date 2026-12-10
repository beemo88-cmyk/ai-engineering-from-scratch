import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'decision-modes';

const svg = figure(id, {
  height: 440,
  title: 'Locked, bounded and delegated decisions',
  desc: 'A specification decision is classified by consequence and reversibility. High consequence is locked with a human checkpoint, a known safe range is bounded, and cheap reversible choices are delegated with an explanation.',
}, (f) => {
  f.kicker(20, 26, 'SPECIFICATION DECISION');
  f.text(20, 52, 'Preserve judgment with three modes', { size: 15, weight: 700 });

  f.box({ x: 230, y: 80, w: 180, h: 54, hue: 'blue', title: 'DECISION', sub: 'a choice the build needs' });

  f.arrow([320, 134], [320, 170], { style: 'state' });
  f.text(320, 160, 'consequence and reversibility', { size: 11, serif: true, hue: 'ink-soft', anchor: 'middle', knock: true });

  const modes = [
    ['LOCKED', 'high consequence', 'human checkpoint', 'rose', 20],
    ['BOUNDED', 'explicit safe range', 'agent chooses inside it', 'amber', 220],
    ['DELEGATED', 'cheap and reversible', 'agent explains the choice', 'green', 420],
  ];
  modes.forEach(([title, sub, note, hue, x]) => {
    f.box({ x, y: 188, w: 200, h: 92, hue, title, sub });
    f.text(x + 100, 300, note, { size: 11, serif: true, hue: 'ink-soft', anchor: 'middle', max: 190 });
  });

  f.arrow([270, 134], [120, 188], { style: 'call' });
  f.arrow([320, 134], [320, 188], { style: 'call' });
  f.arrow([370, 134], [520, 188], { style: 'call' });

  f.box({ x: 20, y: 350, w: 600, h: 48, hue: 'teal', title: 'INVARIANTS AND PROOF STAY FIXED', sub: 'only reversible implementation choices move' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
