/*
 * Derived from stdnum 1.17.5 (MIT). Its copyright and permission notice is in
 * `src/data/tax-id.data.ts`.
 */

import { isCompactDate } from "./birth-date.util.js";
import { mod97, passesLuhn } from "./checksum.util.js";
import { extraCzRc, extraInPan } from "./id-extra-shared.util.js";
import { passesMod1110 } from "./mod11-10.util.js";
import { weightedSum } from "./weighted-sum.util.js";

const rncWhitelist = new Set([
    "101581601",
    "101582245",
    "101595422",
    "101595785",
    "10233317",
    "131188691",
    "401007374",
    "501341601",
    "501378067",
    "501620371",
    "501651319",
    "501651823",
    "501651845",
    "501651926",
    "501656006",
    "501658167",
    "501670785",
    "501676936",
    "501680158",
    "504654542",
    "504680029",
    "504681442",
    "505038691",
]);
const einPrefixes = new Set([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "10",
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
    "20",
    "21",
    "22",
    "23",
    "24",
    "25",
    "26",
    "27",
    "30",
    "31",
    "32",
    "33",
    "34",
    "35",
    "36",
    "37",
    "38",
    "39",
    "40",
    "41",
    "42",
    "43",
    "44",
    "45",
    "46",
    "47",
    "48",
    "50",
    "51",
    "52",
    "53",
    "54",
    "55",
    "56",
    "57",
    "58",
    "59",
    "60",
    "61",
    "62",
    "63",
    "64",
    "65",
    "66",
    "67",
    "68",
    "71",
    "72",
    "73",
    "74",
    "75",
    "76",
    "77",
    "80",
    "81",
    "82",
    "83",
    "84",
    "85",
    "86",
    "87",
    "88",
    "90",
    "91",
    "92",
    "93",
    "94",
    "95",
    "98",
    "99",
]);
const smLow = new Set([
    2, 4, 6, 7, 8, 9, 10, 11, 13, 16, 18, 19, 20, 21, 25, 26, 30, 32, 33, 35,
    36, 37, 38, 39, 40, 42, 45, 47, 49, 51, 52, 55, 56, 57, 58, 59, 61, 62, 64,
    65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 79, 80, 81, 84, 85, 87, 88,
    91, 92, 94, 95, 96, 97, 99,
]);
const rfcBlocked = new Set([
    "BUEI",
    "BUEY",
    "CACA",
    "CACO",
    "CAGA",
    "CAGO",
    "CAKA",
    "CAKO",
    "COGE",
    "COJA",
    "COJE",
    "COJI",
    "COJO",
    "CULO",
    "FETO",
    "GUEY",
    "JOTO",
    "KACA",
    "KACO",
    "KAGA",
    "KAGO",
    "KAKA",
    "KOGE",
    "KOJO",
    "KULO",
    "MAME",
    "MAMO",
    "MEAR",
    "MEAS",
    "MEON",
    "MION",
    "MOCO",
    "MULA",
    "PEDA",
    "PEDO",
    "PENE",
    "PUTA",
    "PUTO",
    "QULO",
    "RATA",
    "RUIN",
]);
const gstinStates = new Set([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
    "08",
    "09",
    "10",
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
    "17",
    "18",
    "19",
    "20",
    "21",
    "22",
    "23",
    "24",
    "25",
    "26",
    "27",
    "28",
    "29",
    "30",
    "31",
    "32",
    "33",
    "34",
    "35",
    "36",
    "37",
    "38",
    "97",
    "99",
]);
const uenTypes = new Set([
    "CC",
    "CD",
    "CH",
    "CL",
    "CM",
    "CP",
    "CS",
    "CX",
    "DP",
    "FB",
    "FC",
    "FM",
    "FN",
    "GA",
    "GB",
    "GS",
    "HS",
    "LL",
    "LP",
    "MB",
    "MC",
    "MD",
    "MH",
    "MM",
    "MQ",
    "NB",
    "NR",
    "PA",
    "PB",
    "PF",
    "RF",
    "RP",
    "SM",
    "SS",
    "TC",
    "TU",
    "VH",
    "XL",
]);
const stnrFormats = [
    /^\d{10}$/,
    /^\d{11}$/,
    /^28\d{2}0\d{8}$/,
    /^9\d{3}0\d{8}$/,
    /^11\d{2}0\d{8}$/,
    /^30\d{2}0\d{8}$/,
    /^24\d{2}0\d{8}$/,
    /^22\d{2}0\d{8}$/,
    /^26\d{2}0\d{8}$/,
    /^40\d{2}0\d{8}$/,
    /^23\d{2}0\d{8}$/,
    /^5\d{3}0\d{8}$/,
    /^27\d{2}0\d{8}$/,
    /^10\d{2}0\d{8}$/,
    /^32\d{2}0\d{8}$/,
    /^31\d{2}0\d{8}$/,
    /^21\d{2}0\d{8}$/,
    /^41\d{2}0\d{8}$/,
];

/** Pads a 9-digit Belgian VAT number and strips `BE` / `(0)`. */
export function prepareBeVat(value: string): string {
    let next = value.startsWith("BE") ? value.slice(2) : value;
    if (next.startsWith("(0)")) next = `0${next.slice(3)}`;
    return next.length === 9 ? `0${next}` : next;
}

/** Pads a 9-digit Azerbaijan TIN. */
export function prepareAzTin(value: string): string {
    return value.length === 9 ? `0${value}` : value;
}

/** Adds the `CHE` prefix when a Swiss UID is nine digits. */
export function prepareChUid(value: string): string {
    return value.length === 9 && /^\d{9}$/.test(value) ? `CHE${value}` : value;
}

