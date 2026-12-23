/*
 * Derived from stdnum 1.17.5 (MIT). Its copyright and permission notice is in
 * `src/data/tax-id.data.ts`.
 */

import { isCalendarDate, isCompactDate } from "./birth-date.util.js";
import { passesLuhn } from "./checksum.util.js";
import { weightedSum } from "./weighted-sum.util.js";

const panHolders = "ABCFGHJLPTK";
const beOffices = new Set([
    "03",
    "04",
    "06",
    "07",
    "08",
    "09",
    "10",
    "12",
    "15",
    "16",
    "18",
    "22",
    "23",
    "29",
    "33",
    "38",
    "41",
    "46",
    "51",
    "52",
    "53",
    "54",
    "57",
    "59",
    "61",
    "65",
    "67",
    "68",
    "69",
    "71",
    "72",
    "81",
    "82",
    "83",
    "84",
    "90",
    "91",
    "93",
    "97",
    "98",
]);
const dniLetters = "TRWAGMYFPDXBNJZSQVHLCKE";
const cifLetters = "JABCDEFGHI";
const cifTypes = "ABCDEFGHJNPQRSUVW";

/** Pads a Costa Rica CPF written with hyphens. */
export function prepareCrCpf(value: string): string {
    const parts = value.split("-");
    if (parts.length === 3) {
        parts[0] = (parts[0] ?? "").padStart(2, "0");
        parts[1] = (parts[1] ?? "").padStart(4, "0");
        parts[2] = (parts[2] ?? "").padStart(4, "0");
    }
    const number = parts.join("");
    if (number.length !== 10 && number.length !== 9) return "";
    return number.padStart(10, "0");
}

/** Restores the Swedish personnummer separator. */
export function prepareSePersonnummer(value: string): string {
    const separated =
        (value.length === 10 || value.length === 12) &&
        !"-+".includes(value[value.length - 5] ?? "")
            ? `${value.slice(0, -4)}-${value.slice(-4)}`
            : value;
    return `${separated.slice(0, -5).replace(/[-+]/g, "")}${separated.slice(-5)}`;
}

/** Angola NIF: 10 digits or a 14-character personal form. */
export function extraAoNif(value: string): boolean {
    if (value.length === 10 && /^\d{10}$/.test(value)) return true;
    return value.length === 14 && /^\d{9}[A-Z]{2}\d{3}$/.test(value);
}

/** French tax number mod-511 check. */
export function extraFrNif(value: string): boolean {
    if (!"0123".includes(value[0] ?? "")) return false;
    const prefix = Number.parseInt(value.slice(0, 10), 10);
    if (prefix === 0) return false;
    return value.slice(10) === String(prefix % 511).padStart(3, "0");
}

/** Andorra NRT letter and range rules. */
export function extraAdNrt(value: string): boolean {
    const mid = value.slice(1, 7);
    if (value[0] === "F" && mid > "699999") return false;
    if ("AL".includes(value[0] ?? "") && !(mid > "699999" && mid < "800000")) {
        return false;
    }
    return true;
}

/** Austrian tax office list and Luhn-like check. */
export function extraAtTin(value: string): boolean {
    if (!beOffices.has(value.slice(0, 2))) return false;
    const table = [0, 2, 4, 6, 8, 1, 3, 5, 7, 9];
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        const digit = value.charCodeAt(index) - 48;
        sum += index % 2 === 1 ? (table[digit] ?? 0) : digit;
    }
    return value[8] === String((10 - (sum % 10)) % 10);
}

/** Austrian VAT Luhn check digit. */
export function extraAtUid(value: string): boolean {
    const front = value.slice(1, 8);
    let sum = 0;
    for (let index = front.length - 1, alt = false; index >= 0; index -= 1) {
        let digit = front.charCodeAt(index) - 48;
        if (alt) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        alt = !alt;
    }
    return value[8] === String((16 - (sum % 10)) % 10);
}

