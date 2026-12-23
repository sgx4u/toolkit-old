/** A value a placeholder can be filled with. */
export type PromptValueType = string | number | boolean | bigint;

/**
 * The placeholder names of a template written as a literal, such as `"name"`
 * for `"Hi {{name}}"`.
 */
export type PromptVariableNameType<Template extends string> =
    Template extends `${string}{{${infer Rest}`
        ? Rest extends `{${string}`
            ? PromptVariableNameType<`{${Rest}`>
            : Rest extends `${infer Name}}}${infer Tail}`
              ? CleanNameType<TrimNameType<Name>> | PromptVariableNameType<Tail>
              : never
        : never;

/** `Name` without the spaces around it. */
type TrimNameType<Name extends string> = Name extends ` ${infer Rest}`
    ? TrimNameType<Rest>
    : Name extends `${infer Rest} `
      ? TrimNameType<Rest>
      : Name;

/** `Name`, or nothing when it cannot be a placeholder name. */
type CleanNameType<Name extends string> = Name extends
    "" | `${string}${" " | "{" | "}" | "-" | "."}${string}`
    ? never
    : Name;

/** Arguments of `formatPrompt`. */
export type FormatPromptArgumentsType<Template extends string> = {
    /** The template with `{{name}}` placeholders. */
    template: Template;
    /**
     * One value for each placeholder. When the template is a literal, its
     * names are the keys TypeScript asks for.
     */
    values: string extends Template
        ? Record<string, PromptValueType>
        : Record<PromptVariableNameType<Template>, PromptValueType>;
};
