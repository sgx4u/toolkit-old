import type { PathSegmentType } from "./object-path.type.js";

/** One difference between two values. A list of them can be saved as JSON. */
export type ObjectChangeType = {
    /** Where the difference is. An empty list means the whole value. */
    path: PathSegmentType[];
    /** What happened at `path`. */
    kind: "added" | "removed" | "changed";
    /** The value before the change. It is absent when `kind` is `"added"`. */
    before?: unknown;
    /** The value after the change. It is absent when `kind` is `"removed"`. */
    after?: unknown;
};
