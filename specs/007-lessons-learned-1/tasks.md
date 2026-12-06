---
description: "Implementation tasks for production model authoring improvements"
---

# Tasks: Production Model Authoring Improvements

**Input** [Specification](spec.md), [plan](plan.md), [research](research.md), [data model](data-model.md), [core contract](contracts/core.md), [CLI contract](contracts/cli.md), and [validation guide](quickstart.md)

**Format** Each checkbox has a sequential task ID. Story tasks have a US label. The optional P marker identifies tasks that can run concurrently once their listed prerequisites have been met.

**Validation** Extend the focused tests before implementing each story, as required by the constitution and plan. Run each new regression against the current behavior and record the failing case. Reuse the repository’s existing TypeScript, Vitest, CLI fixture, and build setup.

## Phase 1 — Setup

- [X] T001 Confirm Node.js 24+ and the Yarn 1 environment described in `package.json` and `specs/007-lessons-learned-1/quickstart.md`. Install from `yarn.lock` if dependencies are missing.

## Phase 2 — Foundation

- [X] T002 Run the baseline `npm run typecheck`, `npm test`, and `npm run build` from `package.json`. Check that declaration tests and the built CLI execute through `vitest.config.ts` and `tests/integration/cli-setup.ts`, and record any pre-existing failures for comparison.

## Phase 3 — User Story 1 · Publish Immutable Elements with Their Concrete Types (P1, MVP)

**Goal** Preserve the concrete class and visibility of authored model elements while enforcing readonly public data and freezing returned instances.

**Independent test** Create a node with protected or private members and pass it to a typed endpoint. Check declaration failures for writable public data and verify the constructed element stays frozen.

- [X] T003 [P] [US1] Add declaration regressions in `tests/type/define-element.test-d.ts` for the concrete result and typed endpoint assignability, constructor inference with optional and rest arguments, class-specific narrowing, getter-only public data, and rejection of writable, inherited writable, optional writable, and setter-backed non-callable public data.
- [X] T004 [P] [US1] Extend `tests/unit/define-element.test.ts` to exercise a created element’s encapsulated behavior through its original class and assert that adding or replacing top-level properties leaves its state intact. Preserve checks for the frozen factory and class-specific recognition.
- [X] T005 [US1] Update `src/core/element/define-element.ts` so `ElementDefinition<Args, T>` returns `T` and a separate constructor constraint checks the inferred class with `NoInfer<T>`. Apply the data-model rules “Public non-callable instance properties must be readonly. Inherited public properties count.” and “Construct first, then shallow-freeze the instance. The callable definition remains frozen.” Preserve class recognition, ordinary methods, error propagation, and constructor argument inference.
- [X] T006 [US1] Migrate authored test fields to readonly declarations and replace factory-result `Readonly<T>` expectations with concrete types in `tests/type/define-element.test-d.ts`, `tests/type/partition.test-d.ts`, `tests/unit/define-element.test.ts`, and `tests/unit/define-partition.test.ts`. Check call sites that use the factory for the same compatibility issue.
- [X] T007 [US1] Run the focused declarations and runtime tests in `tests/type/define-element.test-d.ts`, `tests/type/partition.test-d.ts`, `tests/unit/define-element.test.ts`, and `tests/unit/define-partition.test.ts`. Confirm that accepted classes keep their original visibility and rejected classes fail at the definition site.

## Phase 4 — User Story 2 · Diagnose and Avoid Partition Import Cycles (P1)

**Goal** Show an actionable source location for partition load failures and document an acyclic shared-vocabulary layout.

**Independent test** Load self-importing and parent-child cycles, then load a parent that consumes child elements through a separate vocabulary partition.

- [X] T008 [P] [US2] Add loader integration cases in `tests/integration/cli-loader.test.ts` for working and failing self-imports, and a failing parent-child cycle through a supporting file, and an aliased import that closes a cycle. Assert that the CLI reports the original error, source location, and selected candidate path in the existing error envelope. Cover a path exclusion, a helper-only cycle, and an unrelated load error.
- [X] T009 [P] [US2] Add an acyclic parent-view case in `tests/integration/cli-build.test.ts` with the upstream vocabulary fixture in `tests/integration/fixtures/cli/shared-vocabulary/`. Assert successful model loading and the parent view’s child membership and rendered output.
- [X] T010 [US2] Preserve runtime module loading in `src/cli/source/child.ts`. On failure, include the partition entry path, original message, and the first model source location if available.
- [X] T011 [P] [US2] Add the shared-vocabulary example to `README.md`. Show the parent importing child entries to build a view, both using the vocabulary-only partition’s entry, and same-partition imports using internal modules.
- [X] T012 [US2] Run `tests/integration/cli-loader.test.ts`, `tests/integration/microservice-environment.test.ts`, and `tests/integration/cli-package.test.ts` against the built CLI. Check readable load diagnostics and successful loading of the documented partition layout.

