'use strict';
const get = id => document.getElementById(id);
const element = (tag, text, cls = '') => {
  const el = document.createElement(tag); el.textContent = text; el.className = cls; return el;
};

const views = [
  ['goals', 'Use cases', useCases, 'Solid lines connect actors to goals. Dashed arrows point to included goals.'],
  ['analysis', 'Analysis classes', analysis, 'Select a class, an association or an individual member.'],
  ['sequence', 'Sequence', sequence, 'Read from top to bottom. Dashed arrows show replies.'],
  ['alternatives', 'Sequence · alt', alternatives, 'Only one branch runs. The dashed divider separates the two outcomes.'],
  ['repetition', 'Sequence · loop', repetition, 'Only the messages inside the frame repeat for each observation.'],
  ['design', 'Design classes', design, 'Class name, attributes and operations appear in separate compartments.'],
  ['holding-analysis', 'Inventory · Analysis', holdingAnalysis, 'Select the association or the Holding box to follow it into design.'],
  ['holding-design', 'Inventory · Design', holdingDesign, 'The path and box represent one Holding. Select a row to inspect a member.'],
  ['activity', 'Activity', activity, 'Follow the guard in brackets at each decision.'],
  ['component', 'Components', component, 'A hollow triangle points to the interface a component provides.'],
  ['deployment', 'Deployment', deployment, 'The solid line connects hosts. Dashed arrows identify deployed artifacts.'],
  ['simple', 'Collaboration', simple, 'Short arrows show message direction on a shared object link.'],
  ['complex', 'Compare runs', complex, 'Two Test Result instances refer to the same class.']
].map(([id, name, view, legend]) => ({ id, name, view, legend, refs: bmuml.references(view) }));

let current = views[0], selection = null;
const diagram = bmuml.render('#diagram', current.view);
get('version').textContent = 'v' + bmuml.version;
for (const [key, [name]] of records) get('record').add(new Option(name + ' · ' + key, key));

function showRecord(key) {
  const record = records.get(key);
  get('record').value = record ? key : '';
  const selected = get('selected');
  selected.replaceChildren();
  if (selection) {
    const { type, id, from, to, link, source, target, modelId } = selection;
    const detail = from ? [from + ' → ' + to, link] : source ? [source, target] : [];
    selected.textContent = ['Selected ' + type, id, ...detail].filter(Boolean).join(' · ');
    if (modelId && key !== modelId) {
      const back = element('button', 'Return to selected record');
      back.onclick = () => showRecord(modelId);
      selected.append(back);
    }
  }
  const links = get('destinations');
  links.replaceChildren();
  if (!record) {
    get('details').replaceChildren(element('p', selection ?
      'This element has no model details. It remains selected in the diagram.' :
      'Pick an element in the diagram or find a record above to see where it appears.'));
    return;
  }
  get('details').replaceChildren(element('span', key, 'tag'), element('strong', record[0]), element('p', record[1]));
  links.append(element('p', 'Appears in', 'eyebrow'));
  for (const entry of views) {
    for (const ref of entry.refs.filter(r => r.modelId === key)) {
      const button = element('button', entry.name + ' · ' + ref.id);
      button.setAttribute('aria-pressed', String(current === entry && selection?.id === ref.id));
      button.onclick = () => {
        if (current !== entry) show(entry);
        diagram.select(ref.id);
        showRecord(key);
        get('diagram').querySelector('[role=listbox]').focus();
      };
      links.append(button);
    }
  }
  if (!links.querySelector('button')) links.append(element('p', 'No diagram shows this record.'));
}

function inspect(item) {
  selection = item;
  for (const row of get('steps').children) row.setAttribute('aria-pressed', String(row.dataset.id === item?.id));
  showRecord(item?.modelId);
}

function show(entry) {
  const key = get('record').value;
  if (current !== entry) {
    diagram.update(entry.view);
    current = entry;
    diagram.select(null);
  }
  const view = entry.view;
  get('diagram').classList.toggle('large', view === complex || view === activity);
  get('diagram').classList.toggle('framed', !!view.fragments);
  for (const tab of get('views').children) tab.setAttribute('aria-pressed', String(tab.id === entry.id));
  get('notation').textContent = entry.legend;
  get('contents').textContent = view.messages ? 'Message sequence' : 'Diagram elements';
  const rows = view.messages || [
    ...(view.subject ? [view.subject] : []),
    ...Object.values(view).filter(Array.isArray).flat().flatMap(item => [item, ...(item.attributes || []), ...(item.operations || [])])
  ];
  get('steps').replaceChildren(...rows.map(item => {
    const button = element('button', '');
    button.dataset.id = item.id;
    const title = item.name || item.label || item.guard || item.type;
    const detail = item.from ? item.from + ' → ' + item.to : item.source ? item.source + ' · ' + item.target : item.modelId;
    button.append(element('span', item.number || item.id, 'tag'), element('span', title), element('small', detail || ''));
    button.onclick = () => { diagram.select(item.id); showRecord(item.modelId); };
    return button;
  }));
  inspect(selection);
  if (key && !diagram.selectModel(key)) showRecord(key);
}
diagram.on('select', inspect);
for (const entry of views) {
  const button = element('button', entry.name);
  button.id = entry.id;
  button.onclick = () => {
    show(entry);
    if (entry.view.fragments && !selection) diagram.select(entry.view.messages[0].id);
  };
  get('views').append(button);
}
get('record').onchange = event => {
  const key = event.target.value;
  if (!key) { diagram.select(null); showRecord(); }
  else if (!diagram.selectModel(key)) showRecord(key);
};
show(current);
diagram.selectModel('UC-1');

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
