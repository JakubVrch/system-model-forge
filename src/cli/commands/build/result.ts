import type { BUILD_COMMAND } from '@cli/arguments/options';
import type { PartitionIdentity } from '@cli/source/model';

export type BuildArtifact = {
  partitionPath: string;
  diagramKey: string;
  path: string;
};

export type RenderedArtifact = BuildArtifact & { text: string };

export type PlannedPartition<Artifact extends BuildArtifact> = PartitionIdentity & { artifacts: Artifact[] };
export type BuildPlan =
  | { dryRun: true; partitions: PlannedPartition<BuildArtifact>[] }
  | { dryRun: false; partitions: PlannedPartition<RenderedArtifact>[] };

type ProcessedPartition = PartitionIdentity & { diagrams: string[] };

export type BuildSummary = {
  dryRun: boolean;
  partitions: ProcessedPartition[];
  exportedFiles: number;
  plannedFiles?: number;
  artifacts?: BuildArtifact[];
};

export type BuildResult = { command: typeof BUILD_COMMAND; data: BuildSummary };

export type BuildSourceResult = { kind: typeof BUILD_COMMAND; plan: BuildPlan };
