import { getMimeType } from "@sgx4u/http-toolkit";
import { splitFileName } from "../split-file-name/split-file-name.js";
import type { MatchesFileAcceptArgumentsType } from "./matches-file-accept.type.js";

/**
 * Tells whether a file fits an `accept` list, as a file input reads it.
 *
 * A browser applies `accept` only in its file dialog, so use this for files
 * dropped or pasted on a page, and again on a server. One entry that fits is
 * enough:
 *
 * - `.pdf` fits a name that ends with it, so `.tar.gz` works too
 * - `image/*` fits every type that starts with `image/`
 * - `text/csv` fits that type
 *
 * Case does not matter, and parameters such as `charset` are ignored. When
 * the type is empty or `application/octet-stream`, which both mean that it is
 * not known, the type is taken from the extension of the name, with the table
 * of `getMimeType`. An empty list, `*` and `*\/*` allow every file. An entry
 * that is none of these forms, such as `pdf`, fits nothing.
 *
 * The name and the type come from the sender and prove nothing about the
 * content: check that with `detectFileType`.
 *
 * @example
 * matchesFileAccept({ name: "Scan.PDF", accept: "image/*,.pdf" }) // true
 * matchesFileAccept({ name: "notes.md", accept: "text/markdown" }) // true
 * matchesFileAccept({
 *     name: "movie.mp4",
 *     mimeType: "video/mp4",
 *     accept: "image/*",
 * }) // false
 * @see {@link detectFileType} Tells what a file is from its content.
 */
export function matchesFileAccept({
    name,
    mimeType = "",
    accept,
}: MatchesFileAcceptArgumentsType): boolean {
    const entries = accept
        .split(",")
        .map((entry) => entry.trim().toLowerCase())
        .filter((entry) => entry !== "");
    if (entries.length === 0) return true;

    const fileName = name.toLowerCase();
    const type = readType(fileName, mimeType);

    return entries.some((entry) => {
        if (entry === "*" || entry === "*/*") return true;
        if (entry.startsWith(".")) return fileName.endsWith(entry);
        if (entry === type) return true;

        return entry.endsWith("/*") && type.startsWith(entry.slice(0, -1));
    });
}

/**
 * The media type in lower case without parameters, taken from the extension
 * when it is not known, and `""` when neither says.
 */
function readType(name: string, mimeType: string): string {
    const type = mimeType.split(";", 1)[0]!.trim().toLowerCase();
    if (type !== "" && type !== "application/octet-stream") return type;

    const { extension } = splitFileName(name);

    return (extension === "" ? undefined : getMimeType(extension)) ?? type;
}
