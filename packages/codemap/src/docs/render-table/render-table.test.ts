import { format } from "prettier";
import { describe, expect, it } from "vitest";
import { renderTable } from "./render-table.js";

describe("renderTable", () => {
    it("writes what Prettier would leave alone", async () => {
        const table = renderTable([
            ["ID", "Task", "Status"],
            [
                "[a/T-001](./T-001-x.md)",
                "A title with `code` — and 日本",
                "✅ done",
            ],
            ["b", "a | b\nc", "⛔️ cancelled"],
            ["c", "👩‍💻 ™ ☑ é", "🟢 ready · **next**"],
        ]);

        expect(await format(table, { parser: "markdown" })).toBe(`${table}\n`);
        expect(table).toContain("| a \\| b c ");
    });

    it("keeps a column of short cells three wide", async () => {
        const table = renderTable([["A"], ["1"]]);
        expect(table).toBe("| A   |\n| --- |\n| 1   |");
        expect(await format(table, { parser: "markdown" })).toBe(`${table}\n`);
    });
});
