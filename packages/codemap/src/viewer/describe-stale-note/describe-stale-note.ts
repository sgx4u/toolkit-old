import type {
    GraphNodeType,
    StaleHashType,
} from "../../graph/build-graph/build-graph.type.js";
import type { StaleNoteType } from "./describe-stale-note.type.js";

const REASONS: Readonly<Record<StaleHashType["hash"], string>> = {
    facts: "The signature changed since this note was reviewed.",
    body: "The body changed since this note was reviewed.",
    file: "The file changed since this note was reviewed.",
};

/** An id every shell, cmd and PowerShell included, reads as one plain argument. */
const PLAIN_ARGUMENT = /^[\w./:][\w./#:-]*$/u;

/**
 * Says why a node's note is stale: what changed, the hashes before and now, and
 * the commands that make it fresh again.
 */
export function describeStaleNote(
    node: GraphNodeType,
): StaleNoteType | undefined {
    if (node.stale === undefined || node.stale.length === 0) {
        return undefined;
    }
    return {
        changes: node.stale.map(({ hash, reviewed, current }) => ({
            hash: `${hash}Hash` as const,
            reason: REASONS[hash],
            reviewed,
            current,
        })),
        steps: [
            {
                command: "codemap update",
                text: "Read the code as it is now, then correct the note if its meaning changed.",
            },
            {
                command: "codemap ack --all-edited",
                text: "Marks the notes you edited as reviewed.",
            },
            {
                command: `codemap ack ${quoteForShell(node.id)}`,
                text: "Use this instead when the note is still right and you did not edit it.",
            },
            {
                command: "codemap check",
                text: "Shows whether anything is still missing or stale.",
            },
        ],
    };
}

/** A plain id is written bare, so the command works in any shell. */
function quoteForShell(text: string): string {
    return PLAIN_ARGUMENT.test(text)
        ? text
        : `'${text.replaceAll("'", "'\\''")}'`;
}
