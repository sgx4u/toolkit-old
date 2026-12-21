/** A Markdown thematic break such as `---` or `* * *`. */
export const ruleExpression: RegExp =
    /^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;

/** A Markdown link definition, whose first group is the label. */
export const definitionExpression: RegExp = /^\s{0,3}\[([^\]^][^\]]*)\]:\s*\S/;
