import { definePartition } from 'governed-model-core';
import { partition as types } from '../vocabulary/types.partition.ts';

export const partition = definePartition({
  id: 'child',
  name: 'Child',
  elements: { members: new Set([types.metamodel.member('child', 'Child')]) },
});
