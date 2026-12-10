import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'goal-question-metric';

const svg = figure(id, {
  height: 470,
  title: 'From goal to question to metric to decision rule',
  desc: 'A goal produces an outcome question and a risk question. Each question gets one metric, an outcome metric and a guardrail metric, and both feed one decision rule. Every metric carries a threshold, window, source and direction.',
}, (f) => {
  f.kicker(20, 26, 'SUCCESS METRICS');
  f.text(20, 52, 'Goal, question, metric, decision', { size: 15, weight: 700 });

  f.box({ x: 190, y: 78, w: 260, h: 54, hue: 'blue', title: 'GOAL', sub: 'identify the service safely' });

  f.box({ x: 40, y: 170, w: 250, h: 58, hue: 'violet', title: 'OUTCOME QUESTION', sub: 'how quickly and how correctly?' });
  f.box({ x: 350, y: 170, w: 250, h: 58, hue: 'violet', title: 'RISK QUESTION', sub: 'does diagnosis stay read-only?' });
  f.arrow([260, 132], [165, 170], { style: 'call' });
  f.arrow([380, 132], [475, 170], { style: 'call' });

  f.box({ x: 40, y: 262, w: 250, h: 58, hue: 'teal', title: 'OUTCOME METRIC', sub: 'time to correct service' });
  f.box({ x: 350, y: 262, w: 250, h: 58, hue: 'grey', title: 'GUARDRAIL METRIC', sub: 'write attempts per incident' });
  f.arrow([165, 228], [165, 262], { style: 'write' });
  f.arrow([475, 228], [475, 262], { style: 'write' });

  f.box({ x: 170, y: 356, w: 300, h: 52, hue: 'amber', title: 'DECISION RULE', sub: 'ship only if both pass their thresholds' });
  f.arrow([165, 320], [260, 356], { style: 'state' });
  f.arrow([475, 320], [380, 356], { style: 'state' });

  f.text(20, 440, 'Each metric carries: threshold · window · source · direction.', { size: 11, serif: true, hue: 'ink-soft' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
