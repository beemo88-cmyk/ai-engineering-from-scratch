import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'workflow-evidence-ladder';

const svg = figure(id, {
  height: 480,
  title: 'One workflow step and the strength of its evidence',
  desc: 'A workflow step records actor, trigger, action, input, output, friction, authority and evidence. Evidence strength runs from direct behavior down through artifact, reported behavior and inference. Only the first two prove current behavior directly.',
}, (f) => {
  f.kicker(20, 26, 'CURRENT WORKFLOW');
  f.text(20, 52, 'Model the step, then label the evidence', { size: 15, weight: 700 });

  f.box({ x: 20, y: 76, w: 366, h: 58, hue: 'grey', title: 'WORKFLOW STEP', sub: 'on-call engineer · production alert' });
  f.rect({ x: 20, y: 134, w: 366, h: 272, hue: 'grey' });
  const fields = [
    ['Actor', 'on-call engineer'],
    ['Trigger', 'production alert arrives'],
    ['Action', 'opens alert, searches dashboards'],
    ['Input', 'alert payload, deployment record'],
    ['Output', 'candidate service and owner'],
    ['Friction', 'context switching across three tools'],
    ['Authority', 'incident commander approves a write'],
    ['Evidence', 'screen recording, incident log'],
  ];
  fields.forEach(([key, value], i) => {
    f.text(40, 172 + i * 28, key, { size: 11, hue: 'ink-mute' });
    f.text(126, 172 + i * 28, value, { size: 11.5 });
  });

  const ladder = [
    ['DIRECT BEHAVIOR', 'observation, trace, recording', 'teal'],
    ['ARTIFACT', 'ticket, runbook, log, form', 'blue'],
    ['REPORTED BEHAVIOR', 'a person describes what they do', 'amber'],
    ['INFERENCE', 'a guess about observed behavior', 'grey'],
  ];
  ladder.forEach(([title, sub, hue], i) => {
    f.box({ x: 406, y: 84 + i * 80, w: 214, h: 64, hue, title, sub });
  });
  f.text(406, 426, 'Only the first two prove the step.', { size: 11, serif: true, hue: 'ink-soft' });
  f.text(406, 442, 'Label the other two.', { size: 11, serif: true, hue: 'ink-soft' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