/** Belgian national number structure and checksum. */
export function extraBeNn(value: string): boolean {
    if (Number.parseInt(value, 10) <= 0) return false;
    if (Number.parseInt(value.slice(2, 4), 10) > 12) return false;
    return bePerson(value, value.slice(0, 6));
}

/** Belgian BIS number. */
export function extraBeBis(value: string): boolean {
    if (Number.parseInt(value, 10) <= 0) return false;
    const month = Number.parseInt(value.slice(2, 4), 10);
    const adjusted = [month - 20, month - 40].find(
        (item) => item >= 0 && item <= 12,
    );
    const dob =
        adjusted === undefined
            ? ""
            : `${value.slice(0, 2)}${String(adjusted).padStart(2, "0")}${value.slice(4, 6)}`;
    return bePerson(value, dob);
}

/** Brazilian CPF two check digits. */
export function extraBrCpf(value: string): boolean {
    return (
        cpfDigit(value.slice(0, 9)) === value[9] &&
        cpfDigit(value.slice(0, 10)) === value[10]
    );
}

/** Czech birth number. */
export function extraCzRc(value: string): boolean {
    const month = (Number.parseInt(value.slice(2, 4), 10) % 50) % 20;
    let year = Number.parseInt(value.slice(0, 2), 10) + 1900;
    if (value.length === 9) {
        if (year >= 1980) year -= 100;
        if (year > 1953) return false;
    } else if (year < 1954) {
        year += 100;
    }
    if (!isCalendarDate(String(year), String(month), value.slice(4, 6), true)) {
        return false;
    }
    if (value.length !== 10) return true;
    const sum =
        (Number.parseInt(value.slice(0, 9), 10) % 11) % (year < 1985 ? 10 : 11);
    return value[9] === String(sum);
}

/** German IdNr digit-repetition rule. */
export function extraDeIdnr(value: string): boolean {
    const counts = new Array<number>(10).fill(0);
    for (let index = 0; index < 10; index += 1) {
        const digit = value.charCodeAt(index) - 48;
        counts[digit] = (counts[digit] ?? 0) + 1;
    }
    const more = counts.filter((count) => count > 1);
    return more.length === 1 && (more[0] === 2 || more[0] === 3);
}

/** Danish CPR birth date with century digit. */
export function extraDkCpr(value: string): boolean {
    const yearTwo = Number.parseInt(value.slice(4, 6), 10);
    const centuryDigit = value[6] ?? "";
    let year = yearTwo;
    if ("5678".includes(centuryDigit) && yearTwo >= 58) year += 1800;
    else if (
        "0123".includes(centuryDigit) ||
        ("49".includes(centuryDigit) && yearTwo >= 37)
    ) {
        year += 1900;
    } else year += 2000;
    return isCalendarDate(
        String(year),
        value.slice(2, 4),
        value.slice(0, 2),
        true,
    );
}

/** Estonian personal code date and checksum. */
export function extraEeIk(value: string): boolean {
    return ikDate(value) && ikCheck(value);
}

/** Spanish DNI / KLM check letter. */
export function extraEsDni(value: string): boolean {
    const body = value.slice(0, 8);
    const check = value[8] ?? "";
    if ("KLM".includes(body[0] ?? "") && /^\d{7}$/.test(body.slice(1))) {
        return dniLetters[Number.parseInt(body.slice(1), 10) % 23] === check;
    }
    if (!/^\d{8}$/.test(body)) return false;
    return dniLetters[Number.parseInt(body, 10) % 23] === check;
}

/** Spanish NIE check letter. */
export function extraEsNie(value: string): boolean {
    if (!/^\d{7}$/.test(value.slice(1, 8))) return false;
    const mapped = `${"XYZ".indexOf(value[0] ?? "")}${value.slice(1, 8)}`;
    return dniLetters[Number.parseInt(mapped, 10) % 23] === value[8];
}

