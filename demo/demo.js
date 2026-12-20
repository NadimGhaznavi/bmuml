'use strict';
const get = id => document.getElementById(id);
const element = (tag, text, cls = '') => {
  const el = document.createElement(tag); el.textContent = text; el.className = cls; return el;
};
let current = simple, selection = null;
const diagram = bmuml.render('#diagram', simple);
get('version').textContent = 'v' + bmuml.version;
const label = id => {
  const item = current.participants.find(p => p.id === id);
  return item.name || item.className;
};
function inspect(item) {
  selection = item?.id ?? null;
  for (const row of get('steps').children) row.setAttribute('aria-pressed', String(row.dataset.id === selection));
  if (!item) {
    get('details').replaceChildren(element('p', 'Select a symbol, link or message to inspect it here.'));
    return;
  }
  const title = item.label || item.text || item.className || item.name || 'Object link';
  const detail = item.type === 'message' ? label(item.from) + ' → ' + label(item.to) + ' · ' + item.link :
    item.type === 'link' ? label(item.source) + ' ↔ ' + label(item.target) :
    item.type === 'note' ? 'Attached to ' + item.target :
    current.links.filter(l => [l.source, l.target].includes(item.id)).map(l => l.id).join(' · ');
  get('details').replaceChildren(element('span', item.type.toUpperCase() + '  /  ' + item.id, 'tag'),
    element('strong', title), element('p', detail));
}
function show(model) {
  get('diagram').classList.toggle('large', model === complex);
  if (current !== model) diagram.update(model);
  current = model;
  get('simple').setAttribute('aria-pressed', String(current === simple));
  get('complex').setAttribute('aria-pressed', String(current === complex));
  get('steps').replaceChildren(...model.messages.map(m => {
    const button = element('button', '');
    button.dataset.id = m.id;
    button.append(element('span', m.number, 'tag'), element('span', m.label), element('small', label(m.from) + ' → ' + label(m.to)));
    button.onclick = () => diagram.select(m.id);
    return button;
  }));
  inspect([...model.participants, ...model.links, ...model.messages, ...(model.notes || [])].find(i => i.id === selection));
}
diagram.on('select', inspect);
get('simple').onclick = () => show(simple);
get('complex').onclick = () => show(complex);
show(simple);

let second;
function create() {
  second?.destroy();
  second = bmuml.render('#second', simple);
  get('status').textContent = 'Second diagram ready.';
}
get('create').onclick = create;
get('update').onclick = () => {
  if (!second) create();
  second.update(complex); get('status').textContent = 'Updated to the comparison scenario.';
};
get('invalid').onclick = () => {
  if (!second) create();
  try { second.update({ ...simple, links: [] }); }
  catch (error) { get('status').textContent = error.code + ' · ' + error.message; }
};
get('destroy').onclick = () => {
  second?.destroy(); second = null;
  get('status').textContent = 'Second diagram removed.';
};
