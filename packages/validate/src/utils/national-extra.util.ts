/*
 * Derived from stdnum 1.17.5 (MIT). Its copyright and permission notice is in
 * `src/data/tax-id.data.ts`.
 */

import { isCalendarDate, isCompactDate } from "./birth-date.util.js";
import { passesLuhn } from "./checksum.util.js";
import { extraBeBis, extraBeNn } from "./id-extra-shared.util.js";
import { passesVerhoeff } from "./verhoeff.util.js";
import { weightedSum } from "./weighted-sum.util.js";

const cedulaWhitelist = new Set([
    "00000021249",
    "00000031417",
    "00000035692",
    "00000045342",
    "00000058035",
    "00000065377",
    "00000078587",
    "00000111941",
    "00000126295",
    "00000129963",
    "00000140874",
    "00000144491",
    "00000155482",
    "00000195576",
    "00000236621",
    "00000292212",
    "00000302347",
    "00000404655",
    "00000547495",
    "00000564933",
    "00000669773",
    "00000719400",
    "00001965804",
    "00004110056",
    "00006747587",
    "00010130085",
    "00010628559",
    "00077584000",
    "00100000169",
    "00100012146",
    "00100013114",
    "00100016495",
    "00100053841",
    "00100061611",
    "00100061945",
    "00100074627",
    "00100083860",
    "00100101767",
    "00100126468",
    "00100145737",
    "00100165504",
    "00100169706",
    "00100172940",
    "00100174666",
    "00100181057",
    "00100228718",
    "00100231017",
    "00100238382",
    "00100239662",
    "00100255349",
    "00100288143",
    "00100288929",
    "00100322649",
    "00100336027",
    "00100350928",
    "00100378440",
    "00100384268",
    "00100384523",
    "00100415853",
    "00100430989",
    "00100523399",
    "00100524531",
    "00100530588",
    "00100531007",
    "00100587320",
    "00100590683",
    "00100593378",
    "00100622461",
    "00100664086",
    "00100709215",
    "00100728113",
    "00100729795",
    "00100756082",
    "00100759932",
    "00101118022",
    "00101166065",
    "00101234090",
    "00101527366",
    "00101541404",
    "00101621981",
    "00101659661",
    "00101684656",
    "00101686299",
    "00101821735",
    "00101961125",
    "00102025201",
    "00102398239",
    "00102577448",
    "00102630192",
    "00103266558",
    "00103436936",
    "00103443802",
    "00103754365",
    "00103766231",
    "00103822440",
    "00103983004",
    "00104486903",
    "00104532086",
    "00104662561",
    "00104727362",
    "00104785104",
    "00104862525",
    "00104966313",
    "00105263314",
    "00105328185",
    "00105512386",
    "00105530894",
    "00105606543",
    "00105832408",
    "00106190966",
    "00106284933",
    "00106418989",
    "00106442522",
    "00106479922",
    "00106916538",
    "00107045499",
    "00107075090",
    "00107184305",
    "00107445493",
    "00107602067",
    "00107665688",
    "00107687383",
    "00107691942",
    "00108113363",
    "00108132448",
    "00108184024",
    "00108264871",
    "00108286792",
    "00108384121",
    "00108413431",
    "00108497822",
    "00108784684",
    "00108796883",
    "00108940225",
    "00109183462",
    "00109229090",
    "00109402756",
    "00109785951",
    "00109987435",
    "00110047715",
    "00110071113",
    "00110111536",
    "00110490843",
    "00110578459",
    "00110646203",
    "00111014782",
    "00111150559",
    "00113453700",
    "00114272360",
    "00114532330",
    "00114532355",
    "00114687216",
    "00115039795",
    "00115343847",
    "00116256005",
    "00116448241",
    "00116508511",
    "00117582001",
    "00119161853",
    "00121344165",
    "00121581750",
    "00121581800",
    "00129737056",
    "00130610001",
    "00131257003",
    "00133987848",
    "00134588056",
    "00142864013",
    "00143072001",
    "00144435001",
    "00146965001",
    "00147485003",
    "00149657590",
    "00155144906",
    "00160405001",
    "00161884001",
    "00162906003",
    "00163540003",
    "00163549012",
    "00163709018",
    "00166457056",
    "00166533003",
    "00167311001",
    "00170009162",
    "00170115579",
    "00171404771",
    "00174729003",
    "00174940001",
    "00181880003",
    "00184129003",
    "00189213001",
    "00189405093",
    "00190002567",
    "00196714003",
    "00200021994",
    "00200028716",
    "00200040516",
    "00200063601",
    "00200123640",
    "00200291381",
    "00200409772",
    "00200435544",
    "00200969260",
    "00201023001",
    "00202110760",
    "00202744522",
    "00207327056",
    "00208430205",
    "00208832003",
    "00218507031",
    "00222017001",
    "00235482001",
    "00236245013",
    "00241997013",
    "00246160013",
    "00261011013",
    "00270764013",
    "00274652001",
    "00278005023",
    "00289931003",
    "00291431001",
    "00291549003",
    "00297018001",
    "00298109001",
    "00299724003",
    "00300001538",
    "00300011700",
    "00300013835",
    "00300015531",
    "00300017875",
    "00300019575",
    "00300020806",
    "00300025568",
    "00300040413",
    "00300052890",
    "00300169535",
    "00300244009",
    "00300636564",
    "00301200901",
    "00305535206",
    "00345425001",
    "00352861001",
    "00356533003",
    "00362684023",
    "00376023023",
    "00388338093",
    "00400001552",
    "00400001614",
    "00400012957",
    "00400189811",
    "00409169001",
    "00425759001",
    "00435518003",
    "00475916056",
    "00481106001",
    "00481595003",
    "00493593003",
    "00500335596",
    "00516077003",
    "00520207699",
    "00524571001",
    "00539342005",
    "00540077717",
    "00544657001",
    "00561269169",
    "00572030001",
    "00574599001",
    "00599408003",
    "00633126023",
    "00644236001",
    "00648496171",
    "00651322001",
    "00686904003",
    "00701067521",
    "00720758056",
    "00731054054",
    "00741721056",
    "00757398001",
    "00800106971",
    "00848583056",
    "00857630012",
    "0094662667",
    "00971815056",
    "01000005580",
    "01000250733",
    "01000268998",
    "01000728704",
    "01000855890",
    "01038813907",
    "01094560111",
    "01100014261",
    "01100620962",
    "01103552230",
    "01133025660",
    "01154421047",
    "01200004166",
    "01200008613",
    "01200011252",
    "01200014133",
    "01200027863",
    "01200033420",
    "01200038298",
    "01200771767",
    "01300001142",
    "01300005424",
    "01300020331",
    "01400000282",
    "01400074875",
    "01600009531",
    "01600019983",
    "01600026316",
    "01600027894",
    "01650257001",
    "01700052445",
    "01700200811",
    "01800022457",
    "01800058439",
    "01800527104",
    "01810035037",
    "02038569001",
    "02100061022",
    "02300003061",
    "02300023225",
    "02300031758",
    "02300037618",
    "02300047220",
    "02300052220",
    "02300054193",
    "02300062066",
    "02300085158",
    "02400229955",
    "02500045676",
    "02600036132",
    "02600094954",
    "02700029905",
    "02755972001",
    "02800000129",
    "02800021761",
    "02800025877",
    "02800029588",
    "02831146001",
    "03000411295",
    "03100001162",
    "03100018730",
    "03100034839",
    "03100083297",
    "03100109611",
    "03100156525",
    "03100195659",
    "03100231390",
    "03100232921",
    "03100277078",
    "03100304632",
    "03100332296",
    "03100398552",
    "03100442457",
    "03100486248",
    "03100488033",
    "03100620176",
    "03100654224",
    "03100668294",
    "03100673050",
    "03100771674",
    "03100789636",
    "03100831768",
    "03100963776",
    "03100984652",
    "03101014877",
    "03101070888",
    "03101105802",
    "03101162278",
    "03101409196",
    "03101456639",
    "03101477254",
    "03101577963",
    "03101713684",
    "03101977306",
    "03102342076",
    "03102399233",
    "03102678700",
    "03102805428",
    "03102828522",
    "03102936385",
    "03103202719",
    "03103315310",
    "03103317617",
    "03103749672",
    "03104354892",
    "03107049671",
    "03108309308",
    "03111670001",
    "03121982479",
    "03131503831",
    "03170483480",
    "03200023002",
    "03200066940",
    "03300023841",
    "03400058730",
    "03400157849",
    "03401709701",
    "03500037890",
    "03600046116",
    "03600127038",
    "03600180637",
    "03700663589",
    "03800032522",
    "03807240010",
    "03852380001",
    "03900069856",
    "03900192284",
    "04022130495",
    "04200012900",
    "04400002002",
    "04400627868",
    "04600198229",
    "04700004024",
    "04700020933",
    "04700027064",
    "04700061076",
    "04700070460",
    "04700074827",
    "04700211635",
    "04700221469",
    "04700728184",
    "04701174268",
    "04800019561",
    "04800034846",
    "04800046910",
    "04800956889",
    "04801245892",
    "04900009932",
    "04900011690",
    "04900013913",
    "04900014592",
    "04900026260",
    "04900028443",
    "04900448230",
    "04902549001",
    "04941042001",
    "05100085656",
    "05300013029",
    "05300013204",
    "05300123494",
    "05400016031",
    "05400021759",
    "05400022042",
    "05400028496",
    "05400033166",
    "05400034790",
    "05400037495",
    "05400038776",
    "05400040523",
    "05400047674",
    "05400048248",
    "05400049237",
    "05400049834",
    "05400050196",
    "05400050304",
    "05400052300",
    "05400053627",
    "05400054156",
    "05400055485",
    "05400055770",
    "05400057300",
    "05400057684",
    "05400058964",
    "05400059956",
    "05400060743",
    "05400062459",
    "05400065376",
    "05400067703",
    "05400072273",
    "05400076481",
    "05400216948",
    "05400878578",
    "05500003079",
    "05500006796",
    "05500008806",
    "05500012039",
    "05500014375",
    "05500017761",
    "05500021118",
    "05500022399",
    "05500023407",
    "05500024135",
    "05500024190",
    "05500027749",
    "05500028350",
    "05500032681",
    "05500173451",
    "05500303477",
    "05600037761",
    "05600038251",
    "05600038964",
    "05600051191",
    "05600063115",
    "05600166034",
    "05600267737",
    "05600553831",
    "05700004693",
    "05700064077",
    "05700071202",
    "05900072869",
    "05900105969",
    "06100007818",
    "06100009131",
    "06100011935",
    "06100013662",
    "06100016486",
    "06100017058",
    "06337850001",
    "06400007916",
    "06400011981",
    "06400014372",
    "06400069279",
    "06486186001",
    "06500162568",
    "06800008448",
    "06800245196",
    "06843739551",
    "06900069184",
    "07000007872",
    "07100018031",
    "07100063262",
    "0710208838",
    "07400001254",
    "07401860112",
    "07600000691",
    "07700009346",
    "07800000968",
    "07800002361",
    "08000213172",
    "08016809001",
    "08100002398",
    "08400068380",
    "08498619001",
    "08800002823",
    "08800003986",
    "08800005068",
    "08900001310",
    "08900004344",
    "08900004849",
    "08900005064",
    "08952698001",
    "09000117963",
    "09000169133",
    "09010011235",
    "09022066011",
    "09200533048",
    "09300006239",
    "09300035357",
    "09400022178",
    "09421581768",
    "09500001177",
    "09500003211",
    "09500008222",
    "09700003030",
    "09700179110",
    "09900017864",
    "10061805811",
    "10100178199",
    "10201116357",
    "10462157001",
    "10491297001",
    "10621581792",
    "10983439110",
    "11700000658",
    "12019831001",
    "12300074628",
    "21000000000",
    "22321581834",
    "22721581818",
    "40200401324",
    "40200452735",
    "40200639953",
    "40200700675",
    "58005174058",
    "90001200901",
]);
const cnProvinces = new Set([
    "11",
    "12",
    "13",
    "14",
    "15",
    "21",
    "22",
    "23",
    "31",
    "32",
    "33",
    "34",
    "35",
    "36",
    "37",
    "41",
    "42",
    "43",
    "44",
    "45",
    "46",
    "50",
    "51",
    "52",
    "53",
    "54",
    "61",
    "62",
    "63",
    "64",
    "65",
    "71",
    "81",
    "82",
]);
const boDepartments = new Set([
    "LP",
    "OR",
    "PT",
    "CB",
    "CH",
    "TJ",
    "SC",
    "BE",
    "PD",
]);
const nssProvinces = new Set([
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
    "49",
    "50",
    "53",
    "66",
]);
const curpBlocked = new Set([
    "BACA",
    "BAKA",
    "BUEI",
    "BUEY",
    "CACA",
    "CACO",
    "CAGA",
    "CAGO",
    "CAKA",
    "CAKO",
    "COGE",
    "COGI",
    "COJA",
    "COJE",
    "COJI",
    "COJO",
    "COLA",
    "CULO",
    "FALO",
    "FETO",
    "GETA",
    "GUEI",
    "GUEY",
    "JETA",
    "JOTO",
    "KACA",
    "KACO",
    "KAGA",
    "KAGO",
    "KAKA",
    "KAKO",
    "KOGE",
    "KOGI",
    "KOJA",
    "KOJE",
    "KOJI",
    "KOJO",
    "KOLA",
    "KULO",
    "LILO",
    "LOCA",
    "LOCO",
    "LOKA",
    "LOKO",
    "MAME",
    "MAMO",
    "MEAR",
    "MEAS",
    "MEON",
    "MIAR",
    "MION",
    "MOCO",
    "MOKO",
    "MULA",
    "MULO",
    "NACA",
    "NACO",
    "PEDA",
    "PEDO",
    "PENE",
    "PIPI",
    "PITO",
    "POPO",
    "PUTA",
    "PUTO",
    "QULO",
    "RATA",
    "ROBA",
    "ROBE",
    "ROBO",
    "RUIN",
    "SENO",
    "TETA",
    "VACA",
    "VAGA",
    "VAGO",
    "VAKA",
    "VUEI",
    "VUEY",
    "WUEI",
    "WUEY",
]);
const curpStates = new Set([
    "AS",
    "BC",
    "BS",
    "CC",
    "CH",
    "CL",
    "CM",
    "CS",
    "DF",
    "DG",
    "GR",
    "GT",
    "HG",
    "JC",
    "MC",
    "MN",
    "MS",
    "NE",
    "NL",
    "NT",
    "OC",
    "PL",
    "QR",
    "QT",
    "SL",
    "SP",
    "SR",
    "TC",
    "TL",
    "TS",
    "VZ",
    "YN",
    "ZS",
]);
const myUnassigned = new Set([
    "00",
    "17",
    "18",
    "19",
    "20",
    "69",
    "70",
    "73",
    "80",
    "81",
    "94",
    "95",
    "96",
    "97",
]);
const deAreas = new Set([
    "02",
    "03",
    "04",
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
    "23",
    "24",
    "25",
    "26",
    "28",
    "29",
    "38",
    "39",
    "40",
    "42",
    "43",
    "44",
    "45",
    "46",
    "47",
    "48",
    "49",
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
    "69",
    "70",
    "71",
    "72",
    "73",
    "74",
    "75",
    "76",
    "77",
    "78",
    "79",
    "80",
    "81",
    "82",
    "89",
]);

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

