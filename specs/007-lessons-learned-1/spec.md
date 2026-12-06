# Feature Specification: Production Model Authoring Improvements

**Feature**: `007-lessons-learned-1`

**Created**: 2026-12-05

**Status**: Draft

**Input**: Resolve the authoring and tooling issues observed while implementing a production model with the core library. Source feedback is recorded in [production implementation notes](notes.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Publish Immutable Elements with Their Concrete Types (Priority: P1)

A metamodel author creates an element whose class encapsulates details such as macro and multiplicity. A model consumer can use the created element wherever that concrete class is expected while those details retain their original visibility.

**Why this priority**: Authors currently have to expose internal state to make factory-created values usable with their own model types.

**Independent Test**: Define a model element with protected state and read-only public data, then create and use it in a workflow that expects the concrete class.

**Acceptance Scenarios**:

1. **Given** a class with protected or private members and read-only public data, **when** an author defines and creates an element, **then** the result is usable as the original concrete class, its member visibility is preserved, and constructor arguments and class recognition work as declared.
2. **Given** a class with writable non-callable public instance data, including an inherited writable field, **when** an author declares an element definition, **then** the declaration fails during authoring checks.
3. **Given** a successfully created element, **when** a consumer attempts to replace or add top-level properties at runtime, **then** its state remains unchanged.

### User Story 2 - Diagnose and Avoid Partition Import Cycles (Priority: P1)

A model author can locate a partition load error and use the documented layout to share vocabulary safely between a parent and its children.

**Why this priority**: Circular imports can prevent the model from loading, and authors need enough context to correct the dependency.

**Independent Test**: Load fixtures with working and failing self-imports and an initialization failure through a parent-child cycle. Then load the documented shared-vocabulary layout.

**Acceptance Scenarios**:

1. **Given** a model source fails during initialization, **when** the CLI reports the load failure, **then** the diagnostic reports the candidate partition, the original error, and the failing source location when available. Imports that initialize successfully are accepted.
2. **Given** a parent with views over child elements and children that need shared vocabulary, **when** an author follows the documented acyclic layout, **then** the model loads successfully and the views use the children's elements as intended.

### User Story 3 - Recognize Graph Elements by Kind (Priority: P2)

A model consumer can select nodes or edges from a mixed collection using the core library's public recognition helpers.

**Why this priority**: Consumers currently maintain their own checks to narrow mixed selections.

**Independent Test**: Filter a collection containing custom node and edge subclasses alongside unrelated values and use the filtered results as their respective graph types.

**Acceptance Scenarios**:

1. **Given** base and custom model node and edge instances, **when** a consumer calls the public node and edge guards, **then** each guard identifies its kind and narrows accepted values to the corresponding graph type.
2. **Given** null, an unrelated value, or a plain object resembling a model element, **when** either guard checks it, **then** it returns false.

### User Story 4 - Find Containers Across Multiple Relationships (Priority: P2)

A model author follows selected relationships across multiple levels to find all reachable containers.

**Why this priority**: Models with nested containers currently require each author to write and maintain a recursive traversal.

**Independent Test**: Traverse a model with three container levels, converging paths, and an unrelated relationship.

**Acceptance Scenarios**:

1. **Given** starts, a relationship filter, and a direction, **when** the author requests all reachable nodes, **then** the result contains each reached node once by identity across matching paths and omits the starts and nodes reached solely through excluded edges.
2. **Given** a cycle, self-loop, absent endpoint, or empty start selection, **when** traversal runs, **then** it terminates and returns the valid reached nodes with no duplicates.
3. **Given** an existing one-hop query, **when** it runs on the same model, **then** it returns its existing one-hop selection.

### User Story 5 - Render Diagrams on Demand (Priority: P2)

A model author publishes a diagram whose notation depends on relationships registered during model loading. Reviewers can inspect its metadata and selection without rendering it.

**Why this priority**: Deferred rendering avoids unnecessary work during inspection and allows rendered views to reflect relationships available after loading.

**Independent Test**: Publish a diagram whose renderer reads a relationship added late in model loading. Inspect the partition, preview a build, and run a real build. Also attempt to publish a diagram that supplies a direct string.

**Acceptance Scenarios**:

1. **Given** a deferred diagram, **when** a user lists elements, inventories partitions, traces an element, or builds a different partition, **then** the deferred notation is never evaluated.
2. **Given** a selected deferred diagram, **when** a real build renders it after model loading, **then** the output includes the relationships made available during loading and preserves the exact rendered text and declared extension.
3. **Given** a renderer that returns fixed text, including an empty string, **when** it is built, **then** the artifact preserves the returned text, target path, and declared extension.
4. **Given** a selected renderer that fails or yields a non-text value, **when** it is built or validated in a dry run, **then** the command reports the partition and diagram key, exits unsuccessfully, and writes no diagram artifacts for that build.
5. **Given** a diagram declaration that supplies a direct string, **when** the declaration is checked or loaded, **then** it is rejected and the author is told that a renderer is required.

### Edge Cases

- A read-only inherited field or getter remains usable through the original class type. A non-callable public property with a setter counts as writable.
- An unrelated cycle outside the selected source paths does not block a command that does not load it.
- Distinct reachable nodes with the same author-assigned ID remain distinct. A cycle that returns to a start does not add that start to the transitive results.
- Empty rendered text produces an empty artifact. A renderer failure after another diagram has rendered still prevents all writes in that run.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Element definitions MUST preserve the complete concrete class type of created elements, declared argument checking, member visibility, and class-specific recognition. See Story 1, scenario 1.
- **FR-002**: Element declarations MUST reject writable non-callable public instance properties before execution, including inherited writable properties and non-callable public setters. Created instances MUST continue to block top-level runtime mutation. See Story 1, scenarios 2–3.
- **FR-003**: Model-loading commands MUST report the candidate entry path and original load error and include the model source file, line, and column when available. Imports that initialize successfully MUST remain valid. Path-filtered commands MUST retain their existing handling of unrelated, unloaded entries. See Story 2 and Edge Cases.
- **FR-004**: The authoring guide MUST explain entry-only inter-partition imports, avoiding imports through one's own entry, and how to place shared vocabulary in a dependency that does not depend on the partitions that consume it. It MUST demonstrate a parent that builds views over child elements. See Story 2, scenario 2.
- **FR-005**: The core library MUST expose public node and edge guards that recognize instances and subclasses, narrow each graph type, and reject unrelated values. See Story 3.
- **FR-006**: The core library MUST support transitive traversal from a selection of start nodes with a relationship filter and outgoing, incoming, or bidirectional navigation. It MUST return a read-only selection of reached nodes, deduplicate by identity, exclude starts, and terminate safely on cycles and missing endpoints. Existing one-hop selection semantics MUST be preserved. See Story 4.
- **FR-007**: Every published diagram MUST supply a synchronous renderer that returns text. Declaration and load validation MUST reject direct strings. Publication, metadata and selection commands and builds that exclude the partition MUST leave its renderer unevaluated. Selection, extension, and publication rules still apply. See Story 5, scenarios 1 and 5.
- **FR-008**: Both a real build and a dry run MUST evaluate and validate each selected renderer after model loading. A real build preserves exact text, target path, and declared extension. A dry run reports planned paths without writing artifacts. A failed or invalid render MUST identify the partition and diagram key and fail before writing artifacts. See Story 5, scenarios 2–4.

### Key Entities

- **Element definition** — Construction and recognition contract for a concrete model element class.
- **Partition** — A discoverable model unit with an identity, name, entry, and public contributions.
- **Partition dependency** — A directed import relationship between source files involved in loading partitions and shared vocabulary.
- **Graph selection** — A read-only collection of model references used to identify starts, reached nodes, or diagram membership.
- **Published diagram** — A named selection of model elements with a declared extension and an on-demand text renderer.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An author can construct and pass 100% of the representative node and edge classes with encapsulated members through workflows expecting their concrete types without changing any member visibility. All writable-field fixtures fail at declaration time, and all runtime mutation attempts leave the created instances unchanged.
- **SC-002**: Failing self-import and parent-child cycle fixtures report the original error and authored source line. A self-import that initializes successfully loads normally. The corrected shared-vocabulary fixture loads successfully and builds its parent view.
- **SC-003**: The reference multi-level container query reaches the expected nodes at all three levels with zero duplicates and no caller-written recursion. Public guards classify every value in the mixed-reference fixture correctly.
- **SC-004**: Across the inspection and unselected-build fixtures there are zero deferred renders. Selected successful builds reproduce the expected text and extensions exactly, all direct-string declarations are rejected, and a renderer failure results in zero artifact writes.

## Assumptions

- The five changes address feedback from the existing core and CLI. Partition scaffolding, conformance checking, and whole-repository dependency analysis are outside this feature.
- Partition dependencies remain explicit. The runtime controls module initialization and the CLI reports its failures. The documented layout places reusable vocabulary upstream of its consumers, which may be a dedicated vocabulary partition when a parent also depends on its children.
- Authors declare callable fields readonly. The authoring check permits normal methods, and the runtime freeze protects callable fields stored on an instance. Runtime immutability retains the existing shallow guarantee. Controlled adjacency changes and protection of partition publication structures follow the current graph and publication contracts.
- Transitive traversal is opt-in. The starting selection supplies the traversal roots.
- The CLI generates diagram text during builds and dry runs. Existing diagram authors migrate fixed text to renderers. Identical source inputs are expected to produce identical output, consistent with the existing reproducible build contract.
