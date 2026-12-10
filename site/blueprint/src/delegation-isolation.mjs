import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figure } from '../kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const id = 'delegation-isolation';

const svg = figure(id, {
  height: 440,
  title: 'Three isolation layers and a merge contract',
  desc: 'Delegated work needs filesystem isolation with worktrees, ownership isolation with exclusive paths, and state isolation with separate logs, then a merge contract that resolves shared interfaces before work begins.',
}, (f) => {
  f.kicker(20, 26, 'DELEGATE WITH ISOLATION');
  f.text(20, 52, 'Three layers, one merge contract', { size: 15, weight: 700 });

  const layers = [
    ['FILESYSTEM', 'separate worktrees or sandboxes', 'teal'],
    ['OWNERSHIP', 'one writer per path in the contract', 'blue'],
    ['STATE', 'separate logs and outputs per worker', 'violet'],
  ];
  layers.forEach(([title, sub, hue], i) => {
    f.box({ x: 20, y: 78 + i * 82, w: 600, h: 66, hue, title, sub });
    f.text(608, 78 + i * 82 + 40, String(i + 1), { size: 12, anchor: 'end', hue: 'ink-mute' });
  });

  f.arrow([320, 324], [320, 356], { style: 'call', label: 'merge contract' });
  f.box({ x: 20, y: 362, w: 600, h: 58, hue: 'amber', title: 'MERGE CONTRACT', sub: 'shared interfaces resolved before work begins' });

  f.text(20, 434, 'Filesystem isolation alone does not stop two clean worktrees from conflicting designs.', { size: 11, serif: true, hue: 'ink-soft' });
});

const out = process.argv[2] || join(HERE, '..', 'svg', `${id}.svg`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg, 'utf8');
console.log('wrote', out);