/** Spanish NIF: DNI, NIE, CIF or KLM. */
export function extraEsNif(value: string): boolean {
    if ("KLM".includes(value[0] ?? "")) {
        if (!/^\d{7}$/.test(value.slice(1, 8))) return false;
        return (
            dniLetters[Number.parseInt(value.slice(1), 10) % 23] === value[8]
        );
    }
    if (/^\d/.test(value)) return extraEsDni(value);
    if ("XYZ".includes(value[0] ?? "")) return extraEsNie(value);
    return extraEsCif(value);
}

/** Spanish CIF. */
export function extraEsCif(value: string): boolean {
    if (
        !cifTypes.includes(value[0] ?? "") ||
        !/^\d{7}$/.test(value.slice(1, 8))
    ) {
        return false;
    }
    const digit = luhnDigit(value.slice(1, 8));
    return `${cifLetters[digit] ?? ""}${digit}`.includes(value[8] ?? "");
}

/** Finnish personal identity code. */
export function extraFiHetu(value: string): boolean {
    const century: Record<string, string> = {
        "+": "18",
        "-": "19",
        Y: "19",
        X: "19",
        W: "19",
        V: "19",
        U: "19",
        A: "20",
        B: "20",
        C: "20",
        D: "20",
        E: "20",
        F: "20",
    };
    const mark = value[6] ?? "";
    const year = century[mark];
    if (year === undefined) return false;
    if (
        !isCalendarDate(
            `${year}${value.slice(4, 6)}`,
            value.slice(2, 4),
            value.slice(0, 2),
            true,
        )
    ) {
        return false;
    }
    if (Number.parseInt(value.slice(7, 10), 10) < 2) return false;
    const alphabet = "0123456789ABCDEFHJKLMNPRSTUVWXY";
    const checkable = Number.parseInt(
        `${value.slice(0, 6)}${value.slice(7, 10)}`,
        10,
    );
    return alphabet[checkable % alphabet.length] === value[10];
}

/** French NIR including Corsica departments. */
export function extraFrNir(value: string): boolean {
    const dept = value.slice(5, 7);
    let add = dept;
    if (dept === "2A") add = "19";
    else if (dept === "2B") add = "18";
    else if (!/^\d{2}$/.test(dept)) return false;
    const sum =
        Number.parseInt(`${value.slice(0, 5)}${add}${value.slice(7, 13)}`, 10) %
        97;
    return value.slice(13) === String(97 - sum).padStart(2, "0");
}

/** UK National Insurance prefix rules. */
export function extraGbNino(value: string): boolean {
    const prefix = value.slice(0, 2);
    if (/[DFIQUV]/.test(prefix) || prefix[1] === "O") return false;
    return !["BG", "GB", "KN", "NK", "NT", "TN", "ZZ"].includes(prefix);
}

/** Guatemala CUI region and check digit. */
export function extraGtCui(value: string): boolean {
    const cities: Record<string, number> = {
        "01": 17,
        "02": 8,
        "03": 16,
        "04": 16,
        "05": 13,
        "06": 14,
        "07": 19,
        "08": 8,
        "09": 24,
        "10": 21,
        "11": 9,
        "12": 30,
        "13": 32,
        "14": 21,
        "15": 8,
        "16": 17,
        "17": 14,
        "18": 5,
        "19": 11,
        "20": 11,
        "21": 7,
        "22": 17,
    };
    const region = value.slice(9, 11);
    const limit = cities[region];
    if (limit === undefined) return false;
    if (Number.parseInt(value.slice(11), 10) > limit) return false;
    const sum = weightedSum(value.slice(0, 8), {
        weights: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
        modulus: 11,
    });
    return value[8] === String(sum % 10);
}

/** Irish PPS check letter. */
export function extraIePps(value: string): boolean {
    if (value.length === 9 && "ABH".includes(value[8] ?? "")) {
        return value[7] === ieCheck(`${value.slice(0, 7)}${value[8]}`);
    }
    return value[7] === ieCheck(value.slice(0, 7));
}

