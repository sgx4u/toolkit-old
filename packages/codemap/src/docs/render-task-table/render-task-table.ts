import path from "node:path";
import type { TaskType } from "../collect-tasks/collect-tasks.type.js";
import { renderTable } from "../render-table/render-table.js";

/**
 * Writes the task table of one module README: a row per task with its id
 * linked, its title, what it depends on and its status.
 */
export function renderTaskTable(options: {
    tasks: readonly TaskType[];
    readyIds: ReadonlySet<string>;
    repositoryUrl: string | undefined;
}): string {
    const { tasks, readyIds, repositoryUrl } = options;
    if (tasks.length === 0) {
        return "No tasks yet.";
    }
    return renderTable([
        ["ID", "Task", "Depends on", "Status"],
        ...tasks.map((task) => [
            `[${task.id}](./${path.posix.basename(task.path)})`,
            task.title,
            formatDependencies(task),
            formatStatus(task, readyIds, repositoryUrl),
        ]),
    ]);
}

/** The **Depends on** cell of a task: the ids, or `—` for none. */
export function formatDependencies(task: TaskType): string {
    return task.dependsOn.length === 0 ? "—" : task.dependsOn.join(", ");
}

function formatStatus(
    task: TaskType,
    readyIds: ReadonlySet<string>,
    repositoryUrl: string | undefined,
): string {
    switch (task.status) {
        case "todo":
            return readyIds.has(task.id) ? "🟢 ready" : "⬜ todo";
        case "cancelled":
            return "⛔️ cancelled";
        case "done":
            return task.pullRequest === undefined
                ? "✅ done"
                : `✅ done · ${formatPullRequest(task.pullRequest, repositoryUrl)}`;
    }
}

function formatPullRequest(
    pullRequest: string,
    repositoryUrl: string | undefined,
): string {
    const number = `#${pullRequest.split("/").at(-1)}`;
    if (pullRequest.includes("/")) {
        return `[${number}](${pullRequest})`;
    }
    return repositoryUrl === undefined
        ? number
        : `[${number}](${repositoryUrl}/pull/${pullRequest})`;
}
