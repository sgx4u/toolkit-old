/** How a mail provider reads the part of an address before the `@`. */
export type EmailMailboxRuleType = {
    /** The domains with this rule. */
    domains: readonly string[];
    /** The character that starts a tag. The tag does not change the mailbox. */
    tag: "+" | "-";
    /** Characters that do not change the mailbox. */
    ignored?: RegExp;
    /** The domain that stands for all of them, when they share each mailbox. */
    domain?: string;
};

/**
 * The mail providers that deliver several spellings of an address to one
 * mailbox. A provider is listed only when a tagged address cannot belong to
 * another person, because its user names cannot hold the tag character.
 *
 * Sources:
 * - Gmail, dots and `googlemail.com`: https://support.google.com/mail/answer/7436150 and https://support.google.com/mail/answer/10313
 * - Outlook.com, Hotmail, Live and MSN, `+tag`: https://learn.microsoft.com/en-us/exchange/recipients-in-exchange-online/plus-addressing-in-exchange-online
 * - Fastmail, `+tag`: https://www.fastmail.com/help/articles/360060591053/
 * - Proton, `+tag`, `.`, `-`, `_` and its domains: https://proton.me/support/addresses-and-aliases and https://proton.me/support/pm-me-addresses
 * - Yahoo, disposable addresses `nickname-keyword`: https://help.yahoo.com/kb/SLN36718.html
 * - iCloud delivers `+tag`, which Apple does not document.
 */
export const emailMailboxRules: readonly EmailMailboxRuleType[] = [
    {
        domains: ["gmail.com", "googlemail.com"],
        tag: "+",
        ignored: /\./g,
        domain: "gmail.com",
    },
    {
        domains: ["proton.me", "protonmail.com", "protonmail.ch", "pm.me"],
        tag: "+",
        ignored: /[._-]/g,
        domain: "proton.me",
    },
    {
        domains: [
            "hotmail.be",
            "hotmail.ca",
            "hotmail.co.jp",
            "hotmail.co.uk",
            "hotmail.com",
            "hotmail.com.ar",
            "hotmail.com.au",
            "hotmail.com.br",
            "hotmail.com.mx",
            "hotmail.de",
            "hotmail.es",
            "hotmail.fr",
            "hotmail.it",
            "hotmail.nl",
            "live.ca",
            "live.co.uk",
            "live.com",
            "live.com.au",
            "live.com.mx",
            "live.de",
            "live.fr",
            "live.it",
            "live.nl",
            "msn.com",
            "outlook.com",
            "outlook.com.au",
            "outlook.de",
            "outlook.es",
            "outlook.fr",
            "outlook.it",
            "outlook.jp",
        ],
        tag: "+",
    },
    { domains: ["fastmail.com", "fastmail.fm"], tag: "+" },
    { domains: ["icloud.com", "me.com", "mac.com"], tag: "+" },
    {
        domains: [
            "yahoo.ca",
            "yahoo.co.in",
            "yahoo.co.uk",
            "yahoo.com",
            "yahoo.com.ar",
            "yahoo.com.au",
            "yahoo.com.br",
            "yahoo.com.mx",
            "yahoo.de",
            "yahoo.es",
            "yahoo.fr",
            "yahoo.in",
            "yahoo.it",
            "ymail.com",
            "rocketmail.com",
        ],
        tag: "-",
    },
];