/** Iceland kennitala date and checksum. */
export function extraIsKennitala(value: string): boolean {
    const century = value[9];
    if (century !== "9" && century !== "0") return false;
    const dayValue = Number.parseInt(value.slice(0, 2), 10);
    const day =
        dayValue > 40
            ? String(dayValue - 40).padStart(2, "0")
            : value.slice(0, 2);
    const year = `${century === "9" ? "19" : "20"}${value.slice(4, 6)}`;
    if (!isCalendarDate(year, value.slice(2, 4), day)) return false;
    return (
        weightedSum(value, {
            weights: [3, 2, 7, 6, 5, 4, 3, 2, 1, 0],
            modulus: 11,
        }) === 0
    );
}

/** Italian codice fiscale or 11-digit VAT. */
export function extraItCodiceFiscale(value: string): boolean {
    if (value.length === 11) return extraItIva(value);
    const odd: Record<string, number> = {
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
        A: 1,
        B: 0,
        C: 5,
        D: 7,
        E: 9,
        F: 13,
        G: 15,
        H: 17,
        I: 19,
        J: 21,
        K: 2,
        L: 4,
        M: 18,
        N: 20,
        O: 11,
        P: 3,
        Q: 6,
        R: 8,
        S: 12,
        T: 14,
        U: 16,
        V: 10,
        W: 22,
        X: 25,
        Y: 24,
        Z: 23,
    };
    let sum = 0;
    for (let index = 0; index < 15; index += 1) {
        const character = value[index] ?? "";
        const even = /[0-9]/.test(character)
            ? Number.parseInt(character, 10)
            : character.charCodeAt(0) - 65;
        sum = (sum + (index % 2 === 1 ? even : (odd[character] ?? 0))) % 26;
    }
    if ("ABCDEFGHIJKLMNOPQRSTUVWXYZ"[sum] !== value[15]) return false;
    const yy = dateDigit(value[6] ?? "") * 10 + dateDigit(value[7] ?? "");
    const month = "ABCDEHLMPRST".indexOf(value[8] ?? "") + 1;
    const day =
        (dateDigit(value[9] ?? "") * 10 + dateDigit(value[10] ?? "")) % 40;
    const year = yy < 20 ? 2000 + yy : 1900 + yy;
    return isCalendarDate(String(year), String(month), String(day));
}

/** Italian VAT office code and Luhn. */
export function extraItIva(value: string): boolean {
    const code = Number.parseInt(value.slice(7, 10), 10);
    if (!(code >= 1 && code <= 100) && ![120, 121, 888, 999].includes(code)) {
        return false;
    }
    return passesLuhn(value);
}

/** Lithuanian personal code. */
export function extraLtAsmens(value: string): boolean {
    if (value[0] !== "9" && !ikDate(value)) return false;
    return ikCheck(value);
}

/** Dutch BSN, padded to nine digits. */
export function extraNlBsn(value: string): boolean {
    const padded = value.padStart(9, "0");
    return (
        weightedSum(padded, {
            weights: [9, 8, 7, 6, 5, 4, 3, 2, -1],
            modulus: 11,
        }) === 0
    );
}

/** Portuguese NIF / NIPC. */
export function extraPtNif(value: string): boolean {
    const sum = weightedSum(value.slice(0, 8), {
        weights: [9, 8, 7, 6, 5, 4, 3, 2, 1],
        modulus: 11,
    });
    return value[8] === String(((11 - sum) % 11) % 10);
}

/** Romanian CUI padded checksum. */
export function extraRoCui(value: string): boolean {
    const padded = value.padStart(10, "0");
    const sum =
        10 *
        weightedSum(padded.slice(0, 9), {
            weights: [7, 5, 3, 2, 1, 7, 5, 3, 2],
            modulus: 11,
        });
    return padded[9] === String((sum % 11) % 10);
}

