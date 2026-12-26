// The gallery and the offline demo use the same models from demo/scenarios.js.
(() => {
  'use strict';

  if (!window.bmuml || !window.cytoscape || typeof records === 'undefined') return;

  const get = id => document.getElementById(id);
  const kinds = [...get('kinds').children];
  const diagnostic = get('gallery-diagnostic');
  const inspection = get('inspection');
  const occurrences = get('occurrences');
  const en = {
    select: 'Select an element to inspect it.',
    follow: 'Also in',
    unmapped: 'This element has no linked record.',
    views: [
      [useCases, 'Solid lines connect actors to goals. Both goals include Find result.'],
      [analysis, 'The Review boundary asks the Evidence Lookup control for a Test Result entity.'],
      [sequence, 'Read the calls from top to bottom. Dashed arrows show replies.', 'Request'],
      [alternatives, 'Only one branch runs. The route status determines whether the new time stands.', 'Alternatives · alt'],
      [repetition, 'The lookup and report repeat for each observation. The suite runs once.', 'Repetition · loop'],
      [design, 'Select an attribute or operation inside a class to inspect it.'],
      [activity, 'Follow the yes and no guards to see what happens when a result is missing.'],
      [component, 'The client uses the Result reader interface. The store provides it.'],
      [deployment, 'The client runs on the workstation. It reaches the evidence server over HTTPS.'],
      [simple, 'Read the numbered messages in order. Each short arrow shows who sent the message.', 'Inspect result'],
      [complex, 'Select either Test Result instance to follow the same class to the other run.', 'Compare runs']
    ]
  };
  const views = en.views.map(([view, legend, variant]) => ({
    view, legend, variant, refs: bmuml.references(view),
    kind: kinds.find(button => button.dataset.kind === view.type)
  }));

  let examples = get('examples'), host = get('diagram');
  let current, diagram;

  function button(label, click) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.onclick = click;
    return control;
  }

  function inspect(item) {
    occurrences.replaceChildren();
    inspection.replaceChildren();
    if (!item) {
      inspection.textContent = en.select;
      return;
    }
    const record = records.get(item.modelId);
    const name = document.createElement('strong');
    name.textContent = record?.[0] || item.label || item.name || item.guard || item.type;
    inspection.append(name, ' · ', record?.[1] || en.unmapped);
    if (!record) return;

    for (const entry of views) {
      const matches = entry.refs.filter(ref => ref.modelId === item.modelId);
      for (const ref of matches) {
        if (entry === current && ref.id === item.id) continue;
        let label = entry.kind.textContent.trim();
        if (entry.variant) label += ' · ' + entry.variant;
        if (matches.length > 1) {
          const instance = entry.view.participants?.find(p => p.id === ref.id);
          label += ' · ' + (instance?.name || ref.id);
        }
        if (!occurrences.childElementCount) occurrences.append(en.follow);
        occurrences.append(button(label, () => {
          if (show(entry, ref.id)) host.querySelector('[role=listbox]').focus();
        }));
      }
    }
  }

  // Measure at the final canvas position, including any new variant row.
  // Inserting before the live elements keeps pointer coordinates valid on promotion.
  function stage(element, before) {
    const copy = element.cloneNode(false);
    copy.removeAttribute('id');
    copy.style.visibility = 'hidden';
    before.before(copy);
    return copy;
  }

  function activate(candidate, previous) {
    previous.remove();
    candidate.id = previous.id;
    candidate.style.visibility = '';
    return candidate;
  }

  function replace(entry) {
    const variants = views.filter(other => other.kind === entry.kind && other.variant);
    const changeKind = current?.kind !== entry.kind;
    const controls = changeKind ? stage(examples, examples) : examples;
    if (changeKind) {
      controls.dataset.kind = entry.view.type;
      controls.replaceChildren(...variants.map(other => button(other.variant, () => show(other))));
    }
    const canvas = stage(host, changeKind ? examples : host);
    let candidate;
    try {
      candidate = bmuml.render(canvas, entry.view);
      if (canvas.clientWidth >= 720) candidate.fit();
    } catch (error) {
      candidate?.destroy();
      canvas.remove();
      if (changeKind) controls.remove();
      if (!(error instanceof bmuml.BMUmlError)) throw error;
      diagnostic.textContent = error.code + ' · ' + error.message;
      return false;
    }

    const previous = diagram;
    if (changeKind) examples = activate(controls, examples);
    host = activate(canvas, host);
    current = entry;
    diagram = candidate;
    diagram.on('select', inspect);
    for (const kind of kinds) kind.setAttribute('aria-pressed', String(kind === entry.kind));
    variants.forEach((other, i) => examples.children[i].setAttribute('aria-pressed', String(other === entry)));
    get('legend').textContent = entry.legend;
    get('view-data').textContent = JSON.stringify(entry.view, null, 2);
    inspect(null);
    previous?.destroy();
    return true;
  }

  function show(entry, id = null) {
    if (entry !== current && !replace(entry)) return false;
    diagnostic.textContent = '';
    diagram.select(id);
    return true;
  }

  for (const kind of kinds) kind.onclick = () => show(views.find(entry => entry.kind === kind));
  get('gallery').hidden = false;
  show(views[0], useCases.useCases[0].id);
  get('gallery-error').hidden = true;
})();
