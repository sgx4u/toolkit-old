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
    extraAoNif,
    extraBeBis,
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
    extraAtVnr,
    extraBaJmbg,
    extraBeInsz,
    extraBgPnf,
    extraBoCi,
    extraCaBcBhn,
    extraCnRic,
    extraCuNi,
    extraDeSvnr,
    extraDoCedula,
    extraEcCi,
    extraEsNss,
    extraGrAmka,
    extraHkHkid,
    extraIdNik,
    extraInAadhaar,
    extraInEpic,
    extraInVid,
    extraKrRrn,
    extraMuNid,
    extraMxCurp,
    extraMyNric,
    extraNlOnderwijsnummer,
    extraNoFodselsnummer,
    extraPkCnic,
    extraPlPesel,
    extraPtCc,
    extraRoCnp,
    extraTrTckimlik,
    extraTwNatid,
    extraTwTaxCode,
    extraTwUi,
    extraUyCedula,
} from "../utils/national-extra.util.js";

/**
 * National identity rules by ISO 3166-1 alpha-2 country.
 */
export const nationalIdRulesByCountry: Readonly<
    Record<string, readonly IdRuleType[]>
> = {
    AO: [
        {
            id: "ao_nif",
            separators: " -.",
            pattern: /^(?:\d{10}|\d{9}[A-Z]{2}\d{3})$/,
            extra: extraAoNif,
        },
        { id: "ao_bi", separators: " -.", pattern: /^\d{9}[A-Z]{2}\d{3}$/ },
    ],
    AR: [{ id: "ar_dni", separators: " .", pattern: /^\d{7,8}$/ }],
    AT: [
        {
            id: "at_vnr",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraAtVnr,
        },
    ],
    BA: [
        {
            id: "ba_jmbg",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraBaJmbg,
        },
    ],
    BD: [
        {
            id: "bd_nid",
            separators: " -./,",
            pattern: /^(\d{10}|\d{13}|\d{17})$/,
        },
    ],
    BE: [
        {
            id: "be_bis",
            separators: " -.",
            pattern: /^\d{11}$/,
            extra: extraBeBis,
        },
        {
            id: "be_insz",
            separators: " -.",
            pattern: /^\d{11}$/,
            extra: extraBeInsz,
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
            id: "bg_egn",
            separators: " -.",
            pattern: /^\d{10}$/,
            extra: extraBgEgn,
        },
        {
            id: "bg_pnf",
            separators: " -.",
            pattern: /^\d{10}$/,
            extra: extraBgPnf,
        },
    ],
    BO: [
        {
            id: "bo_ci",
            separators: " -.",
            pattern: /^[A-Z0-9]+$/,
            extra: extraBoCi,
        },
    ],
    BR: [
        {
            id: "br_cpf",
            separators: " -.",
            pattern: /^\d{11}$/,
            extra: extraBrCpf,
        },
    ],
    CA: [
        {
            id: "ca_sin",
            separators: " -",
            pattern: /^\d{9}$/,
            extra: extraCaSin,
        },
        {
            id: "ca_bc_bhn",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraCaBcBhn,
        },
    ],
    CH: [
        {
            id: "ch_ssn",
            separators: " -.",
            pattern: /^\d{13}$/,
            extra: extraChSsn,
        },
    ],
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
            id: "cn_ric",
            separators: " ",
            pattern: /^\d{17}[\dX]$/,
            extra: extraCnRic,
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
        { id: "cr_cr", separators: " -", pattern: /^1\d{10,11}$/ },
    ],
    CU: [
        { id: "cu_ni", separators: " ", pattern: /^\d{11}$/, extra: extraCuNi },
    ],
    CZ: [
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
            id: "de_svnr",
            separators: " -./,",
            pattern: /^\d{2}\d{2}\d{2}\d{2}[A-Z]\d{2}\d$/,
            extra: extraDeSvnr,
        },
    ],
    DK: [
        {
            id: "dk_cpr",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraDkCpr,
        },
    ],
    DO: [
        {
            id: "do_cedula",
            separators: " -",
            pattern: /^\d+$/,
            extra: extraDoCedula,
        },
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
            id: "ec_ci",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraEcCi,
        },
    ],
    EE: [
        { id: "ee_ik", separators: " ", pattern: /^\d{11}$/, extra: extraEeIk },
    ],
    ES: [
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
        {
            id: "es_nss",
            separators: " -/",
            pattern: /^\d{12}$/,
            extra: extraEsNss,
        },
    ],
    ET: [{ id: "et_nid", separators: " -./,", pattern: /^\d{12}$/ }],
    FI: [
        {
            id: "fi_hetu",
            separators: " ",
            pattern: /^\d{6}[-+A-FUVWXY]\d{3}[0-9A-Z]$/,
            extra: extraFiHetu,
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
    ],
    GE: [{ id: "ge_nid", separators: " -./,", pattern: /^\d{11}$/ }],
    GR: [
        {
            id: "gr_amka",
            separators: " -",
            pattern: /^\d{11}$/,
            extra: extraGrAmka,
        },
    ],
    GT: [
        {
            id: "gt_cui",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraGtCui,
        },
    ],
    HK: [
        {
            id: "hk_hkid",
            separators: " -()",
            pattern: /^[A-NP-Z]{1,2}\d{6}[0-9A]$/,
            extra: extraHkHkid,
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
    ID: [
        {
            id: "id_nik",
            separators: " -.",
            pattern: /^\d{16}$/,
            extra: extraIdNik,
        },
        {
            id: "id_npwp",
            separators: " -.",
            pattern: /^\d{15,16}$/,
            extra: extraIdNpwp,
        },
    ],
    IE: [
        {
            id: "ie_pps",
            separators: " -",
            pattern: /^\d{7}[A-W][ABHWTX]?$/,
            extra: extraIePps,
        },
    ],
    IL: [
        {
            id: "il_idnr",
            separators: " -",
            pattern: /^\d{1,9}$/,
            extra: extraIlIdnr,
        },
    ],
    IN: [
        {
            id: "in_aadhaar",
            separators: " -",
            pattern: /^\d{12}$/,
            extra: extraInAadhaar,
        },
        {
            id: "in_vid",
            separators: " -",
            pattern: /^[2-9]\d{15}$/,
            extra: extraInVid,
        },
        {
            id: "in_epic",
            separators: " -",
            pattern: /^[A-Z]{3}\d{7}$/,
            extra: extraInEpic,
        },
    ],
    IS: [
        {
            id: "is_kennitala",
            separators: " -",
            pattern: /^\d{10}$/,
            extra: extraIsKennitala,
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
    ],
    KR: [
        {
            id: "kr_rrn",
            separators: " -/",
            pattern: /^\d{13}$/,
            extra: extraKrRrn,
        },
    ],
    LK: [{ id: "lk_nic", separators: " -", pattern: /^\d{9}[VX]$|^\d{12}$/ }],
    LT: [
        {
            id: "lt_asmens",
            separators: " -/",
            pattern: /^\d{11}$/,
            extra: extraLtAsmens,
        },
    ],
    ME: [
        {
            id: "me_jmbg",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraBaJmbg,
        },
    ],
    MK: [
        {
            id: "mk_jmbg",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraBaJmbg,
        },
    ],
    MU: [
        {
            id: "mu_nid",
            separators: " ",
            pattern: /^[A-Z]\d+[0-9A-Z]$/,
            extra: extraMuNid,
        },
    ],
    MX: [
        {
            id: "mx_curp",
            separators: " ",
            pattern: /^[A-Z]{4}\d{6}[A-Z]{6}[0-9A-Z]\d$/,
            extra: extraMxCurp,
        },
    ],
    MY: [
        {
            id: "my_nric",
            separators: " -*",
            pattern: /^\d{12}$/,
            extra: extraMyNric,
        },
    ],
    MZ: [{ id: "mz_bi", separators: " -.", pattern: /^\d{12}[A-Z]$/ }],
    NG: [{ id: "ng_nid", separators: " -./,", pattern: /^\d{11}$/ }],
    NL: [
        {
            id: "nl_bsn",
            separators: " -.",
            pattern: /^\d{8,9}$/,
            extra: extraNlBsn,
        },
        {
            id: "nl_onderwijsnummer",
            separators: " -.",
            pattern: /^\d{9}$/,
            extra: extraNlOnderwijsnummer,
        },
    ],
    NO: [
        {
            id: "no_fodselsnummer",
            separators: " -:",
            pattern: /^\d{11}$/,
            extra: extraNoFodselsnummer,
        },
    ],
    NP: [{ id: "np_nid", separators: " -./,", pattern: /^\d{10}$/ }],
    PE: [
        { id: "pe_ce", separators: " -", pattern: /^\d{9}$/ },
        {
            id: "pe_cui",
            separators: " -",
            pattern: /^\d{8}[0-9A-Z]?$/,
            extra: extraPeCui,
        },
    ],
    PK: [
        {
            id: "pk_cnic",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraPkCnic,
        },
    ],
    PL: [
        {
            id: "pl_pesel",
            separators: " -",
            pattern: /^\d{11}$/,
            extra: extraPlPesel,
        },
    ],
    PT: [
        {
            id: "pt_cc",
            separators: " ",
            pattern: /^\d{9}[A-Z0-9]{2}\d$/,
            extra: extraPtCc,
        },
        {
            id: "pt_nif",
            separators: " -.",
            prefixes: ["PT"],
            pattern: /^[1-9]\d{8}$/,
            extra: extraPtNif,
        },
    ],
    PY: [{ id: "py_cedula", separators: " .-", pattern: /^\d{5,7}$/ }],
    RO: [
        {
            id: "ro_cnp",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraRoCnp,
        },
        {
            id: "ro_cui",
            separators: " -",
            prefixes: ["RO"],
            pattern: /^[1-9]\d{1,9}$/,
            extra: extraRoCui,
        },
    ],
    RS: [
        {
            id: "rs_jmbg",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraBaJmbg,
        },
    ],
    SE: [
        {
            id: "se_personnummer",
            separators: " :",
            prepare: prepareSePersonnummer,
            pattern: /^\d{6}[-+]\d{4}$|^\d{8}[-+]\d{4}$/,
            extra: extraSePersonnummer,
        },
    ],
    SI: [
        {
            id: "si_jmbg",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraBaJmbg,
        },
        {
            id: "si_emso",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraBaJmbg,
        },
    ],
    SK: [
        {
            id: "sk_rc",
            separators: " /",
            pattern: /^\d{9,10}$/,
            extra: extraSkRc,
        },
    ],
    TH: [
        {
            id: "th_idnr",
            separators: " -",
            pattern: /^\d{13}$/,
            extra: extraThIdnr,
        },
    ],
    TR: [
        {
            id: "tr_tckimlik",
            separators: "",
            pattern: /^\d{11}$/,
            extra: extraTrTckimlik,
        },
    ],
    TT: [{ id: "tt_nid", separators: " -./,", pattern: /^\d{10}$/ }],
    TW: [
        {
            id: "tw_natid",
            separators: " -",
            pattern: /^[A-Z][1-28-9]\d{8}$/,
            extra: extraTwNatid,
        },
        {
            id: "tw_ui",
            separators: " -",
            pattern: /^[A-Z][A-D]\d{8}$/,
            extra: extraTwUi,
        },
        {
            id: "tw_tax_code",
            separators: " -",
            pattern: /^(?:9\d{6}|\d{8}[A-Z]{2})$/,
            extra: extraTwTaxCode,
        },
    ],
    TZ: [{ id: "tz_nid", separators: " -./,", pattern: /^\d{20}$/ }],
    US: [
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
            id: "uy_cedula",
            separators: " -/.",
            pattern: /^\d{8}$/,
            extra: extraUyCedula,
        },
        {
            id: "uy_rut",
            separators: " -",
            prefixes: ["UY"],
            pattern: /^\d{12}$/,
            extra: extraUyRut,
        },
    ],
    ZA: [
        {
            id: "za_idnr",
            separators: " ",
            pattern: /^\d{13}$/,
            extra: extraZaIdnr,
        },
    ],
};
