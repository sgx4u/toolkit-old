/*
 * Derived from stdnum 1.17.5.
 *
 * Copyright © 2020, David Koblas
 *
 * Permission is hereby granted, free of charge, to any person obtaining a
 * copy of this software and associated documentation files (the "Software"),
 * to deal in the Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute, sublicense,
 * and/or sell copies of the Software, and to permit persons to whom the
 * Software is furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
 * FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
 * DEALINGS IN THE SOFTWARE.
 */

import type { IdRuleType } from "./id-rule.type.js";
import {
    extraAdNrt,
    extraAoNif,
    extraAtTin,
    extraAtUid,
    extraBeNn,
    extraBgEgn,
    extraBrCpf,
    extraCaSin,
    extraChSsn,
    extraClRut,
    extraCrCpf,
    extraCzRc,
    extraDeIdnr,
    extraDkCpr,
    extraEeIk,
    extraEsCif,
    extraEsDni,
    extraEsNie,
    extraEsNif,
    extraFiHetu,
    extraFrNif,
    extraFrNir,
    extraGbNino,
    extraGtCui,
    extraIdNpwp,
    extraIePps,
    extraIlIdnr,
    extraInPan,
    extraIsKennitala,
    extraItCodiceFiscale,
    extraItIva,
    extraLtAsmens,
    extraNlBsn,
    extraPeCui,
    extraPtNif,
    extraRoCui,
    extraSePersonnummer,
    extraSkRc,
    extraThIdnr,
    extraUsSsn,
    extraUyNie,
    extraUyRut,
    extraZaIdnr,
    prepareCrCpf,
    prepareSePersonnummer,
} from "../utils/id-extra-shared.util.js";
import {
    extraAlNipt,
    extraAmTin,
    extraArCuit,
    extraAuAbn,
    extraAzTin,
    extraBaJib,
    extraBaVat,
    extraBeVat,
    extraBgVat,
    extraBhVat,
    extraBrCnpj,
    extraByUnp,
    extraBzTin,
    extraCaBn,
    extraCaGst,
    extraCaQst,
    extraChUid,
    extraChVat,
    extraCnUscc,
    extraCoNit,
    extraCyVat,
    extraCzDic,
    extraCzIco,
    extraDeStnr,
    extraDeVat,
    extraDkCvr,
    extraDoRnc,
    extraEcRuc,
    extraEeKmkr,
    extraEeRegistrikood,
    extraFjTin,
    extraFrSiret,
    extraFrTva,
    extraGbUtr,
    extraGbVat,
    extraGhTin,
    extraGrVat,
    extraGtNit,
    extraIeVat,
    extraInGstin,
    extraJpCn,
    extraKrBrn,
    extraLtPvm,
    extraLuTva,
    extraLvPvn,
    extraMcTva,
    extraMePib,
    extraMxRfc,
    extraMzNuit,
    extraNlBtw,
    extraNzIrd,
    extraPeRuc,
    extraPlRegon,
    extraPyRuc,
    extraRoCif,
    extraRoOnrc,
    extraRuInn,
    extraScTin,
    extraSeVat,
    extraSgUen,
    extraSiDdv,
    extraSkDph,
    extraSmCoe,
    extraSvNit,
    extraThTin,
    extraTnMf,
    extraTrVkn,
    extraTwUbn,
    extraUaEdrpou,
    extraUsEin,
    extraVeRif,
    extraVnMst,
    extraZaTin,
    prepareAzTin,
    prepareBeVat,
    prepareByUnp,
    prepareChUid,
    prepareGrVat,
    prepareLiPeid,
    prepareNlBtw,
    prepareRoOnrc,
    prepareSmCoe,
    prepareTnMf,
} from "../utils/tax-extra.util.js";

/**
 * Tax identification rules by ISO 3166-1 alpha-2 country.
 */
export const taxIdRulesByCountry: Readonly<
    Record<string, readonly IdRuleType[]>
