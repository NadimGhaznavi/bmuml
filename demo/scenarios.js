'use strict';
const simple = {
  type: 'collaboration', title: 'Inspect a test result',
  participants: [
    { id: 'a', modelId: 'ACT-1', type: 'actor', name: 'Architect' },
    { id: 'b', modelId: 'AC-Review', type: 'boundary', name: 'view', className: 'Review' },
    { id: 'c', modelId: 'AC-Lookup', type: 'control', className: 'Evidence Lookup' },
    { id: 'e', modelId: 'AC-Result', type: 'entity', name: 'last', className: 'Test Result' }
  ],
  links: [
    { id: 'L1', source: 'a', target: 'b' }, { id: 'L2', modelId: 'R-Query', source: 'b', target: 'c' },
    { id: 'L3', source: 'c', target: 'e' }
  ],
  messages: [
    { id: 'M1', modelId: 'UC-1', number: '1', link: 'L1', from: 'a', to: 'b', label: 'Inspect result' },
    { id: 'M2', modelId: 'STEP-Find', number: '1.1', link: 'L2', from: 'b', to: 'c', label: 'Find result' },
    { id: 'M3', modelId: 'STEP-Read', number: '1.1.1', link: 'L3', from: 'c', to: 'e', label: 'Read outcome' },
    { id: 'M4', modelId: 'STEP-Show', number: '1.2', link: 'L2', from: 'c', to: 'b', label: 'Show outcome' }
  ]
};
const complex = {
  type: 'collaboration', title: 'Compare two test runs',
  participants: [...simple.participants,
    { id: 'reviewer', modelId: 'ACT-2', type: 'actor', name: 'Reviewer' },
    { id: 'history', type: 'boundary', className: 'History' },
    { id: 'compare', type: 'control', className: 'Run Comparison' },
    { id: 'prior', modelId: 'AC-Result', type: 'entity', name: 'prior', className: 'Test Result' }],
  links: [...simple.links,
    { id: 'L4', source: 'reviewer', target: 'history' }, { id: 'L5', source: 'history', target: 'compare' },
    { id: 'L6', source: 'compare', target: 'prior' }, { id: 'L7', source: 'compare', target: 'e' },
    { id: 'L8', source: 'c', target: 'prior' }],
  messages: [...simple.messages,
    { id: 'M5', modelId: 'UC-2', number: '2', link: 'L4', from: 'reviewer', to: 'history', label: 'Compare runs' },
    { id: 'M6', number: '2.1', link: 'L5', from: 'history', to: 'compare', label: 'Find differences' },
    { id: 'M7', number: '2.1.1', link: 'L6', from: 'compare', to: 'prior', label: 'Read baseline' },
    { id: 'M8', number: '2.1.2', link: 'L7', from: 'compare', to: 'e', label: 'Read latest' },
    { id: 'M9', number: '2.2', link: 'L5', from: 'compare', to: 'history', label: 'Show changes' },
    { id: 'M10', number: '3', link: 'L5', from: 'history', to: 'compare', label: 'Filter failures' },
    { id: 'M11', number: '3.1', link: 'L5', from: 'compare', to: 'history', label: 'List failures' }],
  notes: [{ id: 'note', target: 'prior', text: 'Baseline from the\nprevious release' }]
};