## Phase 5 — User Story 3 · Recognize Graph Elements by Kind (P2)

**Goal** Provide public guards for filtering nodes and edges by class identity.

**Independent test** Filter a mixed selection of base instances, subclasses, plain lookalikes, and unrelated values. Verify runtime discrimination and inferred result types.

- [X] T013 [P] [US3] Extend `tests/unit/public-surface.test.ts` and `tests/type/declarations.test-d.ts` to cover the package exports, runtime recognition, false results for unrelated values, and node and edge narrowing in a mixed selection.
- [X] T014 [US3] Add `isNode(value: unknown): value is Node` and `isEdge(value: unknown): value is Edge` in `src/core/element/graph-element.ts`, export them from `src/core/index.ts`, and reuse them in `src/cli/source/graph-element.ts`. Preserve the same-package diagnostic.
- [X] T015 [US3] Run `tests/unit/public-surface.test.ts`, `tests/type/declarations.test-d.ts`, and `tests/integration/cli-elements.test.ts` to verify package recognition and existing CLI classification.

## Phase 6 — User Story 4 · Find Containers Across Multiple Relationships (P2)

**Goal** Traverse a filtered graph over multiple hops when requested.

**Independent test** Compare default and transitive results in a multi-level container graph with converging paths, cycles, and an excluded relationship.

- [X] T016 [P] [US4] Extend `tests/unit/connected-nodes.test.ts` for three-level containment, all directions, filtering, empty starts, absent endpoints, cycles, self-loops, multiple starts, duplicate authored IDs, deterministic discovery order, and three-argument one-hop behavior.
- [X] T017 [US4] Add optional `{ transitive?: boolean }` to `src/core/query/connected-nodes.ts`. Apply the data-model rules “Existing edge predicate, applied before resolving an opposite endpoint”, “Outgoing, incoming, or both”, “Optional. When true, use an iterative queue and identify visited nodes by reference.” and “Readonly set in first-discovery order. Transitive results exclude every start.” Preserve the three-argument and explicit-false one-hop contracts.
- [X] T018 [US4] Run `tests/unit/connected-nodes.test.ts` and `tests/integration/microservice-environment.test.ts`. Verify transitive order, seed exclusion, and unchanged diagram selections built with one-hop queries.

## Phase 7 — User Story 5 · Render Diagrams on Demand (P2)

**Goal** Require renderer callbacks for all diagrams and invoke them after model loading, for selected partitions in both build modes.

**Independent test** Build a deferred diagram that uses a relationship registered late in source loading, then run inspections and a dry run with the same model. Verify failure context and zero writes for a rejected render.

