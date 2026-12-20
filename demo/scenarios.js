'use strict';
const simple = {
  type: 'collaboration', title: 'Inspect a test result',
  participants: [
    { id: 'a', type: 'actor', name: 'Architect' },
    { id: 'b', type: 'boundary', name: 'view', className: 'Review' },
    { id: 'c', type: 'control', className: 'Evidence Lookup' },
    { id: 'e', type: 'entity', name: 'last', className: 'Test Result' }
  ],
  links: [
    { id: 'L1', source: 'a', target: 'b' }, { id: 'L2', source: 'b', target: 'c' },
    { id: 'L3', source: 'c', target: 'e' }
  ],
  messages: [
    { id: 'M1', number: '1', link: 'L1', from: 'a', to: 'b', label: 'Inspect result' },
    { id: 'M2', number: '1.1', link: 'L2', from: 'b', to: 'c', label: 'Find result' },
    { id: 'M3', number: '1.1.1', link: 'L3', from: 'c', to: 'e', label: 'Read outcome' },
    { id: 'M4', number: '1.2', link: 'L2', from: 'c', to: 'b', label: 'Show outcome' }
  ]
};
const complex = {
  type: 'collaboration', title: 'Compare two test runs',
  participants: [...simple.participants,
    { id: 'reviewer', type: 'actor', name: 'Reviewer' },
    { id: 'history', type: 'boundary', className: 'History' },
    { id: 'compare', type: 'control', className: 'Run Comparison' },
    { id: 'prior', type: 'entity', name: 'prior', className: 'Test Result' }],
  links: [...simple.links,
    { id: 'L4', source: 'reviewer', target: 'history' }, { id: 'L5', source: 'history', target: 'compare' },
    { id: 'L6', source: 'compare', target: 'prior' }, { id: 'L7', source: 'compare', target: 'e' },
    { id: 'L8', source: 'c', target: 'prior' }],
  messages: [...simple.messages,
    { id: 'M5', number: '2', link: 'L4', from: 'reviewer', to: 'history', label: 'Compare runs' },
    { id: 'M6', number: '2.1', link: 'L5', from: 'history', to: 'compare', label: 'Find differences' },
    { id: 'M7', number: '2.1.1', link: 'L6', from: 'compare', to: 'prior', label: 'Read baseline' },
    { id: 'M8', number: '2.1.2', link: 'L7', from: 'compare', to: 'e', label: 'Read latest' },
    { id: 'M9', number: '2.2', link: 'L5', from: 'compare', to: 'history', label: 'Show changes' },
    { id: 'M10', number: '3', link: 'L5', from: 'history', to: 'compare', label: 'Filter failures' },
    { id: 'M11', number: '3.1', link: 'L5', from: 'compare', to: 'history', label: 'List failures' }],
  notes: [{ id: 'note', target: 'prior', text: 'Baseline from the\nprevious release' }]
};
