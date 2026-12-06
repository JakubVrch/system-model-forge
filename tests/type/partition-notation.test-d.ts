import { expectTypeOf, it } from 'vitest';
import { definePartition, readonlySet } from '@core';

it('requires a synchronous zero-argument renderer for every diagram', () => {
  const view = definePartition({
    id: 'view', name: 'View',
    diagrams: { overview: { data: readonlySet(), inNotation: () => 'text', fileExtension: '.mmd' } },
  });
  expectTypeOf(view.diagrams.overview.inNotation).toEqualTypeOf<() => string>();

  // @ts-expect-error a direct string is not a renderer
  definePartition({ id: 'bad', name: 'Bad', diagrams: { item: { data: readonlySet(), inNotation: 'text', fileExtension: '.mmd' } } });
});
