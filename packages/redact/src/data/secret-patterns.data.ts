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
 */

/** One secret kind and the linear expression that finds it. */
export type SecretPatternType = {
    kind: string;
    expression: RegExp;
};

/**
 * Patterns in match order. A later overlapping match is dropped.
 *
 * Each expression is global and linear: a prefix, a bounded run, or a
 * delimiter pair.
 */
export const secretPatterns: readonly SecretPatternType[] = [
    {
        kind: "github",
        expression:
            /(?<![A-Za-z0-9])(?:ghp|gho|ghu|ghs|ghr)_[0-9a-zA-Z]{36}(?![A-Za-z0-9])/g,
    },
    {
        kind: "github",
        expression: /(?<![A-Za-z0-9])github_pat_\w{82}(?![A-Za-z0-9])/g,
    },
    {
        kind: "gitlab",
        expression: /(?<![A-Za-z0-9])glpat-[\w-]{20}(?![A-Za-z0-9])/g,
    },
    {
        kind: "gitlab",
        expression:
            /(?<![A-Za-z0-9])glpat-[0-9a-zA-Z_-]{27,300}\.[0-9a-z]{2}[0-9a-z]{7}(?![A-Za-z0-9])/g,
    },
    {
        kind: "aws",
        expression:
            /(?<![A-Za-z0-9])(?:A3T[A-Z0-9]|AKIA|ASIA|ABIA|ACCA)[A-Z2-7]{16}(?![A-Za-z0-9])/g,
    },
    {
        kind: "stripe",
        expression:
            /(?<![A-Za-z0-9])(?:sk|rk)_(?:test|live|prod)_[a-zA-Z0-9]{10,99}(?![A-Za-z0-9])/g,
    },
    {
        kind: "openai",
        expression:
            /(?<![A-Za-z0-9])(?:sk-(?:proj|svcacct|admin)-(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})|sk-[a-zA-Z0-9]{20}T3BlbkFJ[a-zA-Z0-9]{20})(?![A-Za-z0-9])/g,
    },
    {
        kind: "anthropic",
        expression:
            /(?<![A-Za-z0-9])sk-ant-(?:admin01|api03)-[a-zA-Z0-9_-]{93}AA(?![A-Za-z0-9])/g,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xapp-\d-[A-Z0-9]+-\d+-[a-z0-9]+(?![A-Za-z0-9])/gi,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]*(?![A-Za-z0-9])/g,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xoxe\.xox[bp]-\d-[A-Z0-9]{163,166}(?![A-Za-z0-9])/gi,
    },
    {
        kind: "slack",
        expression: /(?<![A-Za-z0-9])xoxe-\d-[A-Z0-9]{146}(?![A-Za-z0-9])/gi,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xoxb-[0-9]{8,14}-[a-zA-Z0-9]{18,26}(?![A-Za-z0-9])/g,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xox[os]-\d+-\d+-\d+-[a-fA-F\d]+(?![A-Za-z0-9])/g,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xox[ar]-(?:\d-)?[0-9a-zA-Z]{8,48}(?![A-Za-z0-9])/g,
    },
    {
        kind: "slack",
        expression:
            /(?<![A-Za-z0-9])xox[pe](?:-[0-9]{10,13}){3}-[a-zA-Z0-9-]{28,34}(?![A-Za-z0-9])/g,
    },
    {
        kind: "slackWebhook",
        expression:
            /(?:https?:\/\/)?hooks\.slack\.com\/(?:services|workflows|triggers)\/[\w+/=-]{43,}/g,
    },
    {
        kind: "google",
        expression: /(?<![A-Za-z0-9])AIza[\w-]{35}(?![A-Za-z0-9])/g,
    },
    {
        kind: "npm",
        expression: /(?<![A-Za-z0-9])npm_[a-z0-9]{36}(?![A-Za-z0-9])/gi,
    },
    {
        kind: "pypi",
        expression:
            /(?<![A-Za-z0-9])pypi-AgEIcHlwaS5vcmc[\w-]{50,1000}(?![A-Za-z0-9])/g,
    },
    {
        kind: "sendgrid",
        expression: /(?<![A-Za-z0-9])SG\.[A-Za-z0-9=_.-]{66}(?![A-Za-z0-9])/g,
    },
    {
        kind: "twilio",
        expression: /(?<![A-Za-z0-9])SK[0-9a-fA-F]{32}(?![A-Za-z0-9])/g,
    },
    {
        kind: "shopify",
        expression:
            /(?<![A-Za-z0-9])shp(?:at|ca|pa|ss)_[a-fA-F0-9]{32}(?![A-Za-z0-9])/g,
    },
    {
        kind: "discord",
        expression:
            /(?<![A-Za-z0-9])[MNO][A-Za-z\d_-]{23,}\.[\w-]{6}\.[\w-]{27,}(?![A-Za-z0-9])/g,
    },
    {
        kind: "jwt",
        expression:
            /(?<![A-Za-z0-9])ey[\w-]{17,}={0,2}\.ey[\w-]{10,}={0,2}\.[\w-]*={0,2}(?![A-Za-z0-9])/g,
    },
];
