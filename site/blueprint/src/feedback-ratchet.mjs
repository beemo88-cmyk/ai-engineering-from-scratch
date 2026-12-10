import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'feedback-ratchet';

const svg = figure(id, {
  height: 460,
  title: 'The feedback ratchet loop',
  desc: 'Observe a signal, connect it to an outcome or assumption, route it to the owning layer, make a bounded change, verify recurrence drops, then review whether the control should remain. Every control has an owner and a retirement condition.',
}, (f) => {
  f.kicker(20, 26, 'FEEDBACK RATCHET');
  f.text(20, 52, 'Evidence must change the system', { size: 15, weight: 700 });

  const boxes = [
    [20, 90, 'OBSERVE SIGNAL', 'incident or correction', 'rose'],
    [230, 90, 'CONNECT', 'outcome or assumption', 'blue'],
    [440, 90, 'OWNING LAYER', 'test, policy, runtime', 'teal'],
    [440, 230, 'BOUNDED CHANGE', 'one control with proof', 'green'],
    [230, 230, 'VERIFY', 'recurrence drops', 'amber'],
    [20, 230, 'REVIEW', 'keep or retire the control', 'violet'],
  ];
  boxes.forEach(([x, y, title, sub, hue]) => f.box({ x, y, w: 180, h: 64, hue, title, sub }));

  f.arrow([200, 122], [230, 122], { style: 'call' });
  f.arrow([410, 122], [440, 122], { style: 'call' });
  f.arrow([530, 154], [530, 230], { style: 'call', label: 'route' });
  f.arrow([440, 262], [410, 262], { style: 'call' });
  f.arrow([230, 262], [200, 262], { style: 'call' });
  f.arrow([110, 230], [110, 154], { style: 'event', label: 'next signal' });

  f.box({ x: 20, y: 348, w: 600, h: 52, hue: 'grey', title: 'OWNER + PROOF + RETIREMENT CONDITION', sub: 'a control without an owner is telemetry nobody reads' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
