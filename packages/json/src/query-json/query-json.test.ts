import { describe, expect, it } from "vitest";
import { queryJson } from "./query-json.js";

describe("queryJson", () => {
    // The example document of RFC 9535, section 1.5.
    const store = {
        store: {
            book: [
                {
                    category: "reference",
                    author: "Nigel Rees",
                    title: "Sayings of the Century",
                    price: 8.95,
                },
                {
                    category: "fiction",
                    author: "Evelyn Waugh",
                    title: "Sword of Honour",
                    price: 12.99,
                },
                {
                    category: "fiction",
                    author: "Herman Melville",
                    title: "Moby Dick",
                    isbn: "0-553-21311-3",
                    price: 8.99,
                },
                {
                    category: "fiction",
                    author: "J. R. R. Tolkien",
                    title: "The Lord of the Rings",
                    isbn: "0-395-19395-8",
                    price: 22.99,
                },
            ],
            bicycle: { color: "red", price: 399 },
        },
    };

    /** Returns the pointers a path selects. */
    function pointers(path: string, document: unknown = store) {
        return queryJson({ document, path })?.map((found) => found.pointer);
    }

    /** Returns the values a path selects. */
    function values(path: string, document: unknown) {
        return queryJson({ document, path })?.map((found) => found.value);
    }

    it.each([
        ["$.store.book[*].author", 4],
        ["$..author", 4],
        ["$.store.*", 2],
        ["$.store..price", 5],
        ["$..book[2]", 1],
        ["$..book[2].publisher", 0],
        ["$..book[-1]", 1],
        ["$..book[0,1]", 2],
        ["$..book[:2]", 2],
        ["$..book[?@.isbn]", 2],
        ["$..book[?!@.isbn]", 2],
        ["$..book[?@.price<10]", 2],
        ["$..*", 27],
    ])("selects from the RFC example with %s", (path, count) => {
        expect(pointers(path)).toHaveLength(count);
    });

    it("gives the values and their pointers in document order", () => {
        expect(
            queryJson({ document: store, path: "$..book[?@.price<10].title" }),
        ).toEqual([
            {
                value: "Sayings of the Century",
                pointer: "/store/book/0/title",
            },
            { value: "Moby Dick", pointer: "/store/book/2/title" },
        ]);
        expect(pointers("$")).toEqual([""]);
        expect(pointers("$['a/b~']", { "a/b~": 1 })).toEqual(["/a~1b~0"]);
    });

    const list = ["a", "b", "c", "d", "e", "f", "g"];

    it.each([
        ["$[1:3]", ["b", "c"]],
        ["$[5:]", ["f", "g"]],
        ["$[1:5:2]", ["b", "d"]],
        ["$[5:1:-2]", ["f", "d"]],
        ["$[::-1]", [...list].reverse()],
        ["$[ -2 : ]", ["f", "g"]],
        ["$[::0]", []],
        ["$[-9:2]", ["a", "b"]],
        ["$[9]", []],
        ["$[0,0]", ["a", "a"]],
    ])("slices with %s", (path, expected) => {
        expect(values(path, list)).toEqual(expected);
    });

    const items = [
        { id: 1, tags: ["x"], name: "b", on: true, deep: { n: null } },
        { id: 2, tags: ["x", "y"], name: "a", on: false, deep: { n: 1 } },
        { id: 3, name: "😀" },
    ];

    it.each([
        ["$[?@.id == 2].id", [2]],
        ["$[?@.id != 2].id", [1, 3]],
        ["$[?@.id >= 2 && @.id <= 2].id", [2]],
        ["$[?@.id > 2 || @.id < 2].id", [1, 3]],
        ["$[?!(@.id == 1 || @.id == 3)].id", [2]],
        ['$[?@.name < "b"].id', [2]],
        ['$[?@.name > "\uE000"].id', [3]],
        ["$[?@.on == true].id", [1]],
        ["$[?@.deep.n == null].id", [1]],
        ["$[?@.missing == @.other].id", [1, 2, 3]],
        ["$[?@.missing <= @.other].id", [1, 2, 3]],
        ["$[?@.missing < 1].id", []],
        ["$[?@.id == $[1].id].id", [2]],
        ["$[?@.tags == $[0].tags].id", [1]],
        ["$[?@.deep == $[1].deep].id", [2]],
        ["$[?length(@.tags) == 2].id", [2]],
        ["$[?length(@.name) == 1].id", [1, 2, 3]],
        ["$[?length(@) > 3].id", [1, 2]],
        ["$[?length(@.id) == length(@.id)].id", [1, 2, 3]],
        ["$[?count(@.tags[*]) == 1].id", [1]],
        ["$[?value(@..n) == 1].id", [2]],
        ["$[?@.tags[?@ == 'y']].id", [2]],
        ["$[?@.id == 1.0e0].id", [1]],
    ])("filters with %s", (path, expected) => {
        expect(values(path, items)).toEqual(expected);
    });

    it("reads names with escapes, shorthand letters and spaces", () => {
        const document = { "a'b": 1, 'c"d': 2, "é😀": 3, "\n": 4 };

        expect(values("$['a\\'b', \"c\\\"d\", '\\n']", document)).toEqual([
            1, 2, 4,
        ]);
        expect(values("$ .é😀", document)).toEqual([3]);
        expect(values("$..[0]", { a: [[1]] })).toEqual([[1], 1]);
    });

    it("reads own keys only, without __proto__ and undefined", () => {
        const document = JSON.parse('{"__proto__": 1}') as object;

        expect(values("$.__proto__", document)).toEqual([]);
        expect(values("$.*", document)).toEqual([]);
        expect(values("$.constructor", {})).toEqual([]);
        expect(values("$.length", [1])).toEqual([]);
        expect(values("$.a", { a: undefined })).toEqual([]);
    });

    it.each([
        "",
        "a",
        " $",
        "$ ",
        "$.",
        "$..",
        "$.1",
        "$. a",
        "$[]",
        "$[01]",
        "$[-0]",
        "$[1.5]",
        "$['a]",
        "$['\\q']",
        "$['\\\"']",
        "$[a]",
        "$['\\uD800']",
        "$[?]",
        "$[?1]",
        "$[?@.a ==]",
        "$[?@..a == 1]",
        "$[?@.* == 1]",
        "$[?!@.a == 1]",
        "$[?length(@.a)]",
        "$[?length(@.*) == 1]",
        "$[?count(1) == 1]",
        "$[?match(@.a, 'x')]",
        "$[?search(@.a, '(a+)+')]",
        "$[?constructor(@) == 1]",
        "$[?@.a == {}]",
        "$[?(@.a]",
    ])("returns undefined for the path %j", (path) => {
        expect(queryJson({ document: {}, path })).toBeUndefined();
    });

    it("returns undefined rather than run for long", () => {
        let deep: unknown = 1;
        for (let level = 0; level < 2000; level += 1) deep = [deep];
        const wide = Array.from({ length: 20_000 }, (_, id) => id);
        const cycle: unknown[] = [];
        cycle.push(cycle);
        const started = performance.now();

        expect(
            queryJson({ document: deep, path: "$..*..*..*" }),
        ).toBeUndefined();
        expect(
            queryJson({ document: wide, path: "$[?count($[*]) == 0]" }),
        ).toBeUndefined();
        expect(queryJson({ document: cycle, path: "$..a" })).toBeUndefined();
        expect(
            queryJson({
                document: {},
                path: `$[?${"(".repeat(100_000)}`,
            }),
        ).toBeUndefined();
        expect(
            queryJson({
                document: [1],
                path: `$[?${"length(".repeat(100_000)}`,
            }),
        ).toBeUndefined();
        expect(
            queryJson({
                document: [1],
                path: `$${"[?@".repeat(100_000)}`,
            }),
        ).toBeUndefined();
        expect(performance.now() - started).toBeLessThan(5000);
    });

    it("reaches a value nested deeper than the call stack", () => {
        let deep: unknown = { last: 1 };
        for (let level = 0; level < 20_000; level += 1) deep = [deep];

        expect(values("$..last", deep)).toEqual([1]);
    });

    it("allows no space inside the brackets of a compared query", () => {
        const document = [[1]];
        for (const path of ["$[?@[ 0 ] == 1]", "$[?1 == $[0][0 ]]"]) {
            expect(queryJson({ document, path })).toBeUndefined();
        }

        expect(queryJson({ document, path: "$[?@ [0] == 1]" })).toHaveLength(1);
        expect(queryJson({ document, path: "$[?@[ 0 ]]" })).toHaveLength(1);
    });

    it("counts long pointers as work", () => {
        const document = { ["/".repeat(100_000)]: 1 };
        const path = `$[${Array(2000).fill("*").join(",")}]`;
        expect(queryJson({ document, path })).toBeUndefined();
        expect(queryJson({ document, path: "$[*,*]" })).toHaveLength(2);
    });
});
