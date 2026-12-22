/**
 * The arguments of `omitBy`. With `deep`, the predicate also sees nested entries, so its value is
 * `unknown`.
 */
export type OmitByArgumentsType<Source extends object> = {
    /** The object to copy from. */
    object: Source;
} & (
    | {
          /** Returns `true` for an entry the function removes. */
          predicate: (value: Source[keyof Source], key: string) => boolean;
          /**
           * Whether entries of nested plain objects, also inside arrays, are removed too.
           *
           * @defaultValue `false`
           */
          deep?: false;
      }
    | {
          /** Returns `true` for an entry the function removes, at any level. */
          predicate: (value: unknown, key: string) => boolean;
          /** Entries of nested plain objects, also inside arrays, are removed too. */
          deep: true;
      }
);
