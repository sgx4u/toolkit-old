import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/** Writes one file of the view, unless it already holds exactly that text. */
export async function writeViewFile(options: {
    viewDirectory: string;
    name: string;
    text: string;
}): Promise<"written" | "kept"> {
    const { viewDirectory, name, text } = options;
    if ((await readViewFile({ viewDirectory, name })) === text) {
        return "kept";
    }
    await mkdir(viewDirectory, { recursive: true });
    await writeFile(path.join(viewDirectory, name), text, "utf8");
    return "written";
}

/** Reads one file of the view, with `\n` line endings also in a checkout where git wrote `\r\n`. */
export async function readViewFile(options: {
    viewDirectory: string;
    name: string;
}): Promise<string | undefined> {
    try {
        const text = await readFile(
            path.join(options.viewDirectory, options.name),
            "utf8",
        );
        return text.replaceAll("\r\n", "\n");
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
            return undefined;
        }
        throw error;
    }
}
