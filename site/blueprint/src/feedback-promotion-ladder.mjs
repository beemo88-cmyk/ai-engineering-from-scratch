import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'feedback-promotion-ladder';

const svg = figure(id, {
  height: 470,
  title: 'Promoting a correction to the earliest effective layer',
  desc: 'An observed correction leads to a root cause and then the earliest owner. Six destinations: test or evaluation, scope or policy, automation, canonical example and validator, instruction with a scenario check, and human decision record. The next run starts stronger.',
}, (f) => {
  f.kicker(20, 26, 'CORRECTION → CONTROL');
  f.text(20, 52, 'Promote to the earliest effective layer', { size: 15, weight: 700 });

  f.box({ x: 20, y: 78, w: 180, h: 64, hue: 'rose', title: 'OBSERVED CORRECTION', sub: 'from one run' });
  f.box({ x: 230, y: 78, w: 170, h: 64, hue: 'grey', title: 'ROOT CAUSE', sub: 'which layer missed it' });
  f.box({ x: 430, y: 78, w: 190, h: 64, hue: 'blue', title: 'EARLIEST OWNER', sub: 'cheapest place to stop it' });
  f.arrow([200, 110], [230, 110], { style: 'call' });
  f.arrow([400, 110], [430, 110], { style: 'call' });

  const dest = [
    ['TEST OR EVALUATION', 'wrong result or regression', 'teal'],
    ['SCOPE OR POLICY', 'off-scope or unsafe action', 'blue'],
    ['AUTOMATION OR TOOL', 'repeated setup mistake', 'green'],
    ['EXAMPLE + VALIDATOR', 'repeated format mistake', 'plum'],
    ['INSTRUCTION + SCENARIO', 'ambiguous convention', 'violet'],
    ['HUMAN DECISION RECORD', 'product disagreement', 'amber'],
  ];
  dest.forEach(([title, sub, hue], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    f.box({ x: 20 + col * 310, y: 172 + row * 66, w: 290, h: 54, hue, title, sub });
  });

  f.arrow([320, 366], [320, 398], { style: 'call', label: 'each control' });
  f.box({ x: 20, y: 404, w: 600, h: 44, hue: 'green', title: 'NEXT RUN STARTS STRONGER', sub: 'the correction no longer depends on memory' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
