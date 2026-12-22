import type {
    SortTopologicallyArgumentsType,
    SortTopologicallyResultType,
} from "./sort-topologically.type.js";
import { resolveIteratee } from "../utils/iteratee.util.js";

/**
 * Orders items so each comes after the items it depends on.
 *
 * `sorted` always holds every item once. Among items, or cycle groups, whose
 * dependencies are already placed, the one that appears first in the input is
 * placed next. `cycles` lists the strongly connected groups, including an item
 * that depends on itself, each in input order, in the order those groups
 * appear in `sorted`. Everything outside a cycle is still ordered around the
 * group. A dependency key that no item has is ignored. When two items share a
 * key, a dependency on that key names the first of them. An empty array gives
 * `{ sorted: [], cycles: [] }`. The walk uses its own stack, so a chain of
 * 100,000 items does not overflow the call stack. The input is not mutated.
 *
 * @returns The ordered items and the cycle groups.
 * @example
 * sortTopologically({
 *     array: [{ id: "app", needs: ["lib"] }, { id: "lib", needs: [] }],
 *     by: "id",
 *     dependsOn: (item) => item.needs,
 * }).sorted.map((item) => item.id)
 * // ["lib", "app"]
 * @see {@link buildTree} Builds a forest from parent ids instead of ordering by dependencies.
 * @see {@link sortBy} Sorts by keys, not by dependencies.
 */
export function sortTopologically<Item>({
    array,
    by,
    dependsOn,
}: SortTopologicallyArgumentsType<Item>): SortTopologicallyResultType<Item> {
    const readKey = resolveIteratee(by);
    const firstIndexByKey = new Map<unknown, number>();
    for (let index = 0; index < array.length; index += 1) {
        const key = readKey(array[index] as Item, index, array);
        if (!firstIndexByKey.has(key)) firstIndexByKey.set(key, index);
    }

    const dependents: number[][] = array.map(() => []);
    const selfLoop = new Uint8Array(array.length);
    for (let index = 0; index < array.length; index += 1) {
        const seen = new Set<number>();
        for (const key of dependsOn(array[index] as Item, index, array)) {
            const dependency = firstIndexByKey.get(key);
            if (dependency === undefined || seen.has(dependency)) continue;

            seen.add(dependency);
            dependents[dependency]?.push(index);
            if (dependency === index) selfLoop[index] = 1;
        }
    }

    const components = findStronglyConnected(dependents, selfLoop);
    const order = orderComponents(components, dependents);
    const sorted: Item[] = [];
    const cycles: Item[][] = [];
    for (const component of order) {
        const group = component.members.map((index) => array[index] as Item);
        if (component.cyclic) cycles.push(group);
        for (const item of group) sorted.push(item);
    }

    return { sorted, cycles };
}

type ComponentType = {
    /** Member indexes, in input order. */
    members: number[];
    /** Earliest input index in the group. */
    first: number;
    /** Whether the group is a cycle. */
    cyclic: boolean;
};

