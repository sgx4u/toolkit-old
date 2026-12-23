import { createQrCode } from "../create-qr-code/create-qr-code.js";
import type { FormatQrCodeSvgArgsType } from "./format-qr-code-svg.type.js";

/**
 * Makes a QR code for a text, as the text of an SVG picture.
 *
 * The code is the one `createQrCode` makes. All dark modules are one path, so
 * no thin lines show between them. The picture has no width or height and
 * fills the space you give it, so set its size in CSS or on the element that
 * holds it. The colors and the title are escaped, so a value from a user
 * cannot add markup, and characters that XML cannot hold are left out.
 *
 * @returns `undefined` when the text does not fit in a QR code.
 * @throws {RangeError} When `margin` is not a whole number from 0 to 100.
 * @example
 * formatQrCodeSvg("https://example.com")?.startsWith("<svg "); // true
 * @example
 * formatQrCodeSvg({
 *     text: "otpauth://totp/Example:ada?secret=JBSWY3DPEHPK3PXP",
 *     title: "Scan with your authenticator app",
 * })?.includes("<title>Scan with your authenticator app</title>"); // true
 * @see {@link createQrCode}
 */
export function formatQrCodeSvg(
    input: string | FormatQrCodeSvgArgsType,
): string | undefined {
    const {
        text,
        errorCorrection = "medium",
        margin = 4,
        color = "#000000",
        backgroundColor = "#ffffff",
        title,
    }: FormatQrCodeSvgArgsType = typeof input === "string"
        ? { text: input }
        : input;

    if (!Number.isInteger(margin) || margin < 0 || margin > 100) {
        throw new RangeError(
            `formatQrCodeSvg: margin must be a whole number from 0 to 100, received ${margin}`,
        );
    }

    const code = createQrCode({ text, errorCorrection });
    if (code === undefined) return undefined;

    const side = code.size + margin * 2;
    const isNamed = title !== undefined && title.trim() !== "";
    const name = isNamed ? `<title>${escapeXml(title)}</title>` : "";
    const role = isNamed ? ' role="img"' : "";
    // A blank fill is drawn black, which would hide the code.
    const moduleFill = color.trim() || "#000000";
    const backgroundFill = backgroundColor.trim() || "#ffffff";
    const background =
        backgroundFill === "transparent"
            ? ""
            : `<rect width="${side}" height="${side}" fill="${escapeXml(backgroundFill)}"/>`;

    return (
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges"${role}>` +
        `${name}${background}` +
        `<path fill="${escapeXml(moduleFill)}" d="${toPath(code.modules, margin)}"/></svg>`
    );
}

/** Writes each row's runs of dark modules as rectangles of one path. */
function toPath(modules: boolean[][], margin: number): string {
    let path = "";
    for (const [row, line] of modules.entries()) {
        let start = 0;
        for (let column = 0; column <= line.length; column += 1) {
            if (line[column]) continue;
            const width = column - start;
            if (width > 0) {
                path += `M${start + margin} ${row + margin}h${width}v1h-${width}z`;
            }
            start = column + 1;
        }
    }

    return path;
}

/**
 * Drops the characters XML 1.0 cannot hold and escapes the rest, for text and
 * for a quoted attribute.
 */
function escapeXml(text: string): string {
    const forbidden =
        // eslint-disable-next-line no-control-regex -- These are the characters to drop.
        /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|\p{Surrogate}/gu;

    return text
        .replace(forbidden, "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}
