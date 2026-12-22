/** The arguments of `renameKeys`. */
export type RenameKeysArgumentsType<Source extends object, Names> = {
    /** The object to copy. */
    object: Source;
    /** The new name of each key to rename, keyed by its current name. */
    keys: Names;
};

/** The object `renameKeys` returns. */
export type RenamedObjectType<Source extends object, Names> = {
    [
        Key in keyof Source as Key extends keyof Names
            ? Names[Key] extends string
                ? Names[Key]
                : Key
            : Key
    ]: Source[Key];
};