/** Swedish personnummer long form, date and Luhn. */
export function extraSePersonnummer(value: string): boolean {
    const long = seLong(value);
    if (long === undefined) return false;
    if (Number.parseInt(long.slice(0, 4), 10) < 1800) return false;
    let yyyymmdd = long.slice(0, 8);
    const day = Number.parseInt(yyyymmdd.slice(6, 8), 10);
    if (day > 60) {
        yyyymmdd = `${yyyymmdd.slice(0, 6)}${String(day - 60).padStart(2, "0")}`;
    }
    if (!isCompactDate(yyyymmdd, "yyyymmdd", true)) return false;
    return passesLuhn(long.slice(2));
}

/** Slovak / Czech birth number alias. */
export function extraSkRc(value: string): boolean {
    return extraCzRc(value);
}

/** Thai personal ID, first digit not 0 or 9. */
export function extraThIdnr(value: string): boolean {
    if ("09".includes(value[0] ?? "")) return false;
    const sum = weightedSum(value.slice(0, 12), {
        weights: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
        modulus: 11,
    });
    return value[12] === String((11 - sum) % 10);
}

/** US SSN reserved and advertising numbers. */
export function extraUsSsn(value: string): boolean {
    const invalid = new Set([
        "111111111",
        "222222222",
        "333333333",
        "444444444",
        "555555555",
        "777777777",
        "888888888",
        "999999999",
        "123123123",
        "002281852",
        "042103580",
        "062360749",
        "078051120",
        "095073645",
        "128036045",
        "135016629",
        "141186941",
        "165167999",
        "165187999",
        "165207999",
        "165227999",
        "165247999",
        "189092294",
        "212097694",
        "212099999",
        "219099999",
        "306302348",
        "308125070",
        "457555462",
        "468288779",
        "549241889",
    ]);
    if (invalid.has(value)) return false;
    if (/^(000|666|9)/.test(value)) return false;
    return value.slice(3, 5) !== "00" && !value.endsWith("0000");
}

