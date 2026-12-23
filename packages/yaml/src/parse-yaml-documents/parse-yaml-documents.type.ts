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
          /** The line where reading stopped, from 1. */
          line: number;
      };
