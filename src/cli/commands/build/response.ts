import { BUILD_COMMAND } from '@cli/arguments/options';
import type { BuildSourceResult } from '@cli/commands/build/result';
import { hasStrings, isPartitionIdentity, isRecord } from '@cli/source/ipc';

function isPlannedPartition(value: unknown, dryRun: boolean): boolean {
  return isPartitionIdentity(value) && Array.isArray(value.artifacts) && value.artifacts.every(artifact =>
    isRecord(artifact) && hasStrings(artifact, ['partitionPath', 'diagramKey', 'path'])
    && artifact.partitionPath === value.path
    && (dryRun ? !Object.hasOwn(artifact, 'text') : typeof artifact.text === 'string'));
}

export function isBuildResponse(value: unknown, dryRun: boolean): value is BuildSourceResult {
  return isRecord(value) && value.kind === BUILD_COMMAND
    && isRecord(value.plan) && value.plan.dryRun === dryRun
    && Array.isArray(value.plan.partitions)
    && value.plan.partitions.every(partition => isPlannedPartition(partition, dryRun));
}
