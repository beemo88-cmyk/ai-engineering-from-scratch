import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'assumption-risk-map';

const svg = figure(id, {
  height: 450,
  title: 'Five assumption classes scored on three risk dimensions',
  desc: 'Value, usability, feasibility, viability and safety assumptions. Impact, uncertainty and irreversibility are scored separately, and the highest risk is tested first, not the most enthusiastic feature.',
}, (f) => {
  f.kicker(20, 26, 'ASSUMPTION MAP');
  f.text(20, 52, 'Score the bet before the feature', { size: 15, weight: 700 });

  const classes = [
    ['VALUE', 'will it matter', 'teal'],
    ['USABILITY', 'can users act', 'blue'],
    ['FEASIBILITY', 'can we produce', 'violet'],
    ['VIABILITY', 'can we sustain', 'green'],
    ['SAFETY', 'safe failure', 'rose'],
  ];
  classes.forEach(([title, sub, hue], i) => {
    f.box({ x: 20 + i * 122, y: 80, w: 112, h: 84, hue, title, sub });
  });

  const axes = [
    ['IMPACT', 'damage if false', 'amber'],
    ['UNCERTAINTY', 'weak current evidence', 'grey'],
    ['IRREVERSIBILITY', 'cost after commitment', 'plum'],
  ];
  axes.forEach(([title, sub, hue], i) => {
    f.box({ x: 20 + i * 206, y: 214, w: 192, h: 68, hue, title, sub });
  });

  f.text(320, 318, 'risk = impact × uncertainty × irreversibility', { size: 12, anchor: 'middle', hue: 'ink-soft' });
  f.arrow([320, 336], [320, 368], { style: 'state', label: 'rank' });
  f.box({ x: 20, y: 374, w: 600, h: 54, hue: 'amber', title: 'TEST THE HIGHEST RISK FIRST', sub: 'replace the tested assumption with evidence and a decision' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