/** Uruguayan NIE check digit. */
export function extraUyNie(value: string): boolean {
    const sum = weightedSum(value.slice(0, 8), {
        weights: [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[8] === String((11 - sum) % 10);
}

/** Uruguayan RUT structure and checksum. */
export function extraUyRut(value: string): boolean {
    const prefix = Number.parseInt(value.slice(0, 2), 10);
    if (prefix > 22 || value.slice(0, 2) === "00") return false;
    if (value.slice(2, 8) === "000000") return false;
    if (value.slice(8, 11) !== "001") return false;
    const sum = weightedSum(value.slice(0, 11), {
        weights: [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return value[11] === String((11 - (sum % 11)) % 11);
}

/** South African ID date, citizenship and Luhn. */
export function extraZaIdnr(value: string): boolean {
    if (!"01".includes(value[10] ?? "")) return false;
    if (!isCompactDate(value.slice(0, 6), "yymmdd", true)) return false;
    return passesLuhn(value);
}

/** Chilean RUT check character. */
export function extraClRut(value: string): boolean {
    const sum = weightedSum(value.slice(0, -1), {
        reverse: true,
        weights: [9, 8, 7, 6, 5, 4, 9, 8, 7],
        modulus: 11,
    });
    return value.at(-1) === "0123456789K"[sum];
}

/** Bulgarian EGN date and checksum. */
export function extraBgEgn(value: string): boolean {
    let year = Number.parseInt(value.slice(0, 2), 10);
    let month = Number.parseInt(value.slice(2, 4), 10);
    if (month > 40) {
        year += 2000;
        month -= 40;
    } else if (month > 20) {
        year += 1800;
        month -= 20;
    } else year += 1900;
    if (!isCalendarDate(String(year), String(month), value.slice(4, 6))) {
        return false;
    }
    const sum = weightedSum(value.slice(0, 9), {
        weights: [2, 4, 8, 5, 10, 9, 7, 3, 6],
        modulus: 11,
    });
    return value[9] === String(sum % 10);
}

/** Canadian SIN start digits and Luhn. */
export function extraCaSin(value: string): boolean {
    if (value[0] === "0" || value[0] === "8") return false;
    return passesLuhn(value);
}

/** Swiss SSN prefix and EAN-13. */
export function extraChSsn(value: string): boolean {
    if (!value.startsWith("756")) return false;
    let sum = 0;
    for (let index = 0; index < 12; index += 1) {
        const digit = value.charCodeAt(index) - 48;
        sum += index % 2 === 0 ? digit : digit * 3;
    }
    return value[12] === String((10 - (sum % 10)) % 10);
}

/** Costa Rica CPF padding is done in prepare; shape only here. */
export function extraCrCpf(value: string): boolean {
    return value[0] === "0";
}

/** Indonesian NPWP or NIK. */
export function extraIdNpwp(value: string): boolean {
    if (value.length === 16 && value[0] !== "0") return extraIdNik(value);
    const old = value.length === 16 ? value.slice(1) : value;
    return passesLuhn(old.slice(0, 9));
}

/** Indonesian NIK. */
export function extraIdNik(value: string): boolean {
    const provinces = new Set([
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "17",
        "18",
        "19",
        "21",
        "31",
        "32",
        "33",
        "34",
        "35",
        "36",
        "51",
        "52",
        "53",
        "61",
        "62",
        "63",
        "64",
        "65",
        "71",
        "72",
        "73",
        "74",
        "75",
        "76",
        "81",
        "82",
        "91",
        "92",
        "93",
        "94",
        "95",
        "96",
    ]);
    if (!provinces.has(value.slice(0, 2))) return false;
    const day = String(Number.parseInt(value.slice(6, 8), 10) % 40).padStart(
        2,
        "0",
    );
    const month = value.slice(8, 10);
    const year = value.slice(10, 12);
    return (
        isCalendarDate(`19${year}`, month, day) ||
        isCalendarDate(`20${year}`, month, day)
    );
}

/** Israeli ID padded Luhn. */
export function extraIlIdnr(value: string): boolean {
    return passesLuhn(value.padStart(9, "0"));
}

/** Indian PAN holder and serial. */
export function extraInPan(value: string): boolean {
    if (!panHolders.includes(value[3] ?? "")) return false;
    return value.slice(5, 9) !== "0000";
}

/** Peru CUI optional check character. */
export function extraPeCui(value: string): boolean {
    if (value.length !== 9) return true;
    const sum = weightedSum(value.slice(0, 8), {
        weights: [3, 2, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return (
        "65432110987KJIHGFEDCBA".includes(value[8] ?? "") &&
        (value[8] === "65432110987"[sum] || value[8] === "KJIHGFEDCBA"[sum])
    );
}

/** Checks the birth date and the mod-97 check digits of a Belgian national number. */
function bePerson(value: string, dob: string): boolean {
    if (!beStructure(dob)) return false;
    const checksum = Number.parseInt(value.slice(9), 10);
    const bases = beBases(value, dob);
    return bases.some((basis) => 97 - (basis % 97) === checksum);
}

/** Tells whether the birth date of a Belgian number is a past date or one of the forms for an unknown date. */
function beStructure(dob: string): boolean {
    if (["000001", "002001", "004001"].includes(dob)) return true;
    const month = dob.slice(2, 4);
    const day = dob.slice(4, 6);
    if (month === "00") return true;
    if (
        day === "00" &&
        Number.parseInt(month, 10) >= 1 &&
        Number.parseInt(month, 10) <= 12
    ) {
        return true;
    }
    const yy = dob.slice(0, 2);
    return (
        (isCompactDate(`19${yy}${month}${day}`, "yyyymmdd") &&
            Date.parse(`19${yy}-${month}-${day}`) <= Date.now() + 86400000) ||
        (isCompactDate(`20${yy}${month}${day}`, "yyyymmdd") &&
            Date.parse(`20${yy}-${month}-${day}`) <= Date.now() + 86400000)
    );
}

/** Lists the numbers the check digits of a Belgian number may be computed from, one for each possible century. */
function beBases(value: string, dob: string): number[] {
    const base = value.slice(0, 9);
    const yy = Number.parseInt(value.slice(0, 2), 10);
    const years = [1900 + yy, 2000 + yy].filter(
        (year) => Date.parse(`${year}-01-01`) <= Date.now() + 86400000,
    );
    if (
        ["000001", "002001", "004001"].includes(dob) ||
        dob.slice(2, 4) === "00" ||
        dob.slice(4, 6) === "00"
    ) {
        return years.map((year) =>
            Number.parseInt(year < 2000 ? base : `2${base}`, 10),
        );
    }
    return years
        .filter((year) =>
            isCompactDate(
                `${year}${dob.slice(2, 4)}${dob.slice(4, 6)}`,
                "yyyymmdd",
            ),
        )
        .map((year) => Number.parseInt(year < 2000 ? base : `2${base}`, 10));
}

/** Computes the next check digit of a Brazilian CPF. */
function cpfDigit(input: string): string {
    const length = input.length + 1;
    let sum = 0;
    for (let index = 0; index < input.length; index += 1) {
        sum = (sum + (input.charCodeAt(index) - 48) * (length - index)) % 11;
    }
    return String(sum < 2 ? 0 : 11 - sum);
}

/** Tells whether the first seven digits of a Baltic personal code are a real birth date. */
function ikDate(value: string): boolean {
    const century =
        value[0] === "1" || value[0] === "2"
            ? "18"
            : value[0] === "3" || value[0] === "4"
              ? "19"
              : value[0] === "5" || value[0] === "6"
                ? "20"
                : value[0] === "7" || value[0] === "8"
                  ? "21"
                  : "";
    if (century === "") return false;
    return isCompactDate(`${century}${value.slice(1, 7)}`, "yyyymmdd", true);
}

/** Checks the last digit of a Baltic personal code. */
export function ikCheck(value: string): boolean {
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

/** Computes the Luhn check digit of `body`. */
function luhnDigit(body: string): number {
    let sum = 0;
    for (let index = 0; index < body.length; index += 1) {
        let digit = body.charCodeAt(body.length - 1 - index) - 48;
        if (index % 2 === 0) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
    }
    return (10 - (sum % 10)) % 10;
}

/** Computes the check letter of an Irish PPS or VAT number. */
export function ieCheck(valueIn: string): string {
    const alphabet = "WABCDEFGHIJKLMNOPQRSTUV";
    const value = valueIn.padStart(7, "0");
    let total = 0;
    for (let index = 0; index < 7; index += 1) {
        total += (8 - index) * (value.charCodeAt(index) - 48);
    }
    if (value.length === 8) total += 9 * alphabet.indexOf(value[7] ?? "");
    return alphabet[total % 23] ?? "";
}

/** Reads one digit of an Italian fiscal code, which may be written as a letter. */
function dateDigit(character: string): number {
    const index = "LMNPQRSTUV".indexOf(character);
    return index === -1 ? Number.parseInt(character, 10) : index;
}

/** Writes a Swedish personal number with its century, or gives `undefined` for another form. */
function seLong(value: string): string | undefined {
    if (value.length !== 11 && value.length !== 13) return undefined;
    const sign = value[value.length - 5];
    const digits = `${value.slice(0, -5)}${value.slice(-4)}`;
    if ((sign !== "-" && sign !== "+") || !/^\d+$/.test(digits))
        return undefined;
    if (value.length === 13) return digits;
    const year = new Date().getFullYear();
    let century = Math.floor(year / 100);
    if (Number.parseInt(digits.slice(0, 2), 10) > year % 100) century -= 1;
    if (sign === "+") century -= 1;
    return `${century}${digits}`;
}
