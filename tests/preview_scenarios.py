"""Run as python3 -m tests.preview_scenarios from the project root."""
from pathlib import Path
import json
import re

import bmuml


def views():
    root = Path(__file__).resolve().parents[1]
    model = root / 'docs/up'
    shared = [model / name for name in ('architecture.md', 'analysis.md', 'design.md')]
    for path in [*shared, *sorted(model.glob('UC-*.md'))]:
        blocks = re.findall(r'^```json bmuml\n(.*?)^```$', path.read_text(), re.M | re.S)
        if not blocks:
            raise ValueError(f'No BMUml views in {path}')
        for block in blocks:
            view = json.loads(block)
            if not view['title'].strip():
                raise ValueError(f'Missing view title in {path}')
            yield view
    for name in ('holding-analysis.json', 'holding-design.json'):
        yield json.loads((model / 'examples' / name).read_text())


if __name__ == '__main__':
    data = json.dumps(list(views())).replace('<', r'\u003c')
    print('<!doctype html><html lang="en"><meta charset="utf-8"><title>BMUml scenario checks</title>')
    print(f'<link rel="stylesheet" href="{bmuml.STYLESHEET.as_uri()}">')
    for script in bmuml.SCRIPTS:
        print(f'<script src="{script.as_uri()}"></script>')
    print(f'<body><script type="application/json" id="views">{data}</script>')
    print("""
<style>
body { margin: 1rem; background: #090f1b; color: #f0f5ff; font: 16px/1.6 system-ui }
nav { columns: 20rem; padding-bottom: 1rem }
nav a { display: block; break-inside: avoid }
a { color: #9dd5ff }
body > section { height: 720px; margin-bottom: 2rem }
</style>
<h1 id="top">BMUml project model</h1>
<nav aria-label="Views"></nav>
<script>
const views = JSON.parse(document.querySelector('#views').textContent);
for (const [number, view] of views.entries()) {
  const status = document.body.appendChild(document.createElement('p'));
  status.id = 'view-' + number;
  const link = document.querySelector('nav').appendChild(document.createElement('a'));
  link.href = '#' + status.id;
  link.textContent = view.title;
  status.textContent = 'FAIL · ' + view.title;
  const host = document.body.appendChild(document.createElement('section'));
  try {
    const diagram = bmuml.render(host, view);
    // Derive the expected keyboard order from the source, including unmapped items.
    const order = {
      'use-case': ['actors', 'useCases', 'subject', 'relationships'],
      'analysis-class': ['classes', 'relationships'],
      'design-class': ['classes', 'relationships'],
      collaboration: ['participants', 'links', 'messages', 'notes'],
      sequence: ['lifelines', 'messages'],
      component: ['components', 'interfaces', 'relationships'],
      deployment: ['nodes', 'artifacts', 'relationships'],
      activity: ['nodes', 'flows']
    };
    const items = order[view.type].flatMap(key => view[key] ?? [])
      .flatMap(item => [item, ...(item.attributes ?? []), ...(item.operations ?? [])]);
    if (host.querySelectorAll('[role=option]').length !== items.length) throw Error('Option count');
    const stage = host.querySelector('.bmu-stage');
    const press = key => stage.dispatchEvent(new KeyboardEvent('keydown', {key}));
    const events = [];
    const unsubscribe = diagram.on('select', item => events.push(item));
    const guards = new Map();
    for (const fragment of view.fragments || []) {
      for (const operand of fragment.operands) {
        for (const id of operand.messageIds) guards.set(id, operand.guard);
      }
    }
    for (const [index, item] of items.entries()) {
      press('Enter');
      const text = host.querySelector('[aria-selected=true]').textContent;
      const selected = events.at(-1);
      if (events.length !== index + 1 || selected?.id !== item.id || selected.modelId !== item.modelId ||
          (item.guard && !text.includes(item.guard)) ||
          (item.label && !text.includes(item.label)) ||
          (guards.has(item.id) && !text.includes(guards.get(item.id)))) {
        throw Error(item.id + ' selected ' + selected?.id + ' ' + text);
      }
      press('ArrowDown');
    }
    unsubscribe();
    diagram.select(null);
    diagram.fit();
  } catch (error) { status.textContent += ' · ' + error; throw error; }
  status.textContent = 'PASS · ' + view.title;
  const back = status.appendChild(document.createElement('a'));
  back.href = '#top';
  back.textContent = ' · All views';
}
document.body.dataset.result = 'pass';
</script>""")
