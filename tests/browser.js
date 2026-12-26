'use strict';
const output = document.getElementById('result');
const a = document.querySelector('#a'), b = document.querySelector('#b');
const get = selector => a.querySelector(selector);
const all = selector => [...a.querySelectorAll(selector)];
const frame = () => new Promise(resolve => setTimeout(resolve, 60));
function check(test, description) {
  if (!test) throw new Error(description);
}
function rejects(code, action) {
  try { action(); } catch (e) {
    check(e instanceof bmuml.BMUmlError && e.code === code && e.path, code + ' got ' + e);
    return;
  }
  throw new Error('Expected ' + code);
}
function freeze(obj) {
  if (obj && typeof obj === 'object') { Object.freeze(obj); Object.values(obj).forEach(freeze); }
  return obj;
}
function pass(name) { output.textContent += '\nPASS ' + name; }
const viewport = () => get('svg > g').getAttribute('transform');
function press(key, shiftKey = false) {
  get('.bmu-stage').dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
}
function center(node) {
  const r = node.getBoundingClientRect();
  return [r.x + r.width / 2, r.y + r.height / 2];
}
function clickAt([clientX, clientY]) {
  const canvas = get('.bmu-graph canvas:last-child');
  for (const type of ['mousedown', 'mouseup']) {
    canvas.dispatchEvent(new MouseEvent(type, { view: window, clientX, clientY, bubbles: true, button: 0, buttons: type === 'mousedown' ? 1 : 0 }));
  }
}
// A diagram occurrence and its model record have different identities.
async function projections(diagram) {
  const cases = [
    [useCases, 10, 'UC-1', 'inspect', 'use-case', 'Inspect result'],
    [analysis, 8, 'STEP-Show', 'display', 'operation', 'Show outcome'],
    [sequence, 9, 'STEP-Find', 'request', 'message', 'Find result'],
    [design, 9, 'IF-Read', 'reader', 'class', 'ResultReader'],
    [activity, 12, 'STEP-Missing', 'explain', 'action', 'Report missing result'],
    [component, 5, 'C-Viewer', 'viewer', 'component', 'Review client'],
    [deployment, 7, 'C-Viewer', 'client', 'artifact', 'Review client'],
    [simple, 11, 'STEP-Find', 'M2', 'message', 'Find result']
  ];
  const changes = [];
  const off = diagram.on('select', item => changes.push(item));
  for (const [view, count, modelId, id, type, caption] of cases) {
    const original = JSON.stringify(view);
    const ref = bmuml.references(freeze(view)).find(r => r.modelId === modelId);
    check(ref.id === id && ref.type === type, 'index ' + view.type);
    ref.modelId = 'changed';
    diagram.update(view);
    diagram.select(null);
    check(all('[role=option]').length === count, 'all keyboard options ' + view.type);
    const before = changes.length;
    check(diagram.selectModel(modelId), 'model lookup ' + view.type);
    const selected = changes.at(-1);
    check(selected.id === id && selected.modelId === modelId && selected.type === type, 'event ' + view.type);
    check(get('[aria-selected=true]').textContent.includes(caption), 'accessible selection ' + view.type);
    selected.modelId = 'changed';
    check(diagram.selectModel(modelId) && changes.length === before + 1, 'detached and silent ' + view.type);
    check(!diagram.selectModel('unknown') && changes.length === before + 1, 'missing preserves ' + view.type);
    press('Escape'); press('Enter');
    check(changes.at(-1).modelId === modelId, 'keyboard round trip ' + view.type);
    check(JSON.stringify(view) === original, 'private copy ' + view.type);
  }
  diagram.update(complex);
  diagram.select('M2');
  const count = changes.length, prior = viewport();
  check(diagram.findModel('AC-Result').join() === 'e,prior', 'both occurrences in input order');
  check(!diagram.selectModel('AC-Result') && changes.length === count && prior === viewport(), 'no guessing');
  diagram.select('prior');
  check(changes.at(-1).modelId === 'AC-Result', 'disambiguate by local ID');
  const remapped = structuredClone(complex);
  remapped.participants.at(-1).modelId = 'different class';
  diagram.update(remapped);
  check(changes.length === count + 2 && changes.at(-1) === null && !get('[aria-selected=true]'), 'clear remapped identity');
  check(diagram.findModel('AC-Result').join() === 'e', 'new reverse index');
  pass('AC-11 Model navigation across eight diagram types and repeated occurrences');

  for (const width of [360, 1280]) {
    a.style.width = width + 'px'; a.style.height = width === 360 ? '640px' : '720px';
    await frame();
    const sharedActor = {
      ...useCases, actors: [useCases.actors[0]],
      relationships: useCases.useCases.map(c => ({ id: 'starts-' + c.id, type: 'association', source: 'architect', target: c.id }))
    };
    diagram.update(sharedActor);
    check(all('[data-kind=association]').length === 3, 'one actor reaches the middle goal at ' + width);
    if (width === 360) {
      const title = get('[data-kind=subject] text').getBoundingClientRect();
      check(all('[data-kind=use-case] ellipse').every(el => el.getBoundingClientRect().bottom < title.top),
            'subject title clear of incoming associations');
    }
    for (const view of [...cases.slice(0, -1).map(row => row[0]), alternatives, repetition]) {
      diagram.update(view); diagram.fit();
      const bounds = get('.bmu-stage').getBoundingClientRect();
      const boxes = all('svg text').map(t => t.getBoundingClientRect());
      for (const [i, r] of boxes.entries()) {
        check(r.left >= bounds.left - 1 && r.right <= bounds.right + 1 && r.top >= bounds.top - 1 &&
              r.bottom <= bounds.bottom + 1, 'text fits ' + view.type + ' at ' + width);
        for (const q of boxes.slice(i + 1)) {
          check(r.right <= q.left || q.right <= r.left || r.bottom <= q.top || q.bottom <= r.top,
                'text overlap ' + view.type + ' at ' + width);
        }
      }
      const first = get('svg').innerHTML;
      diagram.update(view); diagram.fit();
      check(first === get('svg').innerHTML, 'repeatable ' + view.type + ' at ' + width);
    }
  }
  pass('AC-12 Fitted, repeatable projections with separate text bounds at both host sizes');

  async function show(view) {
    diagram.update(view); diagram.fit(); await frame();
  }
  function pick(selector, id, index = 0) {
    clickAt(center(all(selector)[index]));
    check(changes.at(-1)?.id === id, 'pick ' + id + ' got ' + changes.at(-1)?.id);
  }
  await show(useCases);
  check(!get('[data-kind=actor] text').hasAttribute('text-decoration'), 'actor role, not an instance');
  check(all('[data-kind=use-case] ellipse').length === 3 && all('[data-kind=include] text').length === 2, 'goal notation');
  pick('[data-kind=subject] text', 'system');
  pick('[data-kind=use-case] ellipse', 'inspect');
  const border = get('[data-kind=subject] rect').getBoundingClientRect();
  clickAt([border.right, border.top + border.height / 2]);
  check(changes.at(-1)?.modelId === 'SYS', 'system boundary opens its model record');
  pick('[data-kind=include] text', 'reads');
  check(changes.at(-1).target === 'find' && changes.at(-1).modelId === undefined, 'unmapped directed edge');
  const extended = structuredClone(useCases);
  extended.relationships[2].type = 'extend';
  extended.relationships[2].modelId = 'relation/1';
  diagram.update(extended);
  check(get('[data-kind=extend]').textContent === '«extend»' && diagram.selectModel('relation/1'), 'extension relationship');
  await show(analysis);
  check(all('[data-kind=class] text').every((t, i) => t.textContent.startsWith(['«boundary»','«control»','«entity»'][i])), 'roles');
  pick('[data-kind=class] text', 'review');
  pick('[data-kind=operation] text', 'display');
  check(changes.at(-1).owner === 'review' && get('[data-kind=class]').classList.contains('bmu-near'), 'member context');
  pick('[data-kind=association] text', 'asks');
  check(changes.at(-1).modelId === 'R-Query', 'relationship identity');
  pass('AC-13 Use cases, subject, extensions, analysis classes and member selection');

  const messages = [
    { id: 'first', from: 'ui', to: 'lookup', number: '1.10', label: 'Begin', kind: 'signal' },
    { id: 'nested', from: 'lookup', to: 'lookup', number: '1.2', label: 'Validate' },
    { id: 'last', from: 'lookup', to: 'ui', label: 'End', kind: 'reply' }
  ];
  await show({ ...sequence, messages });
  const arrows = all('[data-kind=message]');
  check(arrows.map(g => g.textContent).join() === '1.10: Begin,1.2: Validate,End', 'time order');
  check(arrows[1].querySelector('path').getAttribute('d').includes('v28H'), 'self call returns to lifeline');
  check(arrows[2].querySelector('path').getAttribute('stroke-dasharray') !== 'none', 'dashed reply');
  pick('[data-kind=message] text', 'nested', 1);
  pick('[data-kind=message] path', 'last', 4);
  check(changes.at(-1).to === 'ui' && changes.at(-1).kind === 'reply', 'reverse message');
  await show(design);
  pick('[data-kind=attribute] text', 'run');
  check(get('[data-kind=association]').textContent.includes('0..1'), 'association multiplicity');
  const relation = { id: 'part', type: 'composition', source: 'service', target: 'record', sourceMultiplicity: '1', targetMultiplicity: '*' };
  diagram.update({ ...design, relationships: [relation] });
  check(get('[data-kind=composition]').textContent === '1*', 'both multiplicities');
  pass('AC-14 Ordered signals, self calls, replies and design class compartments');

  await show(activity);
  pick('[data-kind=flow] text', 'no', 1);
  check(changes.at(-1).guard === 'no' && changes.at(-1).target === 'explain', 'guarded alternative');
  await show(component);
  pick('[data-kind=interface] text', 'contract');
  check(changes.at(-1).modelId === 'IF-Read', 'provided interface');
  await show(deployment);
  pick('[data-kind=node] text', 'desktop');
  pick('[data-kind=deploy] text', 'publish', 1);
  check(changes.at(-1).source === 'server' && changes.at(-1).target === 'store', 'deployment direction');
  pass('AC-15 Decisions, interfaces, nodes and deployed artifacts');

  const unsafe = structuredClone(design);
  unsafe.classes[0].operations[0].label = '<img src=x>';
  unsafe.classes[0].operations[0].modelId = 'id / "[]#';
  diagram.update(unsafe);
  check(diagram.selectModel('id / "[]#') && !get('img') && get('svg').textContent.includes('<img src=x>'), 'inert member');
  const initial = get('svg').innerHTML, events = changes.length;
  for (const [view, code, change] of [
    [useCases, 'INVALID_RELATION', v => v.relationships[2].source = 'architect'],
    [useCases, 'INVALID_TEXT', v => v.subject.modelId = ' '],
    [analysis, 'UNSUPPORTED_TYPE', v => v.classes[0].stereotype = 'participant'],
    [sequence, 'MISSING_ENDPOINT', v => v.messages[0].to = 'absent'],
    [sequence, 'UNSUPPORTED_TYPE', v => v.messages[0].kind = 'unknown'],
    [design, 'DUPLICATE_ID', v => v.classes[0].operations[0].id = 'service'],
    [design, 'MISSING_ENDPOINT', v => v.relationships[0].target = 'lookup'],
    [activity, 'INVALID_RELATION', v => v.flows[0].source = 'end'],
    [component, 'UNSUPPORTED_TYPE', v => v.relationships[0].type = 'deploy'],
    [deployment, 'INVALID_RELATION', v => v.relationships[1].target = 'server']
  ]) {
    const invalid = structuredClone(view); change(invalid);
    rejects(code, () => diagram.update(invalid));
    rejects(code, () => bmuml.references(invalid));
    check(get('svg').innerHTML === initial && changes.length === events && diagram.findModel('id / "[]#')[0] === 'lookup',
          'atomic rejection ' + view.type);
  }
  off();
  pass('AC-16 Invalid projections preserve the diagram, selection and model lookup');
}

