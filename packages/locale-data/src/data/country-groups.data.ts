/**
 * The member countries of each group, as of 2026-12-23.
 *
 * - European Union and eurozone: Unicode CLDR 49.0.0, under the Unicode License v3
 * (https://www.unicode.org/license.txt). Copyright © 2001–2026 Unicode, Inc.
 * Permission is granted to use, copy, modify and distribute these data files,
 * provided that this copyright and permission notice appear with all copies or
 * in associated documentation. THE DATA FILES ARE PROVIDED "AS IS", WITHOUT
 * WARRANTY OF ANY KIND. SPDX-License-Identifier: Unicode-3.0
 *
 * - European Economic Area: the European Union, Iceland, Liechtenstein and
 *   Norway. Schengen area: the European Economic Area without Cyprus and Ireland,
 *   and Switzerland.
 * - SEPA: the European Payments Council, EPC409-09 version 7.0 of 22 May 2025.
 * - EFTA, the Gulf Cooperation Council and ASEAN: their member states.
 *
 * Written by scripts/write-data.mjs. Do not edit by hand.
 */
export const countryGroups = {
    europeanUnion:
        "AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK",
    europeanEconomicArea:
        "AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK",
    eurozone: "AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK",
    schengenArea:
        "AT BE BG CH CZ DE DK EE ES FI FR GR HR HU IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK",
    sepa: "AD AL AT AX BE BG BL CH CY CZ DE DK EE ES FI FR GB GF GG GI GP GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MF MK MQ MT NL NO PL PM PT RE RO RS SE SI SK SM VA YT",
    europeanFreeTradeAssociation: "CH IS LI NO",
    gulfCooperationCouncil: "AE BH KW OM QA SA",
    asean: "BN ID KH LA MM MY PH SG TH TL VN",
} as const;
