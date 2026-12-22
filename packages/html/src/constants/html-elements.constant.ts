/** Elements that have no content and no end tag. */
export const voidElements: ReadonlySet<string> = new Set(
    "area base basefont bgsound br col embed frame hr img input keygen link meta param source track wbr".split(
        " ",
    ),
);
