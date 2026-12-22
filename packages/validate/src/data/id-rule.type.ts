/**
 * One check-digit or birth-date step applied to a compacted number.
 */
export type IdCheckStepType =
    | {
          kind: "weighted";
          weights: readonly number[];
          modulus: number;
          alphabet?: string;
          reverse?: boolean;
          sumByDigit?: boolean;
          from?: number;
          to?: number;
          skip?: number;
          expect?: number;
          checkIndex?: number;
          map?: string;
          complement?: boolean;
      }
    | { kind: "luhn"; alphabet?: string }
    | { kind: "verhoeff" }
    | { kind: "mod97"; expect?: number }
    | { kind: "mod11-10" }
    | {
          kind: "birth-date";
          start: number;
          format: "yymmdd" | "ddmmyy" | "yyyymmdd" | "ddmmyyy";
          before?: boolean;
      };

/**
 * One country rule for a tax or identity number.
 *
 * `pattern` is matched against the compacted value. `extra` runs after the
 * pattern and the check-digit steps.
 */
export type IdRuleType = {
    id: string;
    separators: string;
    prefixes?: readonly string[];
    prepare?: (value: string) => string;
    pattern: RegExp;
    steps?: readonly IdCheckStepType[];
    extra?: (value: string) => boolean;
};
