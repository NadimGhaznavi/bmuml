// Static UP browser. Each source fence owns a view, not a second copy of the model.
(() => {
  'use strict';
  const root = document.querySelector('[data-bmuml-browser]');
  if (!root || !window.bmumlModel || !window.bmuml || !window.cytoscape) return;
  const { project, revision, entries } = window.bmumlModel;
  const en = {
    browse: 'Browse diagrams', search: 'Search diagrams', empty: 'No matching diagrams.',
    previous: 'Previous diagram', next: 'Next diagram', source: 'View source',
    selected: 'Selection', related: 'Also appears in', scenario: 'Open scenario',
    unmapped: 'This item is local to this diagram.', unique: 'No other occurrences in this model.',
    hint: 'Select an element to inspect it. Use arrow keys to move, Enter to select and Esc to clear.',
    records: 'Linked elements', missing: 'This view or element is unavailable in this revision.',
    failure: 'Cannot open diagram', expand: 'Full screen', collapse: 'Exit full screen',
    kinds: {
      'use-case': 'Use case', 'analysis-class': 'Analysis class', 'design-class': 'Design class',
      collaboration: 'Collaboration', sequence: 'Sequence', activity: 'Activity',
      component: 'Component', deployment: 'Deployment'
    }
  };
  const documents = new Map(), records = new Map(), goals = new Map();
  const stem = path => path.split('/').pop().slice(0, -3);
  const name = path => {
    const id = stem(path);
    return goals.has(id) ? id + ' · ' + goals.get(id) : id[0].toUpperCase() + id.slice(1);
  };
  try {
    for (const entry of entries) {
      const { path, view } = entry;
      if (!documents.has(path)) documents.set(path, []);
      documents.get(path).push(entry);
      entry.refs = bmuml.references(view);
      for (const ref of entry.refs) {
        if (!records.has(ref.modelId)) records.set(ref.modelId, []);
        records.get(ref.modelId).push({ entry, ref });
      }
      for (const goal of view.useCases || []) {
        if (goal.modelId) goals.set(goal.modelId, goal.name);
      }
    }
  } catch (error) {
    root.textContent = en.failure + ' · ' + error.message;
    return;
  }

  function element(parent, tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = 'up-' + cls;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }
  function button(parent, cls, text, action) {
    const node = element(parent, 'button', cls, text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  root.replaceChildren();
  const head = element(root, 'div', 'head');
  const identity = element(head, 'div', 'identity');
  element(identity, 'strong', '', project);
  const commit = element(identity, 'code', '', revision.slice(0, 12));
  commit.title = revision;
  const toggle = button(head, 'toggle', en.browse, () => {
    const expanded = root.classList.toggle('up-open');
    toggle.setAttribute('aria-expanded', String(expanded));
    if (expanded) search.focus();
  });
  toggle.setAttribute('aria-expanded', 'false');
  const body = element(root, 'div', 'body');
  const rail = element(body, 'div', 'rail');
  const search = element(rail, 'input', 'search');
  search.type = 'search';
  search.placeholder = en.search;
  search.setAttribute('aria-label', en.search);
  const list = element(rail, 'div', 'list');
  const empty = element(list, 'p', 'empty', en.empty);
  empty.hidden = true;
  const pane = element(body, 'div', 'pane');
  const error = element(pane, 'div', 'error');
  error.setAttribute('role', 'alert');
  const tools = element(pane, 'div', 'tools');
  const kind = element(tools, 'strong', 'kind');
  const position = element(tools, 'span', 'position');
  const prev = button(tools, 'step', '←', () => open(entries[entries.indexOf(current) - 1]));
  const next = button(tools, 'step', '→', () => open(entries[entries.indexOf(current) + 1]));
  prev.title = en.previous;
  next.title = en.next;
  prev.setAttribute('aria-label', en.previous);
  next.setAttribute('aria-label', en.next);
  if (document.fullscreenEnabled) {
    const expand = button(tools, 'expand', en.expand, () =>
      document.fullscreenElement ? document.exitFullscreen() : pane.requestFullscreen());
    pane.addEventListener('fullscreenchange', () => {
      expand.textContent = document.fullscreenElement ? en.collapse : en.expand;
    });
  }
  const host = element(pane, 'div', 'canvas');
  const trace = element(pane, 'div', 'trace');
  const source = element(trace, 'a', 'source');
  source.target = '_blank';
  source.rel = 'noopener';
  source.title = en.source;
  const inspector = element(pane, 'div', 'inspector');
  const info = element(inspector, 'div', 'info');
  info.setAttribute('aria-live', 'polite');
  const links = element(inspector, 'div', 'links');
  let current, diagram, switching = false;
  for (const [path, group] of documents) {
    const section = element(list, 'details', 'group');
    const heading = element(section, 'summary', '', name(path));
    element(heading, 'span', 'count', String(group.length));
    for (const entry of group) {
      entry.button = button(section, 'entry', '', () => open(entry));
      element(entry.button, 'small', '', en.kinds[entry.view.type]);
      element(entry.button, 'span', '', entry.view.title);
    }
  }

  function filter() {
    const query = search.value.trim().toLowerCase();
    let found = false;
    for (const [path, group] of documents) {
      const section = group[0].button.parentElement;
      for (const { view, button, refs } of group) {
        const fields = [name(path), view.title, en.kinds[view.type], ...refs.map(r => r.modelId)];
        button.hidden = !fields.some(value => value.toLowerCase().includes(query));
      }
      section.hidden = group.every(entry => entry.button.hidden);
      if (!section.hidden) found = true;
      section.open = query ? !section.hidden : group.includes(current);
    }
    empty.hidden = found;
  }
  search.addEventListener('input', () => {
    filter();
    list.scrollTop = 0;
  });

  function inspect(item) {
    if (!switching && current) {
      // A destination creates history. Selection only updates the current stop.
      history.replaceState(null, '', address(current, item?.modelId ? item.id : null));
    }
    info.replaceChildren();
    links.replaceChildren();
    if (!item) {
      element(info, 'span', '', en.hint);
      if (current.refs.length) {
        element(links, 'strong', 'label', en.records);
        for (const ref of current.refs) {
          button(links, 'record', ref.id + ' · ' + ref.modelId, () => {
            diagram.select(ref.id);
            host.querySelector('.bmu-stage').focus();
          });
        }
      }
      return;
    }
    const { id, type, modelId } = item;
    element(info, 'strong', 'label', en.selected + ' / ' + type);
    element(info, 'strong', 'name', item.name || item.label || item.className || item.text || id);
    element(info, 'code', '', (modelId ? modelId + ' · ' : '') + id);
    if (modelId && type === 'use-case') {
      for (const [path, group] of documents) {
        if (stem(path) === modelId && path !== current.path)
          button(links, 'scenario', en.scenario + ' · ' + modelId + ' →', () => open(group[0]));
      }
    }
    const others = (records.get(modelId) || []).filter(dest => dest.entry !== current || dest.ref.id !== id);
    if (others.length) {
      element(links, 'strong', 'label', en.related);
      for (const { entry, ref } of others) {
        const link = button(links, 'destination', '', () => open(entry, ref.id));
        element(link, 'small', '', stem(entry.path) + ' · ' + en.kinds[entry.view.type] + ' · ' + ref.id);
        element(link, 'span', '', entry.view.title + ' →');
      }
    } else if (!links.childElementCount) {
      element(links, 'span', '', modelId ? en.unique : en.unmapped);
    }
  }

  function address(entry, id) {
    const params = new URLSearchParams({ view: entry.path, line: entry.line });
    if (id) params.set('item', id);
    return '#' + params;
  }

  function open(entry, id = null, remember = true) {
    if (!entry || (id !== null && !entry.refs.some(ref => ref.id === id))) {
      error.textContent = en.missing;
      return;
    }
    // update() plans a replacement before touching the current view.
    switching = true;
    try {
      if (!diagram) {
        diagram = bmuml.render(host, entry.view);
        diagram.on('select', inspect);
      } else if (entry !== current) diagram.update(entry.view);
    } catch (reason) {
      switching = false;
      error.textContent = en.failure + ' · ' + entry.view.title + ' · ' + reason.message;
      return;
    }
    error.textContent = '';
    current?.button.removeAttribute('aria-current');
    current = entry;
    current.button.setAttribute('aria-current', 'true');
    search.value = '';
    filter();
    const row = current.button.getBoundingClientRect(), bounds = list.getBoundingClientRect();
    if (row.top < bounds.top || row.bottom > bounds.bottom) list.scrollTop += row.top - bounds.top - 60;
    root.classList.remove('up-open');
    toggle.setAttribute('aria-expanded', 'false');
    const i = entries.indexOf(entry);
    kind.textContent = en.kinds[entry.view.type];
    position.textContent = (i + 1) + ' / ' + entries.length;
    prev.disabled = i === 0;
    next.disabled = i === entries.length - 1;
    source.href = entry.url;
    source.textContent = entry.path + ' · L' + entry.line + '–' + entry.end + ' ↗';
    diagram.select(null);
    diagram.fit();
    inspect(null);
    if (id) diagram.select(id);
    switching = false;
    const hash = address(entry, id);
    if (remember && location.hash !== hash) history.pushState(null, '', hash);
    if (remember) host.querySelector('.bmu-stage').focus();
  }
  function restore() {
    const params = new URLSearchParams(location.hash.slice(1));
    const entry = params.has('view') ? entries.find(e =>
      e.path === params.get('view') && String(e.line) === params.get('line')) : entries[0];
    if (!current && (entry !== entries[0] || params.has('item'))) open(entries[0], null, false);
    open(entry, params.get('item'), false);
  }
  window.addEventListener('popstate', restore);
  restore();
  // The initial sidebar and inspector can introduce a page scrollbar. Fit
  // after the renderer has measured the resulting viewport.
  requestAnimationFrame(() => requestAnimationFrame(() => diagram?.fit()));
})();