async function fragments(diagram) {
  const changes = [];
  const off = diagram.on('select', item => changes.push(item));
  const rect = el => el.getBoundingClientRect();
  for (const [view, operator, guards] of [
    [alternatives, 'alt', ['route open', 'route started']],
    [repetition, 'loop', ['for each required observation']]
  ]) {
    const ids = view.messages.map(m => m.id);
    const refs = bmuml.references(freeze(view)).filter(r => r.type === 'message');
    check(refs.map(r => r.id).join() === ids.join(), 'original message order ' + operator);
    diagram.update(view); diagram.fit(); await frame();
    const outline = rect(get('[data-fragment] rect'));
    const captions = all('[data-fragment] text');
    const messages = all('[data-kind=message]');
    check(messages.length === ids.length && all('[data-fragment]').length === 1, 'single frame and no duplicate rows');
    check(captions.map(t => t.textContent).join() === [operator, ...guards.map(s => '[' + s + ']')].join(),
          'operator and guard labels ' + operator);
    for (const caption of captions) {
      const r = rect(caption);
      check(r.left > outline.left && r.right < outline.right && r.top > outline.top && r.bottom < outline.bottom,
            'readable frame labels ' + operator);
    }
    if (operator === 'alt') {
      const divider = get('[data-fragment] line');
      check(divider.hasAttribute('stroke-dasharray') && rect(messages[1]).bottom < outline.top &&
        rect(captions[1]).bottom < rect(messages[2]).top && rect(messages[3]).bottom < rect(divider).top &&
        rect(divider).bottom < rect(captions[2]).top && rect(captions[2]).bottom < rect(messages[4]).top &&
        rect(messages[5]).bottom < outline.bottom, 'write once before two separated alternatives');
    } else {
      check(!get('[data-fragment] line') && rect(messages[0]).bottom < outline.top &&
        rect(captions[1]).bottom < rect(messages[1]).top && rect(messages[2]).bottom < outline.bottom &&
        outline.bottom < rect(messages[3]).top, 'only lookup and report repeat');
    }
    diagram.select(view.lifelines.at(-1).id);
    for (const [i, message] of view.messages.entries()) {
      const { id, modelId } = message;
      const matches = () => changes.at(-1)?.id === id && changes.at(-1).modelId === modelId;
      press('ArrowDown'); press('Enter');
      check(matches(), 'keyboard order ' + id);
      const operand = view.fragments[0].operands.find(o => o.messageIds.includes(id));
      if (operand) check(get('[aria-selected=true]').textContent.includes(operand.guard), 'accessible guard ' + id);
      diagram.select(null);
      clickAt(center(messages[i].querySelector('text')));
      check(matches(), 'pointer identity ' + id);
      diagram.select(null);
      check(refs[i].modelId === modelId && diagram.findModel(modelId).join() === id &&
            diagram.selectModel(modelId) && matches(), 'model identity ' + id);
    }
  }
  pass('AC-17 Alternatives and loop scope, guards, order and navigation');

  const mixed = structuredClone(alternatives);
  const guard = '<b>literal</b> ' + 'long '.repeat(30);
  mixed.fragments.unshift({ operator: 'loop', operands: [{ guard, messageIds: ['move'] }] });
  mixed.messages[0].from = mixed.messages[0].to = 'route';
  diagram.update(mixed); diagram.fit();
  const long = all('[data-fragment] text')[1];
  check(!get('b') && long.textContent.includes('<b>literal</b>') && long.children.length > 1 &&
        rect(long).bottom < rect(get('[data-kind=message]')).top, 'wrapped inert guard');
  const frames = all('[data-fragment] > rect:first-child').map(rect);
  check(frames.length === 2 && frames[0].right > rect(get('[data-kind=message]')).right &&
        frames[0].bottom < rect(all('[data-kind=message]')[1]).top && frames[0].bottom < frames[1].top,
        'two frames, one self-call and an ungrouped write');
  pass('AC-18 Multiple frames, self-call clearance and literal multiline guard');

  diagram.select('refuse');
  const before = get('svg').innerHTML, count = changes.length;
  for (const [code, change] of [
    ['INVALID_ARRAY', v => v.fragments = null],
    ['UNSUPPORTED_TYPE', v => v.fragments[0].operator = 'par'],
    ['INVALID_OPERANDS', v => v.fragments[0].operands.pop()],
    ['INVALID_OPERANDS', v => v.fragments[0].operator = 'loop'],
    ['INVALID_TEXT', v => v.fragments[0].operands[0].guard = ' '],
    ['UNKNOWN_ID', v => v.fragments[0].operands[0].messageIds = ['route']],
    ['INVALID_SPAN', v => v.fragments[0].operands[0].messageIds = []],
    ['INVALID_SPAN', v => v.fragments[0].operands[0].messageIds.reverse()],
    ['INVALID_SPAN', v => v.fragments[0].operands[0].messageIds.pop()],
    ['INVALID_SPAN', v => v.fragments.push(v.fragments[0])]
  ]) {
    const invalid = structuredClone(alternatives);
    change(invalid);
    rejects(code, () => bmuml.references(invalid));
    rejects(code, () => diagram.update(invalid));
    check(get('svg').innerHTML === before && count === changes.length &&
      get('[aria-selected=true]').textContent.includes('route started') && diagram.findModel('STEP-Refuse')[0] === 'refuse',
      'invalid frame leaves selection, camera and lookup intact ' + code);
  }
  off();
  pass('AC-19 Reject malformed fragments without replacing the selected diagram');
}

