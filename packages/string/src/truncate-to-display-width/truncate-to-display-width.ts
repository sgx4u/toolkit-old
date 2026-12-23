import { toCount } from "../utils/count.util.js";
import {
    measureDisplayWidth,
    splitDisplayPieces,
    type DisplayPieceType,
} from "../utils/display-width.util.js";
import type { TruncationLocationType } from "../types/truncation-location.type.js";
import type { TruncateToDisplayWidthArgumentsType } from "./truncate-to-display-width.type.js";

/**
 * Shortens `text` so its display width is at most `maximumWidth`.
 *
 * The call takes one arguments object. Width follows `getDisplayWidth`. A
 * grapheme is never split. A grapheme wider than the budget is left off
 * the result. An ANSI escape takes no columns and is kept or dropped
 * whole. When the cut removes the codes that end a colour or style, a
 * reset is added at the end, so it does not run on. The default omission is the ellipsis. `NaN` and a negative width
 * are `0`, and a fraction is cut to a whole number. Nothing throws and no
 * input is mutated.
 *
 * @example
 * truncateToDisplayWidth({ text: "hello world", maximumWidth: 6 }) // "hello…"
 * truncateToDisplayWidth({ text: "あいう", maximumWidth: 3 }) // "あ…"
 * truncateToDisplayWidth({ text: "hi", maximumWidth: 5 }) // "hi"
 * @see {@link getDisplayWidth} Counts the columns of text.
 * @see {@link truncate} Shortens text to a unit length.
 * @see {@link truncateToBytes} Shortens text to a UTF-8 byte budget.
 */
export function truncateToDisplayWidth({
    text,
    maximumWidth,
    omission = "\u2026",
    location = "end",
}: TruncateToDisplayWidthArgumentsType): string {
    return truncateByWidth(text, toCount(maximumWidth), omission, location);
}

/**
 * Truncates by display columns.
 */
function truncateByWidth(
    text: string,
    maximumWidth: number,
    omission: string,
    location: TruncationLocationType,
): string {
    const pieces = splitDisplayPieces(text);
    if (measureDisplayWidth(text) <= maximumWidth) return text;

    const omissionPieces = splitDisplayPieces(omission);
    const omissionWidth = totalWidth(omissionPieces);
    if (omissionWidth >= maximumWidth) {
        return joinPieces(piecesThatFit(omissionPieces, maximumWidth));
    }

    const budget = maximumWidth - omissionWidth;
    if (location === "end") {
        const kept = piecesThatFit(pieces, budget);

        return closeStyle(
            joinPieces(kept) + omission,
            pieces.slice(kept.length),
        );
    }

    const head =
        location === "middle"
            ? piecesThatFit(pieces, Math.ceil(budget / 2))
            : [];
    const tail = piecesThatFit(
        pieces.slice(head.length).reverse(),
        budget - totalWidth(head),
    ).reverse();

    return closeStyle(
        joinPieces(head) + omission + joinPieces(tail),
        pieces.slice(head.length, pieces.length - tail.length),
    );
}

/**
 * Adds a reset when `result` leaves a style open and a style code, which
 * could have ended it, is among the pieces that were cut out.
 */
function closeStyle(
    result: string,
    dropped: readonly DisplayPieceType[],
): string {
    const at = result.lastIndexOf("\u001B[");
    if (at === -1) return result;

    const lastCode = result.slice(at + 1);
    const isOpen = /^\[[\d;:]*m/u.test(lastCode) && !/^\[0?m/u.test(lastCode);
    const isCloserCut = dropped.some(
        (piece) => piece.isEscape && piece.text.endsWith("m"),
    );

    return isOpen && isCloserCut ? `${result}\u001B[0m` : result;
}

/** Takes pieces from the start while their width stays within `budget`. */
function piecesThatFit(
    pieces: readonly DisplayPieceType[],
    budget: number,
): DisplayPieceType[] {
    let width = 0;
    let end = 0;
    for (const piece of pieces) {
        width += piece.width;
        if (width > budget) break;

        end += 1;
    }

    return pieces.slice(0, end);
}

/** Adds up the columns of `pieces`. */
function totalWidth(pieces: readonly DisplayPieceType[]): number {
    let total = 0;
    for (const piece of pieces) total += piece.width;

    return total;
}

/** Puts `pieces` back into one string. */
function joinPieces(pieces: readonly DisplayPieceType[]): string {
    return pieces.map((piece) => piece.text).join("");
}
