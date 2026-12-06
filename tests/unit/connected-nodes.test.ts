import { describe, expect, it } from 'vitest';

import { Node, Edge, connectedNodes } from '@core';

class EventEdge extends Edge {}

describe('connectedNodes', () => {
  it('follows outgoing edges to their targets', () => {
    const orders = new Node('node', 'Node');
    const payments = new Node('node', 'Node');
    const customer = new Node('node', 'Node');
    new Edge(orders, payments, 'relationship', 'Relationship');
    new Edge(customer, orders, 'relationship', 'Relationship');

    const result = connectedNodes(new Set([orders]), () => true, 'outgoing');

    expect(result.size).toBe(1);
    expect([...result][0]).toBe(payments);
  });

  it('follows incoming edges to their sources', () => {
    const orders = new Node('node', 'Node');
    const payments = new Node('node', 'Node');
    const customer = new Node('node', 'Node');
    new Edge(orders, payments, 'relationship', 'Relationship');
    new Edge(customer, orders, 'relationship', 'Relationship');

    const result = connectedNodes(new Set([orders]), () => true, 'incoming');

    expect(result.size).toBe(1);
    expect([...result][0]).toBe(customer);
  });

  it('follows both directions in edge creation order and visits a self-loop once', () => {
    const orders = new Node('node', 'Node');
    const customer = new Node('node', 'Node');
    const payments = new Node('node', 'Node');
    new Edge(customer, orders, 'relationship', 'Relationship');
    new Edge(orders, payments, 'relationship', 'Relationship');
    new Edge(orders, orders, 'relationship', 'Relationship');

    const result = [...connectedNodes(new Set([orders]), () => true, 'both')];

    expect(result).toHaveLength(3);
    expect(result[0]).toBe(customer);
    expect(result[1]).toBe(payments);
    expect(result[2]).toBe(orders);
  });

  it('follows only edges accepted by the filter', () => {
    const orders = new Node('node', 'Node');
    const events = new Node('node', 'Node');
    const database = new Node('node', 'Node');
    new EventEdge(orders, events, 'event', 'Relationship');
    new Edge(orders, database, 'relationship', 'Relationship');

    const result = connectedNodes(
      new Set([orders]),
      edge => edge instanceof EventEdge,
      'outgoing',
    );

    expect(result.size).toBe(1);
    expect([...result][0]).toBe(events);
  });

  it('stops after one hop, even when the graph contains a cycle', () => {
    const orders = new Node('node', 'Node');
    const payments = new Node('node', 'Node');
    const bank = new Node('node', 'Node');
    new Edge(orders, payments, 'relationship', 'Relationship');
    new Edge(payments, bank, 'relationship', 'Relationship');
    new Edge(bank, orders, 'relationship', 'Relationship');

    const result = connectedNodes(new Set([orders]), () => true, 'outgoing');

    expect(result.size).toBe(1);
    expect([...result][0]).toBe(payments);
  });

  it('returns each target once but keeps different nodes with the same notation', () => {
    const orders = new Node('node', 'Node');
    const firstTarget = new Node('node', 'Node');
    const secondTarget = new Node('node', 'Node');
    new Edge(orders, firstTarget, 'relationship', 'Relationship');
    new Edge(orders, firstTarget, 'relationship', 'Relationship');
    new Edge(orders, secondTarget, 'relationship', 'Relationship');

    const result = [...connectedNodes(new Set([orders]), () => true, 'outgoing')];

    // Both targets print as "Node", so compare the actual objects.
    expect(result).toHaveLength(2);
    expect(result[0]).toBe(firstTarget);
    expect(result[1]).toBe(secondTarget);
  });

  it('skips missing endpoints', () => {
    const orders = new Node('node', 'Node');
    new Edge(orders, undefined, 'relationship', 'Relationship');
    new Edge(undefined, orders, 'relationship', 'Relationship');

    const result = connectedNodes(new Set([orders]), () => true, 'both');

    expect(result.size).toBe(0);
  });

  it('returns no nodes for empty input', () => {
    const result = connectedNodes(new Set(), () => true, 'outgoing');

    expect(result.size).toBe(0);
  });
});

it('follows transitive paths by reference in breadth-first order', () => {
  const start = new Node('start', 'Start');
  const otherStart = new Node('other', 'Other start');
  const first = new Node('same', 'First');
  const second = new Node('same', 'Second');
  const third = new Node('third', 'Third');
  const fourth = new Node('fourth', 'Fourth');
  const excluded = new Node('excluded', 'Excluded');
  new EventEdge(start, first, 'one', 'One');
  new EventEdge(otherStart, second, 'two', 'Two');
  new EventEdge(first, third, 'three', 'Three');
  new EventEdge(second, third, 'converging', 'Converging');
  new EventEdge(third, fourth, 'four', 'Four');
  new EventEdge(fourth, start, 'cycle', 'Cycle');
  new EventEdge(start, start, 'self', 'Self');
  new EventEdge(start, undefined, 'dangling', 'Dangling');
  new Edge(first, excluded, 'excluded', 'Excluded');

  const starts = new Set([start, otherStart]);
  const filter = (edge: Edge) => edge instanceof EventEdge;
  const transitive = { transitive: true };
  expect([...connectedNodes(starts, filter, 'outgoing', transitive)]).toEqual([first, second, third, fourth]);
  expect([...connectedNodes(new Set([third]), filter, 'incoming', transitive)]).toEqual([first, second, start, otherStart, fourth]);
  expect([...connectedNodes(new Set([third]), filter, 'both', transitive)]).toEqual([first, second, fourth, start, otherStart]);
  expect([...connectedNodes(new Set(), filter, 'outgoing', transitive)]).toEqual([]);
  expect([...connectedNodes(starts, filter, 'outgoing', { transitive: false })]).toEqual(
    [...connectedNodes(starts, filter, 'outgoing')],
  );
});