/** Maps look-alike Cyrillic letters in a Belarus UNP. */
export function prepareByUnp(value: string): string {
    let next = value;
    for (const prefix of ["УНП", "UNP"]) {
        if (next.startsWith(prefix)) {
            next = next.slice(prefix.length);
            break;
        }
    }
    return next.replace(/[АВЕКМНОРСТ]/g, (character) => {
        const index = "АВЕКМНОРСТ".indexOf(character);
        return "ABEKMHOPCT".charAt(index);
    });
}

/** Pads a Greek VAT number that is still eight digits. */
export function prepareGrVat(value: string): string {
    let next = value;
    if (next.startsWith("GR") || next.startsWith("EL")) next = next.slice(2);
    return next.length === 8 ? `0${next}` : next;
}

/** Drops leading zeroes from a Liechtenstein PEID. */
export function prepareLiPeid(value: string): string {
    return value.replace(/^0+/, "");
}

/** Drops leading zeroes from a San Marino COE. */
export function prepareSmCoe(value: string): string {
    return value.replace(/^0+/, "");
}

/** Pads a Dutch VAT body to nine digits. */
export function prepareNlBtw(value: string): string {
    const next = value.startsWith("NL") ? value.slice(2) : value;
    if (next.length < 3) return next;
    return `${next.slice(0, -3).padStart(9, "0")}${next.slice(-3)}`;
}

/** Normalises a Tunisian matricule fiscal. */
export function prepareTnMf(value: string): string {
    const match = /^(\d+)(.*)$/.exec(value);
    if (match === null) return value;
    return `${(match[1] ?? "").padStart(7, "0")}${match[2] ?? ""}`;
}

