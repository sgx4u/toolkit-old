import type { FileFactsType } from "../../extract/extract-file-facts/extract-file-facts.type.js";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";

/** A group of files that all import each other, as one finding. */
type ImportCycleType = { id: string; reason: string };

/** Where the search for groups stands at one file. */
type VisitType = { file: string; next: number };

/**
 * Finds the files that import each other when they are loaded: one finding per
 * group, with the shortest way round through its first file. Type-only imports
 * and `import()` are left out, since neither runs when a file is loaded.
 */
export function findImportCycles(
    facts: readonly FileFactsType[],
): ImportCycleType[] {
    const imports = new Map<string, string[]>(
        facts.map(({ file, edges }) => [
            file,
            edges
                .filter(
                    (edge) =>
                        edge.rel !== "calls" &&
                        edge.typeOnly !== true &&
                        edge.dynamic !== true,
                )
                .map((edge) => edge.to),
        ]),
    );

    return findConnectedGroups(imports)
        .filter((group) => group.length > 1)
        .map((group) => {
            const [first = ""] = [...group].sort(compareCodeUnits);
            const route = findWayBack(first, imports, new Set(group));
            const others =
                group.length > route.length - 1
                    ? ` (${group.length} files import each other)`
                    : "";
            return {
                id: first,
                reason: `import cycle: ${route.join(" -> ")}${others}`,
            };
        });
}

/**
 * The strongly connected components of a graph (Tarjan), without recursion, so
 * a long chain of imports does not overflow the stack.
 */
function findConnectedGroups(
    graph: ReadonlyMap<string, readonly string[]>,
): string[][] {
    const order = new Map<string, number>();
    const lowest = new Map<string, number>();
    const open: string[] = [];
    const isOpen = new Set<string>();
    const groups: string[][] = [];
    const lower = (file: string, value: number): void => {
        lowest.set(file, Math.min(lowest.get(file) as number, value));
    };

    for (const start of graph.keys()) {
        const visits: VisitType[] = order.has(start)
            ? []
            : [{ file: start, next: 0 }];
        while (visits.length > 0) {
            const visit = visits.at(-1) as VisitType;
            const { file } = visit;
            if (visit.next === 0 && !order.has(file)) {
                lowest.set(file, order.size);
                order.set(file, order.size);
                open.push(file);
                isOpen.add(file);
            }

            const target = graph.get(file)?.[visit.next];
            if (target !== undefined) {
                visit.next += 1;
                if (!order.has(target)) {
                    visits.push({ file: target, next: 0 });
                } else if (isOpen.has(target)) {
                    lower(file, order.get(target) as number);
                }
                continue;
            }

            visits.pop();
            const parent = visits.at(-1);
            if (parent !== undefined) {
                lower(parent.file, lowest.get(file) as number);
            }
            if (lowest.get(file) === order.get(file)) {
                const group = open.splice(open.lastIndexOf(file));
                group.forEach((member) => isOpen.delete(member));
                groups.push(group);
            }
        }
    }

    return groups;
}

/** A breadth-first search from a file back to itself, inside its group. */
function findWayBack(
    start: string,
    graph: ReadonlyMap<string, readonly string[]>,
    group: ReadonlySet<string>,
): string[] {
    const cameFrom = new Map<string, string>();
    const queue = [start];
    for (const file of queue) {
        for (const next of graph.get(file) ?? []) {
            if (next === start) {
                const route = [start];
                for (let at = file; at !== start;) {
                    route.push(at);
                    at = cameFrom.get(at) as string;
                }
                return [start, ...route.reverse()];
            }
            if (group.has(next) && !cameFrom.has(next)) {
                cameFrom.set(next, file);
                queue.push(next);
            }
        }
    }
    return [start];
}
