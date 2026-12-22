import type { AsyncSourceType } from "../types/async-source.type.js";

/** Something that gives items: an iterable, an async iterable or a stream. */
export type AsyncItemsType<Item> = AsyncSourceType<Item> | ReadableStream<Item>;