/** Normalises a Romanian trade-register number. */
export function prepareRoOnrc(value: string): string {
    return value
        .trim()
        .replace(/[ /\\-]+/g, "/")
        .replace(/^([A-Z])\//, "$1")
        .replace(/^([A-Z])(\d)\//, "$10$2/")
        .replace(/\/\d{2}[.]\d{2}[.](\d{4})$/, "/$1");
}

/** Albania NIPT date encoded in the number. */
export function extraAlNipt(value: string): boolean {
    const month = ((Number.parseInt(value.slice(2, 4), 10) - 1) % 12) + 1;
    const year =
        1900 +
        (value.charCodeAt(0) - 65) * 10 +
        Number.parseInt(value.slice(1, 2), 10);
    return isCalendarSafe(String(year), String(month), value.slice(4, 6));
}

/** Armenia TIN checksum that rejects remainders 0 and 10. */
export function extraAmTin(value: string): boolean {
    const sum = weightedSum(value.slice(0, 7), {
        weights: [2, 10, 5, 3, 3, 4, 9],
        modulus: 11,
    });
    return sum !== 0 && sum !== 10 && String(sum) === value[7];
}

/** Argentina CUIT type and check digit. */
export function extraArCuit(value: string): boolean {
    if (
        !["20", "23", "24", "27", "30", "33", "34", "50", "51", "55"].includes(
            value.slice(0, 2),
        )
    ) {
        return false;
    }
    const sum = weightedSum(value.slice(0, 10), {
        weights: [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[10] === "012345678990"[11 - sum];
}

/** Australia ABN two-digit check. */
export function extraAuAbn(value: string): boolean {
    const sum = weightedSum(value.slice(2), {
        weights: [3, 5, 7, 9, 11, 13, 15, 17, 19],
        modulus: 89,
    });
    return value.slice(0, 2) === String(11 + ((177 - sum) % 89));
}

/** Azerbaijan TIN last-digit kind and checksum. */
export function extraAzTin(value: string): boolean {
    if (value[9] !== "1" && value[9] !== "2") return false;
    const sum = weightedSum(value.slice(0, 8), {
        weights: [4, 1, 8, 6, 2, 7, 5, 3],
        modulus: 11,
    });
    return String(sum) === value[8];
}

/** Bosnia JIB prefix and optional check digit. */
export function extraBaJib(value: string): boolean {
    if (!jibPrefix(value)) return false;
    if (
        !["42", "43", "44", "45", "46", "48", "49"].includes(value.slice(0, 2))
    ) {
        return true;
    }
    const remainder = weightedSum(value.slice(0, 12), {
        weights: [7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    if (remainder === 0) return false;
    return value[12] === String((11 - remainder) % 10);
}

/** Bosnia VAT is a JIB without the leading 4. */
export function extraBaVat(value: string): boolean {
    return extraBaJib(`4${value}`);
}

/** Belgian VAT first digit and mod-97 check. */
export function extraBeVat(value: string): boolean {
    if (value[0] !== "0" && value[0] !== "1") return false;
    return (
        97 - (Number.parseInt(value.slice(0, 8), 10) % 97) ===
        Number.parseInt(value.slice(8), 10)
    );
}

/** Bulgarian VAT: 9-digit companies have a check digit. */
export function extraBgVat(value: string): boolean {
    if (value.length !== 9) return true;
    let sum = weightedSum(value.slice(0, 8), {
        weights: [1, 2, 3, 4, 5, 6, 7, 8],
        modulus: 11,
    });
    if (sum === 10) {
        sum = weightedSum(value.slice(0, 8), {
            weights: [3, 4, 5, 6, 7, 8, 9, 10],
            modulus: 11,
        });
    }
    return value[8] === String(sum % 10);
}

/** Bahrain VAT Luhn when the second digit is 0. */
export function extraBhVat(value: string): boolean {
    if (value[0] !== "2") return false;
    return value[1] !== "0" || passesLuhn(value.slice(0, 10));
}

/** Brazilian CNPJ, including the 2026 alphanumeric form. */
export function extraBrCnpj(value: string): boolean {
    if (!/^[0-9A-Z]{12}\d{2}$/.test(value)) return false;
    return (
        cnpjDigit(value.slice(0, 12)) === value[12] &&
        cnpjDigit(value.slice(0, 13)) === value[13]
    );
}

/** Belarus UNP checksum. */
export function extraByUnp(value: string): boolean {
    if (!/^\d{7}$/.test(value.slice(2))) return false;
    const head = value.slice(0, 2);
    if (
        !/^\d{2}$/.test(head) &&
        ![...head].every((c) => "ABCEHKMOPT".includes(c))
    ) {
        return false;
    }
    if (!"1234567ABCEHKM".includes(value[0] ?? "")) return false;
    let front = value.slice(0, 8);
    if (!/^\d{2}$/.test(front.slice(0, 2))) {
        front = `${front[0]}${String("ABCEHKMOPT".indexOf(front[1] ?? ""))}${front.slice(2)}`;
    }
    const sum = weightedSum(front, {
        weights: [29, 23, 19, 17, 13, 7, 5, 3],
        modulus: 11,
    });
    return sum !== 10 && String(sum) === value[8];
}

/** Belize TIN optional two-digit suffix. */
export function extraBzTin(value: string): boolean {
    if (value.length === 6) return true;
    return ["10", "13", "66"].includes(value.slice(6));
}

/** Canadian BN, with an optional program suffix. */
export function extraCaBn(value: string): boolean {
    if (!/^\d{9}/.test(value) || !passesLuhn(value.slice(0, 9))) return false;
    if (value.length === 9) return true;
    return (
        ["RC", "RM", "RP", "RT"].includes(value.slice(9, 11)) &&
        /^\d{4}$/.test(value.slice(11))
    );
}

/** Canadian GST is a 15-character BN. */
export function extraCaGst(value: string): boolean {
    return extraCaBn(value);
}

/** Canadian QST checksum and serial. */
export function extraCaQst(value: string): boolean {
    if (value.slice(12) === "0000") return false;
    const sum = weightedSum(value.slice(0, 9), {
        weights: [4, 3, 2, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[9] === String((11 - sum) % 10);
}

/** Swiss UID checksum. */
export function extraChUid(value: string): boolean {
    if (!value.startsWith("CHE") || !/^\d{9}$/.test(value.slice(3)))
        return false;
    const sum = weightedSum(value.slice(3, 11), {
        weights: [5, 4, 3, 2, 7, 6, 5, 4],
        modulus: 11,
    });
    return value[11] === String((11 - sum) % 11);
}

/** Swiss VAT is a UID plus a language suffix. */
export function extraChVat(value: string): boolean {
    return (
        ["MWST", "TVA", "IVA", "TPV"].includes(value.slice(12)) &&
        extraChUid(value.slice(0, 12))
    );
}

/** China USCC checksum. */
export function extraCnUscc(value: string): boolean {
    const alphabet = "0123456789ABCDEFGHJKLMNPQRTUWXY";
    if (![...value.slice(8, 17)].every((c) => alphabet.includes(c)))
        return false;
    const digit = weightedSum(value.slice(0, 17), {
        weights: [
            1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28,
        ],
        modulus: 31,
        alphabet,
    });
    return value[17] === alphabet[(31 - digit) % 31];
}

/** Colombia NIT check digit. */
export function extraCoNit(value: string): boolean {
    const sum = weightedSum(value.slice(0, -1), {
        weights: [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71],
        reverse: true,
        modulus: 11,
    });
    return value.at(-1) === "01987654321"[sum];
}

/** Cyprus VAT check letter. */
export function extraCyVat(value: string): boolean {
    if (value.startsWith("12") || !/^\d{8}[A-Z]$/.test(value)) return false;
    const weights: Record<string, number> = {
        "0": 1,
        "1": 0,
        "2": 5,
        "3": 7,
        "4": 9,
        "5": 13,
        "6": 15,
        "7": 17,
        "8": 19,
        "9": 21,
    };
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        const digit = value[index] ?? "";
        sum +=
            index % 2 === 0
                ? (weights[digit] ?? 0)
                : Number.parseInt(digit, 10);
    }
    return value[8] === "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[sum % 26];
}

/** Czech DIČ: company, special, or birth number. */
export function extraCzDic(value: string): boolean {
    if (value.length === 8) {
        if (value.startsWith("9")) return false;
        const sum = weightedSum(value.slice(0, 7), {
            weights: [8, 7, 6, 5, 4, 3, 2, 1],
            modulus: 11,
        });
        const check = (11 - sum) % 11;
        return value[7] === (check === 0 ? "1" : String(check % 10));
    }
    if (value.length === 9 && value.startsWith("6")) {
        const sum = weightedSum(value.slice(1, 8), {
            weights: [8, 7, 6, 5, 4, 3, 2],
            modulus: 11,
        });
        const digit = (((8 - ((10 - sum) % 11)) % 10) + 10) % 10;
        return value[8] === String(digit);
    }
    return extraCzRc(value);
}

/** Czech IČO checksum. */
export function extraCzIco(value: string): boolean {
    if (value.startsWith("9")) return false;
    const sum = weightedSum(value.slice(0, 7), {
        weights: [8, 7, 6, 5, 4, 3, 2, 1],
        modulus: 11,
    });
    const check = (11 - sum) % 11;
    return value[7] === (check === 0 ? "1" : String(check % 10));
}

/** German Steuernummer regional shapes. */
export function extraDeStnr(value: string): boolean {
    if (value.length === 10 || value.length === 11) return /^\d+$/.test(value);
    return stnrFormats.some((pattern) => pattern.test(value));
}

/** German VAT first digit and Mod 11,10. */
export function extraDeVat(value: string): boolean {
    return value[0] !== "0" && passesMod1110(value);
}

/** Danish CVR checksum. */
export function extraDkCvr(value: string): boolean {
    if (value[0] === "0") return false;
    const sum = weightedSum(value.slice(0, 7), {
        weights: [2, 7, 6, 5, 4, 3, 2, 1],
        modulus: 11,
    });
    return value[7] === String((11 - (sum % 11)) % 11);
}

/** Dominican RNC whitelist or checksum. */
export function extraDoRnc(value: string): boolean {
    if (rncWhitelist.has(value)) return true;
    if (!/^\d{9}$/.test(value)) return false;
    const sum = weightedSum(value.slice(0, 8), {
        weights: [7, 9, 8, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[8] === String(((10 - sum) % 9) + 1);
}

/** Ecuador RUC province and establishment. */
export function extraEcRuc(value: string): boolean {
    if (!ecProvince(value)) return false;
    const kind = Number.parseInt(value[2] ?? "", 10);
    if (kind < 6) {
        if (value.slice(10) === "000") return false;
        return extraEcCi(value.slice(0, 10));
    }
    if (value[2] === "6") return value.slice(9) !== "0000";
    if (value[2] === "9") return value.slice(10) !== "000";
    return false;
}

/** Estonian VAT checksum. */
export function extraEeKmkr(value: string): boolean {
    const sum = weightedSum(value.slice(0, 8), {
        weights: [3, 7, 1],
        modulus: 10,
    });
    return value[8] === String((10 - sum) % 10);
}

/** Estonian registrikood prefix and checksum. */
export function extraEeRegistrikood(value: string): boolean {
    return "1789".includes(value[0] ?? "") && ikCheck(value);
}

/** Fiji TIN type codes. */
export function extraFjTin(value: string): boolean {
    if (value.length === 10) return value.startsWith("29");
    const code = Number.parseInt(value.slice(0, 2), 10);
    return (
        (code >= 1 && code <= 26) ||
        ["30", "40", "50", "60", "70", "75", "80", "90"].includes(
            value.slice(0, 2),
        )
    );
}

/** French SIRET, including the La Poste exception. */
export function extraFrSiret(value: string): boolean {
    if (value.startsWith("356000000") && value !== "35600000000048") {
        if (weightedSum(value, { weights: [1], modulus: 5 }) !== 0)
            return false;
    } else if (!passesLuhn(value)) {
        return false;
    }
    return passesLuhn(value.slice(0, 9));
}

/** French VAT key, including alphanumeric keys. */
export function extraFrTva(value: string): boolean {
    const alphabet = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    const check = value.slice(0, 2);
    const back = value.slice(2);
    if (
        !alphabet.includes(check[0] ?? "") ||
        !alphabet.includes(check[1] ?? "")
    ) {
        return false;
    }
    if (!/^\d{9}$/.test(back)) return false;
    if (value.slice(2, 5) !== "000" && !passesLuhn(back)) return false;
    if (/^\d{2}$/.test(check)) {
        return (
            Number.parseInt(check, 10) ===
            (12 + 3 * (Number.parseInt(back, 10) % 97)) % 97
        );
    }
    const c0 = alphabet.indexOf(check[0] ?? "");
    const c1 = alphabet.indexOf(check[1] ?? "");
    const cvalue = c0 < 10 ? c0 * 24 + c1 - 10 : c0 * 34 + c1 - 100;
    return (
        (Number.parseInt(back, 10) + 1 + Math.floor(cvalue / 11)) % 11 ===
        cvalue % 11
    );
}

/** UK UTR check digit. */
export function extraGbUtr(value: string): boolean {
    const sum = weightedSum(value.slice(1), {
        weights: [6, 7, 8, 9, 10, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[0] === "21987654321"[sum];
}

/** UK VAT, including government and health-authority numbers. */
export function extraGbVat(value: string): boolean {
    if (value.length === 5) {
        if (!/^\d{3}$/.test(value.slice(2))) return false;
        const number = Number.parseInt(value.slice(2), 10);
        return (
            (value.startsWith("GD") && number < 500) ||
            (value.startsWith("HA") && number >= 500)
        );
    }
    if (
        value.length === 11 &&
        (value.startsWith("GD8888") || value.startsWith("HA8888"))
    ) {
        if (!/^\d{5}$/.test(value.slice(6))) return false;
        const number = Number.parseInt(value.slice(6, 9), 10);
        if (value.startsWith("GD") && number >= 500) return false;
        if (value.startsWith("HA") && number < 500) return false;
        return number % 97 === Number.parseInt(value.slice(9), 10);
    }
    if ((value.length !== 9 && value.length !== 12) || !/^\d+$/.test(value)) {
        return false;
    }
    const sum = weightedSum(value.slice(0, 9), {
        weights: [8, 7, 6, 5, 4, 3, 2, 10, 1],
        modulus: 97,
    });
    if (Number(value.slice(0, 3)) >= 100) return [0, 42, 55].includes(sum);
    return sum === 0;
}

/** Ghana TIN shape and checksum. */
export function extraGhTin(value: string): boolean {
    if (!/^[PCGQV]00\d{7}[\dX]$/.test(value)) return false;
    const sum = weightedSum(value.slice(1, 10), {
        weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        modulus: 11,
    });
    return value[10] === "0123456789X"[sum];
}

/** Greek VAT checksum. */
export function extraGrVat(value: string): boolean {
    let sum = 0;
    for (const character of value.slice(0, 8)) {
        sum = sum * 2 + Number.parseInt(character, 10);
    }
    return value[8] === String(((sum * 2) % 11) % 10);
}

/** Guatemala NIT check character. */
export function extraGtNit(value: string): boolean {
    if (!"0123456789K".includes(value.at(-1) ?? "")) return false;
    const sum =
        (11 -
            weightedSum(value.slice(0, -1), {
                reverse: true,
                weights: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
                modulus: 11,
            })) %
        11;
    return value.at(-1) === "0123456789K"[sum];
}

/** Irish VAT, including the old letter-second form. */
export function extraIeVat(value: string): boolean {
    if (!/^\d/.test(value) || !/^\d{5}/.test(value.slice(2, 7))) return false;
    if (
        ![...value.slice(7)].every((c) => "WABCDEFGHIJKLMNOPQRSTUV".includes(c))
    ) {
        return false;
    }
    if (/^\d{7}/.test(value)) {
        return value[7] === ieVatCheck(`${value.slice(0, 7)}${value.slice(8)}`);
    }
    if ("ABCDEFGHIJKLMNOPQRSTUVWXYZ+*".includes(value[1] ?? "")) {
        return value[7] === ieVatCheck(`${value.slice(2, 7)}${value[0]}`);
    }
    return false;
}

/** Indian GSTIN state, PAN and mod-36 check. */
export function extraInGstin(value: string): boolean {
    if (!gstinStates.has(value.slice(0, 2))) return false;
    if (value[12] === "0" || value[13] !== "Z") return false;
    if (!extraInPan(value.slice(2, 12))) return false;
    const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let sum = 0;
    for (let index = 0; index < 14; index += 1) {
        const product =
            alphabet.indexOf(value[index] ?? "") * (index % 2 !== 0 ? 2 : 1);
        sum += Math.floor(product / 36) + (product % 36);
    }
    return value[14] === alphabet[(36 - (sum % 36)) % 36];
}

/** Japan corporate number check digit. */
export function extraJpCn(value: string): boolean {
    const sum = weightedSum(value.slice(1), {
        weights: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
        reverse: true,
        modulus: 9,
    });
    return value[0] === String(9 - sum);
}

/** Korea BRN structure and checksum. */
export function extraKrBrn(value: string): boolean {
    if (Number.parseInt(value.slice(0, 3), 10) < 101) return false;
    if (value.slice(3, 5) === "00" || value.slice(5, 9) === "0000")
        return false;
    const sum = weightedSum(value.slice(0, 9), {
        weights: [1, 3, 7, 1, 3, 7, 1, 3, 5],
        modulus: 10,
    });
    const extra = Math.floor((Number.parseInt(value[8] ?? "", 10) * 5) / 10);
    return value[9] === String((10 - ((sum + extra) % 10)) % 10);
}

/** Lithuanian VAT length marker and checksum. */
export function extraLtPvm(value: string): boolean {
    if (value.length === 9 && value[7] !== "1") return false;
    if (value.length === 12 && value[10] !== "1") return false;
    return ikCheck(value);
}

/** Luxembourg VAT mod-89 check. */
export function extraLuTva(value: string): boolean {
    return (
        Number.parseInt(value.slice(0, 6), 10) % 89 ===
        Number.parseInt(value.slice(6), 10)
    );
}

/** Latvia VAT, personal or company. */
export function extraLvPvn(value: string): boolean {
    if ("0123".includes(value[0] ?? "")) {
        if (
            !value.startsWith("32") &&
            !isCompactDate(
                `${18 + Number.parseInt(value[6] ?? "", 10)}${value.slice(4, 6)}${value.slice(2, 4)}${value.slice(0, 2)}`,
                "yyyymmdd",
                true,
            )
        ) {
            return false;
        }
        const sum =
            1 +
            weightedSum(value.slice(0, 10), {
                weights: [10, 5, 8, 4, 2, 1, 6, 3, 7, 9],
                modulus: 11,
            });
        return value[10] === String((sum % 11) % 10);
    }
    return (
        weightedSum(value, {
            weights: [9, 1, 4, 8, 3, 10, 2, 5, 7, 6, 1],
            modulus: 11,
        }) === 3
    );
}

/** Monaco TVA is a French VAT whose SIREN starts with 000. */
export function extraMcTva(value: string): boolean {
    return extraFrTva(value) && value.slice(2, 5) === "000";
}

/** Montenegro PIB checksum. */
export function extraMePib(value: string): boolean {
    const sum = weightedSum(value.slice(0, 7), {
        weights: [8, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[7] === String(((11 - sum) % 11) % 10);
}

/** Mexican RFC shape, blacklist and date. */
export function extraMxRfc(value: string): boolean {
    if (value.length === 10 || value.length === 13) {
        if (!/^[A-Z&Ñ]{4}\d{6}([0-9A-Z]{3})?$/.test(value)) return false;
        if (rfcBlocked.has(value.slice(0, 4))) return false;
        return isCompactDate(value.slice(4, 10), "yymmdd", true);
    }
    if (value.length === 12) {
        if (!/^[A-Z&Ñ]{3}\d{6}[0-9A-Z]{3}$/.test(value)) return false;
        return isCompactDate(value.slice(3, 9), "yymmdd");
    }
    return false;
}

/** Mozambique NUIT check digit. */
export function extraMzNuit(value: string): boolean {
    const weights = [8, 9, 4, 5, 6, 7, 8, 9];
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        sum += Number.parseInt(value[index] ?? "", 10) * (weights[index] ?? 0);
    }
    return value[8] === "01234567891"[sum % 11];
}

/** Dutch VAT old weighted check or new mod-97 check. */
export function extraNlBtw(value: string): boolean {
    const body = value.slice(0, 9);
    const suffix = value.slice(10);
    if (value[9] !== "B" || Number.parseInt(body, 10) === 0) return false;
    if (Number.parseInt(suffix, 10) === 0) return false;
    const sum = weightedSum(body, {
        weights: [9, 8, 7, 6, 5, 4, 3, 2, -1],
        modulus: 11,
    });
    return sum % 11 === 0 || mod97(`NL${body}B${suffix}`) === 1;
}

/** New Zealand IRD range and checksum. */
export function extraNzIrd(value: string): boolean {
    const number = Number.parseInt(value, 10);
    if (number <= 10_000_000 || number >= 200_000_000) return false;
    const front = value.slice(0, -1).padStart(8, "0");
    let sum =
        (11 -
            weightedSum(front, {
                weights: [3, 2, 7, 6, 5, 4, 3, 2],
                modulus: 11,
            })) %
        11;
    if (sum === 10) {
        sum =
            (11 -
                weightedSum(front, {
                    weights: [7, 4, 3, 2, 5, 2, 7, 6],
                    modulus: 11,
                })) %
            11;
    }
    return value.at(-1) === String(sum);
}

/** Peru RUC prefix and checksum. */
export function extraPeRuc(value: string): boolean {
    if (!["10", "15", "16", "17", "20"].includes(value.slice(0, 2)))
        return false;
    const sum = weightedSum(value.slice(0, 10), {
        weights: [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[10] === String((11 - sum) % 10);
}

/** Poland REGON one or two check digits. */
export function extraPlRegon(value: string): boolean {
    const sum = weightedSum(value.slice(0, 8), {
        weights: [8, 9, 2, 3, 4, 5, 6, 7],
        modulus: 11,
    });
    if (value[8] !== String(sum % 10)) return false;
    if (value.length !== 14) return true;
    const sum2 = weightedSum(value.slice(0, 13), {
        weights: [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8],
        modulus: 11,
    });
    return value[13] === String(sum2 % 10);
}

/** Paraguay RUC checksum. */
export function extraPyRuc(value: string): boolean {
    let sum = 0;
    const front = value.slice(0, -1);
    for (let index = 0; index < front.length; index += 1) {
        sum +=
            Number.parseInt(front[front.length - 1 - index] ?? "", 10) *
            (index + 2);
    }
    return value.at(-1) === String(((11 - (sum % 11)) % 11) % 10);
}

/** Romania CIF is a CUI or a CNP. */
export function extraRoCif(value: string): boolean {
    if (value.length === 13) return extraRoCnpLocal(value);
    return extraRoCuiLocal(value);
}

/** Romanian trade-register old and new shapes. */
export function extraRoOnrc(value: string): boolean {
    if (!"JFC".includes(value[0] ?? "")) return false;
    if (value.includes("/")) {
        if (!/^[A-Z]\d+\/\d+\/\d+$/.test(value)) return false;
        const [county, serial, year] = value.slice(1).split("/");
        if ((serial ?? "").length > 5) return false;
        const countyNumber = Number.parseInt(county ?? "", 10);
        if ((county ?? "").length > 2 || !onrcCounty(countyNumber))
            return false;
        if ((year ?? "").length !== 4) return false;
        const yearNumber = Number.parseInt(year ?? "", 10);
        return yearNumber >= 1990 && yearNumber <= 2024;
    }
    if (!/^\d{13}$/.test(value.slice(1)) || value.length !== 14) return false;
    const year = Number.parseInt(value.slice(1, 5), 10);
    if (year < 1990 || year > new Date().getFullYear()) return false;
    const county = Number.parseInt(value.slice(11, 13), 10);
    if (year < 2024 && !onrcCounty(county)) return false;
    if (year === 2024 && county !== 0 && !onrcCounty(county)) return false;
    if (year > 2024 && county !== 0) return false;
    const sum = weightedSum(
        `${String(value.charCodeAt(0) % 10)}${value.slice(1, 13)}`,
        { weights: [1], modulus: 10 },
    );
    return value[13] === String(sum);
}

/** Russia INN one or two check digits. */
export function extraRuInn(value: string): boolean {
    if (value.length === 10) {
        const sum = weightedSum(value.slice(0, 9), {
            weights: [2, 4, 10, 3, 5, 9, 4, 6, 8],
            modulus: 11,
        });
        return value[9] === String(sum % 10);
    }
    const d1 = String(
        weightedSum(value.slice(0, 10), {
            weights: [7, 2, 4, 10, 3, 5, 9, 4, 6, 8],
            modulus: 11,
        }) % 10,
    );
    const d2 = String(
        weightedSum(`${value.slice(0, 10)}${d1}`, {
            weights: [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8],
            modulus: 11,
        }) % 10,
    );
    return value.slice(10) === `${d1}${d2}`;
}

/** Swedish VAT is an organisation number plus `01`. */
export function extraSeVat(value: string): boolean {
    return value.endsWith("01") && passesLuhn(value.slice(0, 10));
}

/** Seychelles TIN checksum. */
export function extraScTin(value: string): boolean {
    const sum = weightedSum(value.slice(0, 8), {
        weights: [1, 4, 3, 7, 5, 8, 6, 9],
        modulus: 11,
    });
    return value[8] === String(sum);
}

/** Singapore UEN business, local or other. */
export function extraSgUen(value: string): boolean {
    if (value.length === 9) {
        if (!/^\d{8}[A-Z]$/.test(value)) return false;
        const sum = weightedSum(value.slice(0, 8), {
            weights: [10, 4, 9, 3, 8, 2, 7, 1],
            modulus: 11,
        });
        return value[8] === "XMKECAWLJDB"[sum];
    }
    if (/^\d/.test(value)) {
        if (!/^\d{9}[A-Z]$/.test(value)) return false;
        const sum = weightedSum(value.slice(0, 9), {
            weights: [10, 8, 6, 4, 9, 7, 5, 3, 1],
            modulus: 11,
        });
        return value[9] === "ZKCMDNERGWH"[sum];
    }
    if (!/^[RST]\d{2}[A-Z]{2}\d{4}[A-Z0-9]$/.test(value)) return false;
    if (
        value[0] === "T" &&
        Number.parseInt(value.slice(1, 3), 10) > new Date().getFullYear() % 100
    ) {
        return false;
    }
    if (!uenTypes.has(value.slice(3, 5))) return false;
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWX0123456789";
    const digit =
        alphabet[
            (weightedSum(value.slice(0, 9), {
                weights: [4, 3, 5, 3, 10, 2, 2, 5, 7],
                modulus: 11,
                alphabet,
            }) +
                6) %
                11
        ];
    return value[9] === digit;
}

/** Slovenia VAT checksum. */
export function extraSiDdv(value: string): boolean {
    if (value[0] === "0") return false;
    const sum =
        11 -
        weightedSum(value.slice(0, 7), {
            weights: [8, 7, 6, 5, 4, 3, 2, 1],
            modulus: 11,
        });
    return sum !== 11 && value[7] === String(sum % 10);
}

/** Slovakia VAT structure and mod-11. */
export function extraSkDph(value: string): boolean {
    if (value[0] === "0" || !"234789".includes(value[2] ?? "")) return false;
    return Number.parseInt(value, 10) % 11 === 0;
}

/** San Marino COE small-number list. */
export function extraSmCoe(value: string): boolean {
    if (value.length === 0 || value.length > 5 || !/^\d+$/.test(value))
        return false;
    return value.length >= 3 || smLow.has(Number.parseInt(value, 10));
}

/** El Salvador NIT checksum. */
export function extraSvNit(value: string): boolean {
    if (!"019".includes(value[0] ?? "")) return false;
    let sum: number;
    if (value.slice(10, 13) <= "100") {
        sum =
            weightedSum(value.slice(0, 13), {
                weights: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2],
                modulus: 11,
            }) % 10;
    } else {
        sum =
            ((11 -
                weightedSum(value.slice(0, 13), {
                    weights: [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
                    modulus: 11,
                })) %
                11) %
            10;
    }
    return value[13] === String(sum);
}

/** Thailand TIN is a personal ID or a company MOA. */
export function extraThTin(value: string): boolean {
    if (value.length !== 13 || !/^\d{13}$/.test(value)) return false;
    if (!"09".includes(value[0] ?? "")) {
        const sum = weightedSum(value.slice(0, 12), {
            weights: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
            modulus: 11,
        });
        if (value[12] === String((11 - sum) % 10)) return true;
    }
    if (value[0] !== "0") return false;
    const sum = weightedSum(value.slice(0, 12), {
        weights: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
        modulus: 11,
    });
    return value[12] === String((11 - sum) % 10);
}

/** Tunisia matricule fiscal keys. */
export function extraTnMf(value: string): boolean {
    if (!/^\d{7}/.test(value)) return false;
    if (!"ABCDEFGHJKLMNPQRSTVWXYZ".includes(value[7] ?? "")) return false;
    if (value.length === 8) return true;
    if (value.length !== 13) return false;
    if (
        !"APBDN".includes(value[8] ?? "") ||
        !"MPCNE".includes(value[9] ?? "")
    ) {
        return false;
    }
    if (!/^\d{3}$/.test(value.slice(10))) return false;
    return value.slice(10) === "000" || value[9] === "E";
}

/** Turkey VKN checksum. */
export function extraTrVkn(value: string): boolean {
    let sum = 0;
    for (let index = 0; index < 9; index += 1) {
        let digit = (Number.parseInt(value[index] ?? "", 10) + 9 - index) % 10;
        if (digit !== 0) digit = (digit * 2 ** (9 - index)) % 9 || 9;
        sum = (sum + digit) % 10;
    }
    return value[9] === String((10 - sum) % 10);
}

/** Taiwan UBN checksum, including the 7-as-10 exception. */
export function extraTwUbn(value: string): boolean {
    const weights = [1, 2, 1, 2, 1, 2, 4, 1];
    const digits = weights
        .map((weight, index) =>
            String(Number.parseInt(value[index] ?? "", 10) * weight),
        )
        .join("");
    let sum = 0;
    for (const digit of digits) sum = (sum + Number.parseInt(digit, 10)) % 10;
    return sum % 5 === 0 || (value[6] === "7" && (sum + 1) % 5 === 0);
}

/** Ukraine EDRPOU checksum. */
export function extraUaEdrpou(value: string): boolean {
    const weights = "345".includes(value[0] ?? "")
        ? [7, 1, 2, 3, 4, 5, 6]
        : [1, 2, 3, 4, 5, 6, 7];
    let sum = weightedSum(value.slice(0, 7), { weights, modulus: 11 });
    if (sum === 10) {
        sum = weightedSum(value.slice(0, 7), {
            weights: weights.map((weight) => weight + 2),
            modulus: 11,
        });
    }
    return value[7] === String(sum % 10);
}

/** US EIN prefix list. */
export function extraUsEin(value: string): boolean {
    return einPrefixes.has(value.slice(0, 2));
}

/** Venezuela RIF type and checksum. */
export function extraVeRif(value: string): boolean {
    const types: Record<string, number> = { V: 4, E: 8, J: 12, P: 16, G: 20 };
    const first = types[value[0] ?? ""];
    if (first === undefined || !/^\d{9}$/.test(value.slice(1))) return false;
    const digit =
        (first +
            weightedSum(value.slice(1, 9), {
                weights: [3, 2, 7, 6, 5, 4, 3, 2],
                modulus: 11,
            })) %
        11;
    return value[9] === "00987654321"[digit];
}

/** Vietnam MST structure and checksum. */
export function extraVnMst(value: string): boolean {
    if (value.slice(2, 9) === "0000000" || value.slice(0, 2) === "00")
        return false;
    if (value.length === 13 && value.slice(10) === "000") return false;
    const sum = weightedSum(value.slice(0, 9), {
        weights: [31, 29, 23, 19, 17, 13, 7, 5, 3],
        modulus: 11,
    });
    return value[9] === String(10 - sum);
}

/** South Africa TIN prefix and Luhn. */
export function extraZaTin(value: string): boolean {
    return "01239".includes(value[0] ?? "") && passesLuhn(value);
}

function extraEcCi(value: string): boolean {
    if (!ecProvince(value) || Number.parseInt(value[2] ?? "", 10) > 6)
        return false;
    let sum = 0;
    for (let index = 0; index < 10; index += 1) {
        let digit = Number.parseInt(value[index] ?? "", 10);
        if (index % 2 === 0) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
    }
    return sum % 10 === 0;
}

function extraRoCuiLocal(value: string): boolean {
    if (!/^\d{2,10}$/.test(value) || value[0] === "0") return false;
    const padded = value.padStart(10, "0");
    const sum =
        10 *
        weightedSum(padded.slice(0, 9), {
            weights: [7, 5, 3, 2, 1, 7, 5, 3, 2],
            modulus: 11,
        });
    return padded[9] === String((sum % 11) % 10);
}

function extraRoCnpLocal(value: string): boolean {
    if (!/^\d{13}$/.test(value) || value[0] === "0") return false;
    const century: Record<string, string> = {
        "0": "19",
        "1": "19",
        "2": "19",
        "3": "18",
        "4": "18",
        "5": "20",
        "6": "20",
        "7": "19",
        "8": "19",
        "9": "19",
    };
    const year = century[value[0] ?? ""];
    if (year === undefined) return false;
    if (!isCompactDate(`${year}${value.slice(1, 7)}`, "yyyymmdd", true))
        return false;
    const county = value.slice(7, 9);
    const counties = new Set([
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "17",
        "18",
        "19",
        "20",
        "21",
        "22",
        "23",
        "24",
        "25",
        "26",
        "27",
        "28",
        "29",
        "30",
        "31",
        "32",
        "33",
        "34",
        "35",
        "36",
        "37",
        "38",
        "39",
        "40",
        "41",
        "42",
        "43",
        "44",
        "45",
        "46",
        "47",
        "48",
        "51",
        "52",
        "70",
        "80",
        "81",
        "82",
        "83",
    ]);
    if (!counties.has(county)) return false;
    const sum = weightedSum(value.slice(0, 12), {
        weights: [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9],
        modulus: 11,
    });
    return value[12] === (sum === 10 ? "1" : String(sum));
}

function cnpjDigit(input: string): string {
    const length = input.length + 7;
    let sum = 0;
    for (let index = 0; index < input.length; index += 1) {
        sum += (input.charCodeAt(index) - 48) * (((length - index) % 8) + 2);
    }
    const value = 11 - (sum % 11);
    return String(value > 9 ? 0 : value);
}

function jibPrefix(value: string): boolean {
    if (value[0] === "4") {
        if (value[1] === "9") {
            return ["494", "495", "496", "497"].includes(value.slice(0, 3));
        }
        return ["41", "42", "43", "44", "45", "46", "48"].includes(
            value.slice(0, 2),
        );
    }
    if (value[0] === "5") {
        return ["500", "501", "502", "503", "504"].includes(value.slice(0, 3));
    }
    return value[0] === "6";
}

function ikCheck(value: string): boolean {
    let sum = weightedSum(value.slice(0, -1), {
        weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6],
        modulus: 11,
    });
    if (sum === 10) {
        sum = weightedSum(value.slice(0, -1), {
            weights: [3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8, 9],
            modulus: 11,
        });
    }
    return value.at(-1) === String(sum % 10);
}

function ieVatCheck(valueIn: string): string {
    const alphabet = "WABCDEFGHIJKLMNOPQRSTUV";
    const value = valueIn.padStart(7, "0");
    let total = 0;
    for (let index = 0; index < 7; index += 1) {
        total += (8 - index) * Number.parseInt(value[index] ?? "", 10);
    }
    if (value.length === 8) total += 9 * alphabet.indexOf(value[7] ?? "");
    return alphabet[total % 23] ?? "";
}

function ecProvince(value: string): boolean {
    const prefix = Number.parseInt(value.slice(0, 2), 10);
    return (prefix >= 1 && prefix <= 24) || prefix === 30 || prefix === 50;
}

function onrcCounty(county: number): boolean {
    return (county >= 1 && county <= 40) || county === 51 || county === 52;
}

function isCalendarSafe(year: string, month: string, day: string): boolean {
    return isCompactDate(
        `${year.padStart(4, "0")}${month.padStart(2, "0")}${day.padStart(2, "0")}`,
        "yyyymmdd",
    );
}
