import { atStart } from "../utils/boundary.util.js";

/**
 * Shape patterns that identify a secret by a known prefix, a fixed length or
 * a PEM block. Keyword-and-entropy rules are left out, so ordinary text is
 * not changed.
 *
 * Source: the default config of gitleaks
 * (https://github.com/gitleaks/gitleaks/blob/master/config/gitleaks.toml).
 *
 * MIT License
 *
 * Copyright (c) 2019 Zachary Rice
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 *
 * The JWT payload may be as short as 12 characters, shorter than the
 * gitleaks rule allows, so a small payload such as {"sub":"1"} is found.
 *
 * Discord bot tokens are not a shape rule in that config. The three-part
 * token below is the public bot-token shape.
 *
 * The shapes of Linear, Databricks, DigitalOcean and Notion `ntn_` keys are
 * those of the gitleaks config above. The shapes of Hugging Face, Groq, xAI,
 * OpenRouter, Resend, Supabase `sbp_`, Notion `secret_` and Discord webhooks
 * are those of the TruffleHog detectors
 * (https://github.com/trufflesecurity/trufflehog/tree/main/pkg/detectors).
 * The shapes of Google OAuth secrets and tokens and of Telegram bot tokens
 * are those of the Nosey Parker rules
 * (https://github.com/praetorian-inc/noseyparker). Only the prefix is taken
 * from the provider for Stripe webhook secrets (`whsec_`), Supabase secret
 * keys (`sb_secret_`) and Anthropic OAuth tokens (`sk-ant-oat01-`), whose
 * length is not published, so their length range is wide.
 *
 * `Authorization` values follow RFC 7235, `Basic` RFC 7617 and URL user
 * information RFC 3986.
 */

/** One secret kind and the linear expression that finds it. */
export type SecretPatternType = {
    kind: string;
    /**
     * With a capture group, only the group is the secret, and it ends the
     * match.
     */
    expression: RegExp;
    /** Says whether a match is a secret, when the shape alone cannot. */
    isSecret?: (secret: string) => boolean;
};

/**
 * Patterns in match order. `findSecrets` settles matches that overlap.
 *
 * Each expression is global and linear: a prefix, a run, or a delimiter
 * pair. A run that can start again inside itself has a longest length, so a JSON Web Token header over 4,096 characters is not found.
 */
export const secretPatterns: readonly SecretPatternType[] =
    /* @__PURE__ */ listSecretPatterns();

