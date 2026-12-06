import { defineElement, definePartition, Node } from 'governed-model-core';

export const partition = definePartition({
  id: 'types',
  name: 'Vocabulary',
  metamodel: { member: defineElement(Node) },
});
