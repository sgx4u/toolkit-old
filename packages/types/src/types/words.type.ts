/**
 * The word rules of `splitWords` of `@sgx4u/string-toolkit`, for a string
 * literal. Only ASCII characters and the apostrophe `’` separate words here, and
 * only ASCII digits are digits.
 */

/** The accents a decomposed Latin letter is followed by. */
type AccentType =
    | "\u0300"
    | "\u0301"
    | "\u0302"
    | "\u0303"
    | "\u0304"
    | "\u0306"
    | "\u0307"
    | "\u0308"
    | "\u030A"
    | "\u030B"
    | "\u030C"
    | "\u0327"
    | "\u0328";

type SeparatorType =
    | " "
    | "\t"
    | "\n"
    | "\r"
    | "\v"
    | "\f"
    | "!"
    | '"'
    | "#"
    | "$"
    | "%"
    | "&"
    | "'"
    | "’"
    | "("
    | ")"
    | "*"
    | "+"
    | ","
    | "-"
    | "."
    | "/"
    | ":"
    | ";"
    | "<"
    | "="
    | ">"
    | "?"
    | "@"
    | "["
    | "\\"
    | "]"
    | "^"
    | "_"
    | "`"
    | "{"
    | "|"
    | "}"
    | "~";

type DigitType = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

type CharacterClassType =
    "upper" | "lower" | "uncased" | "digit" | "separator" | "none";

type ClassOfType<Character extends string> = Character extends SeparatorType
    ? "separator"
    : Character extends DigitType
      ? "digit"
      : Uppercase<Character> extends Lowercase<Character>
        ? "uncased"
        : Character extends Uppercase<Character>
          ? "upper"
          : "lower";

type NextClassType<Text extends string> =
    Text extends `${infer Character}${string}`
        ? ClassOfType<Character>
        : "none";

type LetterClassType = "upper" | "lower" | "uncased";

/** Whether a word starts between two characters that are not separators. */
type StartsWordType<
    Previous extends CharacterClassType,
    Next extends CharacterClassType,
    After extends CharacterClassType,
> = Previous extends "none" | "separator"
    ? false
    : Previous extends "lower"
      ? Next extends "lower"
          ? false
          : true
      : Previous extends "upper"
        ? Next extends "upper"
            ? After extends "lower"
                ? true
                : false
            : Next extends "lower"
              ? false
              : true
        : Previous extends Next
          ? false
          : true;

type AddWordType<
    Words extends string[],
    Current extends string,
> = Current extends "" ? Words : [...Words, Current];

/** Reads one character at a time. It stops at 200 characters. */
type ReadWordsType<
    Text extends string,
    Words extends string[],
    Current extends string,
    Previous extends CharacterClassType,
    IsAfterApostrophe extends boolean,
    Count extends 0[],
> = Count["length"] extends 200
    ? never
    : Text extends `${infer Character}${infer Rest}`
      ? Character extends AccentType
          ? ReadWordsType<
                Rest,
                Words,
                `${Current}${Character}`,
                Previous,
                IsAfterApostrophe,
                [...Count, 0]
            >
          : ClassOfType<Character> extends "separator"
            ? Character extends "'" | "’"
                ? Previous extends LetterClassType
                    ? NextClassType<Rest> extends LetterClassType
                        ? ReadWordsType<
                              Rest,
                              Words,
                              Current,
                              Previous,
                              true,
                              [...Count, 0]
                          >
                        : ReadWordsType<
                              Rest,
                              AddWordType<Words, Current>,
                              "",
                              "none",
                              false,
                              [...Count, 0]
                          >
                    : ReadWordsType<
                          Rest,
                          AddWordType<Words, Current>,
                          "",
                          "none",
                          false,
                          [...Count, 0]
                      >
                : ReadWordsType<
                      Rest,
                      AddWordType<Words, Current>,
                      "",
                      "none",
                      false,
                      [...Count, 0]
                  >
            : (
                    IsAfterApostrophe extends true
                        ? false
                        : StartsWordType<
                              Previous,
                              ClassOfType<Character>,
                              NextClassType<Rest>
                          >
                ) extends true
              ? ReadWordsType<
                    Rest,
                    AddWordType<Words, Current>,
                    Character,
                    ClassOfType<Character>,
                    false,
                    [...Count, 0]
                >
              : ReadWordsType<
                    Rest,
                    Words,
                    `${Current}${Character}`,
                    ClassOfType<Character>,
                    false,
                    [...Count, 0]
                >
      : AddWordType<Words, Current>;

/** The words of a literal, or `never` for one of 200 characters or more. */
export type WordsType<Text extends string> = ReadWordsType<
    Text,
    [],
    "",
    "none",
    false,
    []
>;

/** Lowercases each word, uppercases its first letter and joins them. */
type JoinCapitalType<
    Words extends string[],
    Joined extends string,
> = Words extends [infer Word extends string, ...infer Rest extends string[]]
    ? JoinCapitalType<Rest, `${Joined}${Capitalize<Lowercase<Word>>}`>
    : Joined;

/** Lowercases each word and joins them with the separator. */
type JoinLowerType<
    Words extends string[],
    Separator extends string,
    Joined extends string,
> = Words extends [infer Word extends string, ...infer Rest extends string[]]
    ? JoinLowerType<
          Rest,
          Separator,
          Joined extends ""
              ? Lowercase<Word>
              : `${Joined}${Separator}${Lowercase<Word>}`
      >
    : Joined;

/** Whether the type is one known text, not `string` or a template. */
type IsLiteralType<Text extends string> =
    Record<never, never> extends Record<Text, 1> ? false : true;

/** The case a converter writes. */
export type CaseType = "camel" | "pascal" | "snake" | "kebab";

/**
 * A literal written in a case. A text that is not one literal, or that has 200
 * characters or more, gives `string`.
 */
export type ToCaseType<
    Text extends string,
    Case extends CaseType,
> = Text extends unknown
    ? IsLiteralType<Text> extends false
        ? string
        : [WordsType<Text>] extends [never]
          ? string
          : JoinCaseType<WordsType<Text>, Case>
    : never;

type JoinCaseType<
    Words extends string[],
    Case extends CaseType,
> = Case extends "camel"
    ? Words extends [infer First extends string, ...infer Rest extends string[]]
        ? JoinCapitalType<Rest, Lowercase<First>>
        : ""
    : Case extends "pascal"
      ? JoinCapitalType<Words, "">
      : JoinLowerType<Words, Case extends "snake" ? "_" : "-", "">;
