import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'task-frame-fields';

const svg = figure(id, {
  height: 420,
  title: 'The six fields of a task frame',
  desc: 'Six fields: goal, repository facts, allowed paths, forbidden paths, acceptance evidence and unknowns. Facts carry receipts, and unknowns are the only field allowed to stay open.',
}, (f) => {
  f.kicker(20, 26, 'TASK FRAME');
  f.text(20, 52, 'Six fields before the first edit', { size: 15, weight: 700 });

  const fields = [
    ['GOAL', 'observable behavior that must change', 'blue'],
    ['REPOSITORY FACTS', 'file:line or command result', 'teal'],
    ['ALLOWED PATHS', 'where the change may land', 'green'],
    ['FORBIDDEN PATHS', 'what must stay untouched', 'violet'],
    ['ACCEPTANCE EVIDENCE', 'exact check that closes it', 'amber'],
    ['UNKNOWNS', 'need evidence or human judgment', 'grey'],
  ];
  fields.forEach(([title, sub, hue], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    f.box({ x: 20 + col * 310, y: 80 + row * 100, w: 290, h: 84, hue, title, sub });
  });

  f.text(20, 396, 'A fact without a receipt is an assumption.', { size: 11, serif: true, hue: 'ink-soft' });
  f.text(20, 412, 'Unknowns are the only field that may stay open.', { size: 11, serif: true, hue: 'ink-soft' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
