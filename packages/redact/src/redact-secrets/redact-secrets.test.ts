import { describe, expect, it } from "vitest";
import { redactSecrets } from "./redact-secrets.js";

// An empty piece inside each fake token, so that secret scanners do not read
// a test value in this file as a real key.
const cut = "";
const privateKeyHeader = `-----BEGIN PRIVATE${cut} KEY-----`;
const privateKeyFooter = `-----END PRIVATE${cut} KEY-----`;

const github = `gh${cut}p_abcdefghijklmnopqrstuvwxyz1234567890`;
const gitlab = `gl${cut}pat-abcdefghij1234567890`;
const aws = `AK${cut}IAIOSFODNN7EXAMPLE`;
const stripe = `sk${cut}_test_51FakeStripeKeyValue12`;
const openai = `sk-abcdefghijklmnopqrstT3Blb${cut}kFJabcdefghij1234567890`;
const anthropic = `sk-ant-api03-${"a".repeat(93)}AA`;
const slack = `xo${cut}xb-1234567890-1234567890123-abcDEF`;
const slackWebhook = `https://hoo${cut}ks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX`;
const google = `AIza${"A".repeat(35)}`;
const npm = `np${cut}m_abcdefghijklmnopqrstuvwxyz1234567890`;
const pypi = `pypi-AgEIcHlwaS5vcmc${"a".repeat(50)}`;
const sendgrid = `SG.${"a".repeat(66)}`;
const twilio = `SK${"a".repeat(32)}`;
const shopify = `shpat_${"a".repeat(32)}`;
const discord = `M${"a".repeat(23)}.${"b".repeat(6)}.${"c".repeat(27)}`;
const jwt = `ey${cut}JhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signaturex`;
const privateKey = [privateKeyHeader, "A".repeat(64), privateKeyFooter].join(
    "\n",
);

