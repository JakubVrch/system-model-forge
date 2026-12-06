# Implementation Plan: Production Model Authoring Improvements

**Feature** `007-lessons-learned-1` · **Working branch** `main` · **Date** 2026-12-05

**Input** [Production implementation notes](notes.md) and [feature specification](spec.md)

## Summary

Return the concrete instance type from `defineElement`, require readonly public data properties in authored definitions, and retain the runtime freeze. Export the graph-kind guards currently needed by model consumers and add opt-in transitive traversal for container queries. Require a lazy callback for every diagram and invoke selected callbacks in the source process during builds and dry runs. Report original partition load errors and available authored source locations and document how to place vocabulary shared by a parent and its children. The scope covers the five production issues and uses existing CLI commands and selectors.

## Technical Context

| Area | Context |
| --- | --- |
| Language and tools | TypeScript 5.9.3 installed (package range `^5.8.3`), Node.js 24+ |
| Dependencies | Existing `tsx` source loader, Node module hooks, Vitest 3, and Yarn 1 lockfile |
| Storage | Version-controlled model source and generated text artifacts on disk |
| Project type | ESM library with bundled CLI and an isolated source process |
| Performance | Traverse each reached node once. Skip deferred callbacks for inspections. Observe only dependencies resolved during model loading. |
| Compatibility | Keep constructor inference, class-specific guards, the single-hop query default, diagram artifact contents and paths, partition selection, and CLI output envelopes. Migrate direct-string diagram declarations to renderer callbacks. Require non-callable public field declarations to be readonly for classes passed to `defineElement`. |
| Scope | Element authoring, graph queries, diagram contracts, existing commands, and partition authoring documentation |

## Constitution Check

| Principle | Before design | After design |
| --- | --- | --- |
| Model-as-Source | Production feedback concerns authored model code. | Version-controlled source remains authoritative. Deferred notation is generated output. |
| Graph-First Architecture | Nested container queries follow model edges. | Transitive traversal uses existing adjacency and reference identity. |
| Composable, Package-Bounded Design | Vocabulary is explicitly imported and each CLI command owns its behavior. | Source loading owns load diagnostics. The build command owns rendering and its IPC result. The README shows vocabulary ownership and import direction. |
| Immutability of Shared Exports | Created elements and published selections are already protected. | The readonly declaration constraint and runtime freeze preserve top-level protection. Published diagram data remains a readonly snapshot. |
| Deterministic, Validateable Builds | Builds produce deterministic text and paths. | Selected diagram callbacks run once in build order, and all rendering succeeds before output writes. |
| Host-Language First | Model declarations and dependencies use TypeScript and Node. | Native TypeScript types and the existing runtime loader handle authoring and resolution. |

Development follows the constitution’s test-first workflow. Extend focused declaration and runtime tests before implementing each contract. Confirm the full checks in the [quickstart](quickstart.md) after the focused regressions pass.

## Project Structure

### Documentation

```text
specs/007-lessons-learned-1/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── core.md
    └── cli.md
```

### Source Code

```text
src/
├── core/
│   ├── element/
│   ├── query/connected-nodes.ts
│   ├── partition/define-partition.ts
│   └── index.ts
└── cli/
    ├── source/
    └── commands/build/
tests/
├── type/
├── unit/
└── integration/
README.md
```

Put public element and traversal behavior in the existing core modules. Keep source location diagnostics in the shared source loader, retain CLI error transport, and keep diagram planning and rendering in the build command.

## Design Sequence

1. Update element declarations and graph guards, preserving the existing runtime factory behavior. Cover the production use case with protected members and an endpoint or helper typed as the concrete class.
2. Add opt-in transitive traversal to `connectedNodes`, reusing the existing adjacency rules. Cover the existing three-argument call and a nested containment example.
3. Require callable notation in the partition diagram type and source validation, migrate existing declarations and consumers, and extend the build source result. Verify that late adjacency is available to rendering and that inspection skips callbacks and dry runs validate renderer output without writing.
4. Add source locations to partition load diagnostics. Update the README with the shared vocabulary layout, and cover successful cyclic imports, failing initialization, and a healthy path-selected entry in CLI integration tests.
5. Run the existing declaration, test, and build checks. Review the documented compatibility changes and compare diagram contents and CLI output with the established contracts.

See [research](research.md) for design decisions, [data model](data-model.md) for retained state and ownership, and [core](contracts/core.md) and [CLI](contracts/cli.md) for observable behavior.
