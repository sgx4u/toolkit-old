import { collectTasks } from "../collect-tasks/collect-tasks.js";
import { diffLines, formatUnifiedDiff } from "../diff-lines/diff-lines.js";
import type { DocsFindingType } from "../find-doc-files/find-doc-files.type.js";
import type { DocType } from "../read-docs/read-docs.type.js";
import { renderBlocks } from "../render-blocks/render-blocks.js";
import {
    describeMissingMarkers,
    findBlock,
    wrapBlock,
} from "../replace-block/replace-block.js";
import { lineNumberAt } from "../../utils/line-number.util.js";

/**
 * Checks that every generated block has its markers and holds exactly what
 * `codemap tasks` would write.
 */
export function checkGeneratedBlocks(options: {
    docs: readonly DocType[];
    repositoryUrl: string | undefined;
}): DocsFindingType[] {
    const { docs, repositoryUrl } = options;
    const { tasks, findings: taskFindings } = collectTasks(docs);
    const textByPath = new Map(docs.map(({ path, text }) => [path, text]));
    return renderBlocks({ docs, tasks, repositoryUrl }).flatMap(
        ({ path, name, content }): DocsFindingType[] => {
            const text = textByPath.get(path) as string;
            const place = findBlock(text, name);
            if (place === undefined) {
                return [{ path, message: describeMissingMarkers(name) }];
            }

            const current = text.slice(place.start, place.end);
            const expected = wrapBlock(content);
            if (taskFindings.length > 0 || current === expected) {
                return [];
            }
            return [
                {
                    path,
                    line: lineNumberAt(text, place.start),
                    ...describeDifference({ current, expected, name, path }),
                },
            ];
        },
    );
}

function describeDifference(options: {
    current: string;
    expected: string;
    name: string;
    path: string;
}): Pick<DocsFindingType, "message" | "details"> {
    const { current, expected, name, path } = options;
    const lines = diffLines(
        toComparableLines(current),
        toComparableLines(expected),
    );

    const ids = new Set(
        lines.flatMap(({ kind, text }) =>
            kind === "same"
                ? []
                : // The first link of a row is its task.
                  (/\[([a-z0-9/-]+\/T-\d{3})\]/u.exec(text)?.[1] ?? []),
        ),
    );

    const details = formatUnifiedDiff(lines, {
        before: `${path} (${name})`,
        after: "codemap tasks",
    });

    const place = ids.size === 0 ? "" : ` at ${[...ids].join(", ")}`;
    return {
        message: `the generated block "${name}" is out of date${details.length === 0 ? " in its spacing only" : place}; run codemap tasks`,
        ...(details.length === 0 ? {} : { details }),
    };
}

/** Lines without the padding of table cells, so one longer cell does not change every row. */
function toComparableLines(block: string): string[] {
    return block
        .trim()
        .split("\n")
        .map((line) =>
            line.trim().replaceAll(/ {2,}/gu, " ").replaceAll(/-{3,}/gu, "---"),
        );
}
