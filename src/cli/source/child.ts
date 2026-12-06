import { realpath } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Command, Invocation } from '@cli/arguments/options';
import { contained } from '@cli/filesystem/paths';
import { selectCandidates, validatePartition } from '@cli/source/select';
import { CHILD_ERROR_KIND, type ChildRequest, type ChildResponse, type ChildResult } from '@cli/source/result';
import { CliError, failure } from '@cli/errors';
import type { Entry, LoadedCandidate } from '@cli/source/model';

function sourceLocation(error: unknown, root: string): string | undefined {
  if (!(error instanceof Error)) return undefined;
  const loader = fileURLToPath(import.meta.url);
  for (const frame of error.stack?.split('\n') ?? []) {
    const location = frame.trim().match(/^at (?:.*? \()?((?:file:\/\/|\/|[A-Za-z]:[\\/]).+):(\d+):(\d+)\)?$/);
    if (!location) continue;
    const [, source, line, column] = location;
    let file: string;
    try {
      file = source!.startsWith('file:') ? fileURLToPath(source!) : source!;
    } catch {
      continue;
    }
    if (file === loader || !contained(root, file) || file.split(sep).includes('node_modules')) continue;
    return `${relative(root, file).split(sep).join('/')}:${line}:${column}`;
  }
  return undefined;
}

async function loadCandidates(root: string, entries: Entry[]): Promise<LoadedCandidate[]> {
  const loaded: LoadedCandidate[] = [];
  for (const entry of entries) {
    const url = pathToFileURL(entry.absolutePath).href;
    let partition: unknown;
    try {
      const source = await import(url);
      partition = source.partition;
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      const location = sourceLocation(error, root);
      throw new CliError(
        `${entry.path}: Cannot load partition: ${detail}${location ? ` (${location})` : ''}`,
        { path: entry.path },
      );
    }
    validatePartition(partition, entry.path);
    loaded.push({ entry, partition });
  }
  return loaded;
}

function isInvocationFor<Kind extends Command>(
  invocation: Invocation, command: Kind,
): invocation is Invocation & { command: Kind } {
  return invocation.command === command;
}

export function runSourceCommand<Kind extends Command>(
  entrypoint: string,
  command: Kind,
  run: (
    invocation: Invocation & { command: Kind },
    selected: LoadedCandidate[],
    loaded: LoadedCandidate[],
  ) => Extract<ChildResult, { kind: Kind }>,
): void {
  if (!process.send || !process.argv[1] || pathToFileURL(resolve(process.argv[1])).href !== entrypoint) return;

  process.once('message', async (request: ChildRequest) => {
    let response: ChildResponse;
    try {
      const { invocation, entries } = request;
      if (!isInvocationFor(invocation, command)) {
        throw new CliError('Source child received a request for the wrong command');
      }
      const loaded = await loadCandidates(await realpath(invocation.root), entries);
      const selected = selectCandidates(loaded, invocation.ids, invocation.names);
      response = run(invocation, selected, loaded);
    } catch (error) {
      response = { kind: CHILD_ERROR_KIND, error: failure(error) };
    }
    process.send?.(response);
  });
}