describe("redactSecrets", () => {
    it("redacts a real-shaped fake value of every kind", () => {
        const samples: [string, string][] = [
            [github, "github"],
            [`gh${cut}o_abcdefghijklmnopqrstuvwxyz1234567890`, "github"],
            [`gh${cut}u_abcdefghijklmnopqrstuvwxyz1234567890`, "github"],
            [`gh${cut}s_abcdefghijklmnopqrstuvwxyz1234567890`, "github"],
            [`gh${cut}r_abcdefghijklmnopqrstuvwxyz1234567890`, "github"],
            [`github_pat_${"a".repeat(82)}`, "github"],
            [gitlab, "gitlab"],
            [aws, "aws"],
            [stripe, "stripe"],
            [`rk${cut}_live_51FakeStripeKeyValue12`, "stripe"],
            [openai, "openai"],
            [anthropic, "anthropic"],
            [slack, "slack"],
            [slackWebhook, "slackWebhook"],
            [google, "google"],
            [npm, "npm"],
            [pypi, "pypi"],
            [sendgrid, "sendgrid"],
            [twilio, "twilio"],
            [shopify, "shopify"],
            [discord, "discord"],
            [jwt, "jwt"],
            [privateKey, "privateKey"],
        ];
        for (const [secret] of samples) {
            expect(redactSecrets(`before ${secret} after`)).toBe(
                "before [REDACTED] after",
            );
        }
    });

    it("leaves ordinary text unchanged", () => {
        const ordinary = [
            "hello world",
            "ghp_short",
            "AKIA123",
            "sk_test_short",
            "the word discord appears with deadbeef",
            "https://example.com/hooks",
            "BEGIN PRIVATE KEY without markers",
            "-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----",
            `${privateKeyHeader}\nshort\n${privateKeyFooter}`,
        ];
        for (const text of ordinary) {
            expect(redactSecrets(text)).toBe(text);
        }
    });

    it("uses a custom replacement and a replacement function", () => {
        expect(redactSecrets({ text: github, replacement: "***" })).toBe("***");
        expect(
            redactSecrets({
                text: `key ${github}`,
                replacement: (kind, matched) => `${kind}:${matched.length}`,
            }),
        ).toBe("key github:40");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "plain" });
        expect(redactSecrets(input)).toBe("plain");
        expect(input).toEqual({ text: "plain" });
    });
    it("scans many headers before a bad footer in linear time", () => {
        const text = privateKeyHeader.repeat(20_000) + "-----END x-----";
        const started = performance.now();
        expect(redactSecrets(text)).toBe(text);
        expect(performance.now() - started).toBeLessThan(500);
    });
    it("replaces a whole JWT with Base64 padding in any part", () => {
        const signature = "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
        const samples = [
            `ey${cut}JhbGciOiJub25lIn0=.eyJzdWIiOiIxMjM0NSJ9.${signature}`,
            `ey${cut}JhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0=.${signature}`,
            `ey${cut}JhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSJ9.${signature}=`,
        ];
        for (const token of samples) {
            expect(redactSecrets(`Bearer ${token}`)).toBe("Bearer [REDACTED]");
            expect(redactSecrets(`"${token}"`)).toBe('"[REDACTED]"');
        }
    });

    it("finishes a long run of JWT-like parts in linear time", () => {
        const text =
            "ey".repeat(50_000) +
            ".eyAAAAAAAAAAAAAAAAAAA." +
            "A".repeat(100_000) +
            "=B";
        const started = performance.now();
        redactSecrets(text);
        expect(performance.now() - started).toBeLessThan(500);
    });
    it("replaces a JWT with a short payload", () => {
        const token = `ey${cut}JhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`;
        expect(redactSecrets(`auth ${token}`)).toBe("auth [REDACTED]");
    });
    it("replaces a whole token that ends in - or =", () => {
        const google = `AIza${"A".repeat(34)}-`;
        expect(redactSecrets(google)).toBe("[REDACTED]");
        expect(redactSecrets(`key=${google}`)).toBe("key=[REDACTED]");
        expect(redactSecrets(`glpat-${"a".repeat(19)}-`)).toBe("[REDACTED]");
        expect(
            redactSecrets(`xo${cut}xb-1234567890-1234567890123-abcDEF-`),
        ).toBe("[REDACTED]");
        expect(redactSecrets(`SG.${"a".repeat(65)}=`)).toBe("[REDACTED]");
    });

    it("replaces a JWT whose header holds - or _", () => {
        expect(
            redactSecrets(
                `ey${cut}JhbGciOiJIUzI1NiIsImtpZCI6Ij4-PiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signaturexx`,
            ),
        ).toBe("[REDACTED]");
        expect(
            redactSecrets(
                `ey${cut}JhbGciOiJIUzI1NiIsImtpZCI6Ij8_PyJ9.eyJzdWIiOiIxIn0.signaturexx`,
            ),
        ).toBe("[REDACTED]");
    });
    it("keeps the text around a key block after a wide lower case", () => {
        const block = `${privateKeyHeader}\n${"A".repeat(64)}\n${privateKeyFooter}`;
        expect(redactSecrets(`\u0130${block}`)).toBe("\u0130[REDACTED]");
        const inner = `${privateKeyHeader}\n\u0130${"A".repeat(64)}\n${privateKeyFooter}`;
        expect(redactSecrets(`before\n${inner}\nafter`)).toBe(
            "before\n[REDACTED]\nafter",
        );
    });

    it("replaces a SendGrid key, a Discord token and a Slack workflow URL whole", () => {
        expect(
            redactSecrets(
                `Use SG${cut}.Ab3_-dEfGhIjKlMnOpQrSt.UvWxYz0123456789AbCdEfGhIjKlMnOpQrStUvWxYz0.`,
            ),
        ).toBe("Use [REDACTED].");
        expect(
            redactSecrets(
                `DISCORD_TOKEN=OT${cut}gxMzQ2MzQwMDQ0ODAwMDAw.G8f3kQ.nnnnnnnnnnnnnnnnnnnnnnnnnnn`,
            ),
        ).toBe("DISCORD_TOKEN=[REDACTED]");
        expect(
            redactSecrets(
                `see https://hoo${cut}ks.slack.com/workflows/T024BE7LD/A024BE7JD/399837339837/XXXXXXXXXXXXXXXXXXXXXXXX please`,
            ),
        ).toBe("see [REDACTED] please");
    });
    it("replaces an unsecured JWT with an empty signature", () => {
        const token = `ey${cut}JhbGciOiJub25lIn0.eyJzdWIiOiIxMjM0NTY3ODkwIn0.`;
        expect(redactSecrets(`Bearer ${token}`)).toBe("Bearer [REDACTED]");
        expect(redactSecrets(`{"access_token":"${token}"}`)).toBe(
            '{"access_token":"[REDACTED]"}',
        );
    });
    it("replaces a token joined to text by an underscore", () => {
        const github = `gh${cut}p_abcdefghijklmnopqrstuvwxyz1234567890`;
        expect(redactSecrets(`token_${github}`)).toBe("token_[REDACTED]");
        expect(redactSecrets(`_${github}`)).toBe("_[REDACTED]");
        expect(redactSecrets(`${github}_`)).toBe("[REDACTED]_");
        expect(redactSecrets(`x_shpat_${"a".repeat(32)}`)).toBe("x_[REDACTED]");
        expect(redactSecrets(`ghp_${"a".repeat(37)}`)).toBe(
            `ghp_${"a".repeat(37)}`,
        );
    });
    it("replaces a full-length key followed by _, - or =", () => {
        const google = `AIza${"A".repeat(35)}`;
        expect(redactSecrets(`${google}_`)).toBe("[REDACTED]_");
        expect(redactSecrets(`${google}-x`)).toBe("[REDACTED]-x");
        expect(redactSecrets(`gl${cut}pat-abcdefghij1234567890_`)).toBe(
            "[REDACTED]_",
        );
        expect(redactSecrets(`${openai}_`)).toBe("[REDACTED]_");
        expect(redactSecrets(`SG.${"a".repeat(66)}=`)).toBe("[REDACTED]=");
        expect(redactSecrets(`SG.${"a".repeat(66)}_`)).toBe("[REDACTED]_");
    });
    it("ends a JWT at a slash, which base64url does not use", () => {
        expect(
            redactSecrets(
                `https://example.com/ey${cut}JhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.c2lnbmF0dXJl/file`,
            ),
        ).toBe("https://example.com/[REDACTED]/file");
    });
});

