// Run in either generated BMUml preview with the six reviewed documents.
(async () => {
  const root = document.querySelector('[data-bmuml-browser]');
  const get = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const check = (ok, message) => { if (!ok) throw new Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const key = key => get('.bmu-stage').dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true}));
  const search = query => {
    if (!get('.up-search').offsetWidth) get('.up-toggle').click();
    get('.up-search').value = query;
    get('.up-search').dispatchEvent(new Event('input'));
  };
  const report = document.createElement('pre');
  report.id = 'result';
  document.body.append(report);
  try {
    await frame();
    const { entries, revision, project } = window.bmumlModel;
    const rows = all('.up-entry');
    check(get('.up-identity strong').textContent === project && get('.up-identity code').title === revision, 'identity');
    check(rows.length === entries.length && all('.up-group').length === 6, 'reviewed model');
    check(new Set(entries.map(e => e.view.type)).size === 8, 'diagram families');
    for (const [i, entry] of entries.entries()) {
      if (i) all('.up-step')[1].click();
      await frame();
      check(get('.bmu-title').textContent === entry.view.title && rows[i].hasAttribute('aria-current'), entry.view.title);
      check(get('.up-source').getAttribute('href') === entry.url && get('.up-source').textContent.includes(entry.path),
            'source ' + entry.path);
      check(document.documentElement.scrollWidth <= innerWidth, 'responsive ' + entry.view.title);
      check(!get('.up-error').textContent && all('.bmu-view').length === 1, 'one active view');
      key('Enter');
      check(get('[aria-selected=true]') && get('.up-name'), 'keyboard selection');
      key('Escape');
      check(!get('[aria-selected=true]'), 'clear selection');
    }
    search('absent scenario');
    check(!get('.up-empty').hidden && !rows.some(row => row.offsetWidth), 'empty result');
    search('Identify a reply on a shared link');
    const matches = rows.filter(row => row.offsetWidth);
    check(matches.length === 1 && matches[0].textContent.includes('Identify a reply'), 'one visible result');
    matches[0].focus();
    for (const row of rows.filter(row => row.hidden)) row.focus();
    check(document.activeElement === matches[0], 'filtered entries cannot take keyboard focus');
    search('UC-001');
    check(rows.filter(row => row.offsetWidth).length === 5, 'document and model matches');
    rows[0].click();
    key('ArrowDown'); key('Enter');
    check(get('.up-scenario').textContent.includes('UC-001'), 'goal to scenario');
    get('.up-scenario').click();
    check(get('.up-source').textContent.includes('UC-001.md'), 'scenario source');
    key('ArrowDown'); key('ArrowDown'); key('Enter');
    const record = 'analysis/selection';
    check(get('.up-info code').textContent.includes(record), 'record identity');
    const targets = all('.up-destination');
    check(targets.length > 1, 'multiple destinations');
    targets[0].click();
    check(get('.up-source').textContent.includes('architecture.md') &&
          get('.up-info code').textContent === record + ' · selection' &&
          get('[aria-selected=true]').textContent.includes('Selection'), 'follow precise occurrence');
    const linked = location.hash;
    const back = new Promise(resolve => window.addEventListener('popstate', resolve, {once: true}));
    history.back(); await back;
    check(get('.up-source').textContent.includes('UC-001.md') &&
          get('.up-info code').textContent.includes(record), 'back to scenario selection');
    const forward = new Promise(resolve => window.addEventListener('popstate', resolve, {once: true}));
    history.forward(); await forward;
    check(location.hash === linked && get('.up-info code').textContent.includes(record), 'restore linked choice');
    const invalid = entries.find(e => e.view.type === 'collaboration');
    const participants = invalid.view.participants.slice(0, 2);
    const positions = participants.map(p => p.position);
    try {
      for (const p of participants) p.position = {x: 0, y: 0};
      rows[entries.indexOf(invalid)].click();
      check(get('.up-error').textContent && location.hash === linked &&
            get('.up-info code').textContent.includes(record) &&
            get('.up-source').textContent.includes('architecture.md'), 'failed replacement preserves view');
    } finally {
      participants.forEach((p, i) => { if (positions[i]) p.position = positions[i]; else delete p.position; });
    }
    rows[entries.indexOf(invalid)].click();
    check(!get('.up-error').textContent, 'recover');
    check(!performance.getEntriesByType('resource').some(r => /^https?:/.test(r.name)), 'local assets only');
    document.body.dataset.result = 'pass';
    report.textContent = 'PASS · ' + rows.length + ' views, source links, keyboard, record navigation and recovery';
  } catch (error) {
    document.body.dataset.result = 'fail';
    report.textContent = 'FAIL · ' + error;
    throw error;
  }
  return report.textContent;
})()
