import { Edge } from './edge.ts';
import { Node } from './node.ts';

export type GraphElement = Node | Edge;

export function isNode(value: unknown): value is Node {
  return value instanceof Node;
}

export function isEdge(value: unknown): value is Edge {
  return value instanceof Edge;
}
