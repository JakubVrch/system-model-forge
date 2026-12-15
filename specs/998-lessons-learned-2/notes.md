Overall I agree it works as an MVP. In this session I modeled a whole repository (5 features, 7 workers, about 50 edges) in one pass. Most of the effort went into reading the Kotlin code, not into fighting the tool, and I think that's the right measure. Your four points match where I hit friction, and I've added a few more below.

## Pros

- **The model is code.** Typecheck, imports, go-to-definition and refactoring all come for free, and changes review well in git.
- **Relationship rules are enforced.** `checkAllowed` caught the `Api → HttpApi` flip as soon as the model loaded. That's exactly the kind of governance you want.
- **Partitions and IDs are sound.** The repo owns its partition, IDs are `<partition>/<local>` built with `idScope`, foreign elements come in only by lookup, and imports go only through `*.partition.ts`. I had no ID collisions and no cycles.
- **The catalogues are grounded in prod snapshots** (Mongo, Service Bus, API-M, blob storage). Every one of the 28 catalogue references I needed resolved, so the model points at real things.
- **The CLI gives a fast feedback loop.** `trace --depth 3` was the most useful check: it shows at once whether the structure reads as intended. `info` gives sanity counts.
- **Diagrams as selections are reproducible.** Once a rule was agreed, it became one shared function and one line per feature.
- **Skill plus conventions make it usable by an agent.** The rules were explicit enough that I could follow them without guessing.

## Cons

**1. Factories and getters look the same.**
- `api(...)` is a lookup and `httpApi(...)` is a factory. `collection` is a lookup but `documentCollection` is a factory. `topic` is a lookup but `topicQueue` is a factory.
- `repos.metamodel.worker` is a factory, while `worker.is` is a guard on the same object.
- Reading a feature file, you can't tell what is created and what is referenced without checking the imports.

**2. Getters are ad hoc and weakly typed.**
- Each catalogue kind needs a hand-written `lookup(...)` line.
- Local IDs are plain strings, so there's no autocomplete and a typo only shows up as `undefined`. I had to verify IDs by grepping `list --format json`.
- A missing element silently becomes a dangling edge. That's "allowed but must be reported", which leaves it to discipline.

**3. Element files are bulky.** In int-ccms, about half the lines are structure the tool could derive:
- the `id` helper;
- `composition(repo, feature)`, `composition(feature, worker)` and `composition(worker, api)`;
- `repo` and `repoOwnership` in every set;
- re-listing every declared element in the `readonlySet`.

Nothing checks that a declared element actually made it into the set.

**4. Documentation lives in TypeScript comments.** The facts that matter most (class names, config keys, cron schedules, why a link exists) are invisible to the CLI, the diagrams and any export.

**5. ArchiMate support is shallow.** The rules tables are project-specific kind lists, not checked against the ArchiMate relationship rules. Some concrete problems:
- Repository, FeatureModule and Worker all render as `Application_Component`.
- Service Bus topics render as `Application_Event`, while Mongo collections and blob containers are `Application_DataObject`. Brokers and databases arguably belong in the technology layer (Node or SystemSoftware, with Artifact).
- `Triggering` from a Worker, which is active structure, to a topic is not how ArchiMate intends triggering; it links behaviour elements. A flow, or Serving through an application service, would be closer.
- `Access` uses a single macro and carries the modes as a label. ArchiMate's access arrowheads, which show read versus write direction, are lost.
- There is no export to the ArchiMate Open Exchange Format, so the model can't be opened in Archi or checked by it.

**6. Diagrams aren't checked against any rule.**
- A diagram is any selection you like. The rule we just agreed (no internal elements of other partitions) exists only as a helper function and skill text, not as a rule the build checks.
- Only PlantUML is produced, and nothing checks that it renders.
- The build doesn't remove stale `.puml` files.

**7. Diagram content depends on which modules were imported.** Edges register on nodes when they're constructed, so `connectedNodes` sees only partitions that happen to be loaded. I had to import `int-async` and `cons-licenses-v2` just so their consumers would show up. The same diagram code can give different results depending on what else was imported. That's a real hazard for reproducibility.

**8. Smaller validation gaps.**
- Core does no ID uniqueness check.
- The CLI doesn't typecheck, so it's a separate step.
- No rule checks that a feature set contains `repo` and `repoOwnership`.

## Suggested improvements (in my priority order)

1. **Generated, typed catalogue references.** Generate ID unions or accessors from the catalogue snapshots, e.g. `ref.mongo('int_ccms_db/orders')` typed against a generated union, or `mongo.int_ccms_db.orders`. Typos become compile errors and IDs autocomplete. Make missing references strict by default (an error or a build report), with an explicit `ref.optional(...)` for intended gaps. Replace the scan-on-every-call `filterSet` lookups with an index.
2. **Clear naming.** Use a verb or namespace convention: `define.worker(...)` or `new Worker(...)` for creation, `ref.api(...)` or `find.api(...)` for lookup, and `is.worker(x)` for guards. Then any line of a feature file says what it does.
3. **A builder that removes the bulk**, for example:
   ```ts
   export const intCcms = feature('int-ccms', (f) => {
     const c = f.worker('ccms-controller', { code: 'CcmsController + CcmsService', doc: '…' });
     c.exposes('POST /int-ccms/{orders,compensatory-licenses}').publishedAs(ref.api('ccms-data-ingestion'), 'ingest');
     c.readsWrites(ref.mongo('int_ccms_db/orders'));
     c.publishes(ref.serviceBus('int_ccms.order_changes'));
   });
   ```
   The compositions, ownership, IDs and set collection would be generated, and "declared but not published" could no longer happen. Rough estimate: a third of the current size.
4. **Documentation as element properties** (`doc`, `code`, `config`, `schedule`). They could render as notes or tooltips, show in `trace` and the exports, and be checked (e.g. every Worker has `code`).
5. **An explicit model registry.** Build the graph from all discovered partitions before any diagram is evaluated, so queries don't depend on import side effects.
6. **A proper ArchiMate layer.**
   - Map each kind to a real ArchiMate element and layer.
   - Validate the project tables as a subset of the ArchiMate relationship table, so project rules can narrow ArchiMate but never contradict it.
   - Render access direction properly.
   - Add an Open Exchange Format export.
7. **Viewpoints checked at build time.**
   - Declare viewpoints such as `featureOverview`, `dataLineage` or `apiLandscape`. Each lists its allowed element and relationship kinds and its neighbourhood rules (e.g. "no Worker from a foreign partition", "every API-M API shows its clients").
   - The build checks each diagram against its viewpoint.
   - Add a PlantUML syntax check and remove stale files.
8. **CLI hygiene.** Put an ID uniqueness check and the typecheck in `build`, and add a `lint` command (feature set includes repo and ownership, no orphan nodes, no unpublished elements).

Points 1–3 would most reduce authoring effort and errors. Points 6–7 are what would make it a governed architecture repository rather than a diagram generator.