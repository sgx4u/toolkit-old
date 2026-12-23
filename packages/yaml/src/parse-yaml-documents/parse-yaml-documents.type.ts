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
           * The line of what is wrong, from 1. It is the line of a refused or
           * repeated key, also when what a `<<` key holds is refused; the
           * line of a tag its value does not fit; and the line of a directive
           * with no `---`.
           *
           * For a quote, `[` or `{` still open at the end of the text or at a
           * document mark, it is the line where that mark opens. A line that
           * is not indented enough inside one, or a missing `,`, `]` or `}`,
           * gives the line where the reading stops, and `reason` then names
           * the opening line when it is an earlier one. Other text after a
           * missing closing mark may stop the reading with its own reason and
           * line.
           */
          line: number;
      };
