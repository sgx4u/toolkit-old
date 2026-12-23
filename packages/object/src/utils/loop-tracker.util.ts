/** Follows one walk over nested objects, so that data with loops is walked in linear time. */
export type LoopTrackerType = {
    /** Opens `node`, or returns `false` when the walk must not go into it. */
    enter: (node: object) => boolean;
    /** Closes the object opened last. */
    leave: () => void;
};

/** An object the walk is inside, and the highest open position its walk led back to. */
type OpenObjectType = { node: object; reached: number };

/**
 * Makes the tracker of one walk.
 *
 * An object is not entered while the walk is inside it. An object that is part of a loop is not
 * entered again either once it is finished. Any other object is entered each time it is met, so
 * one held by two keys is walked at both places.
 *
 * @example
 * const tracker = createLoopTracker();
 * const node = {};
 * tracker.enter(node);
 * tracker.enter(node);
 * // false
 */
export function createLoopTracker(): LoopTrackerType {
    const open: OpenObjectType[] = [];
    const positions = new Map<object, number>();
    // Each finished object of a loop, with the highest object it leads back to.
    const looped = new Map<object, object>();

    return { enter, leave };

    /** Opens `node` unless it is open or a finished part of a loop. */
    function enter(node: object): boolean {
        const position = positions.get(node);
        if (position !== undefined || looped.has(node)) {
            reach(position ?? findOpenPosition(node));
            return false;
        }

        positions.set(node, open.length);
        open.push({ node, reached: Infinity });
        return true;
    }

    /** Closes the last object, and records it when it is part of a loop. */
    function leave(): void {
        const { node, reached } = open.pop()!;
        positions.delete(node);
        if (reached > open.length) return;

        const isTop = reached === open.length;
        looped.set(node, isTop ? node : open[reached]!.node);
        if (!isTop) reach(reached);
    }

    /** Records that the walk of the last open object leads back to `position`. */
    function reach(position: number | undefined): void {
        const last = open[open.length - 1];
        if (last && position !== undefined) {
            last.reached = Math.min(last.reached, position);
        }
    }

    /** Finds the open object a finished one leads back to, or nothing when its loop is closed. */
    function findOpenPosition(node: object): number | undefined {
        let target = looped.get(node)!;
        while (!positions.has(target)) {
            const next = looped.get(target)!;
            if (next === target) return undefined;

            target = next;
        }

        looped.set(node, target);
        return positions.get(target);
    }
}
