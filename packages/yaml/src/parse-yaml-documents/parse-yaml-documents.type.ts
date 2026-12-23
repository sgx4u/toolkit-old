import type { YamlValueType } from "../types/yaml-value.type.js";

/** What `parseYamlDocuments` returns. */
export type ParseYamlDocumentsResultType =
    | {
          /** The text was read. */
          success: true;
          /** One value for each document, in order. */
          value: YamlValueType[];
      }
    | {
          /** The text was refused. */
          success: false;
          /** Why it was refused. */
          reason: string;
          /**
           * The line of what is wrong, from 1. It is the line where a quote,
           * `[` or `{` that is not closed opens; the line of a refused or
           * repeated key, also when what a `<<` key holds is refused; the
           * line of a tag its value does not fit; and the line of a directive
           * with no `---`.
           */
          line: number;
      };
