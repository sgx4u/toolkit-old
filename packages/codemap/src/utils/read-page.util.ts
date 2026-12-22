import { readFile } from "node:fs/promises";

/**
 * Reads a Markdown page the way every docs check sees it: without a byte order
 * mark, and with `\n` line endings.
 */
export async function readPage(filePath: string): Promise<string> {
    return normalizePage(await readFile(filePath, "utf8"));
}

/** Drops a byte order mark and turns `\r\n` into `\n`. */
export function normalizePage(written: string): string {
    return written.replace(/^\uFEFF/u, "").replaceAll("\r\n", "\n");
}
