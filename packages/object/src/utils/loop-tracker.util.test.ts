import { describe, expect, it } from "vitest";
import { createLoopTracker } from "./loop-tracker.util.js";

type NodeType = { name: string; next: NodeType[] };

/** Lists the names in the order a tracked walk enters them. */
function listEntered(root: NodeType): string[] {
    const tracker = createLoopTracker();
    const entered: string[] = [];
    visit(root);
    return entered;

    function visit(node: NodeType): void {
        if (!tracker.enter(node)) return;

        entered.push(node.name);
        node.next.forEach(visit);
        tracker.leave();
    }
}

const node = (name: string): NodeType => ({ name, next: [] });

describe("createLoopTracker", () => {
    it("enters an object held twice without a loop twice", () => {
        const [root, shared] = [node("root"), node("shared")];
        root.next = [shared, shared];

        expect(listEntered(root)).toEqual(["root", "shared", "shared"]);
    });

    it("enters each object of a loop once", () => {
        const [a, b, c] = [node("a"), node("b"), node("c")];
        a.next = [b, c, b];
        b.next = [a];
        c.next = [b];

        // `c` is on a loop through `b`, which leads back to the open `a`.
        expect(listEntered(a)).toEqual(["a", "b", "c"]);
    });

    it("enters an object that only points into a finished loop each time", () => {
        const [root, a, b, outer] = ["root", "a", "b", "outer"].map(node);
        a!.next = [b!];
        b!.next = [a!];
        outer!.next = [a!];
        root!.next = [a!, outer!, outer!];

        expect(listEntered(root!)).toEqual([
            "root",
            "a",
            "b",
            "outer",
            "outer",
        ]);
    });
});
