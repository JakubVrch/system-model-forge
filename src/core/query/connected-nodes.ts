import { readonlySet } from '../collection/readonly-set.ts';
import type { Edge } from '../element/edge.ts';
import type { Node } from '../element/node.ts';

/** Follow one filtered hop or traverse all reachable nodes. Predicates must not mutate the graph. */
export function connectedNodes(
  nodes: ReadonlySet<Node>,
  predicate: (edge: Edge) => boolean,
  direction: 'outgoing' | 'incoming' | 'both',
  options?: { transitive?: boolean },
): ReadonlySet<Node> {
  const reached = new Set<Node>();
  const transitive = options?.transitive === true;
  const queue = transitive ? [...nodes] : undefined;
  for (const node of queue ?? nodes) {
    const edges = direction === 'both' ? node.edges : node[direction];
    for (const edge of edges) {
      if (!predicate(edge)) continue;
      const opposite = edge.from === node ? edge.to : edge.from;
      if (opposite === undefined || reached.has(opposite)) continue;
      if (transitive && nodes.has(opposite)) continue;
      reached.add(opposite);
      queue?.push(opposite);
    }
  }
  return readonlySet(reached);
}
