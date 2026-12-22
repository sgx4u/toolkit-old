/** Writes the JSON text of a plain or Standard JSON Schema. */
export function readSchemaText(
    schema: object,
    io: "input" | "output",
): string | undefined {
    if (!("~standard" in schema)) return writeJson(schema);

    const standard = schema["~standard"] as {
        jsonSchema: Record<
            "input" | "output",
            (options: { target: string }) => object
        >;
    };
    for (const target of ["draft-2020-12", "draft-07"]) {
        try {
            return writeJson(standard.jsonSchema[io]({ target }));
        } catch {
            // The next draft may be one the library can write.
        }
    }

    return undefined;
}

/** `JSON.stringify` that returns `undefined` for a cycle or a `BigInt`. */
function writeJson(value: object): string | undefined {
    try {
        return JSON.stringify(value);
    } catch {
        return undefined;
    }
}