async function resizeWithPendingChoice(diagram) {
  a.style.width = '900px';
  diagram.update(simple);
  const stage = get('.bmu-stage');
  stage.focus();
  diagram.select('M2');
  const changes = [];
  const off = diagram.on('select', item => changes.push(item?.id));
  const active = () => document.getElementById(stage.getAttribute('aria-activedescendant'));
  press('ArrowDown');
  check(active().textContent.includes('Read outcome'), 'pending M3');
  // Observe the drawing itself so a delayed ResizeObserver cannot give a false pass.
  const layer = get('svg > g');
  const drawn = new Promise((resolve, reject) => {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      clearTimeout(timeout);
      resolve();
    });
    const timeout = setTimeout(() => { observer.disconnect(); reject(new Error('resize did not redraw')); }, 3000);
    observer.observe(layer, { childList: true });
  });
  a.style.width = '600px';
  await drawn;
  await new Promise(resolve => requestAnimationFrame(resolve));
  check(active().textContent.includes('Read outcome') && get('[aria-selected=true]').textContent.includes('Find result')
    && !changes.length, 'resize keeps focus on M3 and selection on M2');
  const outline = get('.bmu-focus').getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  check(outline.left >= bounds.left && outline.right <= bounds.right &&
    outline.top >= bounds.top && outline.bottom <= bounds.bottom, 'pending choice is visible');
  press('Enter');
  check(changes.length === 1 && changes[0] === 'M3', 'activate M3 exactly once after resize');
  press('ArrowDown');
  diagram.update(simple);
  check(active() === get('[aria-selected=true]'), 'replacement resets cursor to retained selection');
  off();
  pass('AC-20 Pending keyboard choice survives a redraw');
}