/** Austria VNR serial and checksum. */
export function extraAtVnr(value: string): boolean {
    if (value[0] === "0") return false;
    const sum = weightedSum(`${value.slice(0, 3)}${value.slice(4)}`, {
        weights: [3, 7, 9, 5, 8, 4, 2, 1, 6],
        modulus: 11,
    });
    return value[3] === String(sum % 11);
}

/** Balkan JMBG date and checksum. */
export function extraBaJmbg(value: string): boolean {
    const year = `${Number.parseInt(value.slice(4, 7), 10) < 800 ? "2" : "1"}${value.slice(4, 7)}`;
    if (!isCalendarDate(year, value.slice(2, 4), value.slice(0, 2), true)) {
        return false;
    }
    const sum =
        11 -
        weightedSum(value.slice(0, 12), {
            weights: [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
            modulus: 11,
        });
    return value[12] === String((sum % 11) % 10);
}

/** Belgian INSZ is an NN or a BIS number. */
export function extraBeInsz(value: string): boolean {
    return extraBeNn(value) || extraBeBis(value);
}

/** Bulgaria PNF checksum. */
export function extraBgPnf(value: string): boolean {
    const sum = weightedSum(value.slice(0, 9), {
        weights: [21, 19, 17, 13, 11, 9, 7, 3, 1],
        modulus: 10,
    });
    return value[9] === String(sum);
}

/** Bolivia CI department and optional extension. */
export function extraBoCi(value: string): boolean {
    const match = /^(\d+)(.*)$/.exec(value);
    if (match === null) return false;
    const number = match[1] ?? "";
    const rest = match[2] ?? "";
    if (number.length < 7 || number.length > 8 || rest.length < 2) return false;
    const department = rest.slice(0, 2);
    const extension = rest.slice(2);
    if (!boDepartments.has(department)) return false;
    if (
        extension.length > 2 ||
        (extension !== "" && !/^[A-Z0-9]+$/.test(extension))
    ) {
        return false;
    }
    const total = number.length + department.length + extension.length;
    return total >= 9 && total <= 12;
}

/** British Columbia health number. */
export function extraCaBcBhn(value: string): boolean {
    if (value[0] !== "9") return false;
    const sum = weightedSum(value.slice(1, 9), {
        weights: [2, 4, 8, 5, 10, 9, 7, 3],
        modulus: 11,
    });
    return value[9] === String((11 - sum) % 11);
}

/** China resident identity card. */
export function extraCnRic(value: string): boolean {
    if (!/^\d{17}[\dX]$/.test(value)) return false;
    if (!isCompactDate(value.slice(6, 14), "yyyymmdd", true)) return false;
    const sum = weightedSum(value.slice(0, 17), {
        weights: [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2],
        modulus: 11,
    });
    if (value[17] !== "10X98765432"[sum]) return false;
    return cnProvinces.has(value.slice(0, 2));
}

/** Cuba NI century digit and date. */
export function extraCuNi(value: string): boolean {
    const century = value[6] ?? "";
    let year: string;
    if ("012345".includes(century)) year = `19${value.slice(0, 2)}`;
    else if ("678".includes(century)) year = `20${value.slice(0, 2)}`;
    else if (century === "9") year = `18${value.slice(0, 2)}`;
    else return false;
    return isCalendarDate(year, value.slice(2, 4), value.slice(4, 6), true);
}

/** German SVNR structure and checksum. */
export function extraDeSvnr(value: string): boolean {
    if (!deAreas.has(value.slice(0, 2))) return false;
    if (!/^\d{2}$/.test(value.slice(2, 4))) return false;
    if (!/^(0[1-9]|1[0-2])$/.test(value.slice(4, 6))) return false;
    if (!/^\d{2}$/.test(value.slice(6, 8)) || !/^[A-Z]$/.test(value[8] ?? "")) {
        return false;
    }
    if (!/^\d{2}$/.test(value.slice(9, 11))) return false;
    const front = [...value.slice(0, 11)]
        .map((character) =>
            /[A-Z]/.test(character)
                ? String(character.charCodeAt(0) - 64).padStart(2, "0")
                : character,
        )
        .join("");
    const sum = weightedSum(front, {
        weights: [2, 1, 2, 5, 7, 1, 2, 1, 2, 1, 2, 1],
        modulus: 10,
        sumByDigit: true,
    });
    return value[11] === String(sum % 10);
}

/** Dominican cedula whitelist or Luhn. */
export function extraDoCedula(value: string): boolean {
    if (!/^\d+$/.test(value)) return false;
    if (cedulaWhitelist.has(value)) return true;
    return value.length === 11 && passesLuhn(value);
}

/** Ecuador CI province, third digit and checksum. */
export function extraEcCi(value: string): boolean {
    const prefix = Number.parseInt(value.slice(0, 2), 10);
    if ((prefix < 1 || prefix > 24) && prefix !== 30 && prefix !== 50)
        return false;
    if (Number.parseInt(value[2] ?? "", 10) > 6) return false;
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

/** Spain NSS province and mod-97. */
export function extraEsNss(value: string): boolean {
    if (!nssProvinces.has(value.slice(0, 2))) return false;
    return (
        Number.parseInt(value.slice(0, 10), 10) % 97 ===
        Number.parseInt(value.slice(10), 10)
    );
}

/** Greece AMKA date and Luhn. */
export function extraGrAmka(value: string): boolean {
    if (
        !isCalendarDate(value.slice(4, 6), value.slice(2, 4), value.slice(0, 2))
    ) {
        return false;
    }
    return passesLuhn(value);
}

/** Hong Kong identity card checksum. */
export function extraHkHkid(value: string): boolean {
    const front = value.slice(0, -1);
    const sum =
        (weightedSum(front, {
            weights:
                front.length === 7
                    ? [8, 7, 6, 5, 4, 3, 2, 1]
                    : [9, 8, 7, 6, 5, 4, 3, 2, 1],
            modulus: 11,
            alphabet: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        }) +
            (front.length === 7 ? 5 : 0)) %
        11;
    return value.at(-1) === "0123456789A"[(11 - sum) % 11];
}

/** Indonesia NIK province and date. */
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
    return (
        isCalendarDate(`19${value.slice(10, 12)}`, value.slice(8, 10), day) ||
        isCalendarDate(`20${value.slice(10, 12)}`, value.slice(8, 10), day)
    );
}

/** India Aadhaar first digit, palindrome and Verhoeff. */
export function extraInAadhaar(value: string): boolean {
    if (value[0] === "0" || value[0] === "1") return false;
    if ([...value].reverse().join("") === value) return false;
    return passesVerhoeff(value);
}

/** India VID first digit, palindrome and Verhoeff. */
export function extraInVid(value: string): boolean {
    if (!/^[2-9]\d{15}$/.test(value)) return false;
    if ([...value].reverse().join("") === value) return false;
    return passesVerhoeff(value);
}

/** India EPIC Luhn on the digits. */
export function extraInEpic(value: string): boolean {
    return passesLuhn(value.slice(3));
}

/** Korea RRN date and checksum, with the 2020 and alien exceptions. */
export function extraKrRrn(value: string): boolean {
    const century: Record<string, string> = {
        "0": "18",
        "1": "19",
        "2": "19",
        "3": "20",
        "4": "20",
        "5": "19",
        "6": "19",
        "7": "20",
        "8": "20",
        "9": "18",
    };
    const prefix = century[value[6] ?? ""];
    if (prefix === undefined) return false;
    const birth = `${prefix}${value.slice(0, 6)}`;
    if (!isCompactDate(birth, "yyyymmdd", true)) return false;
    if (
        Number.parseInt(birth.slice(0, 4), 10) >= 2020 ||
        "5678".includes(value[6] ?? "")
    ) {
        return true;
    }
    if (Number.parseInt(value.slice(7, 9), 10) > 96) return false;
    const sum = weightedSum(value.slice(0, 12), {
        weights: [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5],
        modulus: 11,
    });
    return value[12] === String((11 - sum) % 10);
}

/** Mauritius NID checksum and date. */
export function extraMuNid(value: string): boolean {
    const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const sum = weightedSum(value.slice(0, 13), {
        weights: [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
        alphabet,
        modulus: 17,
    });
    if (value[13] !== alphabet[(17 - sum) % 17]) return false;
    return isCalendarDate(
        `20${value.slice(5, 7)}`,
        value.slice(3, 5),
        value.slice(1, 3),
    );
}

/** Mexico CURP structure, blacklist and checksum. */
export function extraMxCurp(value: string): boolean {
    if (!isCompactDate(value.slice(4, 10), "yymmdd", true)) return false;
    if (curpBlocked.has(value.slice(0, 4))) return false;
    if (
        !"HMX".includes(value[10] ?? "") ||
        !curpStates.has(value.slice(11, 13))
    ) {
        return false;
    }
    const alphabet = "0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ";
    let sum = 0;
    for (let index = 0; index < 17; index += 1) {
        sum += alphabet.indexOf(value[index] ?? "") * (18 - index);
    }
    return value[17] === String((10 - (sum % 10)) % 10);
}

/** Malaysia NRIC date and place code. */
export function extraMyNric(value: string): boolean {
    if (!isCompactDate(value.slice(0, 6), "yymmdd", true)) return false;
    return !myUnassigned.has(value.slice(6, 8));
}

/** Dutch onderwijsnummer prefix and checksum. */
export function extraNlOnderwijsnummer(value: string): boolean {
    if (!value.startsWith("10")) return false;
    const sum = weightedSum(value, {
        weights: [9, 8, 7, 6, 5, 4, 3, 2, -1],
        modulus: 10000,
    });
    return sum % 11 === 5;
}

/** Norway fødselsnummer date and two check digits. */
export function extraNoFodselsnummer(value: string): boolean {
    if (!norwayDate(value)) return false;
    const sum1 = weightedSum(value.slice(0, 9), {
        weights: [3, 7, 6, 1, 8, 9, 4, 5, 2],
        modulus: 11,
    });
    const sum2 = weightedSum(value.slice(0, 10), {
        weights: [5, 4, 3, 2, 7, 6, 5, 4, 3, 2],
        modulus: 11,
    });
    return (
        value[9] === String((11 - sum1) % 11) &&
        value[10] === String((11 - sum2) % 11)
    );
}

/** Pakistan CNIC province and gender digit. */
export function extraPkCnic(value: string): boolean {
    return value[12] !== "0" && "1234567".includes(value[0] ?? "");
}

/** Poland PESEL century month, date and checksum. */
export function extraPlPesel(value: string): boolean {
    const month = Number.parseInt(value.slice(2, 4), 10);
    let century = "19";
    if (month >= 80) century = "18";
    else if (month >= 60) century = "22";
    else if (month >= 40) century = "21";
    else if (month >= 20) century = "20";
    if (
        !isCalendarDate(
            `${century}${value.slice(0, 2)}`,
            String(month % 20),
            value.slice(4, 6),
            true,
        )
    ) {
        return false;
    }
    const sum = weightedSum(value.slice(0, 10), {
        weights: [1, 3, 7, 9, 1, 3, 7, 9, 1, 3],
        modulus: 10,
    });
    return value[10] === String((10 - sum) % 10);
}

/** Portugal citizen card alphanumeric Luhn. */
export function extraPtCc(value: string): boolean {
    const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const parity = value.length % 2;
    let sum = 0;
    for (let index = 0; index < value.length; index += 1) {
        let digit = alphabet.indexOf(value[index] ?? "");
        if (digit < 0) return false;
        if (index % 2 === parity) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
    }
    return sum % 10 === 0;
}

/** Romania CNP date, county and checksum. */
export function extraRoCnp(value: string): boolean {
    if (value[0] === "0") return false;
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
    if (!counties.has(value.slice(7, 9))) return false;
    const sum = weightedSum(value.slice(0, 12), {
        weights: [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9],
        modulus: 11,
    });
    return value[12] === (sum === 10 ? "1" : String(sum));
}

/** Turkey T.C. Kimlik two check digits. */
export function extraTrTckimlik(value: string): boolean {
    if (value[0] === "0") return false;
    const sum1 =
        (10 -
            weightedSum(value.slice(0, 9), {
                weights: [3, 1],
                modulus: 10,
            })) %
        10;
    const sum2 =
        (sum1 +
            weightedSum(value.slice(0, 9), {
                weights: [1],
                modulus: 10,
            })) %
        10;
    return value.slice(9) === `${sum1}${sum2}`;
}

/** Taiwan national ID checksum. */
export function extraTwNatid(value: string): boolean {
    if (!/^[A-Z][1-28-9]\d{8}$/.test(value)) return false;
    return twCheck(value);
}

/** Taiwan UI number checksum. */
export function extraTwUi(value: string): boolean {
    if (!/^[A-Z][A-D]\d{8}$/.test(value)) return false;
    return twCheck(value);
}

/** Taiwan tax code date forms. */
export function extraTwTaxCode(value: string): boolean {
    if (value.length === 7) {
        return (
            value[0] === "9" && isCompactDate(value.slice(1), "yymmdd", true)
        );
    }
    return (
        isCompactDate(value.slice(0, 8), "yyyymmdd", true) &&
        /^[A-Z]+$/.test(value.slice(8))
    );
}

/** Uruguay cédula checksum. */
export function extraUyCedula(value: string): boolean {
    const sum = weightedSum(value.slice(0, 7), {
        weights: [2, 9, 8, 7, 6, 3, 4],
        modulus: 10,
    });
    return value[7] === String((10 - sum) % 10);
}

/** Tells whether a Norwegian number starts with a real birth date, in the century its serial number names. */
function norwayDate(value: string): boolean {
    let day = Number.parseInt(value.slice(0, 2), 10);
    let month = Number.parseInt(value.slice(2, 4), 10);
    let year = Number.parseInt(value.slice(4, 6), 10);
    const rest = Number.parseInt(value.slice(6, 9), 10);
    if (day > 40) day -= 40;
    if (month > 40) month -= 40;
    if (rest < 500) year += 1900;
    else if (rest < 750 && year > 54) year += 1800;
    else if (rest < 1000 && year < 40) year += 2000;
    else if (rest >= 900 && rest < 1000 && year >= 40) year += 1900;
    else return false;
    return isCalendarDate(String(year), String(month), String(day), true);
}

/** Checks the last digit of a Taiwanese identity number. */
function twCheck(value: string): boolean {
    const alphabet = "0123456789ABCDEFGHJKLMNPQRSTUVXYWZIO";
    const leading = alphabet.indexOf(value[0] ?? "") - 10;
    const sum =
        weightedSum(value.slice(1), {
            weights: [8, 7, 6, 5, 4, 3, 2, 1, 1],
            alphabet,
            modulus: 10,
        }) +
        Math.floor(leading / 10 + 1) +
        leading * 9;
    return sum % 10 === 0;
}
