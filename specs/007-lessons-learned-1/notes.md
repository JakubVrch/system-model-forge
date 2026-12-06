defineElement returns Readonly<T>, which drops protected members. The frozen element no longer matches its own class type, so we had to make macro and multiplicity public. That's surprising and not documented.

Import cycles fail at load time with a confusing error. The conventions (import other partitions only through their entry, never your own entry) are sound. But they mean shared vocabulary can't sit in a partition that also has views over its children. We had to add a separate metamodel/ partition just to avoid a cycle, and the README doesn't warn about this.

no exported isNode/isEdge guards (we wrote our own)

connectedNodes follows only one hop, so finding all containers needed a recursive helper

Allow lazy diagrams (inNotation: () => string) helps to avoid computing diagrams when not needed (listing elemnts etc). Also helps with relationship discorey since the computaiotn can be deferred until the graph is fully loaded.

import cycles, with a readable message instead of a load-time crash
Add an init command to scaffold a new partition.

2. Keeping objects immutable without losing class members
Two things lose type information today:

Readonly<T> is a mapped type over keyof T, which doesn't include protected or private members.
So the result no longer matches the class nominally.
What I'd do: return T from defineElement, keep Object.freeze at runtime, and add a compile-time check that the class declares no writable public fields. The immutability then comes from the class's own readonly modifiers, and defineElement refuses classes that lack them. 