// Example host data. The model and the choice of projections belong to BMForge.
const records = new Map([
  ['inventory/Holding', ['Holding', 'A holder and bin type identify a holding. Select its quantity to follow that attribute across both views.']],
  ['inventory/Holding/quantity', ['Quantity', 'The yard has three roll-offs and the driver has one of the same type. Each holding has its own count.']],
  ['SYS', ['Test evidence', 'Reviewers use this system to inspect outcomes and compare test runs.']],
  ['ACT-1', ['Architect', 'Checks whether the latest test result supports a design decision.']],
  ['ACT-2', ['Reviewer', 'Compares a candidate run against an earlier baseline.']],
  ['UC-1', ['Inspect result', 'An architect requests the latest result. Show the outcome or explain why the result is unavailable. The record stays unchanged.']],
  ['UC-2', ['Compare runs', 'A reviewer picks a baseline and a candidate to inspect changes between their results.']],
  ['UC-3', ['Find result', 'Resolve the requested run and retrieve its recorded outcome.']],
  ['AC-Review', ['Review', 'The boundary presents a test result and accepts a new request.']],
  ['AC-Lookup', ['Evidence Lookup', 'The control coordinates a read and reports missing evidence.']],
  ['AC-Result', ['Test Result', 'An entity holds the outcome of a test in a particular run. A comparison uses two instances.']],
  ['R-Query', ['Result query', 'The review boundary asks the lookup control for evidence.']],
  ['STEP-Find', ['Find result', 'The review asks for the most recent completed run.']],
  ['STEP-Read', ['Read outcome', 'Read the recorded outcome for the requested run.']],
  ['STEP-Show', ['Show outcome', 'Display the outcome and its run identifier to the architect.']],
  ['STEP-Missing', ['Report missing evidence', 'Tell the architect that no result is available. Preserve the current run.']],
  ['C-Viewer', ['Review client', 'The desktop client presents results and comparison views.']],
  ['C-Store', ['Evidence store', 'The store provides read access to recorded outcomes.']],
  ['IF-Read', ['Result reader', 'The query contract accepts a run ID. It returns the result when present.']],
  ['N-Desktop', ['Workstation', 'The reviewer opens the client on a workstation.']],
  ['N-Server', ['Evidence server', 'The evidence server hosts the read service.']],
  ['UC-Move', ['Move collection', 'A dispatcher requests 10:00 for the collection scheduled at 09:00.']],
  ['STEP-Write', ['Conditional write', 'Change the time only if the route is still open.']],
  ['STEP-Confirm', ['Confirm change', 'The route accepted the new collection time.']],
  ['STEP-Display', ['Display 10:00', 'Show the confirmed time to the dispatcher.']],
  ['STEP-Refuse', ['Refuse change', 'Once the route has started the original time must stand.']],
  ['STEP-Retain', ['Keep 09:00', 'Explain why the collection cannot move.']],
  ['UC-Suite', ['Run suite', 'Execute the selected suite once before reviewing observations.']],
  ['STEP-Cases', ['Look up linked cases', 'Find the cases linked to this required observation.']],
  ['STEP-Report', ['Report observation', 'Give the result or identify a missing case and its owner.']],
  ['STEP-Summary', ['Summarize suite', 'Deliver one summary after reviewing every observation.']],
  ['UC-4', ['Archive run', 'This goal has no diagram in the example project.']]
]);

const alternatives = {
  type: 'sequence', title: 'Move collection · Route availability',
  lifelines: [
    { id: 'dispatch', name: 'Dispatcher' }, { id: 'planner', name: 'Planner' }, { id: 'route', name: 'Route' }
  ],
  messages: [
    { id: 'move', modelId: 'UC-Move', from: 'dispatch', to: 'planner', label: 'Move 09:00 to 10:00' },
    { id: 'write', modelId: 'STEP-Write', from: 'planner', to: 'route', label: 'Set 10:00 if open' },
    { id: 'confirm', modelId: 'STEP-Confirm', from: 'route', to: 'planner', kind: 'reply', label: 'Confirm change' },
    { id: 'display', modelId: 'STEP-Display', from: 'planner', to: 'dispatch', kind: 'reply', label: 'Display 10:00' },
    { id: 'refuse', modelId: 'STEP-Refuse', from: 'route', to: 'planner', kind: 'reply', label: 'Refuse change' },
    { id: 'retain', modelId: 'STEP-Retain', from: 'planner', to: 'dispatch', kind: 'reply', label: 'Keep 09:00 · Route started' }
  ],
  fragments: [{ operator: 'alt', operands: [
    { guard: 'route open', messageIds: ['confirm', 'display'] },
    { guard: 'route started', messageIds: ['refuse', 'retain'] }
  ] }]
};

