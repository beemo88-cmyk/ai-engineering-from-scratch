import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'stage-gates';

const svg = figure(id, {
  height: 470,
  title: 'Prototype, pilot and production answer different questions',
  desc: 'A prototype asks whether the mechanism can produce evidence at all. A pilot asks whether it works safely with a bounded real audience. Production asks whether the organization can own it continuously. Each stage has controls and exit criteria.',
}, (f) => {
  f.kicker(20, 26, 'STAGE GATE');
  f.text(20, 52, 'Choose the stage by the unknown', { size: 15, weight: 700 });

  const stages = [
    ['PROTOTYPE', 'can the mechanism produce evidence?', 'discardable · isolated · narrow', 'exit: the mechanism works', 'grey'],
    ['PILOT', 'does it work with a real bounded audience?', 'real data · limited authority', 'exit: evidence and control hold', 'blue'],
    ['PRODUCTION', 'can we own it continuously?', 'on-call · SLO · rollback', 'exit: accepted operational risk', 'teal'],
  ];
  stages.forEach(([title, question, controls, exit, hue], i) => {
    const y = 84 + i * 118;
    f.box({ x: 20, y, w: 600, h: 96, hue, title, sub: question });
    f.text(36, y + 76, controls, { size: 11, serif: true, hue: 'ink-soft' });
    f.text(612, y + 76, exit, { size: 11, serif: true, hue: 'ink-soft', anchor: 'end' });
  });

  f.arrow([320, 180], [320, 202], { style: 'call', label: 'mechanism proven' });
  f.arrow([320, 298], [320, 320], { style: 'call', label: 'bounded evidence' });
  f.text(20, 452, 'Do not let a prototype quietly become production.', { size: 11, serif: true, hue: 'ink-soft' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