/** Builds the patterns, in the order they are tried. */
function listSecretPatterns(): SecretPatternType[] {
    return [
        {
            kind: "github",
            expression: atStart(
                /(?:ghp|gho|ghu|ghs|ghr)_[0-9a-zA-Z]{36}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "github",
            expression: atStart(/github_pat_\w{82}(?![A-Za-z0-9])/g),
        },
        {
            kind: "gitlab",
            expression: atStart(/glpat-[\w-]{20}(?![A-Za-z0-9])/g),
        },
        {
            kind: "gitlab",
            expression: atStart(
                /glpat-[0-9a-zA-Z_-]{27,300}\.[0-9a-z]{2}[0-9a-z]{7}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "aws",
            expression: atStart(
                /(?:A3T[A-Z0-9]|AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "stripe",
            expression: atStart(
                /(?:sk|rk)_(?:test|live|prod)_[a-zA-Z0-9]{10,99}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "openai",
            expression: atStart(
                /(?:sk-(?:proj|svcacct|admin)-(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})|sk-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20})(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "anthropic",
            expression: atStart(
                /sk-ant-(?:admin01|api03)-[a-zA-Z0-9_-]{93}AA(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "slack",
            expression: atStart(
                /xapp-\d-[A-Z0-9]+-\d+-[a-z0-9]+(?![A-Za-z0-9])/gi,
            ),
        },
        {
            kind: "slack",
            expression: atStart(
                /xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]*(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "slack",
            expression: atStart(
                /xoxe\.xox[bp]-\d-[A-Z0-9]{163,166}(?![A-Za-z0-9])/gi,
            ),
        },
        {
            kind: "slack",
            expression: atStart(/xoxe-\d-[A-Z0-9]{146}(?![A-Za-z0-9])/gi),
        },
        {
            kind: "slack",
            expression: atStart(
                /xoxb-[0-9]{8,14}-[a-zA-Z0-9]{18,26}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "slack",
            expression: atStart(
                /xox[os]-\d+-\d+-\d+-[a-fA-F\d]+(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "slack",
            expression: atStart(
                /xox[ar]-(?:\d-)?[0-9a-zA-Z]{8,48}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "slack",
            expression: atStart(
                /xox[pe](?:-[0-9]{10,13}){3}-[a-zA-Z0-9-]{28,34}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "slackWebhook",
            expression:
                /(?:https?:\/\/)?hooks\.slack\.com\/(?:services|workflows|triggers)\/[\w+/=-]{43,}/g,
        },
        {
            kind: "google",
            expression: atStart(/AIza[\w-]{35}(?![A-Za-z0-9])/g),
        },
        {
            kind: "npm",
            expression: atStart(/npm_[a-z0-9]{36}(?![A-Za-z0-9])/gi),
        },
        {
            kind: "pypi",
            expression: atStart(
                /pypi-AgEIcHlwaS5vcmc[\w-]{50,1000}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "sendgrid",
            expression: atStart(/SG\.[A-Za-z0-9=_.-]{66}(?![A-Za-z0-9])/g),
        },
        {
            kind: "twilio",
            expression: atStart(/SK[0-9a-fA-F]{32}(?![A-Za-z0-9])/g),
        },
        {
            kind: "shopify",
            expression: atStart(
                /shp(?:at|ca|pa|ss)_[a-fA-F0-9]{32}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "discord",
            expression: atStart(
                /[MNO][A-Za-z\d_-]{23,64}\.[\w-]{6}\.[\w-]{27,}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "jwt",
            expression: atStart(
                /ey[\w-]{17,4096}={0,2}\.ey[\w-]{10,}={0,2}\.[\w-]*={0,2}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "anthropic",
            expression: atStart(/sk-ant-oat01-[\w-]{32,300}(?![A-Za-z0-9])/g),
        },
        {
            kind: "huggingface",
            expression: atStart(
                /(?:hf|api_org)_[a-zA-Z0-9]{34}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "groq",
            expression: atStart(/gsk_[a-zA-Z0-9]{52}(?![A-Za-z0-9])/g),
        },
        {
            kind: "xai",
            expression: atStart(/xai-\w{80}(?![A-Za-z0-9])/g),
        },
        {
            kind: "openrouter",
            expression: atStart(/sk-or-v1-[0-9a-f]{64}(?![A-Za-z0-9])/g),
        },
        {
            kind: "google",
            expression: atStart(/GOCSPX-[\w-]{28}(?![A-Za-z0-9])/g),
        },
        {
            kind: "google",
            expression: atStart(/ya29\.[\w-]{20,2048}(?![A-Za-z0-9])/g),
        },
        {
            kind: "stripe",
            expression: atStart(/whsec_[A-Za-z0-9]{32,256}(?![A-Za-z0-9])/g),
        },
        {
            kind: "digitalocean",
            expression: atStart(
                /(?:dop|doo|dor)_v1_[a-f0-9]{64}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "supabase",
            expression: atStart(
                /(?:sbp_[a-z0-9]{40}|sb_secret_[\w-]{20,128})(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "linear",
            expression: atStart(/lin_api_[a-zA-Z0-9]{40}(?![A-Za-z0-9])/g),
        },
        {
            kind: "notion",
            expression: atStart(
                /(?:ntn_[0-9]{11}[A-Za-z0-9]{35}|secret_[A-Za-z0-9]{43})(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "databricks",
            expression: atStart(/dapi[a-f0-9]{32}(?:-\d)?(?![A-Za-z0-9])/g),
        },
        {
            kind: "resend",
            expression: atStart(
                /re_[1-9A-HJ-NP-Za-km-z]{8}_[1-9A-HJ-NP-Za-km-z]{24}(?![A-Za-z0-9])/g,
            ),
        },
        {
            kind: "telegram",
            expression: atStart(
                /\d{8,10}:AA[\w-]{32,33}(?![A-Za-z0-9])/g,
                "\\d",
            ),
        },
        {
            kind: "discord",
            expression:
                /https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/(?:v\d{1,2}\/)?webhooks\/\d{17,20}\/[\w-]{60,100}/g,
        },
        // The value of an `Authorization` header, whatever its shape.
        {
            kind: "authorization",
            expression:
                /authorization["']?[ \t]{0,8}[:=][ \t]{0,8}["']?(?:bearer|basic|token|apikey)\s{1,8}([\w.~+/=|:!%-]+)/dgi,
        },
        // `Bearer` without the header name, when the value looks like a token.
        {
            kind: "authorization",
            expression: atStart(/bearer\s{1,8}([\w.~+/=|:!%-]{8,})/dgi),
            // Words such as `authentication/authorization` are prose.
            isSecret: (value) =>
                !/^[a-z]+(?:\/[a-z]+)*$/.test(value) &&
                /\d|[a-z][A-Z]|[_+/=~]/.test(value),
        },
        // `Basic` without the header name, when the value is `user:password`.
        {
            kind: "authorization",
            expression: atStart(/basic\s{1,8}([A-Za-z0-9+/]{4,}={0,2})/dgi),
            isSecret: isBasicCredentials,
        },
        // The password of `scheme://user:password@host`.
        {
            kind: "urlPassword",
            expression:
                /:\/\/[^\s/?#"'<>:[]{0,256}:(?!\d{1,5}[,;][\w.-]{0,64}=)([^\s/?#"'<>]+)(?=@)/dg,
        },
        // A password that holds `/`, `?` or `#` without percent-encoding.
        {
            kind: "urlPassword",
            expression:
                /:\/\/[^\s/?#"'<>:[]{0,256}:(?!\d{1,5}(?:[/?#]|[,;][\w.-]{0,64}=))([^\s"'<>@/?#]{0,256}[/?#][^\s"'<>@]{0,256})(?=@)/dg,
        },
    ];
}

/** Whether `value` is Base64 of a `user:password` pair. */
function isBasicCredentials(value: string): boolean {
    const digits = value.replace(/=+$/, "");
    if (digits.length % 4 === 1) return false;

    // The password may hold any bytes, such as those of UTF-8 letters.
    return /^[^\p{Cc}:]*:/u.test(atob(digits));
}