const repetition = {
  type: 'sequence', title: 'Run suite · Required observations',
  lifelines: [
    { id: 'tester', name: 'Tester' }, { id: 'command', name: 'Test command' }, { id: 'cases', name: 'Case index' }
  ],
  messages: [
    { id: 'run', modelId: 'UC-Suite', from: 'tester', to: 'command', label: 'Run selected suite' },
    { id: 'lookup', modelId: 'STEP-Cases', from: 'command', to: 'cases', label: 'Look up linked cases' },
    { id: 'report', modelId: 'STEP-Report', from: 'command', to: 'tester', label: 'Result or NO CASE with owner', kind: 'signal' },
    { id: 'summary', modelId: 'STEP-Summary', from: 'command', to: 'tester', label: 'Final summary', kind: 'reply' }
  ],
  fragments: [{ operator: 'loop', operands: [
    { guard: 'for each required observation', messageIds: ['lookup', 'report'] }
  ] }]
};

const useCases = {
  type: 'use-case', title: 'Test evidence · User goals',
  subject: { id: 'system', modelId: 'SYS', name: 'Test evidence' },
  actors: [
    { id: 'architect', modelId: 'ACT-1', name: 'Architect' },
    { id: 'reviewer', modelId: 'ACT-2', name: 'Reviewer' }
  ],
  useCases: [
    { id: 'inspect', modelId: 'UC-1', name: 'Inspect result' },
    { id: 'compare', modelId: 'UC-2', name: 'Compare runs' },
    { id: 'find', modelId: 'UC-3', name: 'Find result' }
  ],
  relationships: [
    { id: 'starts', type: 'association', source: 'architect', target: 'inspect' },
    { id: 'requests', type: 'association', source: 'reviewer', target: 'compare' },
    { id: 'reads', type: 'include', source: 'inspect', target: 'find' },
    { id: 'readsBoth', type: 'include', source: 'compare', target: 'find' }
  ]
};
const analysis = {
  type: 'analysis-class', title: 'Analysis · Responsibilities',
  classes: [
    { id: 'review', modelId: 'AC-Review', stereotype: 'boundary', name: 'Review',
      operations: [{ id: 'display', modelId: 'STEP-Show', label: 'Show outcome' }] },
    { id: 'lookup', modelId: 'AC-Lookup', stereotype: 'control', name: 'Evidence Lookup',
      operations: [{ id: 'find', modelId: 'STEP-Find', label: 'Find result' }] },
    { id: 'result', modelId: 'AC-Result', stereotype: 'entity', name: 'Test Result',
      attributes: [{ id: 'outcome', label: 'Outcome' }] }
  ],
  relationships: [
    { id: 'asks', type: 'association', modelId: 'R-Query', source: 'review', target: 'lookup', label: 'asks' },
    { id: 'reads', type: 'association', source: 'lookup', target: 'result', label: 'reads', targetMultiplicity: '0..1' }
  ]
};
const sequence = {
  type: 'sequence', title: 'Inspect result · Successful request',
  lifelines: [
    { id: 'user', modelId: 'ACT-1', name: 'Architect' },
    { id: 'ui', modelId: 'AC-Review', name: 'view : Review' },
    { id: 'lookup', modelId: 'AC-Lookup', name: ': Evidence Lookup' },
    { id: 'result', modelId: 'AC-Result', name: 'last : Test Result' }
  ],
  messages: [
    { id: 'open', modelId: 'UC-1', from: 'user', to: 'ui', label: 'Inspect result' },
    { id: 'request', modelId: 'STEP-Find', from: 'ui', to: 'lookup', label: 'Find result' },
    { id: 'read', modelId: 'STEP-Read', from: 'lookup', to: 'result', label: 'Read outcome' },
    { id: 'return', from: 'result', to: 'lookup', kind: 'reply', label: 'Outcome' },
    { id: 'display', modelId: 'STEP-Show', from: 'lookup', to: 'ui', kind: 'reply', label: 'Show outcome' }
  ]
};
const design = {
  type: 'design-class', title: 'Design · Result lookup',
  classes: [
    { id: 'service', modelId: 'AC-Lookup', name: 'EvidenceLookup',
      operations: [{ id: 'lookup', modelId: 'STEP-Find', label: '+ find(id): TestResult' }] },
    { id: 'reader', modelId: 'IF-Read', name: 'ResultReader', stereotype: 'interface',
      operations: [{ id: 'read', modelId: 'STEP-Read', label: '+ read(id): TestResult' }] },
    { id: 'record', modelId: 'AC-Result', name: 'TestResult',
      attributes: [{ id: 'run', label: '− runId: String' }, { id: 'value', label: '− outcome: String' }] }
  ],
  relationships: [
    { id: 'calls', type: 'dependency', source: 'service', target: 'reader', label: 'uses' },
    { id: 'loads', type: 'association', source: 'reader', target: 'record', label: 'returns', targetMultiplicity: '0..1' }
  ]
};
// Offline equivalents of docs/up/examples/holding-{analysis,design}.json.
const holdingAnalysis = {
  type: 'analysis-class', title: 'Inventory analysis · What has a quantity?',
  classes: [
    { id: 'h', name: 'Holder', stereotype: 'entity' },
    { id: 't', name: 'BinType', stereotype: 'entity' },
    { id: 'aHolding', type: 'association-class', modelId: 'inventory/Holding', name: 'Holding',
      stereotype: 'entity', source: 'h', target: 't', sourceMultiplicity: '0..*', targetMultiplicity: '0..*',
      attributes: [{ id: 'aQty', modelId: 'inventory/Holding/quantity', label: 'quantity' }] }
  ],
  relationships: []
};
const holdingDesign = {
  type: 'design-class', title: 'Inventory design · Quantity per holder and bin type',
  classes: [
    { id: 'dHolding', type: 'association-class', modelId: 'inventory/Holding', name: 'Holding',
      namePlacement: 'both', source: 'holder', target: 'binType', sourceMultiplicity: '0..*', targetMultiplicity: '0..*',
      attributes: [{ id: 'dQty', modelId: 'inventory/Holding/quantity', label: 'quantity: Integer' }],
      operations: [{ id: 'dAdjust', label: 'adjust(delta: Integer)' }] },
    { id: 'holder', name: 'Holder' },
    { id: 'binType', name: 'BinType' }
  ],
  relationships: []
};
const activity = {
  type: 'activity', title: 'Inspect result · Outcomes',
  nodes: [
    { id: 'start', type: 'initial', modelId: 'UC-1' },
    { id: 'request', type: 'action', modelId: 'STEP-Find', name: 'Find result' },
    { id: 'found', type: 'decision', name: 'Available?' },
    { id: 'display', type: 'action', modelId: 'STEP-Show', name: 'Show outcome' },
    { id: 'explain', type: 'action', modelId: 'STEP-Missing', name: 'Report missing result' },
    { id: 'end', type: 'final' }
  ],
  flows: [
    { id: 'begin', source: 'start', target: 'request' },
    { id: 'check', source: 'request', target: 'found' },
    { id: 'yes', source: 'found', target: 'display', guard: 'yes' },
    { id: 'no', source: 'found', target: 'explain', guard: 'no' },
    { id: 'success', source: 'display', target: 'end' },
    { id: 'failure', source: 'explain', target: 'end' }
  ]
};
const component = {
  type: 'component', title: 'Components · Reading evidence',
  components: [
    { id: 'viewer', modelId: 'C-Viewer', name: 'Review client' },
    { id: 'source', modelId: 'C-Store', name: 'Evidence store' }
  ],
  interfaces: [{ id: 'contract', modelId: 'IF-Read', name: 'Result reader' }],
  relationships: [
    { id: 'uses', type: 'dependency', source: 'viewer', target: 'contract', label: 'uses' },
    { id: 'provides', type: 'realization', source: 'source', target: 'contract' }
  ]
};
const deployment = {
  type: 'deployment', title: 'Deployment · Review environment',
  nodes: [
    { id: 'desktop', modelId: 'N-Desktop', name: 'Workstation' },
    { id: 'server', modelId: 'N-Server', name: 'Evidence server' }
  ],
  artifacts: [
    { id: 'client', modelId: 'C-Viewer', name: 'Review client' },
    { id: 'store', modelId: 'C-Store', name: 'Evidence store' }
  ],
  relationships: [
    { id: 'connect', type: 'communication', source: 'desktop', target: 'server', label: 'HTTPS' },
    { id: 'run', type: 'deploy', source: 'desktop', target: 'client' },
    { id: 'publish', type: 'deploy', source: 'server', target: 'store' }
  ]
};
