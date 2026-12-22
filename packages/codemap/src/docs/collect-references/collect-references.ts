import type { DocType } from "../read-docs/read-docs.type.js";
import type { DocReferencesType } from "./collect-references.type.js";

/** Collects what every task and module README points at in its frontmatter. */
export function collectReferences(
    docs: readonly DocType[],
): DocReferencesType[] {
    return docs
        .filter(({ kind }) => kind === "task" || kind === "module")
        .map((doc) => {
            const values =
                doc.frontmatter.kind === "frontmatter"
                    ? doc.frontmatter.values
                    : {};
            return {
                path: doc.path,
                ...(doc.kind === "task"
                    ? { taskId: `${doc.modulePath}/T-${doc.taskNumber}` }
                    : {}),
                dependsOn: toTextList(values.depends_on),
                links: toTextList(values.links),
                graph: toTextList(values.graph),
            };
        });
}

function toTextList(value: unknown): string[] {
    return Array.isArray(value)
        ? value.filter((item) => typeof item === "string")
        : [];
}