> = {
    AD: [
        {
            id: "ad_nrt",
            separators: " -.",
            pattern: /^[ACDEFGLOPU]\d{6}[A-Z]$/,
            extra: extraAdNrt,
        },
    ],
    AF: [{ id: "af_tin", separators: " -./", pattern: /^\d{10}$/ }],
    AI: [{ id: "ai_tin", separators: " -", pattern: /^[12]\d{9}$/ }],
    AL: [
        {
            id: "al_nipt",
            separators: " ",
            prefixes: ["(AL)", "AL"],
            pattern: /^[A-M]\d{8}[A-Z]$/,
            extra: extraAlNipt,
        },
    ],
    AM: [
        {
            id: "am_tin",
            separators: " -./",
            pattern: /^\d{8}$/,
            extra: extraAmTin,
        },
    ],
    AO: [
        {
            id: "ao_nif",
            separators: " -.",
            pattern: /^(?:\d{10}|\d{9}[A-Z]{2}\d{3})$/,
            extra: extraAoNif,
        },
    ],
    AR: [
        {
            id: "ar_cuit",
            separators: " -",
            pattern: /^\d{11}$/,
            extra: extraArCuit,
        },
        { id: "ar_dni", separators: " .", pattern: /^\d{7,8}$/ },
    ],
    AT: [
        {
            id: "at_businessid",
            separators: " -./",
            prefixes: ["FN"],
            pattern: /^\d+[A-Z]$/,
        },
        {
            id: "at_tin",
            separators: " -./,",
            pattern: /^\d{9}$/,
            extra: extraAtTin,
        },
        {
            id: "at_uid",
            separators: " -./",
            prefixes: ["AT"],
            pattern: /^U\d{8}$/,
            extra: extraAtUid,
        },
    ],
    AU: [
        {
            id: "au_abn",
            separators: " ",
            pattern: /^\d{11}$/,
            extra: extraAuAbn,
        },
        {
            id: "au_tfn",
            separators: " ",
            pattern: /^\d{8,9}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [1, 4, 3, 7, 5, 8, 6, 9, 10],
                    modulus: 11,
                },
            ],
        },
    ],
    AW: [{ id: "aw_tin", separators: " -./", pattern: /^\d{8}$/ }],
    AZ: [
        { id: "az_pin", separators: " ", pattern: /^\d{10}$/ },
        {
            id: "az_tin",
            separators: " -",
            prepare: prepareAzTin,
            pattern: /^\d{10}$/,
            extra: extraAzTin,
        },
    ],
    BA: [
        {
            id: "ba_jib",
            separators: " -./",
            pattern: /^\d{13}$/,
            extra: extraBaJib,
        },
        {
            id: "ba_vat",
            separators: " -./",
            prefixes: ["BA"],
            pattern: /^\d{12}$/,
            extra: extraBaVat,
        },
    ],
    BB: [{ id: "bb_tin", separators: " -./", pattern: /^1\d{12}$/ }],
    BE: [
        {
            id: "be_vat",
            separators: " -.",
            prepare: prepareBeVat,
            pattern: /^\d{10}$/,
            extra: extraBeVat,
        },
        {
            id: "be_nn",
            separators: " -.",
            pattern: /^\d{11}$/,
            extra: extraBeNn,
        },
    ],
    BG: [
        {
            id: "bg_vat",
            separators: " -/",
            prefixes: ["BG"],
            pattern: /^\d{9,10}$/,
            extra: extraBgVat,
        },
        {
            id: "bg_egn",
            separators: " -.",
            pattern: /^\d{10}$/,
            extra: extraBgEgn,
        },
    ],
    BH: [
        {
            id: "bh_vat",
            separators: " -./",
            pattern: /^\d{15}$/,
            extra: extraBhVat,
        },
    ],
    BR: [
        {
            id: "br_cnpj",
            separators: " -./",
            pattern: /^[0-9A-Z]{12}\d{2}$/,
            extra: extraBrCnpj,
        },
        {
            id: "br_cpf",
            separators: " -.",
            pattern: /^\d{11}$/,
            extra: extraBrCpf,
        },
    ],
    BY: [
        {
            id: "by_unp",
            separators: " -/",
            prepare: prepareByUnp,
            pattern: /^.{9}$/,
            extra: extraByUnp,
        },
    ],
    BZ: [
        {
            id: "bz_tin",
            separators: " -",
            pattern: /^\d{6}(\d{2})?$/,
            extra: extraBzTin,
        },
    ],
    CA: [
        {
            id: "ca_bn",
            separators: " -",
            pattern: /^\d{9}([A-Z]{2}\d{4})?$/,
            extra: extraCaBn,
        },
        {
            id: "ca_sin",
            separators: " -",
            pattern: /^\d{9}$/,
            extra: extraCaSin,
        },
        {
            id: "ca_gst",
            separators: " -",
            pattern: /^\d{9}[A-Z]{2}\d{4}$/,
            extra: extraCaGst,
        },
        {
            id: "ca_qst",
            separators: " -",
            pattern: /^\d{10}[A-Z]{2}\d{4}$/,
            extra: extraCaQst,
        },
        { id: "ca_pst", separators: " -", pattern: /^PST\d{8}$/ },
    ],
    CH: [
        {
            id: "ch_ssn",
            separators: " -.",
            pattern: /^\d{13}$/,
            extra: extraChSsn,
        },
        {
            id: "ch_uid",
            separators: " -.",
            prepare: prepareChUid,
            pattern: /^CHE\d{9}$/,
            extra: extraChUid,
        },
        {
            id: "ch_vat",
            separators: " -.",
            pattern: /^CHE\d{9}(MWST|TVA|IVA|TPV)$/,
            extra: extraChVat,
        },
    ],
    CK: [{ id: "ck_tin", separators: " -./", pattern: /^\d{5}$/ }],
    CL: [
        {
            id: "cl_run",
            separators: " -.",
            prefixes: ["CL"],
            pattern: /^\d{7,8}[0-9K]$/,
            extra: extraClRut,
        },
        {
            id: "cl_rut",
            separators: " -.",
            prefixes: ["CL"],
            pattern: /^\d{7,8}[0-9K]$/,
            extra: extraClRut,
        },
    ],
    CN: [
        {
            id: "cn_uscc",
            separators: " -",
            pattern: /^\d{8}.{9}[0-9A-Z]$/,
            extra: extraCnUscc,
        },
    ],
    CO: [
        {
            id: "co_nit",
            separators: ",.- ",
            pattern: /^\d{8,16}$/,
            extra: extraCoNit,
        },
    ],
    CR: [
        {
            id: "cr_cpf",
            separators: " ",
            prepare: prepareCrCpf,
            pattern: /^0\d{9}$/,
            extra: extraCrCpf,
        },
    ],
    CW: [{ id: "cw_tin", separators: " -./", pattern: /^\d{9}$/ }],
    CY: [
        {
            id: "cy_vat",
            separators: " -",
            prefixes: ["CY"],
            pattern: /^\d{8}[A-Z]$/,
            extra: extraCyVat,
        },
    ],
    CZ: [
        {
            id: "cz_dic",
            separators: " -",
            prefixes: ["CZ"],
            pattern: /^\d{8,10}$/,
            extra: extraCzDic,
        },
        {
            id: "cz_ico",
            separators: " -./",
            pattern: /^\d{8}$/,
            extra: extraCzIco,
        },
        {
            id: "cz_rc",
            separators: " /",
            pattern: /^\d{9,10}$/,
            extra: extraCzRc,
        },
    ],
    DE: [
        {
            id: "de_idnr",
            separators: " -./,",
            pattern: /^[1-9]\d{10}$/,
            extra: extraDeIdnr,
            steps: [{ kind: "mod11-10" }],
        },
        {
            id: "de_stnr",
            separators: " -./,",
            pattern: /^\d{10,11}$|^\d{13}$/,
            extra: extraDeStnr,
        },
        {
            id: "de_vat",
            separators: " -./,",
            prefixes: ["DE"],
            pattern: /^[1-9]\d{8}$/,
            extra: extraDeVat,
        },
    ],
    DK: [
        {
            id: "dk_cvr",
            separators: " -",
            prefixes: ["DK"],
            pattern: /^[1-9]\d{7}$/,
            extra: extraDkCvr,
        },
        {
            id: "dk_cpr",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraDkCpr,
        },
    ],
    DO: [
        { id: "do_rnc", separators: " -", pattern: /^\d+$/, extra: extraDoRnc },
    ],
    DZ: [
        {
            id: "dz_nif",
            separators: " -",
            pattern: /^\d{15}(\d{5})?$/,
        },
    ],
    EC: [
        {
            id: "ec_ruc",
            separators: " -.",
            pattern: /^\d{13}$/,
            extra: extraEcRuc,
        },
    ],
    EE: [
        {
            id: "ee_kmkr",
            separators: " ",
            prefixes: ["EE"],
            pattern: /^\d{9}$/,
            extra: extraEeKmkr,
        },
        {
            id: "ee_registrikood",
            separators: " -/",
            pattern: /^\d{8}$/,
            extra: extraEeRegistrikood,
        },
        { id: "ee_ik", separators: " ", pattern: /^\d{11}$/, extra: extraEeIk },
    ],
    EG: [{ id: "eg_tn", separators: " -/", pattern: /^\d{9}$/ }],
    ES: [
        {
            id: "es_cif",
            separators: " -",
            pattern: /^[A-Z]\d{7}[0-9A-Z]$/,
            extra: extraEsCif,
        },
        {
            id: "es_dni",
            separators: " -",
            pattern: /^[0-9KLM]\d{7}[A-Z]$|^[KLM]\d{7}[A-Z]$/,
            extra: extraEsDni,
        },
        {
            id: "es_nie",
            separators: " -",
            pattern: /^[XYZ]\d{7}[A-Z]$/,
            extra: extraEsNie,
        },
        {
            id: "es_nif",
            separators: " -./",
            prefixes: ["ES"],
            pattern: /^.{9}$/,
            extra: extraEsNif,
        },
    ],
    FI: [
        {
            id: "fi_alv",
            separators: " ",
            prefixes: ["FI"],
            pattern: /^\d{8}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [7, 9, 10, 5, 8, 4, 2, 1],
                    modulus: 11,
                },
            ],
        },
        {
            id: "fi_ytunnus",
            separators: " -",
            pattern: /^\d{8}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [7, 9, 10, 5, 8, 4, 2, 1],
                    modulus: 11,
                },
            ],
        },
        {
            id: "fi_hetu",
            separators: " ",
            pattern: /^\d{6}[-+A-FUVWXY]\d{3}[0-9A-Z]$/,
            extra: extraFiHetu,
        },
    ],
    FJ: [
        {
            id: "fj_tin",
            separators: " -./",
            pattern: /^\d{9,10}$/,
            extra: extraFjTin,
        },
    ],
    FO: [
        {
            id: "fo_vn",
            separators: " -.",
            prefixes: ["FO"],
            pattern: /^\d{6}$/,
        },
    ],
    FR: [
        {
            id: "fr_nif",
            separators: " ",
            pattern: /^\d{13}$/,
            extra: extraFrNif,
        },
        {
            id: "fr_siren",
            separators: " .",
            pattern: /^\d{9}$/,
            steps: [{ kind: "luhn" }],
        },
        {
            id: "fr_siret",
            separators: " -/.",
            pattern: /^\d{14}$/,
            extra: extraFrSiret,
        },
        {
            id: "fr_tva",
            separators: " -.",
            prefixes: ["FR"],
            pattern: /^.{11}$/,
            extra: extraFrTva,
        },
        {
            id: "fr_nir",
            separators: " .",
            pattern: /^\d{5}(\d{2}|2[AB])\d{8}$/,
            extra: extraFrNir,
        },
    ],
    GB: [
        {
            id: "gb_nino",
            separators: " -.",
            pattern: /^[A-Z]{2}\d{6}[A-D]?$/,
            extra: extraGbNino,
        },
        {
            id: "gb_utr",
            separators: " ",
            pattern: /^\d{10}$/,
            extra: extraGbUtr,
        },
        {
            id: "gb_vat",
            separators: " -/",
            prefixes: ["GB"],
            pattern: /^.{5,12}$/,
            extra: extraGbVat,
        },
    ],
    GD: [{ id: "gd_tin", separators: " -./", pattern: /^\d{6}$/ }],
    GE: [{ id: "ge_tin", separators: " -./", pattern: /^\d{9}(\d{2})?$/ }],
    GH: [
        {
            id: "gh_tin",
            separators: " -",
            pattern: /^[PCGQV]00\d{7}[\dX]$/,
            extra: extraGhTin,
        },
    ],
    GN: [
        {
            id: "gn_nifp",
            separators: " -",
            pattern: /^\d{9}$/,
            steps: [{ kind: "luhn" }],
        },
    ],
    GR: [
        {
            id: "gr_vat",
            separators: " ",
            prepare: prepareGrVat,
            pattern: /^\d{9}$/,
            extra: extraGrVat,
        },
    ],
    GT: [
        {
            id: "gt_cui",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraGtCui,
        },
        {
            id: "gt_nit",
            separators: " -",
            pattern: /^\d{1,11}[0-9K]$/,
            extra: extraGtNit,
        },
    ],
    HR: [
        {
            id: "hr_oib",
            separators: " -",
            prefixes: ["HR"],
            pattern: /^\d{11}$/,
            steps: [{ kind: "mod11-10" }],
        },
    ],
    HU: [
        {
            id: "hu_anum",
            separators: " -",
            prefixes: ["HU"],
            pattern: /^\d{8}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [9, 7, 3, 1, 9, 7, 3, 1],
                    modulus: 10,
                },
            ],
        },
    ],
    ID: [
        {
            id: "id_npwp",
            separators: " -.",
            pattern: /^\d{15,16}$/,
            extra: extraIdNpwp,
        },
    ],
    IE: [
        {
            id: "ie_vat",
            separators: " ",
            prefixes: ["IE"],
            pattern: /^.{8,9}$/,
            extra: extraIeVat,
        },
        {
            id: "ie_pps",
            separators: " -",
            pattern: /^\d{7}[A-W][ABHWTX]?$/,
            extra: extraIePps,
        },
    ],
    IL: [
        {
            id: "il_hp",
            separators: " -",
            pattern: /^5\d{8}$/,
            steps: [{ kind: "luhn" }],
        },
        {
            id: "il_idnr",
            separators: " -",
            pattern: /^\d{1,9}$/,
            extra: extraIlIdnr,
        },
    ],
    IN: [
        {
            id: "in_pan",
            separators: " -",
            pattern: /^[A-Z]{5}\d{4}[A-Z]$/,
            extra: extraInPan,
        },
        {
            id: "in_gstin",
            separators: " -",
            pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]{3}$/,
            extra: extraInGstin,
        },
    ],
    IS: [
        {
            id: "is_kennitala",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraIsKennitala,
        },
        {
            id: "is_vsk",
            separators: " -",
            prefixes: ["IS"],
            pattern: /^\d{5,6}$/,
        },
    ],
    IT: [
        {
            id: "it_codicefiscale",
            separators: " -:",
            pattern:
                /^(?:\d{11}|[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z])$/,
            extra: extraItCodiceFiscale,
        },
        {
            id: "it_iva",
            separators: " -:",
            prefixes: ["IT"],
            pattern: /^\d{11}$/,
            extra: extraItIva,
        },
    ],
    JM: [{ id: "jm_tin", separators: " -./,", pattern: /^\d{9}$/ }],
    JP: [
        {
            id: "jp_cn",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraJpCn,
        },
    ],
    KE: [{ id: "ke_pin", separators: " -", pattern: /^[AP]\d{9}[A-Z]$/ }],
    KR: [
        {
            id: "kr_brn",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraKrBrn,
        },
    ],
    LI: [
        {
            id: "li_peid",
            separators: " .",
            prepare: prepareLiPeid,
            pattern: /^\d{4,12}$/,
        },
    ],
    LT: [
        {
            id: "lt_pvm",
            separators: " -",
            prefixes: ["LT"],
            pattern: /^\d{9}(\d{3})?$/,
            extra: extraLtPvm,
        },
        {
            id: "lt_asmens",
            separators: " -/",
            pattern: /^\d{11}$/,
            extra: extraLtAsmens,
        },
    ],
    LU: [
        {
            id: "lu_tva",
            separators: " :-.",
            prefixes: ["LU"],
            pattern: /^\d{8}$/,
            extra: extraLuTva,
        },
    ],
    LV: [
        {
            id: "lv_pvn",
            separators: " -",
            prefixes: ["LV"],
            pattern: /^\d{11}$/,
            extra: extraLvPvn,
        },
    ],
    MA: [
        {
            id: "ma_ice",
            separators: " -/",
            pattern: /^\d{15}$/,
            steps: [{ kind: "mod97", expect: 0 }],
        },
    ],
    MC: [
        {
            id: "mc_tva",
            separators: " ",
            prefixes: ["FR"],
            pattern: /^.{11}$/,
            extra: extraMcTva,
        },
    ],
    ME: [
        {
            id: "me_pib",
            separators: " -",
            pattern: /^\d{8}$/,
            extra: extraMePib,
        },
    ],
    MT: [
        {
            id: "mt_vat",
            separators: " -",
            prefixes: ["MT"],
            pattern: /^[1-9]\d{7}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [3, 4, 6, 7, 8, 9, 10, 1],
                    modulus: 37,
                },
            ],
        },
    ],
    MX: [
        {
            id: "mx_rfc",
            separators: "-_ ",
            pattern: /^[A-Z&Ñ]{3,4}\d{6}([0-9A-Z]{3})?$/,
            extra: extraMxRfc,
        },
    ],
    MZ: [
        {
            id: "mz_nuit",
            separators: " -.",
            pattern: /^\d{9}$/,
            extra: extraMzNuit,
        },
    ],
    NG: [{ id: "ng_tin", separators: " -./,", pattern: /^\d{10}$/ }],
    NL: [
        {
            id: "nl_btw",
            separators: " -.",
            prepare: prepareNlBtw,
            pattern: /^\d{9}B\d{2}$/,
            extra: extraNlBtw,
        },
        {
            id: "nl_bsn",
            separators: " -.",
            pattern: /^\d{8,9}$/,
            extra: extraNlBsn,
        },
    ],
    NO: [
        {
            id: "no_mva",
            separators: " ",
            prefixes: ["NO"],
            pattern: /^\d{9}MVA$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [3, 2, 7, 6, 5, 4, 3, 2, 1],
                    modulus: 11,
                    to: 9,
                },
            ],
        },
        {
            id: "no_orgnr",
            separators: " -/",
            pattern: /^\d{9}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [3, 2, 7, 6, 5, 4, 3, 2, 1],
                    modulus: 11,
                },
            ],
        },
    ],
    NZ: [
        {
            id: "nz_ird",
            separators: " -",
            prefixes: ["NZ"],
            pattern: /^\d{8,9}$/,
            extra: extraNzIrd,
        },
    ],
    PE: [
        {
            id: "pe_cui",
            separators: " -",
            pattern: /^\d{8}[0-9A-Z]?$/,
            extra: extraPeCui,
        },
        {
            id: "pe_ruc",
            separators: " -",
            pattern: /^\d{11}$/,
            extra: extraPeRuc,
        },
    ],
    PH: [{ id: "ph_tin", separators: " -./,", pattern: /^\d{9}(\d{3})?$/ }],
    PK: [{ id: "pk_ntn", separators: " -", pattern: /^\d{7}$/ }],
    PL: [
        {
            id: "pl_nip",
            separators: " -",
            prefixes: ["PL"],
            pattern: /^\d{10}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [6, 5, 7, 2, 3, 4, 5, 6, 7, -1],
                    modulus: 11,
                },
            ],
        },
        {
            id: "pl_regon",
            separators: " -",
            pattern: /^\d{9}(\d{5})?$/,
            extra: extraPlRegon,
        },
    ],
    PT: [
        {
            id: "pt_nif",
            separators: " -.",
            prefixes: ["PT"],
            pattern: /^[1-9]\d{8}$/,
            extra: extraPtNif,
        },
        {
            id: "pt_nipc",
            separators: " -.",
            prefixes: ["PT"],
            pattern: /^[1-9]\d{8}$/,
            extra: extraPtNif,
        },
    ],
    PY: [
        {
            id: "py_ruc",
            separators: " -",
            pattern: /^\d{5,9}$/,
            extra: extraPyRuc,
        },
    ],
    RO: [
        {
            id: "ro_cif",
            separators: " -",
            prefixes: ["RO"],
            pattern: /^\d{2,13}$/,
            extra: extraRoCif,
        },
        {
            id: "ro_cui",
            separators: " -",
            prefixes: ["RO"],
            pattern: /^[1-9]\d{1,9}$/,
            extra: extraRoCui,
        },
        {
            id: "ro_onrc",
            separators: "",
            prepare: prepareRoOnrc,
            pattern: /^[JFC].+$/,
            extra: extraRoOnrc,
        },
    ],
    RS: [
        {
            id: "rs_pib",
            separators: " -.",
            prefixes: ["RS"],
            pattern: /^\d{9}$/,
            steps: [{ kind: "mod11-10" }],
        },
    ],
    RU: [
        {
            id: "ru_inn",
            separators: " ",
            pattern: /^\d{10}(\d{2})?$/,
            extra: extraRuInn,
        },
    ],
    SC: [
        {
            id: "sc_tin",
            separators: " -./",
            pattern: /^\d{9}$/,
            extra: extraScTin,
        },
    ],
    SE: [
        {
            id: "se_orgnr",
            separators: " -.",
            pattern: /^\d{10}$/,
            steps: [{ kind: "luhn" }],
        },
        {
            id: "se_vat",
            separators: " -.",
            prefixes: ["SE"],
            pattern: /^\d{10}01$/,
            extra: extraSeVat,
        },
        {
            id: "se_personnummer",
            separators: " :",
            prepare: prepareSePersonnummer,
            pattern: /^\d{6}[-+]\d{4}$|^\d{8}[-+]\d{4}$/,
            extra: extraSePersonnummer,
        },
    ],
    SG: [
        {
            id: "sg_uen",
            separators: " ",
            pattern: /^.{9,10}$/,
            extra: extraSgUen,
        },
    ],
    SI: [
        {
            id: "si_ddv",
            separators: " -",
            prefixes: ["SI"],
            pattern: /^[1-9]\d{7}$/,
            extra: extraSiDdv,
        },
    ],
    SK: [
        {
            id: "sk_dph",
            separators: " -",
            prefixes: ["SK"],
            pattern: /^\d{10}$/,
            extra: extraSkDph,
        },
        {
            id: "sk_rc",
            separators: " /",
            pattern: /^\d{9,10}$/,
            extra: extraSkRc,
        },
    ],
    SM: [
        {
            id: "sm_coe",
            separators: " .",
            prepare: prepareSmCoe,
            pattern: /^\d{1,5}$/,
            extra: extraSmCoe,
        },
    ],
    SV: [
        {
            id: "sv_nit",
            separators: " -",
            prefixes: ["SV"],
            pattern: /^\d{14}$/,
            extra: extraSvNit,
        },
    ],
    TH: [
        {
            id: "th_idnr",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraThIdnr,
        },
        {
            id: "th_tin",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraThTin,
        },
    ],
    TN: [
        {
            id: "tn_mf",
            separators: " /.-",
            prepare: prepareTnMf,
            pattern: /^\d{7}[A-Z]([A-Z]{2}\d{3})?$/,
            extra: extraTnMf,
        },
    ],
    TR: [
        {
            id: "tr_vkn",
            separators: "",
            pattern: /^\d{10}$/,
            extra: extraTrVkn,
        },
    ],
    TW: [
        {
            id: "tw_ubn",
            separators: " -",
            pattern: /^\d{8}$/,
            extra: extraTwUbn,
        },
        { id: "tw_ban", separators: " -", pattern: /^\d{8}$/ },
    ],
    UA: [
        {
            id: "ua_edrpou",
            separators: " ",
            pattern: /^\d{8}$/,
            extra: extraUaEdrpou,
        },
        {
            id: "ua_rntrc",
            separators: " ",
            pattern: /^\d{10}$/,
            steps: [
                {
                    kind: "weighted",
                    weights: [-1, 5, 7, 9, 4, 6, 10, 5, 7],
                    modulus: 11,
                    to: 9,
                    checkIndex: 9,
                    map: "01234567890",
                },
            ],
        },
    ],
    US: [
        {
            id: "us_ein",
            separators: "- ",
            pattern: /^\d{9}$/,
            extra: extraUsEin,
        },
        {
            // The groups the IRS issues, and 93 for a pending adoption (ATIN).
            id: "us_itin",
            separators: "- ",
            pattern: /^9\d{2}(?:5\d|6[0-5]|7\d|8[0-8]|9\d)\d{4}$/,
        },
        {
            id: "us_ssn",
            separators: "- ",
            pattern: /^\d{9}$/,
            extra: extraUsSsn,
        },
    ],
    UY: [
        {
            id: "uy_nie",
            separators: " -.",
            pattern: /^\d{9}$/,
            extra: extraUyNie,
        },
        {
            id: "uy_rut",
            separators: " -",
            prefixes: ["UY"],
            pattern: /^\d{12}$/,
            extra: extraUyRut,
        },
    ],
    VE: [
        {
            id: "ve_rif",
            separators: " -",
            pattern: /^[VEJPG]\d{9}$/,
            extra: extraVeRif,
        },
    ],
    VN: [
        {
            id: "vn_mst",
            separators: " -.",
            pattern: /^\d{10}(\d{3})?$/,
            extra: extraVnMst,
        },
    ],
    ZA: [
        {
            id: "za_tin",
            separators: " -/",
            pattern: /^\d{10}$/,
            extra: extraZaTin,
        },
        {
            id: "za_idnr",
            separators: " ",
            pattern: /^\d{13}$/,
            extra: extraZaIdnr,
        },
        { id: "za_vat", separators: " ", pattern: /^4\d{9}$/ },
    ],
};
