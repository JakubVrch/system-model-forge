import { definePartition } from 'governed-model-core';
import { partition as child } from './child/child.partition.ts';
import { partition as types } from './vocabulary/types.partition.ts';

const data = new Set([...child.elements.members].filter(types.metamodel.member.is));

export const partition = definePartition({
  id: 'parent',
  name: 'Parent',
  diagrams: {
    view: { data, inNotation: () => [...data].map(node => node.name).join(''), fileExtension: '.mmd' },
  },
});
