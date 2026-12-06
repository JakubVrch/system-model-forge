# CLI Contract

## Build and inspection

- `build` keeps its existing partition selectors and exports all published diagrams of each selected partition. Partition inventory, element listing, and trace continue to inspect diagram metadata or membership as applicable.
- Source validation requires a callable `inNotation`. A direct string is rejected with the partition source path and diagram key.
- After candidate loading and selection, the build source command validates artifact names and renders each selected diagram once in deterministic partition-path and diagram-key order. The returned text is written verbatim, including an empty string.
- `build --dry-run` invokes and validates the same selected renderers and reports planned paths without writing artifacts. A partition excluded from a build has no callbacks evaluated by the CLI. Inspection commands never evaluate callbacks.
- Only a fully rendered real build plan is passed to the writer. Real plans carry string artifact content. Dry-run plans carry only artifact metadata. The parent validates the plan mode against the invocation and runs the existing destination preflight before writing.
- A thrown callback or a non-string result fails the command before any artifacts are written. Error context includes the partition source path, partition ID, diagram export group, and export key. The parent preserves existing output modes and exit status. Later filesystem write failures retain existing partial-build reporting.

## Partition load diagnostics

- Node and the configured TypeScript loader resolve and evaluate imports. Successfully initialized circular imports are accepted.
- On a load failure, report the candidate partition path and the original runtime message as a CLI error. Include a model-root-relative source file, line, and column when an authored stack frame is available.
- Path selectors still avoid loading unrelated entries. A model load failure prevents build writes.

## Authoring documentation

Show a parent consuming child exports for its views, with parent and children using the entry of a separate vocabulary partition. Show that imports within a partition use internal modules directly so they do not go back through their own entry.
