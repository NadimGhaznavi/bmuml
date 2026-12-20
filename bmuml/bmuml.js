/* BMUml · Offline analysis collaborations for BMForge. */
((window, engine) => {
  'use strict';

  const VERSION = '0.1.0';
  const roles = ['actor', 'boundary', 'control', 'entity'];
  const en = {
    title: 'Analysis collaboration', fit: 'Fit', reset: 'Reset', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
    help: 'Arrow keys move focus. Enter selects. Escape clears. Shift and arrows pan. Plus and minus zoom. F fits. R resets.',
    INVALID_CONTAINER: 'Expected one connected, empty container with a visible size.',
    INVALID_DATA: 'Expected a diagram object.', INVALID_ARRAY: 'Expected an array.',
    INVALID_TEXT: 'Expected a nonempty string.', EMPTY: 'At least one participant is required.',
    DUPLICATE_ID: 'ID already used in this view.', UNSUPPORTED_TYPE: 'Unsupported element type.',
    MISSING_ENDPOINT: 'Unknown participant.', MISSING_LINK: 'Unknown link.',
    ENDPOINT_MISMATCH: 'Message endpoints must match the link in either direction.',
    SELF_LINK: 'This view needs two distinct participants per link.',
    INVALID_POSITION: 'Expected finite x and y within ten million diagram units of the origin.',
    CONFLICT: 'Fixed participant positions overlap.', NO_SPACE: 'No readable route between these positions.',
    UNKNOWN_ID: 'Unknown element.', UNKNOWN_EVENT: 'Expected select and a callback.',
    DESTROYED: 'This diagram has been destroyed.', ENGINE: 'Load the bundled Cytoscape.js 3.34.3 first.'
  };
  class BMUmlError extends Error {
    constructor(code, path, ids) {
      super(path + ' — ' + en[code] + (ids.length ? ' (' + ids.join(', ') + ')' : ''));
      this.name = 'BMUmlError';
      Object.assign(this, { code, path, ids });
    }
  }
  function fail(code, path, ...ids) { throw new BMUmlError(code, path, ids); }

  // Project only the public fields. Caller IDs never enter selectors or SVG markup.
  function read(input) {
    const items = new Map(), participants = [], links = [], messages = [], notes = [];
    function text(value, path) {
      if (typeof value !== 'string' || !value.trim()) fail('INVALID_TEXT', path);
      return value;
    }
    if (!input || typeof input !== 'object') fail('INVALID_DATA', 'view');
    if (input.type !== 'collaboration') fail('UNSUPPORTED_TYPE', 'type');
    const title = input.title === undefined ? en.title : text(input.title, 'title');
    function collect(key, type, list, fields) {
      const data = input[key] === undefined && key === 'notes' ? [] : input[key];
      if (!Array.isArray(data)) fail('INVALID_ARRAY', key);
      data.forEach((v, index) => {
        const path = key + '[' + index + ']';
        if (!v || typeof v !== 'object') fail('INVALID_DATA', path);
        const id = text(v.id, path + '.id');
        if (items.has(id)) fail('DUPLICATE_ID', path + '.id', id);
        if (type && v.type !== undefined && v.type !== type) fail('UNSUPPORTED_TYPE', path + '.type', id);
        const item = { id, type: type || v.type, ...fields(v, path) };
        items.set(id, item);
        list.push(item);
      });
    }
    collect('participants', null, participants, (v, p) => {
      if (!roles.includes(v.type)) fail('UNSUPPORTED_TYPE', p + '.type', v.id);
      const data = {};
      if (v.type === 'actor' || v.name !== undefined) data.name = text(v.name, p + '.name');
      if (v.type !== 'actor') data.className = text(v.className, p + '.className');
      if (v.position !== undefined) {
        const { x, y } = v.position || {};
        if (![x, y].every(n => Number.isFinite(n) && Math.abs(n) <= 1e7)) fail('INVALID_POSITION', p + '.position', v.id);
        data.position = { x, y };
      }
      return data;
    });
    if (!participants.length) fail('EMPTY', 'participants');
    collect('links', 'link', links, (v, p) => {
      for (const k of ['source', 'target']) {
        if (!roles.includes(items.get(v[k])?.type)) fail('MISSING_ENDPOINT', p + '.' + k, v.id);
      }
      if (v.source === v.target) fail('SELF_LINK', p, v.id);
      return { source: v.source, target: v.target };
    });
    collect('messages', 'message', messages, (v, p) => {
      const { link, from, to } = v, edge = items.get(link);
      if (edge?.type !== 'link') fail('MISSING_LINK', p + '.link', v.id);
      const ends = [edge.source, edge.target];
      if (!(ends.includes(from) && ends.includes(to) && from !== to))
        fail('ENDPOINT_MISMATCH', p + (ends.includes(from) ? '.to' : '.from'), v.id, link);
      return { link, from, to, number: text(v.number, p + '.number'), label: text(v.label, p + '.label') };
    });
    collect('notes', 'note', notes, (v, p) => {
      if (!items.has(v.target) || items.get(v.target).type === 'note') fail('UNKNOWN_ID', p + '.target', v.id);
      return { target: v.target, text: text(v.text, p + '.text') };
    });
    return { title, participants, links, messages, notes, items };
  }

  // All coordinates below are diagram units, before zoom and pan.
  const font = '15px system-ui, sans-serif', lineHeight = 20;
  const context = document.createElement('canvas').getContext('2d');
  context.font = font;
  const measure = s => Math.ceil(context.measureText(s).width);
  function wrap(value, limit) {
    const lines = [];
    for (const paragraph of value.split(/\r?\n/)) {
      let row = '';
      for (const word of paragraph.split(/\s+/)) {
        if (row && measure(row + ' ' + word) > limit) { lines.push(row); row = ''; }
        if (row) row += ' ';
        for (const letter of word) {
          if (measure(row + letter) > limit) { lines.push(row); row = ''; }
          row += letter;
        }
      }
      lines.push(row);
    }
    return { lines, w: Math.max(...lines.map(measure)) + 6, h: lines.length * lineHeight };
  }
  const box = (x, y, w, h) => ({ x, y, w, h });
  const intersects = (a, b, pad = 0) => Math.abs(a.x - b.x) * 2 < a.w + b.w + pad * 2 &&
                                        Math.abs(a.y - b.y) * 2 < a.h + b.h + pad * 2;
  const segment = (a, b) => box((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  function bounds(boxes) {
    const left = Math.min(...boxes.map(b => b.x - b.w / 2)), right = Math.max(...boxes.map(b => b.x + b.w / 2));
    const top = Math.min(...boxes.map(b => b.y - b.h / 2)), bottom = Math.max(...boxes.map(b => b.y + b.h / 2));
    return box((left + right) / 2, (top + bottom) / 2, right - left, bottom - top);
  }

  // Try short orthogonal routes first. Outer tracks let links pass occupied bands.
  function* routes(a, b, outer, step) {
    if (a.x === b.x || a.y === b.y) yield [a, b];
    if (a.x !== b.x && a.y !== b.y) {
      for (const f of [.5, .33, .67]) {
        const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
        yield [a, { x, y: a.y }, { x, y: b.y }, b];
        yield [a, { x: a.x, y }, { x: b.x, y }, b];
      }
      // A short fan-out separates the cross-band link from the straight
      // links of the adjacent rows. Keep captions clear of the middle span.
      for (const f of [.5, .36, .64, .7, .3]) {
        const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
        const sx = Math.sign(b.x - a.x), sy = Math.sign(b.y - a.y);
        const x1 = a.x + sx * (sy > 0 ? 84 : 46), x2 = b.x - sx * (sy < 0 ? 84 : 46);
        const y1 = a.y + sy * 45, y2 = b.y - sy * 45;
        if (Math.abs(b.x - a.x) > 110 && Math.abs(b.y - a.y) > 120) {
          yield [a, { x: x1, y: a.y + sy * 26 }, { x: x1, y }, { x: x2, y }, { x: x2, y: b.y - sy * 26 }, b];
          yield [a, { x: a.x + sx * 30, y: y1 }, { x: a.x + sx * 30, y }, { x: b.x - sx * 30, y }, { x: b.x - sx * 30, y: y2 }, b];
        }
        if (Math.abs(b.y - a.y) > 110 && Math.abs(b.x - a.x) > 120)
          yield [a, { x: a.x + sx * 25, y: y1 }, { x, y: y1 }, { x, y: y2 }, { x: b.x - sx * 25, y: y2 }, b];
      }
      yield [a, { x: b.x, y: a.y }, b];
      yield [a, { x: a.x, y: b.y }, b];
    }
    for (const sign of [-1, 1]) {
      if (a.x !== b.x) {
        const y = outer.y + sign * (outer.h / 2 + step);
        yield [a, { x: a.x, y }, { x: b.x, y }, b];
      }
      if (a.y !== b.y) {
        const x = outer.x + sign * (outer.w / 2 + step);
        yield [a, { x, y: a.y }, { x, y: b.y }, b];
      }
    }
  }

  function layout(model, width, linear = false) {
    const { participants, links, messages, notes } = model;
    const nodes = new Map(), edges = [], labels = new Map(), occupied = [], paths = [];
    const groups = links.map(link => {
      const rows = messages.filter(m => m.link === link.id).map(m => ({
        item: m, ...wrap(m.number + ': ' + m.label, 172)
      }));
      return { link, rows, w: Math.max(0, ...rows.map(r => r.w + 48)), h: rows.reduce((h, r) => h + r.h + 10, 0) };
    });
    const byRole = roles.map(role => participants.filter(p => p.type === role)).filter(b => b.length);
    const bands = linear ? byRole.flat().map(p => [p]) : byRole;
    const branching = bands.some(b => b.length > 1);
    const spacing = Math.max(245, ...groups.map(g => g.w + (branching ? 184 : 100)));
    const vertical = width < Math.min(880, spacing * (bands.length - 1) + 160);
    const captions = participants.map(p => wrap(p.type === 'actor' ? ': ' + p.name : (p.name || '') + ' : ' + p.className, 166));
    const depth = Math.max(146, ...groups.map(g => g.h + (branching ? 120 : 86)), ...captions.map(t => t.h + 115));
    const fixedFirst = participants.slice().sort((a, b) => Number(!!b.position) - Number(!!a.position));
    for (const p of fixedFirst) {
      const i = participants.indexOf(p), band = bands.findIndex(b => b.includes(p));
      const offset = bands[band].indexOf(p) - (bands[band].length - 1) / 2;
      const caption = captions[i];
      let { x, y } = p.position || (vertical ? { x: offset * spacing, y: band * depth } : { x: band * spacing, y: offset * depth });
      for (;;) {
        const label = vertical ? box(x + 44 + caption.w / 2, y, caption.w, caption.h) :
                             box(x, y + 41 + caption.h / 2, caption.w, caption.h);
        const node = box(x, y, 66, 66), footprint = bounds([node, label]);
        const clash = [...nodes.values()].find(n => intersects(footprint, n.footprint, 12));
        if (!clash) {
          nodes.set(p.id, { ...node, item: p, key: 'p' + i, footprint });
          labels.set(p.id, { ...caption, ...label, item: p });
          occupied.push(nodes.get(p.id), label);
          break;
        }
        if (p.position) fail('CONFLICT', 'participants[' + i + '].position', p.id, clash.item.id);
        if (vertical) x += spacing; else y += depth;
      }
    }

    for (const { link, rows, w, h } of groups) {
      const a = nodes.get(link.source), b = nodes.get(link.target);
      let best;
      const outer = bounds([...occupied, ...paths]);
      for (const points of routes(a, b, outer, Math.max(w, h, 80) + 48)) {
        const sections = points.slice(1).map((q, i) => segment(points[i], q));
        if (sections.some((s, j) => occupied.some(o => {
          if ((o === a && j === 0) || (o === b && j === sections.length - 1)) return false;
          return intersects(o, s, 5);
        }))) continue;
        let cost = sections.length * 35;
        for (const s of sections) {
          cost += s.w + s.h;
          for (const path of paths) if (intersects(path, s, 2)) {
            const overlap = (path.h === 0 && s.h === 0) || (path.w === 0 && s.w === 0);
            cost += overlap ? 600 : 75;
          }
        }
        // Only the direction of travel changes. Row order always comes from the caller.
        for (const [i, s] of sections.entries()) {
          if (s.h && s.w) continue; // reserve diagonal stubs for the ends of the route
          const down = s.h > 0, dir = Math.sign(down ? points[i + 1].y - points[i].y : points[i + 1].x - points[i].x);
          if (down && s.h < h || !down && s.w < w) continue;
          for (const side of [0, 1, -1]) {
            const split = side === 0 ? Math.ceil(rows.length / 2) : side === 1 ? 0 : rows.length;
            const top = rows.slice(0, split).reduce((sum, r) => sum + r.h + 10, 0);
            let y = s.y - (down ? h / 2 : top + 6);
            const cells = rows.map((r, j) => {
              if (!down && j === split) y += 12;
              const x = down ? s.x + (side || 1) * (w / 2 + 8) : s.x;
              const cell = { ...r, x, y: y + (r.h + 10) / 2, w: down ? w : r.w + 48, h: r.h + 8, down,
                          dir: r.item.from === a.item.id ? dir : -dir };
              y += r.h + 10;
              return cell;
            });
            if (cells.some(c => [...occupied, ...paths, ...sections].some(o => intersects(c, o, 3)))) continue;
            const score = cost + Math.abs(side) * 5 - Math.min(30, (s.w + s.h) / 10);
            if (!best || score < best.score) best = { points, sections, cells, score, anchor: s };
          }
        }
      }
      // Keep the fixed centers. A single row or column gives difficult links
      // clear outer tracks when several objects share a role.
      if (!best && branching) return layout(model, width, true);
      if (!best) fail('NO_SPACE', 'links', link.id, a.item.id, b.item.id);
      edges.push({ ...best, item: link, key: 'l' + edges.length });
      paths.push(...best.sections);
      for (const cell of best.cells) { labels.set(cell.item.id, cell); occupied.push(cell); }
    }
    for (const note of notes) {
      const target = nodes.get(note.target) || labels.get(note.target) || edges.find(e => e.item.id === note.target).anchor;
      const t = wrap(note.text, 170), w = t.w + 34, h = t.h + 28;
      let cell;
      // Prefer an unobstructed short leader. A note on a link starts at its midpoint.
      for (let gap = 55; !cell; gap += 44) {
        for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
          const x = target.x + dx * (w / 2 + gap), y = target.y + dy * (h / 2 + gap);
          const b = box(x, y, w, h);
          const leader = segment(target, b);
          if (![...occupied, ...paths].some(o => intersects(o, b, 10)) &&
              (gap > 300 || !occupied.some(o => o !== target && intersects(o, leader, 3)))) {
            cell = { ...b, ...t, w, h, item: note, dx, dy, target };
            break;
          }
        }
      }
      labels.set(note.id, cell); occupied.push(cell);
    }
    return { nodes, edges, labels, extent: bounds([...occupied, ...paths]) };
  }

  const art = {
    actor: '<circle cy="-21" r="8"/><path d="M0 -13V8L-15 29 M0 8L15 29 M-17 -4H17"/>',
    boundary: '<circle cx="7" r="21"/><path d="M-29 -23V23 M-29 0H-14"/>',
    control: '<circle cy="2" r="21"/><path d="M10 -27L0 -19L9 -10"/>',
    entity: '<circle r="21"/><path d="M-28 21H28"/>'
  };
  const symbol = role => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="-33 -33 66 66">' +
    '<g stroke="#f0f5ff" stroke-width="2.6" stroke-linecap="round" fill="none">' + art[role] + '</g></svg>');
  function graphElements(scene) {
    const nodes = [...scene.nodes.values()].map(n => ({
      data: { id: n.key, icon: symbol(n.item.type) }, position: { x: n.x, y: n.y }
    }));
    const edges = scene.edges.map(({ points, key }) => {
      const a = points[0], b = points[points.length - 1], dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
      // Cytoscape segment controls use fractions along and distances normal to the center line.
      const bends = points.slice(1, -1);
      const data = { id: key, source: a.key, target: b.key };
      if (bends.length) Object.assign(data, {
        weights: bends.map(p => ((p.x - a.x) * dx + (p.y - a.y) * dy) / (length * length)),
        distances: bends.map(p => ((p.y - a.y) * dx - (p.x - a.x) * dy) / length)
      });
      return { data };
    });
    return [...nodes, ...edges];
  }

  function svg(parent, tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
    parent.append(el);
    return el;
  }
  function annotate(layer, scene) {
    const marks = new Map();
    for (const c of scene.labels.values()) {
      const { item, x, y, w, h, lines } = c;
      const g = svg(layer, 'g', { transform: 'translate(' + x + ' ' + y + ')', 'data-kind': item.type });
      marks.set(item.id, g);
      const start = -w / 2, top = -h / 2;
      let textX = 0;
      if (item.type === 'note') {
        const { target, dx, dy } = c;
        const r = target.item?.type === 'message' ? Math.abs(dy) * target.h / 2 + Math.abs(dx) * target.w / 2 :
                scene.nodes.has(item.target) ? 34 : 0;
        svg(g, 'line', { x1: target.x - x + dx * r, y1: target.y - y + dy * r, x2: 0, y2: 0,
                      stroke: '#b0bfd5', 'stroke-dasharray': '5 4', 'stroke-width': 1.5 });
        svg(g, 'path', { d: `M${start} ${top}h${w - 13}l13 13v${h - 13}h-${w}Z M${w / 2 - 13} ${top}v13h13`,
                      fill: '#162641', stroke: 'currentColor', 'stroke-width': 1.6 });
      } else if (item.type === 'message') {
        const angle = (c.down ? 90 : 0) + (c.dir < 0 ? 180 : 0);
        svg(g, 'path', { d: c.down ? 'M-9 0H9 M4 -4L9 0L4 4' : 'M-15 0H15 M8 -5L15 0L8 5',
          transform: `translate(${start + 20} 0) rotate(${angle})`, stroke: '#16d8ff',
          'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' });
        textX = start + 43;
      }
      const t = svg(g, 'text', { fill: 'currentColor', 'text-anchor': textX ? 'start' : 'middle' });
      if (roles.includes(item.type)) t.setAttribute('text-decoration', 'underline');
      lines.forEach((str, i) => {
        svg(t, 'tspan', { x: textX, y: 5 + (i - (lines.length - 1) / 2) * lineHeight }).textContent = str;
      });
    }
    return marks;
  }

  const hosts = new WeakSet();
  let serial = 0;
  function render(target, input) {
    let host = target;
    if (typeof target === 'string') {
      let matches;
      try { matches = document.querySelectorAll(target); } catch { fail('INVALID_CONTAINER', 'host'); }
      host = matches.length === 1 ? matches[0] : null;
    }
    if (!(host instanceof HTMLElement) || !host.isConnected || hosts.has(host) ||
        !host.clientWidth || !host.clientHeight || host.children.length || host.textContent.trim())
      fail('INVALID_CONTAINER', 'host');
    if (engine?.version !== '3.34.3') fail('ENGINE', 'cytoscape');
    let model = read(input), scene = layout(model, host.clientWidth);
    const prefix = 'bmuml-' + (++serial) + '-', listeners = new Set();
    function html(tag, parent, cls) {
      const el = document.createElement(tag);
      el.className = cls;
      parent.append(el);
      return el;
    }
    const root = html('section', host, 'bmu-view');
    const bar = html('div', root, 'bmu-bar'), heading = html('strong', bar, 'bmu-title');
    const stage = html('div', root, 'bmu-stage');
    const graph = html('div', stage, 'bmu-graph');
    graph.setAttribute('aria-hidden', 'true');
    const overlay = svg(stage, 'svg', { width: '100%', height: '100%', 'aria-hidden': 'true' });
    const layer = svg(overlay, 'g', {});
    const list = html('div', stage, 'bmu-access');
    const hint = html('span', root, 'bmu-access');
    hint.id = prefix + 'hint'; hint.textContent = en.help;
    stage.setAttribute('aria-describedby', hint.id);
    stage.setAttribute('role', 'listbox');
    stage.tabIndex = 0;
    let selected = null, cursor = 0, destroyed = false, marks, entries, focus;
    const cy = engine({
      container: graph, elements: [], layout: { name: 'preset', fit: false },
      autoungrabify: true, autounselectify: true, boxSelectionEnabled: false,
      minZoom: 0.01, maxZoom: 4,
      style: [
        { selector: 'node', style: { shape: 'rectangle', width: 66, height: 66, 'background-opacity': 0,
          'background-image': 'data(icon)', 'background-fit': 'contain', 'background-image-smoothing': 'yes' } },
        { selector: 'edge', style: { 'curve-style': 'straight', width: 2, 'line-color': '#81c4ff' } },
        { selector: 'edge[weights]', style: { 'curve-style': 'segments', 'edge-distances': 'node-position',
          'segment-weights': e => e.data('weights'), 'segment-distances': e => e.data('distances') } },
        { selector: 'edge.context', style: { width: 3, 'line-color': '#16d8ff' } },
        { selector: 'node.context', style: { 'underlay-color': '#2997ff', 'underlay-opacity': 0.2, 'underlay-padding': 3 } },
        { selector: 'node.chosen', style: { 'border-width': 2, 'border-color': '#16d8ff' } },
        { selector: 'edge.chosen', style: { width: 5, 'line-color': '#f0f5ff' } }
      ]
    });
    hosts.add(host);
    function live() { if (destroyed) fail('DESTROYED', 'diagram'); }
    function sync() {
      const { x, y } = cy.pan();
      layer.setAttribute('transform', `translate(${x} ${y}) scale(${cy.zoom()})`);
    }
    cy.on('viewport', sync);
    function frame(readable) {
      live();
      const { x, y, w, h } = scene.extent;
      const scale = Math.min((stage.clientWidth - 36) / w, (stage.clientHeight - 36) / h, 1.35);
      const z = Math.max(readable ? 14 / 15 : cy.minZoom(), scale);
      const anchor = readable && scale < z ? area(selected || entries[0].id) : { x, y };
      const center = (size, mid, length, point) => {
        const start = size / 2 - mid * z;
        if (length * z <= size - 36) return start;
        return Math.max(size - 18 - (mid + length / 2) * z, Math.min(18 - (mid - length / 2) * z, size / 2 - point * z));
      };
      cy.viewport({ zoom: z, pan: { x: center(stage.clientWidth, x, w, anchor.x), y: center(stage.clientHeight, y, h, anchor.y) } });
      sync();
    }
    function zoom(by) {
      live();
      cy.zoom({ level: Math.max(cy.minZoom(), Math.min(cy.maxZoom(), cy.zoom() * by)),
               renderedPosition: { x: stage.clientWidth / 2, y: stage.clientHeight / 2 } });
    }
    function area(id) {
      const node = scene.nodes.get(id);
      if (node) return node.footprint;
      return scene.labels.get(id) || scene.edges.find(e => e.item.id === id).anchor;
    }
    function showCursor(reveal = false) {
      const b = area(entries[cursor].id);
      stage.setAttribute('aria-activedescendant', prefix + cursor);
      focus.setAttribute('x', b.x - b.w / 2 - 5); focus.setAttribute('y', b.y - b.h / 2 - 5);
      focus.setAttribute('width', b.w + 10); focus.setAttribute('height', b.h + 10);
      if (!reveal) return;
      const pan = cy.pan(), z = cy.zoom(), x = b.x * z + pan.x, y = b.y * z + pan.y;
      if (x - b.w * z / 2 < 5 || y - b.h * z / 2 < 5 || x + b.w * z / 2 > stage.clientWidth - 5 || y + b.h * z / 2 > stage.clientHeight - 5)
        cy.pan({ x: stage.clientWidth / 2 - b.x * z, y: stage.clientHeight / 2 - b.y * z });
    }
    function highlight() {
      const active = model.items.get(selected), related = new Set();
      if (active?.type === 'note') related.add(active.target);
      for (const e of scene.edges) {
        const { id, source, target } = e.item;
        if ([id, source, target].includes(selected) || active?.link === id) {
          for (const p of [id, source, target]) related.add(p);
          if (active.type !== 'message') for (const m of e.cells) related.add(m.item.id);
        }
      }
      for (const el of [...scene.nodes.values(), ...scene.edges]) {
        const id = el.item.id;
        cy.getElementById(el.key).toggleClass('chosen', id === selected).toggleClass('context', related.has(id));
      }
      for (const [id, mark] of marks) {
        mark.classList.toggle('bmu-selected', id === selected);
        mark.classList.toggle('bmu-near', related.has(id));
      }
      entries.forEach((e, i) => list.children[i].setAttribute('aria-selected', String(e.id === selected)));
      showCursor();
    }
    function notify() {
      const item = model.items.get(selected);
      for (const listener of [...listeners]) listener(item ? structuredClone(item) : null);
    }
    function select(id) {
      live();
      if (id !== null && !model.items.has(id)) fail('UNKNOWN_ID', 'select', id);
      const changed = selected !== id;
      selected = id;
      if (id !== null) cursor = entries.findIndex(e => e.id === id);
      highlight();
      showCursor(id !== null);
      if (changed) notify();
    }
    function draw() {
      cy.batch(() => { cy.elements().remove(); cy.add(graphElements(scene)); });
      layer.replaceChildren();
      marks = annotate(layer, scene);
      focus = svg(layer, 'rect', { class: 'bmu-focus', rx: 5 });
      heading.textContent = model.title;
      stage.setAttribute('aria-label', model.title);
      list.replaceChildren();
      entries = [...model.items.values()];
      entries.forEach((e, i) => {
        const option = html('div', list, '');
        option.id = prefix + i; option.setAttribute('role', 'option');
        const desc = e.type === 'message' ? `${e.number} ${e.label}, from ${e.from} to ${e.to}` :
          e.type === 'link' ? e.source + ' ↔ ' + e.target : scene.labels.get(e.id).lines.join(' ');
        option.textContent = e.type + ' ' + desc;
      });
      cursor = Math.max(0, entries.findIndex(e => e.id === selected));
      highlight(); frame(true);
    }
    function update(value) {
      live();
      const next = read(value), plan = layout(next, host.clientWidth);
      const clear = selected !== null && model.items.get(selected).type !== next.items.get(selected)?.type;
      if (clear) selected = null;
      model = next; scene = plan; draw();
      if (clear) notify();
    }
    cy.on('tap', event => {
      const hit = box(event.position.x, event.position.y, 1, 1);
      const label = [...scene.labels.values()].find(c => intersects(c, hit));
      const target = [...scene.nodes.values(), ...scene.edges].find(o => o.key === event.target.id?.());
      const line = scene.edges.find(e => e.sections.some(s => (!s.w || !s.h) && intersects(s, hit, 5 / cy.zoom())));
      stage.focus({ preventScroll: true });
      select((label || target || line)?.item.id ?? null);
    });
    function keydown(event) {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (dir) {
        if (event.shiftKey) cy.panBy({ x: -48 * dir[0], y: -48 * dir[1] });
        else { cursor = (cursor + dir[0] + dir[1] + entries.length) % entries.length; showCursor(true); }
      } else switch (event.key.toLowerCase()) {
        case 'enter': case ' ': select(entries[cursor].id); break;
        case 'escape': select(null); break;
        case '+': case '=': zoom(1.25); break;
        case '-': zoom(.8); break;
        case 'f': frame(false); break;
        case 'r': frame(true); break;
        default: return;
      }
      event.preventDefault();
    }
    stage.addEventListener('keydown', keydown);
    for (const [name, caption, action] of [['zoomOut', '−', () => zoom(.8)], ['zoomIn', '+', () => zoom(1.25)],
                                         ['fit', en.fit, () => frame(false)], ['reset', en.reset, () => frame(true)]]) {
      const button = html('button', bar, 'bmu-tool');
      button.type = 'button'; button.textContent = caption; button.title = en[name]; button.setAttribute('aria-label', en[name]);
      button.addEventListener('click', action);
    }
    draw();
    let size = [stage.clientWidth, stage.clientHeight].join();
    const observer = new ResizeObserver(() => {
      if (destroyed || !stage.clientWidth || !stage.clientHeight) return;
      const next = [stage.clientWidth, stage.clientHeight].join();
      if (size === next) return;
      size = next;
      cy.resize();
      try { scene = layout(model, host.clientWidth); }
      catch (err) {
        // Resizing can bring a fixed caption across another fixed object.
        // Preserve the last readable orientation and refit it to the new bounds.
        if (!(err instanceof BMUmlError) || !['CONFLICT', 'NO_SPACE'].includes(err.code)) throw err;
      }
      draw();
    });
    observer.observe(stage);
    return Object.freeze({
      update, select, fit: () => frame(false), reset: () => frame(true),
      on(name, callback) {
        live();
        if (name !== 'select' || typeof callback !== 'function') fail('UNKNOWN_EVENT', 'on');
        listeners.add(callback); return () => listeners.delete(callback);
      },
      destroy() {
        if (destroyed) return;
        destroyed = true; observer.disconnect(); listeners.clear();
        stage.removeEventListener('keydown', keydown);
        cy.destroy(); root.remove(); hosts.delete(host);
      }
    });
  }
  window.bmuml = Object.freeze({ version: VERSION, render, BMUmlError });
})(window, window.cytoscape);