async function run() {
  const original = JSON.stringify(simple);
  const diagram = bmuml.render('#a', freeze(simple));
  await frame();
  const events = [];
  const off = diagram.on('select', entry => events.push(entry?.id ?? null));
  check(all('[role=option]').length === 11, 'four participants, three links, four messages');
  check(get('[data-kind=boundary]').textContent === 'view : Review', 'named boundary');
  check(get('[data-kind=control]').textContent === ': Evidence Lookup', 'anonymous control');
  diagram.update(freeze(complex));
  check(all('[data-kind=note] path').length === 1, 'folded note');
  check(all('[role=option]').length === 28, 'branching scenario');
  diagram.fit(); await frame();
  clickAt(center(get('[data-kind=note] path')));
  check(events.at(-1) === 'note', 'select note');
  diagram.update(simple);
  check(events.length === 2 && events[1] === null, 'removed selection clears exactly once');
  pass('AC-01 Both collaborations');
  const variant = { ...simple, messages: ['1', '1.2', '1.10', '2'].map((number, i) => ({
    ...simple.messages[i % 2 ? 3 : 1], id: 'item' + i, number
  })) };
  diagram.update({ ...variant, messages: [] });
  check(all('[role=option]').length === 7, 'links survive no traffic');
  diagram.update({ ...variant, messages: variant.messages.slice(0, 1) });
  check(all('[data-kind=message]').length === 1, 'one message');
  diagram.update(variant);
  const rows = all('[data-kind=message]');
  rows.forEach((r, i) => {
    check(r.textContent.startsWith(variant.messages[i].number + ':'), 'sequence string');
    check(r.querySelector('path').getAttribute('transform').includes('rotate(' + (i % 2 ? 180 : 0) + ')'), 'direction');
    clickAt(center(r)); check(events.at(-1) === 'item' + i, 'individual hit ' + i + ' got ' + events.at(-1));
  });
  pass('AC-02 Directed messages on one link');
  for (const width of [360, 1280]) {
    a.style.width = width + 'px'; a.style.height = width === 360 ? '640px' : '720px';
    await frame();
    for (const model of [simple, complex]) {
      let baseline;
      for (let n = 0; n < 10; n++) {
        diagram.update(model);
        const boxes = all('[data-kind] text').map(el => el.getBoundingClientRect());
        const actual = JSON.stringify(boxes);
        if (n) check(actual === baseline, 'stable layout ' + width);
        baseline = actual;
        boxes.forEach((r, i) => boxes.slice(i + 1).forEach(q => {
          check(r.right <= q.left || q.right <= r.left || r.bottom <= q.top || q.bottom <= r.top, 'overlapping labels');
        }));
      }
      diagram.fit();
      const bounds = get('.bmu-stage').getBoundingClientRect();
      for (const el of all('[data-kind]')) {
        const r = el.getBoundingClientRect();
        check(r.left >= bounds.left - 1 && r.right <= bounds.right + 1 && r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1, 'fit ' + width);
      }
    }
  }
  const pinned = structuredClone(simple);
  pinned.participants[0].position = { x: 0, y: 0 };
  pinned.participants[1].position = { x: 400, y: 0 };
  pinned.messages[0].label = 'Choose a test case\nand display the record';
  diagram.update(pinned);
  check(all('[data-kind=message]')[0].querySelectorAll('tspan').length >= 2, 'multiline');
  check(get('[data-kind=boundary]').getAttribute('transform').startsWith('translate(400 '), 'pin x');
  pass('AC-03 Determinism, sizes, explicit positions and multiline text');
  diagram.update(simple);
  await frame();
  const initial = viewport();
  press('+'); check(viewport() !== initial, 'zoom');
  const zoomed = viewport(); press('ArrowRight', true); check(viewport() !== zoomed, 'pan');
  press('r'); check(viewport() === initial, 'reset');
  pass('AC-04 Camera');
  clickAt(center(get('[data-kind=control]')));
  check(events.at(-1) === 'c', 'participant click got ' + JSON.stringify(events));
  const msgs = all('[data-kind=message]');
  const upper = center(msgs[1]), lower = center(msgs[2]);
  clickAt([(upper[0] + lower[0]) / 2, (upper[1] + lower[1]) / 2]);
  check(events.at(-1) === 'L2', 'bare link click got ' + events.at(-1));
  clickAt(lower);
  check(events.at(-1) === 'M4' && all('.bmu-near').length === 2, 'message context');
  const count = events.length;
  diagram.select('M4'); check(events.length === count, 'single event');
  const changed = structuredClone(simple);
  changed.messages[3].number = '1.10';
  diagram.update(changed);
  check(events.length === count && get('[aria-selected=true]').textContent.includes('1.10 Show outcome, from c to b'), 'stable ID after renumbering');
  rejects('UNKNOWN_ID', () => diagram.select('absent'));
  diagram.update(simple);
  diagram.select('a'); check(events.at(-1) === 'a', 'programmatic selection');
  pass('AC-05 Pointer, event identity, context and deduplication');
  get('.bmu-stage').focus();
  press('ArrowRight'); press('Enter');
  check(events.at(-1) === 'b' && get('[aria-selected=true]').textContent.includes('Review'), 'keyboard selection');
  press('Escape'); check(events.at(-1) === null, 'clear');
  off(); const before = events.length;
  diagram.select('M4'); check(events.length === before, 'unsubscribe');
  pass('AC-06 Keyboard and unsubscribe');
  const old = get('svg').innerHTML;
  for (const [code, change] of [
    ['UNSUPPORTED_TYPE', v => v.type = 'class'],
    ['UNSUPPORTED_TYPE', v => v.participants[0].type = 'table'],
    ['MISSING_ENDPOINT', v => v.links[1].source = 'missing'],
    ['SELF_LINK', v => v.links[0].source = 'b'],
    ['MISSING_LINK', v => v.messages[0].link = 'unknown'],
    ['DUPLICATE_ID', v => v.messages[0].id = 'a'],
    ['ENDPOINT_MISMATCH', v => v.messages[1].to = 'e'],
    ['INVALID_POSITION', v => v.participants[0].position = { x: 1 }],
    ['CONFLICT', v => v.participants.forEach(n => n.position = { x: 1, y: 2 })],
    ['INVALID_TEXT', v => v.messages[1].number = 1.2]
  ]) {
    const v = structuredClone(simple); change(v); rejects(code, () => diagram.update(v));
    check(get('svg').innerHTML === old && get('[aria-selected=true]').textContent.includes('Show outcome'), 'preserve on ' + code);
  }
  for (const target of ['#absent', '???', '#a', '.host', null]) rejects('INVALID_CONTAINER', () => bmuml.render(target, simple));
  pass('AC-07 Diagnostics and preservation');
  const unsafe = structuredClone(simple);
  unsafe.title = unsafe.participants[0].name = unsafe.messages[0].label = '<b>literal</b>';
  diagram.update(unsafe);
  check(!get('b') && get('svg').textContent.includes('<b>literal</b>'), 'inert input');
  check(JSON.stringify(simple) === original, 'model unchanged');
  pass('AC-08 Inert text and frozen input');
  await projections(diagram);
  await fragments(diagram);
  await resizeWithPendingChoice(diagram);
  const other = bmuml.render(b, simple);
  let otherEvents = 0;
  other.on('select', () => otherEvents++); other.select('a');
  diagram.destroy(); diagram.destroy();
  rejects('DESTROYED', () => diagram.fit());
  rejects('DESTROYED', () => diagram.findModel('UC-1'));
  for (let i = 0; i < 50; i++) {
    const d = bmuml.render(a, simple); let n = 0;
    d.on('select', () => n++); d.update(complex); d.select('M1'); d.update(simple);
    check(n === 1 && all('.bmu-view').length === 1, 'lifetime ' + i);
    d.destroy(); check(!a.childElementCount, 'clean teardown');
    if (i % 5 === 0) await frame();
  }
  check(otherEvents === 1 && b.querySelector('[aria-selected=true]').textContent.includes('Architect'), 'independent instances');
  other.destroy();
  pass('AC-09 50 lifetimes and independent hosts');
  check(!performance.getEntriesByType('resource').some(r => /^https?:/.test(r.name)), 'non-local resource');
  pass('AC-10 Local resources');
}
run().then(() => document.body.dataset.result = 'pass').catch(error => {
  output.textContent += '\nFAIL ' + error + '\n' + error.stack;
  document.body.dataset.result = 'fail';
});