describe("redactSecrets, more shapes", () => {
    const hex = "a1".repeat(32);

    it.each([
        ["huggingface", `h${cut}f_${"a".repeat(34)}`],
        ["huggingface", `api_${cut}org_${"a".repeat(34)}`],
        ["groq", `gs${cut}k_${"a".repeat(52)}`],
        ["xai", `xa${cut}i-${"a".repeat(80)}`],
        ["openrouter", `sk-or${cut}-v1-${hex}`],
        ["anthropic", `sk-ant${cut}-oat01-${"a".repeat(90)}`],
        ["google", `GOC${cut}SPX-${"a".repeat(28)}`],
        ["google", `ya${cut}29.${"a".repeat(60)}`],
        ["stripe", `wh${cut}sec_${"a".repeat(32)}`],
        ["digitalocean", `dop${cut}_v1_${hex}`],
        ["supabase", `sb_${cut}secret_${"a".repeat(31)}`],
        ["supabase", `sb${cut}p_${"a".repeat(40)}`],
        ["linear", `lin_${cut}api_${"a".repeat(40)}`],
        ["notion", `nt${cut}n_${"1".repeat(11)}${"a".repeat(35)}`],
        ["notion", `sec${cut}ret_${"a".repeat(43)}`],
        ["databricks", `da${cut}pi${"a1".repeat(16)}-2`],
        ["resend", `r${cut}e_${"a".repeat(8)}_${"b".repeat(24)}`],
        ["telegram", `123456789:A${cut}A${"b".repeat(33)}`],
        [
            "discord",
            `https://discord${cut}.com/api/webhooks/${"1".repeat(18)}/${"a".repeat(68)}`,
        ],
    ])("replaces a %s secret", (kind, secret) => {
        expect(
            redactSecrets({
                text: `before ${secret} after`,
                replacement: (found) => found,
            }),
        ).toBe(`before ${kind} after`);
    });

    it.each([
        ["Authorization: Bearer abc", "Authorization: Bearer [REDACTED]"],
        ['"authorization":"Token abc"', '"authorization":"Token [REDACTED]"'],
        [
            "Proxy-Authorization: Basic zz",
            "Proxy-Authorization: Basic [REDACTED]",
        ],
        ["sent bearer abc123def456.", "sent bearer [REDACTED]."],
        ["Bearer\u00a0AbCdEfGhIj", "Bearer\u00a0[REDACTED]"],
        ["Basic dTpw", "Basic [REDACTED]"],
        ["https://u:hunter2@h/x", "https://u:[REDACTED]@h/x"],
        ["db redis://:pw@cache:6379", "db redis://:[REDACTED]@cache:6379"],
        ["postgres://u:pa/ss@h/db", "postgres://u:[REDACTED]@h/db"],
    ])("replaces only the value in %s", (text, expected) => {
        expect(redactSecrets(text)).toBe(expected);
    });

    it.each([
        "the bearer of responsibility",
        "Bearer authentication-based access",
        "Basic understanding of it",
        "Basic aGVsbG8=",
        "Basic abcde",
        "http://localhost:3000/@user",
        "http://[::1]:80/a@b",
        "ssh://git@github.com:22/a",
        "see http://a.example: ask jane@example.com",
        "re_export_of_the_module and secret_santa_list",
        "hf_model, gsk_key, xai-client, dapi_client, whsec_test",
        "sb_secret_key, lin_api_url, ntn_1 and ya29.x",
        "at 12345678:AAbb",
    ])("leaves %s as it is", (text) => {
        expect(redactSecrets(text)).toBe(text);
    });

    it.each([
        "1|AbCdEf0123456789ZyXw",
        "abc123:s3cretvalue99",
        "00Dxx0000001gPL!AQ4AQFh0",
        "abc123%3Ds3cretvalue99",
    ])("hides the whole Authorization value %s", (token) => {
        for (const scheme of ["Bearer", "ApiKey"]) {
            expect(redactSecrets(`Authorization: ${scheme} ${token}`)).toBe(
                `Authorization: ${scheme} [REDACTED]`,
            );
        }
        expect(redactSecrets(`Bearer ${token}`)).toBe("Bearer [REDACTED]");
    });

    it("leaves the mark that ends a clause", () => {
        expect(redactSecrets("Authorization: Bearer abc123: expired")).toBe(
            "Authorization: Bearer [REDACTED]: expired",
        );
        expect(redactSecrets("postgres://u:hunter2!@db/app")).toBe(
            "postgres://u:[REDACTED]@db/app",
        );
    });

    it("reads words joined by a slash as prose without the header name", () => {
        const text = "Use Bearer authentication/authorization headers.";
        expect(redactSecrets(text)).toBe(text);
        expect(
            redactSecrets("Authorization: Bearer authentication/authorization"),
        ).toBe("Authorization: Bearer [REDACTED]");
    });

    it("finds a secret right after an escape of escaped or encoded text", () => {
        expect(
            redactSecrets(JSON.stringify({ log: `key:\n${github}\t${aws}` })),
        ).toBe('{"log":"key:\\n[REDACTED]\\t[REDACTED]"}');
        for (const escape of ["%3D", "%20", "\\u003d", "\\x3d", "\\r"]) {
            expect(redactSecrets(`token${escape}${github}`)).toBe(
                `token${escape}[REDACTED]`,
            );
        }
        expect(redactSecrets(`word${github}`)).toBe(`word${github}`);
    });

    it("finds a JSON Web Token with a large header", () => {
        const token = `ey${"J".repeat(4000)}.eyJzdWIiOiIxIn0.abc`;
        expect(redactSecrets(token)).toBe("[REDACTED]");
    });
});

describe("redactSecrets, a port followed by an address", () => {
    it.each([
        "GET http://localhost:3000,user=jane@example.com",
        "jdbc:postgresql://db:5432;user=jane@example.com",
    ])("leaves %s", (text) => {
        expect(redactSecrets(text)).toBe(text);
    });

    it("still hides a password that starts with digits and a comma", () => {
        expect(redactSecrets("redis://app:2024,Secret@host")).toBe(
            "redis://app:[REDACTED]@host",
        );
    });
});

describe("redactSecrets, long values", () => {
    it("replaces a long URL password and a long Bearer value whole", () => {
        const long = "a1".repeat(6000);
        expect(redactSecrets(`db://admin:${long}@host`)).toBe(
            "db://admin:[REDACTED]@host",
        );
        expect(redactSecrets(`Bearer ${long}`)).toBe("Bearer [REDACTED]");
        expect(redactSecrets(`Authorization: Token ${long}`)).toBe(
            "Authorization: Token [REDACTED]",
        );
    });
});
