# Core Library Contract

## Element definitions

`ElementDefinition<Args, T>` exposes `(...args: Args) => T` and the existing `.is(value: unknown): value is T`. `defineElement` infers the full constructor tuple, including optional and rest parameters. Definitions continue to accept public readonly fields, getter-only properties, protected and private members, and ordinary methods.

Authoring rejects constructors with writable public non-callable instance properties, including inherited properties and public setters. This is a source compatibility change for registered classes declaring writable data. Migrate their fields to readonly declarations while keeping domain member visibility. Declare callable fields readonly as part of model authoring. The class type alone cannot distinguish callable fields from methods. Construction retains the existing shallow freeze and argument/error behavior. The factory still accepts a directly constructed instance in its `.is` check when it matches the class.

## Graph recognition and navigation

```ts
isNode(value: unknown): value is Node
isEdge(value: unknown): value is Edge
connectedNodes(
  nodes: ReadonlySet<Node>,
  predicate: (edge: Edge) => boolean,
  direction: 'outgoing' | 'incoming' | 'both',
  options?: { transitive?: boolean },
): ReadonlySet<Node>
```

The guards recognize base instances and subclasses from the same package identity and reject structurally similar objects. The CLI continues to require the corresponding package identity.

An omitted option or `transitive: false` keeps existing one-hop behavior, including the treatment of self-loops and edges between starts. With `transitive: true`, traverse breadth-first in start and adjacency iteration order, follow only predicate-approved edges in the chosen direction, omit all starts, and return each other node once by reference. Skip absent endpoints. The predicate must not mutate the graph.

## Partition diagrams

`PartitionDiagram<T>` requires `inNotation: () => string`, with the existing `data` and `fileExtension` members. Direct string declarations fail type checking and publication validation. Migrate fixed text with `inNotation: () => text`. Move graph-dependent rendering into the callback and call `diagram.inNotation()` wherever a library consumer explicitly needs the rendered text.

Publication protects mappings and records, snapshots the readonly selection, and retains the renderer by reference without invoking it. A renderer takes no arguments, returns text synchronously, and should be deterministic for a given loaded graph. The function can query live adjacency at render time. Diagram selection membership stays as published.
