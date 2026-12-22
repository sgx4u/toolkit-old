/**
 * Issuer identification prefixes used by `getCreditCardBrand`.
 *
 * Visa, Mastercard, American Express, Discover, Diners Club, JCB,
 * UnionPay, Maestro, RuPay, Mir and Troy prefixes are the ranges in the
 * English Wikipedia article "Payment card number", section "Issuer
 * identification number (IIN)", retrieved 2026-12-21:
 * https://en.wikipedia.org/wiki/Payment_card_number
 *
 * Diners Club `300`–`305` is the published refinement of Wikipedia's
 * `30` used by Braintree `credit-card-type` (MIT). Elo prefixes and
 * Hipercard `606282` are the ranges in that same library, which cites
 * the networks' published BIN lists:
 * https://github.com/braintree/credit-card-type
 *
 * Wikipedia text is available under Creative Commons Attribution-ShareAlike
 * 4.0. Braintree `credit-card-type` is MIT:
 *
 * Copyright (c) 2014 Braintree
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
 * JCB `2131` and `1800`, UnionPay `81`, Maestro's broad `50`/`56`–`67`
 * blocks, Troy's Discover co-branded `65` BINs, Elo ranges that appear
 * in only one secondary list, and Hipercard `384`/`60` are left out:
 * they were not confirmed on the Wikipedia table.
 */
export type CardIinRangeType = {
    brand:
        | "visa"
        | "mastercard"
        | "american-express"
        | "discover"
        | "diners-club"
        | "jcb"
        | "unionpay"
        | "maestro"
        | "rupay"
        | "mir"
        | "elo"
        | "hipercard"
        | "troy";
    start: string;
    end: string;
};

export const cardIinRanges: CardIinRangeType[] = [
    { brand: "american-express", start: "34", end: "34" },
    { brand: "american-express", start: "37", end: "37" },
    { brand: "diners-club", start: "300", end: "305" },
    { brand: "diners-club", start: "36", end: "36" },
    { brand: "diners-club", start: "38", end: "38" },
    { brand: "diners-club", start: "39", end: "39" },
    { brand: "jcb", start: "3528", end: "3589" },
    { brand: "rupay", start: "353", end: "353" },
    { brand: "rupay", start: "356", end: "356" },
    { brand: "visa", start: "4", end: "4" },
    { brand: "elo", start: "401178", end: "401179" },
    { brand: "elo", start: "431274", end: "431274" },
    { brand: "elo", start: "438935", end: "438935" },
    { brand: "elo", start: "451416", end: "451416" },
    { brand: "elo", start: "457393", end: "457393" },
    { brand: "elo", start: "457631", end: "457632" },
    { brand: "mastercard", start: "51", end: "55" },
    { brand: "mastercard", start: "2221", end: "2720" },
    { brand: "maestro", start: "5018", end: "5018" },
    { brand: "maestro", start: "5020", end: "5020" },
    { brand: "maestro", start: "5038", end: "5038" },
    { brand: "maestro", start: "5893", end: "5893" },
    { brand: "elo", start: "504175", end: "504175" },
    { brand: "elo", start: "506699", end: "506778" },
    { brand: "elo", start: "509000", end: "509999" },
    { brand: "rupay", start: "508", end: "508" },
    { brand: "mir", start: "2200", end: "2204" },
    { brand: "discover", start: "6011", end: "6011" },
    { brand: "discover", start: "644", end: "649" },
    { brand: "discover", start: "65", end: "65" },
    { brand: "discover", start: "622126", end: "622925" },
    { brand: "unionpay", start: "62", end: "62" },
    { brand: "maestro", start: "6304", end: "6304" },
    { brand: "maestro", start: "6759", end: "6759" },
    { brand: "maestro", start: "6761", end: "6763" },
    { brand: "rupay", start: "60", end: "60" },
    { brand: "rupay", start: "65", end: "65" },
    { brand: "rupay", start: "81", end: "81" },
    { brand: "rupay", start: "82", end: "82" },
    { brand: "hipercard", start: "606282", end: "606282" },
    { brand: "elo", start: "627780", end: "627780" },
    { brand: "elo", start: "636297", end: "636297" },
    { brand: "elo", start: "636368", end: "636368" },
    { brand: "elo", start: "650031", end: "650033" },
    { brand: "elo", start: "650035", end: "650051" },
    { brand: "elo", start: "650057", end: "650081" },
    { brand: "elo", start: "650405", end: "650439" },
    { brand: "elo", start: "650485", end: "650538" },
    { brand: "elo", start: "650541", end: "650598" },
    { brand: "elo", start: "650700", end: "650718" },
    { brand: "elo", start: "650720", end: "650727" },
    { brand: "elo", start: "650901", end: "650978" },
    { brand: "elo", start: "651652", end: "651679" },
    { brand: "elo", start: "651680", end: "651704" },
    { brand: "elo", start: "655000", end: "655019" },
    { brand: "elo", start: "655021", end: "655058" },
    { brand: "troy", start: "9792", end: "9792" },
];
