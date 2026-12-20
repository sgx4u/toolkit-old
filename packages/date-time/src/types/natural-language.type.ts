/** One date or range found inside a larger piece of text. */
export type FoundDateType = {
    text: string;
    index: number;
    start: Date;
    end?: Date;
};
