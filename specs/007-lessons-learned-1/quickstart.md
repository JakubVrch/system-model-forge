# Validate Production Model Authoring Improvements

Use Node.js 24+ and the repository lockfile. Run from the repository root after implementation.

```bash
node --version
yarn install --frozen-lockfile
npm run typecheck
npm run build
```

## Element and graph contracts

```bash
npm test -- tests/type/define-element.test-d.ts tests/type/partition.test-d.ts tests/unit/define-element.test.ts tests/unit/public-surface.test.ts tests/unit/connected-nodes.test.ts
```

Expect concrete class compatibility for elements with encapsulated state, declaration errors for writable public data, and the same runtime freeze. Verify base and subclass recognition, then compare the existing one-hop query and the transitive form on a nested containment graph. Include converging paths, cycles, self-loops, absent endpoints, and repeated authored IDs. See the [core contract](contracts/core.md).

## Deferred diagrams

```bash
npm test -- tests/type/partition-notation.test-d.ts tests/unit/define-partition.test.ts tests/unit/cli-select.test.ts tests/unit/cli-build.test.ts tests/integration/cli-build.test.ts tests/integration/cli-partition-info.test.ts tests/integration/cli-elements.test.ts tests/integration/cli-trace.test.ts
```

Expect the CLI tests to demonstrate deferred output from a relationship added during candidate loading, exact output from fixed-text and graph-dependent renderers, and zero callback invocations during inspection or a build of another partition. Verify that direct strings fail declaration and load validation. Exercise a throwing renderer and an invalid result after a successful render. Both a real build and a dry run must report the affected partition and key and leave the destination untouched on failure. See the [CLI contract](contracts/cli.md).

## Import cycles and shared vocabulary

```bash
npm test -- tests/integration/cli-loader.test.ts tests/integration/cli-build.test.ts tests/integration/microservice-environment.test.ts tests/integration/cli-package.test.ts
```

Expect successful loading of a safe self-import and the original initialization error and source location for failing self-import and parent-child cycles, including a failure in a supporting module. Confirm the same environment resolves aliased imports, a healthy path-selected entry skips an unrelated cycle, and an unrelated loading error keeps its original diagnostic. Validate the documented vocabulary layout by successfully loading a parent that builds views over child-published elements.

## Full validation

```bash
npm run typecheck
npm test
npm run build
```

Record the failing test evidence before each change and the passing focused and full checks after implementation. Compare repeated diagram builds from identical sources and check that declaration output and the built CLI behave through their public entry points.
