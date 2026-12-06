# Research

## Preserve the class type while enforcing readonly data

**Decision.** Make `ElementDefinition<Args, T>` return `T`. Infer `Args` and `T` from the constructor and apply a separate conditional constraint using `NoInfer<T>`. For each public non-callable key, compare its single-property type with the readonly form using type equality. Keep the existing instance and definition freezes and the class-specific `.is` guard.

**Rationale.** A mapped return type removes protected and private members from the result type. A constructor constraint preserves class compatibility and moves authoring errors to the definition site. A TypeScript 5.9.3 probe accepted protected members, getter-only data, and optional/rest constructor arguments. It rejected writable fields, inherited and optional writable fields, and a public setter with widening input. The public instance type cannot generally distinguish a writable callable property from an ordinary method. Permit callable members in the type check and document that authors declare callable fields readonly. Instance freezing still prevents overwriting stored callable fields. Migrate writable data in existing fixture classes that use the factory.

**Alternatives considered.** Keeping the mapped readonly return retains the original type loss. Returning the class type without a constructor constraint would advertise public writes that fail at runtime. Rejecting all keys TypeScript treats as writable would also reject ordinary methods.

## Expose kind guards and opt-in reachability

**Decision.** Export `isNode` and `isEdge` using the existing package classes and `instanceof`. Reuse them in the CLI’s kind check, retaining its diagnostic. Extend `connectedNodes` with an optional fourth options argument, `{ transitive?: boolean }`. Use an iterative breadth-first traversal in transitive mode.

**Rationale.** The CLI already uses the same class identities and accepts subclasses. The existing query already knows how to follow a filtered adjacency snapshot in a chosen direction. A visited set seeded with all starts prevents cycles and excludes roots from transitive results. Maintaining first-discovery order gives stable results for the same graph and input iteration order.

**Alternatives considered.** Structural kind recognition would change existing class-identity behavior. Making traversal recursive would reintroduce a depth limit. Making all calls transitive would change existing diagram selections.

## Render published diagrams after source loading

**Decision.** Require `inNotation: () => string` for every diagram. Reject direct strings at declaration checking, publication, and CLI validation. Resolve deferred notation in the existing build source process, after candidate loading, partition and filename selection, and before returning a real write plan. Validate renderers in both build modes. Discard validated text in dry runs and send metadata only. Validate the mode at the build IPC boundary.

**Rationale.** Callbacks may close over model instances and query current adjacency. The source process owns those instances. The parent process already validates destinations and writes artifacts and can retain that responsibility. Complete rendering before handing the parent a plan so one renderer failure cannot produce partial writes. A single callback contract lets authors use one access pattern for every diagram. Fixed text can be returned from a callback, and graph-dependent work belongs inside the callback. Diagram selection membership is still snapshotted at publication.

**Alternatives considered.** Rendering while publishing a partition is too early and adds work to inspection. Serializing callbacks or trying to render in the parent loses their model context. Using an empty string placeholder for dry-run content conflates omitted content with an authored empty diagram.

## Report partition load failures

**Decision.** Let Node and the existing TypeScript loader resolve and evaluate modules. Report failures through the existing CLI error envelope with the partition path, runtime message, and first authored source location under the model root when available.

**Rationale.** Authors need to know which partition failed, why it failed, and where to look. Source locations help with initialization errors and ordinary load failures.

**Alternatives considered.** Tracking resolved dependencies could produce a cycle chain in some cases, but the additional resolver hook and dependency graph are unnecessary for a usable diagnostic.

## Document shared vocabulary ownership

**Decision.** Show an example with a parent importing child entries to build views and both importing a vocabulary-only partition. Use own internal modules for same-partition dependencies and entry exports for cross-partition imports.

**Rationale.** When children import vocabulary through a parent entry that imports them for views, the entry creates a dependency in both directions. An upstream vocabulary partition gives the vocabulary an explicit owner and preserves the existing partition conventions.

**Alternatives considered.** Allowing children to reach into the parent’s internal files would weaken the entry boundary. A separate dependency declaration format would duplicate module imports.
