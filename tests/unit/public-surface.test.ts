import { describe, expect, it } from 'vitest';

import * as api from '@core';

describe('public surface', () => {
  it('exports only the documented runtime members', () => {
    expect(Object.keys(api).sort()).toEqual([
      'Edge',
      'ModelElement',
      'Node',
      'cleanSelection',
      'connectedNodes',
      'defineElement',
      'definePartition',
      'exportDiagram',
      'filterSet',
      'findById',
      'isNode',
      'isEdge',
      'readonlySet',
      'saveDiagram',
      'unionSet',
    ].sort());
  });
});

it('recognizes base classes and subclasses by kind', () => {
  class CustomNode extends api.Node {}
  class CustomEdge extends api.Edge {}
  const node = new api.Node('node', 'Node');
  const custom = new CustomNode('custom', 'Custom');
  const edge = new api.Edge(node, custom, 'edge', 'Edge');
  const customEdge = new CustomEdge(custom, node, 'customEdge', 'Custom edge');
  const values = [node, custom, edge, customEdge, null, 2, { id: 'lookalike', name: 'Lookalike' }];
  expect(values.filter(api.isNode)).toEqual([node, custom]);
  expect(values.filter(api.isEdge)).toEqual([edge, customEdge]);
});
