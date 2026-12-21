"""Run as python3 -m tests.preview_scenarios from the project root."""
from pathlib import Path
import json
import re

import bmuml


def views():
    root = Path(__file__).resolve().parents[1]
    for path in sorted((root / 'docs/up').glob('UC-*.md')):
        blocks = re.findall(r'^```json bmuml\n(.*?)^```$', path.read_text(), re.M | re.S)
        if not blocks:
            raise ValueError(f'No BMUml views in {path}')
        for block in blocks:
            view = json.loads(block)
            if not view['title'].strip():
                raise ValueError(f'Missing view title in {path}')
            yield view


if __name__ == '__main__':
    data = json.dumps(list(views())).replace('<', r'\u003c')
    print('<!doctype html><meta charset="utf-8"><title>BMUml scenario checks</title>')
    print(f'<link rel="stylesheet" href="{bmuml.STYLESHEET.as_uri()}">')
    for script in bmuml.SCRIPTS:
        print(f'<script src="{script.as_uri()}"></script>')
    print(f'<body><script type="application/json" id="views">{data}</script>')
    print("""
<script>
for (const view of JSON.parse(document.querySelector('#views').textContent)) {
  const status = document.body.appendChild(document.createElement('p'));
  status.textContent = 'FAIL · ' + view.title;
  const host = document.body.appendChild(document.createElement('section'));
  host.style.height = '720px';
  let diagram;
  try { diagram = bmuml.render(host, view); }
  catch (error) { status.textContent += ' · ' + error; throw error; }
  if (view.type === 'sequence') {
    const stage = host.querySelector('.bmu-stage');
    const press = key => stage.dispatchEvent(new KeyboardEvent('keydown', {key}));
    const ids = [];
    diagram.on('select', item => ids.push(item?.id));
    const guards = new Map();
    for (const fragment of view.fragments || []) {
      for (const operand of fragment.operands) {
        for (const id of operand.messageIds) guards.set(id, operand.guard);
      }
    }
    view.lifelines.forEach(() => press('ArrowDown'));
    for (const message of view.messages) {
      press('Enter');
      const text = host.querySelector('[aria-selected=true]').textContent;
      if (ids.at(-1) !== message.id || !text.includes(message.label) ||
          (guards.has(message.id) && !text.includes(guards.get(message.id)))) {
        throw Error(message.id + ' selected ' + ids.at(-1) + ' ' + text);
      }
      press('ArrowDown');
    }
    diagram.select(null);
    diagram.reset();
  }
  status.textContent = 'PASS · ' + view.title;
}
document.body.dataset.result = 'pass';
</script>""")
