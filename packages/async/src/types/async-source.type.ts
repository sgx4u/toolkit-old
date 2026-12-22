/** A source of items a function can read: an async iterable or a plain one. */
export type AsyncSourceType<Item> = AsyncIterable<Item> | Iterable<Item>;
