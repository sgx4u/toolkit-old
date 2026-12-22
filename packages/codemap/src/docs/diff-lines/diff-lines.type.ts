/** One line of a comparison: in both texts, only in the old one, or only in the new one. */
export type DiffLineType = {
    kind: "same" | "removed" | "added";
    text: string;
};
