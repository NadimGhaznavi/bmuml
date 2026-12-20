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
  const other = bmuml.render(b, simple);
  let otherEvents = 0;
  other.on('select', () => otherEvents++); other.select('a');
  diagram.destroy(); diagram.destroy();
  rejects('DESTROYED', () => diagram.fit());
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
