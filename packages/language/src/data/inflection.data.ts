/**
 * English singular to plural for words that do not follow the suffix rules.
 *
 * `index` uses `indexes`. `octopus` uses `octopuses`. Nouns in `-sis` follow a
 * rule instead. Keys are lowercase.
 */
export const irregularPlurals: Readonly<Record<string, string>> = {
    person: "people",
    passerby: "passersby",
    child: "children",
    mouse: "mice",
    goose: "geese",
    foot: "feet",
    tooth: "teeth",
    woman: "women",
    man: "men",
    datum: "data",
    index: "indexes",
    octopus: "octopuses",
    ox: "oxen",
    knife: "knives",
    wife: "wives",
    life: "lives",
    leaf: "leaves",
    wolf: "wolves",
    shelf: "shelves",
    half: "halves",
    calf: "calves",
    loaf: "loaves",
    louse: "lice",
    thief: "thieves",
    self: "selves",
    elf: "elves",
    quiz: "quizzes",
    axis: "axes",
    matrix: "matrices",
    vertex: "vertices",
    bacterium: "bacteria",
    epoch: "epochs",
    monarch: "monarchs",
    stomach: "stomachs",
    tech: "techs",
    echo: "echoes",
    veto: "vetoes",
    hero: "heroes",
    potato: "potatoes",
    tomato: "tomatoes",
    criterion: "criteria",
    phenomenon: "phenomena",
    appendix: "appendices",
    nucleus: "nuclei",
    stimulus: "stimuli",
    fungus: "fungi",
    alumnus: "alumni",
    dwarf: "dwarves",
    hoof: "hooves",
    scarf: "scarves",
    topaz: "topazes",
    whiz: "whizzes",
    fez: "fezzes",
    yes: "yeses",
    torpedo: "torpedoes",
    embargo: "embargoes",
    radius: "radii",
    genus: "genera",
    helix: "helices",
    codex: "codices",
};

/**
 * Second plurals that are read but never written.
 *
 * `cactus` is written `cactuses`, and `cacti` still becomes `cactus`.
 */
export const alternativePlurals: Readonly<Record<string, string>> = {
    indices: "index",
    cacti: "cactus",
    syllabi: "syllabus",
    formulae: "formula",
    vortices: "vortex",
    algae: "alga",
    alumnae: "alumna",
    antennae: "antenna",
    curricula: "curriculum",
    dice: "die",
    hippopotami: "hippopotamus",
    larvae: "larva",
    memoranda: "memorandum",
    millennia: "millennium",
    nebulae: "nebula",
    octopi: "octopus",
    stadia: "stadium",
    strata: "stratum",
    vertebrae: "vertebra",
};

/**
 * Irregular nouns that also end a compound, such as `bookshelf`.
 *
 * Each one is a key of `irregularPlurals`. `man` is not here: too many other
 * words end in `man` or `men`, so `manCompoundExpression` lists its compounds.
 */
export const compoundEndings: readonly string[] = [
    "person",
    "child",
    "mouse",
    "tooth",
    "woman",
    "knife",
    "wife",
    "wolf",
    "shelf",
    "life",
    "leaf",
    "loaf",
];

/**
 * Words that end like a compound of an irregular noun but do not inflect
 * like one.
 */
export const compoundLookalikes: readonly string[] = [
    "bluetooth",
    "chairperson",
    "lowlife",
    "olives",
    "pumice",
    "still life",
];

/**
 * `man` as the last word of a phrase, and its common compounds, singular
 * or plural.
 *
 * A compound that is missing gets a regular plural. A rule for every word in
 * `man` would break `human`, `Doberman`, `specimen` and many surnames.
 */
export const manCompoundExpression: RegExp =
    /(?:^|[^\p{L}])(?:air|alder|anchor|assembly|bag|bar|bats|bell|boat|bogey|bonds|bow|bush|business|camera|cattle|cavalry|cave|chair|chess|church|clans|clergy|coach|con|congress|corps|council|country|cow|crafts|crew|dairy|door|draft|draught|dust|dutch|english|excise|ferry|fire|fisher|foot|fore|free|french|fresh|frog|front|gentle|grounds|guards|gun|handy|hang|head|helms|hench|herds|highway|hit|horse|hunts|ice|infantry|irish|journey|junk|jury|kins|land|law|lay|light|line|lines|locks|lumber|mad|mail|marks|mer|middle|midship|milk|minute|news|noble|oars|oil|ombuds|patrol|pen|pit|plough|plow|points|police|post|press|ranch|repair|rifle|sales|sand|scots|sea|select|service|show|signal|snow|space|spear|spokes|sports|states|steers|strong|stunt|super|swords|tax|towns|trades|tribes|under|vestry|wards|warehouse|watch|weather|welsh|wing|wood|woods|work|yachts|yeo)?m[ae]n$/u;

