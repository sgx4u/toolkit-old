import { describe, expect, it } from "vitest";
import { sortTree } from "./sort-tree.js";

type Entry = { name: string; isFolder?: boolean; children?: Entry[] };

/** Folders first, then by name. */
function compare(first: Entry, second: Entry): number {
    return (
        Number(second.isFolder ?? false) - Number(first.isFolder ?? false) ||
        first.name.localeCompare(second.name)
    );
}

describe("sortTree", () => {
    const forest: Entry[] = [
        { name: "z.md" },
        {
            name: "src",
            isFolder: true,
            children: [{ name: "b.ts" }, { name: "a.ts" }],
        },
        { name: "a.md" },
    ];

    it("sorts every level without mutating the input", () => {
        const copy = structuredClone(forest);
        const result = sortTree({ array: forest, comparator: compare });

        expect(result.map((entry) => entry.name)).toEqual([
            "src",
            "a.md",
            "z.md",
        ]);
        expect(result[0]?.children?.map((entry) => entry.name)).toEqual([
            "a.ts",
            "b.ts",
        ]);
        expect(forest).toEqual(copy);
    });

    it("keeps the order of equal siblings", () => {
        const result = sortTree({
            array: [{ id: 1 }, { id: 2 }, { id: 3 }],
            comparator: () => 0,
        });

        expect(result.map((node) => node.id)).toEqual([1, 2, 3]);
    });

    it("compares the input nodes", () => {
        const seen = new Set<Entry>();
        sortTree({
            array: forest,
            comparator: (first, second) => {
                seen.add(first).add(second);

                return 0;
            },
        });

        expect(seen.has(forest[1] as Entry)).toBe(true);
    });

    it("gives [] for an empty forest", () => {
        expect(sortTree({ array: [], comparator: () => 0 })).toEqual([]);
    });
});
