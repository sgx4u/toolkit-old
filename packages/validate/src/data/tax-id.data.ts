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
    extraBhVat,
    extraBrCnpj,
    extraByUnp,
    extraBzTin,
    extraCaBn,
    extraCaGst,
    extraCaQst,
    extraChUid,
    extraCnUscc,
    extraCoNit,
    extraCzIco,
    extraDeStnr,
    extraDoRnc,
    extraEcRuc,
    extraEeRegistrikood,
    extraFjTin,
    extraFrSiret,
    extraGbUtr,
    extraGhTin,
    extraGtNit,
    extraInGstin,
    extraJpCn,
    extraKrBrn,
    extraMcTva,
    extraMePib,
    extraMxRfc,
    extraMzNuit,
    extraNzIrd,
    extraPeRuc,
    extraPlRegon,
    extraPyRuc,
    extraRoOnrc,
    extraRuInn,
    extraScTin,
    extraSgUen,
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
    prepareByUnp,
    prepareChUid,
    prepareLiPeid,
    prepareRoOnrc,
    prepareSmCoe,
    prepareTnMf,
} from "../utils/tax-extra.util.js";

import {
    atUidRule,
    beVatRule,
    bgVatRule,
    chVatRule,
    cyVatRule,
    czDicRule,
    deVatRule,
    dkCvrRule,
    eeKmkrRule,
    esNifRule,
    fiAlvRule,
    frTvaRule,
    gbVatRule,
    grVatRule,
    hrOibRule,
    huAnumRule,
    ieVatRule,
    itIvaRule,
    ltPvmRule,
    luTvaRule,
    lvPvnRule,
    mtVatRule,
    nlBtwRule,
    noMvaRule,
    plNipRule,
    ptNifRule,
    roCifRule,
    seVatRule,
    siDdvRule,
    skDphRule,
} from "./vat-rules.data.js";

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
        atUidRule,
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
        beVatRule,
        {
            id: "be_nn",
            separators: " -.",
            pattern: /^\d{11}$/,
            extra: extraBeNn,
        },
    ],
    BG: [
        bgVatRule,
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
        chVatRule,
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
    CY: [cyVatRule],
    CZ: [
        czDicRule,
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
        deVatRule,
    ],
    DK: [
        dkCvrRule,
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
        eeKmkrRule,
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
        esNifRule,
    ],
    FI: [
        fiAlvRule,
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
        frTvaRule,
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
        gbVatRule,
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
    GR: [grVatRule],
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
    HR: [hrOibRule],
    HU: [huAnumRule],
    ID: [
        {
            id: "id_npwp",
            separators: " -.",
            pattern: /^\d{15,16}$/,
            extra: extraIdNpwp,
        },
    ],
    IE: [
        ieVatRule,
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
        itIvaRule,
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
        ltPvmRule,
        {
            id: "lt_asmens",
            separators: " -/",
            pattern: /^\d{11}$/,
            extra: extraLtAsmens,
        },
    ],
    LU: [luTvaRule],
    LV: [lvPvnRule],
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
    MT: [mtVatRule],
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
        nlBtwRule,
        {
            id: "nl_bsn",
            separators: " -.",
            pattern: /^\d{8,9}$/,
            extra: extraNlBsn,
        },
    ],
    NO: [
        noMvaRule,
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
        plNipRule,
        {
            id: "pl_regon",
            separators: " -",
            pattern: /^\d{9}(\d{5})?$/,
            extra: extraPlRegon,
        },
    ],
    PT: [
        ptNifRule,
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
        roCifRule,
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
        seVatRule,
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
    SI: [siDdvRule],
    SK: [
        skDphRule,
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