/** Finds strongly connected components without recursion. */
function findStronglyConnected(
    dependents: readonly number[][],
    selfLoop: Uint8Array,
): ComponentType[] {
    const size = dependents.length;
    const indexOf = new Int32Array(size).fill(-1);
    const lowOf = new Int32Array(size);
    const onStack = new Uint8Array(size);
    const stack: number[] = [];
    const components: ComponentType[] = [];
    let nextIndex = 0;

    for (let start = 0; start < size; start += 1) {
        if (indexOf[start] !== -1) continue;

        const frames: { node: number; edge: number }[] = [
            { node: start, edge: 0 },
        ];
        indexOf[start] = nextIndex;
        lowOf[start] = nextIndex;
        nextIndex += 1;
        stack.push(start);
        onStack[start] = 1;

        while (frames.length > 0) {
            const frame = frames[frames.length - 1] as {
                node: number;
                edge: number;
            };
            const edges = dependents[frame.node] as number[];
            if (frame.edge < edges.length) {
                const next = edges[frame.edge] as number;
                frame.edge += 1;
                if (indexOf[next] === -1) {
                    indexOf[next] = nextIndex;
                    lowOf[next] = nextIndex;
                    nextIndex += 1;
                    stack.push(next);
                    onStack[next] = 1;
                    frames.push({ node: next, edge: 0 });
                } else if (onStack[next] === 1) {
                    lowOf[frame.node] = Math.min(
                        lowOf[frame.node] as number,
                        indexOf[next] as number,
                    );
                }
            } else {
                frames.pop();
                if (frames.length > 0) {
                    const parent = (
                        frames[frames.length - 1] as { node: number }
                    ).node;
                    lowOf[parent] = Math.min(
                        lowOf[parent] as number,
                        lowOf[frame.node] as number,
                    );
                }

                if (lowOf[frame.node] === indexOf[frame.node]) {
                    const members: number[] = [];
                    for (;;) {
                        const node = stack.pop() as number;
                        onStack[node] = 0;
                        members.push(node);
                        if (node === frame.node) break;
                    }

                    members.sort((left, right) => left - right);
                    const first = members[0] as number;
                    components.push({
                        members,
                        first,
                        cyclic: members.length > 1 || selfLoop[first] === 1,
                    });
                }
            }
        }
    }

    return components;
}

/**
 * Orders components so a group comes after the groups it depends on. Ready
 * groups are taken in input order of their earliest member.
 */
function orderComponents(
    components: readonly ComponentType[],
    dependents: readonly number[][],
): ComponentType[] {
    const componentOf = new Int32Array(dependents.length);
    for (let id = 0; id < components.length; id += 1) {
        for (const member of (components[id] as ComponentType).members) {
            componentOf[member] = id;
        }
    }

    const outgoing: number[][] = components.map(() => []);
    const incoming = components.map(() => 0);
    for (let from = 0; from < dependents.length; from += 1) {
        const fromId = componentOf[from] as number;
        const seen = new Set<number>();
        for (const to of dependents[from] as number[]) {
            const toId = componentOf[to] as number;
            if (toId === fromId || seen.has(toId)) continue;

            seen.add(toId);
            outgoing[fromId]?.push(toId);
            incoming[toId] = (incoming[toId] as number) + 1;
        }
    }

    const heap: number[] = [];
    for (let id = 0; id < components.length; id += 1) {
        if (incoming[id] === 0) pushHeap(heap, id, components);
    }

    const order: ComponentType[] = [];
    while (heap.length > 0) {
        const id = popHeap(heap, components);
        order.push(components[id] as ComponentType);
        for (const next of outgoing[id] as number[]) {
            incoming[next] = (incoming[next] as number) - 1;
            if (incoming[next] === 0) pushHeap(heap, next, components);
        }
    }

    return order;
}

/** Pushes a component id onto a min-heap keyed by the group's first index. */
function pushHeap(
    heap: number[],
    id: number,
    components: readonly ComponentType[],
): void {
    heap.push(id);
    let index = heap.length - 1;
    while (index > 0) {
        const parent = (index - 1) >> 1;
        if (
            (components[heap[parent] as number] as ComponentType).first <=
            (components[heap[index] as number] as ComponentType).first
        ) {
            break;
        }

        const swap = heap[parent] as number;
        heap[parent] = heap[index] as number;
        heap[index] = swap;
        index = parent;
    }
}

/** Removes the component whose earliest member comes first in the input. */
function popHeap(heap: number[], components: readonly ComponentType[]): number {
    const top = heap[0] as number;
    const last = heap.pop() as number;
    if (heap.length === 0) return top;

    heap[0] = last;
    let index = 0;
    for (;;) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (
            left < heap.length &&
            (components[heap[left] as number] as ComponentType).first <
                (components[heap[smallest] as number] as ComponentType).first
        ) {
            smallest = left;
        }
        if (
            right < heap.length &&
            (components[heap[right] as number] as ComponentType).first <
                (components[heap[smallest] as number] as ComponentType).first
        ) {
            smallest = right;
        }
        if (smallest === index) return top;

        const swap = heap[index] as number;
        heap[index] = heap[smallest] as number;
        heap[smallest] = swap;
        index = smallest;
    }
}
