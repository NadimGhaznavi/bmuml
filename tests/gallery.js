// Open the standalone preview with ?check to exercise the real gallery controls.
(async () => {
  if (location.search !== '?check') return;
  const report = document.createElement('pre');
  document.body.append(report);
  const get = selector => document.querySelector(selector);
  const check = (ok, message) => {
    if (!ok) throw new Error(message);
  };
  const kind = type => get('[data-kind="' + type + '"]').click();
  const selected = () => get('#diagram [aria-selected=true]')?.textContent;
  const follow = text => {
    const links = [...document.querySelectorAll('#occurrences button')];
    links.find(link => link.textContent.includes(text)).click();
  };
  const key = key => get('.bmu-stage').dispatchEvent(new KeyboardEvent('keydown', { key }));

  try {
    check(selected()?.includes('Inspect result'), 'initial selection');
    const original = get('#diagram .bmu-stage');
    const data = get('#view-data').textContent;
    const legend = get('#legend').textContent;
    const first = simple.participants.slice(0, 2);
    // A valid reference index cannot predict a collision at layout time.
    first.forEach(p => { p.position = { x: 0, y: 0 }; });
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        kind('collaboration');
        check(get('#diagram .bmu-stage') === original && selected()?.includes('Inspect result'), 'retained diagram');
        check(document.querySelectorAll('.gallery-canvas').length === 1 &&
          document.querySelectorAll('.gallery-examples').length === 1, 'discard failed candidate');
        check(get('#kinds [aria-pressed=true]').dataset.kind === 'use-case' && !get('#examples').children.length,
          'retained gallery controls');
        check(get('#view-data').textContent === data && get('#legend').textContent === legend, 'retained description');
        check(get('#gallery [role=alert]').textContent.includes('CONFLICT'), 'layout diagnostic');
      }
    } finally {
      first.forEach(p => { delete p.position; });
    }
    follow('Sequence');
    check(!original.isConnected && !get('#gallery [role=alert]').textContent, 'recovery after refusal');
    check(selected()?.includes('Inspect result'), 'goal to sequence');
    key('ArrowRight');
    key('Enter');
    follow('Analysis class');
    check(selected()?.includes('Find result'), 'message to operation');
    key('ArrowRight');
    key('Enter');
    follow('Compare runs · prior');
    check(selected()?.includes('prior'), 'prior instance');
    follow('Compare runs · last');
    check(selected()?.includes('last'), 'latest instance');

    // Removing the variant controls moves the canvas. The click must still
    // hit the visible label even when the canvas dimensions stay the same.
    kind('use-case');
    // Let the browser settle scrolling caused by focusing the previous view.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const label = [...document.querySelectorAll('#diagram svg text')]
      .find(el => el.textContent.includes('Inspect'));
    const box = label.getBoundingClientRect();
    const canvas = get('.bmu-graph canvas:last-child');
    for (const type of ['mousedown', 'mouseup']) {
      canvas.dispatchEvent(new MouseEvent(type, {
        view: window, bubbles: true, buttons: type === 'mousedown' ? 1 : 0,
        clientX: box.x + box.width / 2, clientY: box.y + box.height / 2
      }));
    }
    check(selected()?.includes('Inspect'), 'pointer after changing diagram type');

    const cases = { 'use-case': [10], 'analysis-class': [8], sequence: [9, 9, 7],
      'design-class': [9], activity: [12], component: [5], deployment: [7], collaboration: [11, 28] };
    for (const [type, counts] of Object.entries(cases)) {
      kind(type);
      const variants = document.querySelectorAll('#examples button');
      check(variants.length === (counts.length > 1 ? counts.length : 0), type + ' variants');
      counts.forEach((count, index) => {
        variants[index]?.click();
        const data = JSON.parse(get('#view-data').textContent);
        check(data.type === type && get('.bmu-title').textContent === data.title, type + ' data');
        check(document.querySelectorAll('#diagram [role=option]').length === count, data.title);
        check(!selected(), 'stale selection');
      });
    }
    report.textContent = 'PASS · 11 examples, selection and linked records';
    document.body.dataset.result = 'pass';
  } catch (error) {
    report.textContent = 'FAIL · ' + error;
    document.body.dataset.result = 'fail';
    throw error;
  }
})();
