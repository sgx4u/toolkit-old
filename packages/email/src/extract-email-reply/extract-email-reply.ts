/** The line a mail program puts above the quoted message, by language. */
const attributions = [
    /^On\b.*\bwrote\s?:$/,
    /^Am\b.*\bschrieb\b.*:$/,
    /^Le\b.*\ba écrit\s?:$/,
    /^El\b.*\bescribió\s?:$/,
    /^Il\b.*\bha scritto\s?:$/,
    /^Em\b.*\bescreveu\s?:$/,
    /^Op\b.*\b(?:schreef\b.*|geschreven\s?):$/,
];
/** Longer lines are prose, and the limit keeps each pattern fast. */
const longestAttribution = 300;

/** A `-----Original Message-----` or forwarded message line. */
const separator =
    /^-{2,}\s*(?:Original Message|Forwarded message|Ursprüngliche Nachricht|Message d['’]origine|Mensaje original|Messaggio originale|Mensagem original|Oorspronkelijk bericht)\s*-{2,}$/i;

/** The line Apple Mail puts above the header block of a forwarded message. */
const forwardIntro = /^Begin forwarded message:$/i;

/** The labels of a quoted header block, such as `From:` or `*Sent:*`. */
const fromLabel = /^\*?(?:From|Von|De|Da|Van)\s?:/;
const sentLabel =
    /^\*?(?:Sent|Date|Gesendet|Datum|Envoyé|Enviado(?: el| em)?|Enviada em|Fecha|Inviato|Data|Verzonden)\s?:/;
const subjectLabel =
    /^\*?(?:Subject|Betreff|Objet|Asunto|Oggetto|Assunto|Onderwerp)\s?:/;

/** The line a phone adds below a message. */
const phoneSignatures = [
    /^Sent from my (?:(?:iPhone|iPad|iPod|Android|Samsung|Galaxy|BlackBerry|Huawei|Pixel|Xiaomi|OnePlus|Verizon|Windows Phone)\b[\w ,'-]{0,50}|phone|mobile(?: phone| device)?)\.?$/i,
    /^Get Outlook for (?:iOS|Android)\b.{0,80}$/i,
    /^(?:Von meinem (?:iPhone|iPad) gesendet|Envoyé de mon (?:iPhone|iPad)|Enviado desde mi (?:iPhone|iPad)|Inviato da(?:l mio)? (?:iPhone|iPad)|Enviado do meu (?:iPhone|iPad)|(?:Verzonden|Verstuurd) vanaf mijn (?:iPhone|iPad))\.?$/i,
];

/**
 * Keeps what the sender of a plain-text email wrote and drops the rest of the thread.
 *
 * Use it for a support ticket or a comment that is answered by email. It
 * removes:
 *
 * - lines that start with `>`, and keeps replies written between them
 * - the "On … wrote:" line, also when it is wrapped over two lines, in
 *   English, German, French, Spanish, Italian, Portuguese and Dutch
 * - everything from a quoted `From:` / `Sent:` / `Subject:` header block, an
 *   "Original Message" line or a forwarded message line
 * - everything from a "Begin forwarded message:" line above a header block
 * - everything from a `-- ` signature line
 * - lines such as "Sent from my iPhone"
 *
 * The rules read the usual forms of common mail programs, so some quoted text
 * or a signature without `-- ` can stay. An "On … wrote:" line needs a date
 * or another number. When no line below it starts with `>`, everything below
 * it is dropped.
 *
 * @returns The reply with `\n` line breaks. The text as given when nothing is removed, or when nothing would be left.
 * @example
 * extractEmailReply("Yes, Friday works.\n\nOn 3 May 2026, Sam <sam@x.com> wrote:\n> Does Friday work?") // "Yes, Friday works."
 * extractEmailReply("> Lunch?\nSure.\n> Where?\nThe usual.") // "Sure.\nThe usual."
 * extractEmailReply("> Lunch?") // "> Lunch?"
 */
export function extractEmailReply(text: string): string {
    const lines = text.split(/\r\n|\r|\n/);
    const trimmed = lines.map((line) => line.trim());
    const lastMarkIndex = trimmed
        .map((line) => line.startsWith(">"))
        .lastIndexOf(true);
    const kept: string[] = [];
    let isRemoved = false;
    let isGap = false;
    let isLastKeptBlank = false;

    for (let index = 0; index < lines.length; index += 1) {
        const line = trimmed[index]!;
        const attributionLines = countAttributionLines(trimmed, index);

        if (
            line === "--" ||
            isQuoteStart(trimmed, index) ||
            (attributionLines > 0 && lastMarkIndex < index)
        ) {
            isRemoved = true;
            break;
        }

        if (
            attributionLines > 0 ||
            line.startsWith(">") ||
            phoneSignatures.some((pattern) => pattern.test(line))
        ) {
            isRemoved = true;
            isGap = true;
            index += Math.max(attributionLines - 1, 0);
            continue;
        }

        // A removed block leaves one blank line, not one on each side.
        if (isGap && line === "" && isLastKeptBlank) continue;

        if (line !== "") isGap = false;
        kept.push(lines[index]!);
        isLastKeptBlank = line === "";
    }

    const reply = trimBlankLines(kept);

    return isRemoved && reply !== "" ? reply : text;
}

/** How many lines from `index` form an "On … wrote:" line: 0, 1 or 2. */
function countAttributionLines(lines: string[], index: number): number {
    const first = lines[index]!;
    if (isAttribution(first)) return 1;

    const second = lines[index + 1];
    const canContinue = second?.endsWith(":") && !second.startsWith(">");
    if (!canContinue) return 0;

    return /\d/.test(first) && isAttribution(`${first} ${second}`) ? 2 : 0;
}

/** Whether a quoted message with no `>` marks starts at `index`. */
function isQuoteStart(lines: string[], index: number): boolean {
    const line = lines[index]!;
    if (line.length <= longestAttribution && separator.test(line)) return true;

    // A line that introduces a header block is part of the block.
    if (/^_{10,}$/.test(line) || forwardIntro.test(line)) {
        let next = index + 1;
        while (lines[next] === "") next += 1;

        return fromLabel.test(lines[next] ?? "") && hasHeaders(lines, next);
    }

    return fromLabel.test(line) && hasHeaders(lines, index);
}

/** Whether a line is an "On … wrote:" line of a known language. */
function isAttribution(line: string): boolean {
    return (
        line.length <= longestAttribution &&
        /\d/.test(line) &&
        attributions.some((pattern) => pattern.test(line))
    );
}

/** Whether a date and a subject label follow the `From:` line at `index`. */
function hasHeaders(lines: string[], index: number): boolean {
    const block = lines.slice(index + 1, index + 7);

    return (
        block.some((line) => sentLabel.test(line)) &&
        block.some((line) => subjectLabel.test(line))
    );
}

/** Joins the lines without the blank ones at the start and the white space at the end. */
function trimBlankLines(lines: string[]): string {
    const first = lines.findIndex((line) => line.trim() !== "");

    return first === -1 ? "" : lines.slice(first).join("\n").trimEnd();
}
