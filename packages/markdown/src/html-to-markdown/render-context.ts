import type { HtmlNodeType } from "@sgx4u/html-toolkit";

/** What the rendering functions share during one call. */
export type RenderContextType = {
    baseUrl: string | undefined;
    includeImages: boolean;
    ignoredTags: ReadonlySet<string>;
    /** How many lists and quotes the walk is inside. */
    nesting: number;
    /** Whether an element holds a block, once it is known. */
    holdsBlock: Map<HtmlNodeType, boolean>;
};