/** Words whose singular and plural are the same. */
export const uncountableWords: readonly string[] = [
    "sheep",
    "series",
    "species",
    "information",
    "rice",
    "money",
    "news",
    "fish",
    "deer",
    "aircraft",
    "bison",
    "means",
    "moose",
    "offspring",
    "salmon",
    "trout",
    "equipment",
    "homework",
    "knowledge",
    "luggage",
    "furniture",
    "music",
    "advice",
    "mathematics",
    "physics",
    "politics",
    "economics",
    "ethics",
    "genetics",
    "linguistics",
    "logistics",
    "analytics",
    "electronics",
    "athletics",
    "gymnastics",
    "scissors",
    "pants",
    "trousers",
    "clothes",
    "molasses",
    "chassis",
    "wildlife",
    "media",
    "corps",
    "diabetes",
    "rabies",
    "measles",
    "headquarters",
    "barracks",
    "crossroads",
    "software",
    "hardware",
    "firmware",
    "middleware",
    "malware",
    "freeware",
    "shareware",
    "feedback",
    "metadata",
    "traffic",
    "evidence",
    "stationery",
    "machinery",
    "scenery",
    "baggage",
    "chinese",
    "japanese",
    "portuguese",
    "vietnamese",
    "lebanese",
    "maltese",
    "sudanese",
    "burmese",
    "taiwanese",
    "nepalese",
    "senegalese",
    "congolese",
    "swiss",
];

/**
 * Acronyms with a vowel that take a small `s`, such as `APIs`. One without a
 * vowel is found by its letters.
 */
export const vowelAcronyms: readonly string[] = /* @__PURE__ */ (
    "AI ACL AMI APK API ATM CEO CFO COO CPU CTA CTE DAO EMI ENV ETA EU FAQ " +
    "GIF GPU GUI GUID ID IDE IOU IP ISO KPI LED MOU NGO OKR ORM OTP PIN POC " +
    "SIM SKU UFO UI UID URI URL URN USB UUID UX VIP"
).split(" ");

/**
 * Acronyms in capitals that are said as words, so their article follows the
 * word: `a NASA`, not `an NASA`.
 */
export const spokenAcronyms: readonly string[] = /* @__PURE__ */ (
    "FEMA FIFA FOMO LAN LASER LIDAR MIDI MIME MOSFET NAFTA NAN NASA NASDAQ " +
    "NAT NATO NAS NIC NIST NOAA RADAR RAID RAM REPL REST RISC ROM SAML SCADA " +
    "SCSI SCUBA SIM SOAP SONAR SPA HEPA HIPAA SARS SPAM SWAT"
).split(" ");

/**
 * Singular nouns whose last `s` is not a plural ending and that no suffix
 * rule recognizes.
 *
 * `bus` would otherwise look like the plural of `bu`. Nouns in `-ss`, `-sis`
 * and most nouns in `-us` follow a rule instead.
 */
export const singularsEndingInS: readonly string[] = [
    "alias",
    "atlas",
    "bias",
    "canvas",
    "chaos",
    "christmas",
    "cosmos",
    "css",
    "debris",
    "dns",
    "ethos",
    "gas",
    "gps",
    "iris",
    "kudos",
    "lens",
    "pancreas",
    "pathos",
    "pelvis",
    "rhinoceros",
    "sms",
    "tennis",
    "trellis",
];

/**
 * Singular nouns in `-e` whose plural looks like the plural of a shorter word.
 *
 * Without the list `movies` becomes `movy`, `niches` becomes `nich`, `uses`
 * becomes `us` and `shoes` becomes `sho`.
 */
export const singularsEndingInE: readonly string[] = [
    "bookie",
    "brownie",
    "calorie",
    "cookie",
    "cutie",
    "foodie",
    "freebie",
    "genie",
    "goalie",
    "goodie",
    "groupie",
    "hoodie",
    "junkie",
    "movie",
    "newbie",
    "pixie",
    "prairie",
    "rookie",
    "selfie",
    "smoothie",
    "techie",
    "townie",
    "veggie",
    "zombie",
    "avalanche",
    "brioche",
    "cliche",
    "creche",
    "niche",
    "psyche",
    "quiche",
    "tranche",
    "crevasse",
    "finesse",
    "impasse",
    "mousse",
    "posse",
    "abuse",
    "excuse",
    "fuse",
    "hypotenuse",
    "misuse",
    "muse",
    "recluse",
    "refuse",
    "ruse",
    "aloe",
    "canoe",
    "doe",
    "floe",
    "foe",
    "hoe",
    "horseshoe",
    "oboe",
    "roe",
    "shoe",
    "throe",
    "tiptoe",
    "toe",
    "woe",
];

/**
 * Singular nouns in `-u`, whose plural looks like a singular such as `status`.
 */
export const singularsEndingInU: readonly string[] = [
    "cpu",
    "emu",
    "gnu",
    "gpu",
    "guru",
    "haiku",
    "menu",
    "milieu",
    "sku",
    "submenu",
    "tutu",
];
