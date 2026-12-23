/**
 * Turns a union into the intersection of its members.
 *
 * `never` gives `unknown`. `boolean` is the union `true | false`, so it gives
 * `never`.
 *
 * @example
 * type Both = UnionToIntersection<{ a: 1 } | { b: 2 }>;
 * // { a: 1 } & { b: 2 }
 */
export type UnionToIntersection<Union> = (
    Union extends unknown ? (value: Union) => void : never
) extends (value: infer Intersection) => void
    ? Intersection
    : never;
