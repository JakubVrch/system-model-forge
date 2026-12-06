# Data Model

## Element definition

| Field or behavior | Contract |
| --- | --- |
| Constructor | Concrete model element constructor with its original argument tuple |
| Construction result | The concrete instance type, including protected and private member identity |
| `.is(value)` | Existing class-specific narrowing, including subclasses |
| Authoring validation | Public non-callable instance properties must be readonly. Inherited public properties count. |
| Runtime protection | Construct first, then shallow-freeze the instance. The callable definition remains frozen. |

The factory adds no persistent state and does not change adjacency registration or direct construction.

## Graph traversal

| Field | Contract |
| --- | --- |
| Starts | Readonly set of node references |
| Predicate | Existing edge predicate, applied before resolving an opposite endpoint |
| Direction | Outgoing, incoming, or both |
| Transitive | Optional. When true, use an iterative queue and identify visited nodes by reference. |
| Result | Readonly set in first-discovery order. Transitive results exclude every start. |

A selected relationship with an absent opposite endpoint contributes no node. Distinct nodes with the same authored ID stay distinct.

## Published diagram and build artifact

| Field | Contract |
| --- | --- |
| `data` | Readonly snapshot of the authored element selection |
| `inNotation` | Required synchronous zero-argument renderer returning text, retained by reference |
| `fileExtension` | Existing declared filename extension |
| Artifact metadata | Partition source path, diagram key, relative output path |
| Artifact content | Validated string in a real build plan, omitted from a dry-run plan |

A diagram moves from authored to published without rendering. During a real build, selected diagrams become text artifacts after source loading. Inspection reads metadata and selection membership. Dry runs validate rendered text and discard it before returning the artifact plan. A renderer may query the fully loaded graph without changing the published membership snapshot.

## Partition load failure

The shared loader associates a failed import with its candidate partition path and preserves the original runtime error message. The first model-root stack frame, when present, supplies the source file, line, and column.