- [X] T019 [P] [US5] Add declaration checks for callable notation and direct-string rejection in `tests/type/partition-notation.test-d.ts`. Extend `tests/unit/define-partition.test.ts` for frozen publication records, readonly selection snapshots, retained callback identity, direct-string rejection, and zero evaluation at publication.
- [X] T020 [P] [US5] Extend `tests/unit/cli-build.test.ts` and `tests/unit/cli-select.test.ts` for accepted callbacks, rejection of direct strings and other invalid notation, metadata-only dry-run plans, string content in real plans, mode mismatch rejection, and context for a failed or non-string render.
- [X] T021 [P] [US5] Extend `tests/integration/cli-build.test.ts` and `tests/integration/fixtures/cli/build/root.partition.ts` with a deferred diagram and a late-loading relationship. Exercise inventory, element listing, trace, dry run, and path-filtered builds. Verify that dry runs validate selected callbacks without writing artifacts and that inspections and filtered builds skip excluded callbacks. Assert exact fixed-text and graph-dependent renderer outputs and zero writes when a later selected renderer throws or returns a non-string value.
- [X] T022 [US5] Update `src/core/partition/define-partition.ts` to require `inNotation: () => string`, reject non-callable notation at publication with the partition ID and diagram key, and retain the frozen publication structure. Apply the data-model constraints “Readonly snapshot of the authored element selection”, “Required synchronous zero-argument renderer returning text, retained by reference”, and “Existing declared filename extension.”
- [X] T023 [US5] Migrate existing diagram producers and consumers to callbacks in `tests/type/partition.test-d.ts`, `tests/unit/define-partition.test.ts`, `tests/integration/cli-build.test.ts`, `tests/integration/cli-package.test.ts`, and `tests/integration/microservice-environment.test.ts`. Check all `inNotation` usages in `tests/` and `README.md`. Move rendering expressions inside callbacks, call renderers only when text is needed, and retain direct strings in rejection cases.
- [X] T024 [US5] Update `src/cli/source/select.ts` to require callable notation during partition validation and reject direct strings with the source path and diagram key without invoking callbacks. Keep inventory, selection, and trace consumers reading their existing metadata or membership.
- [X] T025 [US5] Update `src/cli/commands/build/result.ts`, `src/cli/commands/build/plan.ts`, and `src/cli/commands/build/run-source.ts` to produce mode-specific plans after source loading and selection. Retain “Partition source path, diagram key, relative output path” and apply “Validated string in a real build plan, omitted from a dry-run plan.” Render each selected callback once in partition/key order in both modes, preserve exact returned text in real mode, including empty strings, and fail on throws or non-string output with partition path, ID, diagram group, and export key before sending a write plan.
- [X] T026 [US5] Update `src/cli/commands/build/response.ts`, `src/cli/commands/build/run.ts`, and `src/cli/commands/build/write.ts` to validate the response mode against the invocation and write only validated real plans. Preserve destination preflight, dry-run summaries, existing partition selectors, CLI output envelopes, and partial summaries for filesystem write failures. Run the deferred notation checks in `specs/007-lessons-learned-1/quickstart.md`.

## Phase 8 — Polish and cross-cutting validation

- [X] T027 Update the core usage and build sections of `README.md` for concrete factory results, readonly authored data and callable fields, public graph guards, opt-in traversal, callable-only notation, and the distinction between published selection and live adjacency. Review examples against `specs/007-lessons-learned-1/contracts/core.md` and `specs/007-lessons-learned-1/contracts/cli.md`.
- [X] T028 Run `npm run typecheck`, `npm test`, and `npm run build` from `package.json` and follow `specs/007-lessons-learned-1/quickstart.md`. Record focused and full results, check the emitted declarations and built CLI, compare repeated diagram builds, and review the constitution’s immutability, package ownership, and reproducibility requirements.

## Dependencies and execution order

- Setup → baseline → all five story phases. Each story can be demonstrated independently using the existing entry points. Final documentation and full validation follow all stories.
- Within a story, write and run its regression tests before the corresponding implementation. Finish implementation and fixture migrations before running the story’s passing checks.
- Coordinate shared files. US1 T006 and US5 T019 both touch `tests/unit/define-partition.test.ts`. US2 T011 and final documentation T027 both edit `README.md`. Run build-producing verification commands sequentially because they share `dist/`.

## Parallel examples

| Story | Independent work after the baseline |
| --- | --- |
| US1 | Draft the declaration regressions in T003 alongside the runtime regressions in T004. |
| US2 | Draft cycle tests in T008 and the acyclic vocabulary fixture coverage in T009 while preparing the README example in T011. |
| US3 | Draft the public guard tests in T013 alongside the US4 traversal tests in T016. |
| US4 | Draft T016 alongside US2’s loader tests in T008. |
| US5 | Draft the publication, CLI unit, and integration checks in T019–T021 in separate files. Coordinate T019 with US1’s fixture migration. |

## Implementation strategy

### MVP first

Complete setup, the baseline, and US1. Demonstrate that a frozen element with encapsulated members remains usable as its original class and that a writable public data declaration is rejected.

### Incremental delivery

Complete the other P1 story next, then graph recognition, transitive traversal, and deferred diagrams. Each story has a focused acceptance check. The final pass verifies the five stories together through the public package and built CLI.

## Validation evidence

- The unchanged baseline passed typecheck, 243 tests, and build.
- The factory declaration regression reproduced the protected member type loss and acceptance of writable fields. The loader integration regressions reproduced the missing cycle diagnostics. The graph declaration tests reported missing guards and the fourth traversal argument. The diagram declaration regression reproduced rejection of callbacks and acceptance of direct text.
- The focused factory, loader, guards, and traversal run passed 64 tests. The full suite passed 260 tests across 41 files, including the built package, repeated CLI builds, publication and inspection, skipped renders, and failures before artifact writes.
- Final validation passed typecheck, 260 tests with V8 coverage, build, and the diff check. The built CLI subprocess scenarios verify loader behavior through the executable. Vitest’s source coverage excludes those subprocesses.
