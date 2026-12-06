import { partition, type ServiceNode, type EventFlow } from '../integration/fixtures/microservice-environment/services/services.partition.ts';
const { service, eventFlow } = partition.metamodel;
import { expectTypeOf, it } from 'vitest';
import { defineElement, Node, Edge, type ElementDefinition, type GraphElement } from '@core';

it('preserves argument tuples, domain parameters, concrete readonly results, and predicate narrowing', () => {
  class Custom extends Node {
    public constructor(public readonly id: string, public readonly count = 1, ...labels: string[]) { super(id, 'Custom'); this.labels = labels; }
    public readonly labels: string[];
    protected readonly macro = 'custom';
    private readonly multiplicity = 1;
    public get description(): string { return this.macro.repeat(this.multiplicity); }
  }
  const custom = defineElement(Custom);
  expectTypeOf(custom).toEqualTypeOf<ElementDefinition<[id: string, count?: number, ...labels: string[]], Custom>>();
  const value = custom('id', 2, 'a', 'b');
  expectTypeOf(value).toEqualTypeOf<Custom>();
  const edge = new Edge<Custom>(value, undefined, 'edge', 'Edge');
  expectTypeOf(edge.from).toEqualTypeOf<Custom | undefined>();
  custom('id');
  // @ts-expect-error required domain argument
  custom();
  // @ts-expect-error wrong domain argument type
  custom('id', 'count');
  // @ts-expect-error result properties are readonly
  value.id = 'changed';
  // @ts-expect-error definition guard cannot be replaced
  custom.is = () => true;
  // @ts-expect-error definitions are callable, not constructors
  new custom('id');
  // @ts-expect-error requires a ModelElement constructor
  defineElement(class Unrelated {});
  const values: unknown[] = [value, new Edge(undefined, undefined, 'relationship', 'Relationship'), null];
  expectTypeOf(values.filter(custom.is)).toEqualTypeOf<Custom[]>();
});

it('exports metamodel definitions and type-only classes with domain-specific signatures', () => {
  const from = service('orders', 'Orders');
  expectTypeOf(from).toEqualTypeOf<ServiceNode>();
  const elements: GraphElement[] = [from];
  expectTypeOf(elements.filter(service.is)).toEqualTypeOf<ServiceNode[]>();
  expectTypeOf<ReturnType<typeof eventFlow>>().toEqualTypeOf<EventFlow>();
  // @ts-expect-error implementation constructor is a type-only export
  new ServiceNode('id', 'name');
  // @ts-expect-error implementation constructor is a type-only export
  new EventFlow(from, from, 'publish');
  // @ts-expect-error domain eventFlow kind is required
  eventFlow(from, from);
  // @ts-expect-error invalid domain eventFlow kind
  eventFlow(from, from, 'event-flow', 'Event Flow', 'unknown');
});

it('requires names on base element definitions', () => {
  const node = defineElement(Node);
  const edge = defineElement(Edge);
  expectTypeOf(node).parameter(1).toEqualTypeOf<string>();
  expectTypeOf(edge).parameter(3).toEqualTypeOf<string>();
});

it('rejects writable public data, including inherited fields and setters', () => {
  class Mutable extends Node {
    public count = 1;
  }
  class Inherited extends Mutable {}
  class Optional extends Node {
    public count?: number;
  }
  class Setter extends Node {
    public get count(): number { return 1; }
    public set count(_value: number | string) {}
  }
  // @ts-expect-error writable field
  defineElement(Mutable);
  // @ts-expect-error inherited writable field
  defineElement(Inherited);
  // @ts-expect-error writable optional field
  defineElement(Optional);
  // @ts-expect-error writable setter
  defineElement(Setter);
});
