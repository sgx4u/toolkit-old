import { describe, expect, it } from "vitest";
import { createZip } from "../create-zip/create-zip.js";
import { readZip } from "./read-zip.js";

/** Python's `zipfile`: two deflated files and a folder entry. */
const python =
    "UEsDBBQAAAAIAPo8l13BSEJZDAAAACwBAAAFAAAAYS50eHTLSM3JyVfIGCWJIAFQSwMEFAAAAAgA+jyXXQAAAAACAAAAAAAAAAQAAABkaXIvAwBQSwMEFAAACAgA+jyXXevSYWcIAAAABgAAABAAAABkaXIvcsOpc3Vtw6kucGRmS0xOTs0rAQBQSwECFAAUAAAACAD6PJddwUhCWQwAAAAsAQAABQAAAAAAAAAAAAAAgAEAAAAAYS50eHRQSwECFAAUAAAACAD6PJddAAAAAAIAAAAAAAAABAAAAAAAAAAAABAA/UEvAAAAZGlyL1BLAQIUABQAAAgIAPo8l13r0mFnCAAAAAYAAAAQAAAAAAAAAAAAAACAAVMAAABkaXIvcsOpc3Vtw6kucGRmUEsFBgAAAAADAAMAowAAAIkAAAAAAA==";

/** Python writing to a stream, so sizes follow the data. */
const pythonDescriptor =
    "UEsDBBQACAAIAPo8l10AAAAAAAAAAAAAAAAFAAAAYS50eHTLSM3JyVfIGCWJIAFQSwcIwUhCWQwAAAAsAQAAUEsDBBQACAAIAPo8l10AAAAAAAAAAAAAAAAHAAAAYi9jLnR4dEsGAFBLBwhv37kGAwAAAAEAAABQSwECFAAUAAgACAD6PJddwUhCWQwAAAAsAQAABQAAAAAAAAAAAAAAgAEAAAAAYS50eHRQSwECFAAUAAgACAD6PJddb9+5BgMAAAABAAAABwAAAAAAAAAAAAAAgAE/AAAAYi9jLnR4dFBLBQYAAAAAAgACAGgAAAB3AAAAAAA=";

/** `jszip` with `streamFiles`, `platform: "UNIX"`. */
const jszipDescriptor =
    "UEsDBAoACAAIADwRl10AAAAAAAAAAAAAAAAFAAAAYS50eHTLSM3JyVfIGCWJIAFQSwcIwUhCWQwAAAAsAQAAUEsDBAoAAAAAADwRl10AAAAAAAAAAAAAAAAEAAAAZGlyL1BLAwQKAAgICAA8EZddAAAAAAAAAAAAAAAAEAAZAGRpci9yw6lzdW3DqS5wZGZ1cBUAAV9DF5NkaXIvcsOpc3Vtw6kucGRmS0xOTs0rAQBQSwcI69JhZwgAAAAGAAAAUEsBAh4DCgAIAAgAPBGXXcFIQlkMAAAALAEAAAUAAAAAAAAAAAAAALSBAAAAAGEudHh0UEsBAh4DCgAAAAAAPBGXXQAAAAAAAAAAAAAAAAQAAAAAAAAAAAAQAP1BPwAAAGRpci9QSwECHgMKAAgICAA8EZdd69JhZwgAAAAGAAAAEAAZAAAAAAAAAAAAtIFhAAAAZGlyL3LDqXN1bcOpLnBkZnVwFQABX0MXk2Rpci9yw6lzdW3DqS5wZGZQSwUGAAAAAAMAAwC8AAAAwAAAAAAA";

/** `fflate`'s streaming `Zip`. */
const fflateDescriptor =
    "UEsDBBQACAAIAPw8l10AAAAAAAAAAAAAAAAFAAAAYS50eHTLSM3JyVcYJYkhAVBLBwjBSEJZCwAAACwBAABQSwECFAAUAAAACAD8PJddwUhCWQsAAAAsAQAABQAAAAAAAAAAAAAAAAAAAAAAYS50eHRQSwUGAAAAAAEAAQAzAAAAPgAAAAAA";

/** A symbolic link named `link` and a file `ok.txt`. */
const pythonLink =
    "UEsDBBQAAAAAAAAAIQAKuR8pCwAAAAsAAAAEAAAAbGluay9ldGMvcGFzc3dkUEsDBBQAAAAAAPo8l11H3dx5AgAAAAIAAAAGAAAAb2sudHh0b2tQSwECFAMUAAAAAAAAACEACrkfKQsAAAALAAAABAAAAAAAAAAAAAAA/6EAAAAAbGlua1BLAQIUABQAAAAAAPo8l11H3dx5AgAAAAIAAAAGAAAAAAAAAAAAAACAAS0AAABvay50eHRQSwUGAAAAAAIAAgBmAAAAUwAAAAAA";

/** Windows PowerShell 5.1 `Compress-Archive` of one file. */
const compressArchive =
    "UEsDBBQAAAAIACE9l11HgGbmDQAAAB8AAAAHAAAAdG9wLnR4dMvPS1UoKc9XyMdOAwBQSwECFAAUAAAACAAhPZddR4Bm5g0AAAAfAAAABwAAAAAAAAAAAAAAAAAAAAAAdG9wLnR4dFBLBQYAAAAAAQABADUAAAAyAAAAAAA=";

/** The same of a folder, which writes `sub\\a.txt`. */
const compressArchiveFolder =
    "UEsDBBQAAAAIACE9l12sKpPYBAAAAAIAAAAJAAAAc3ViXGEudHh0y8gEAFBLAQIUABQAAAAIACE9l12sKpPYBAAAAAIAAAAJAAAAAAAAAAAAAAAAAAAAAABzdWJcYS50eHRQSwUGAAAAAAEAAQA3AAAAKwAAAAAA";

const limits = { maximumSize: 100_000, maximumFiles: 100 };
const sentence = "hello ".repeat(50);

describe("readZip", () => {
    it.each([
        ["Python", python, ["a.txt", "dir/résumé.pdf"]],
        ["Python writing a stream", pythonDescriptor, ["a.txt", "b/c.txt"]],
        ["jszip", jszipDescriptor, ["a.txt", "dir/résumé.pdf"]],
        ["fflate", fflateDescriptor, ["a.txt"]],
        ["Compress-Archive", compressArchive, ["top.txt"]],
    ])("reads an archive made by %s", async (_, fixture, paths) => {
        const result = await readZip({ bytes: toBytes(fixture), ...limits });

        expect(result.isValid && result.files.map((file) => file.path)).toEqual(
            paths,
        );
    });

    it("gives the content of each file", async () => {
        const result = await readZip({ bytes: toBytes(python), ...limits });

        expect(result.isValid && readText(result.files[0]!.content)).toBe(
            sentence,
        );
    });

    it("refuses the backslashes of Windows PowerShell 5.1", async () => {
        await expectReason(toBytes(compressArchiveFolder), "unsafePath");
    });

    it("refuses a symbolic link and reads the rest when it is left out", async () => {
        const bytes = toBytes(pythonLink);
        await expectReason(bytes, "unsupported");

        const result = await readZip({
            bytes,
            ...limits,
            filter: (path) => path !== "link",
        });
        expect(result.isValid && result.files.map((file) => file.path)).toEqual(
            ["ok.txt"],
        );
    });

    it("reads a view into a larger buffer and copies what it gives", async () => {
        const archive = await createZip({
            files: [{ path: "a", content: "stored" }],
        });
        const holder = new Uint8Array(archive.length + 6);
        holder.set(archive, 3);
        const result = await readZip({
            bytes: holder.subarray(3, -3),
            ...limits,
        });
        holder.fill(0);

        expect(result.isValid && readText(result.files[0]!.content)).toBe(
            "stored",
        );
    });

    it("reads an archive with a comment and an empty one", async () => {
        const empty = await createZip({ files: [] });
        const commented = new Uint8Array([...empty, 104, 105]);
        commented[20] = 2;

        for (const bytes of [empty, commented]) {
            await expect(readZip({ bytes, ...limits })).resolves.toEqual({
                isValid: true,
                files: [],
            });
        }
    });

    it("reads a date of 0 as the start of 1980", async () => {
        const bytes = await build([{ path: "a", content: "x" }]);
        setCentral(bytes, 0, 12, 0, 4);
        const result = await readZip({ bytes, ...limits });

        expect(result.isValid && result.files[0]!.modifiedAt).toEqual(
            new Date(1980, 0, 1),
        );
    });

    it("reads an unmarked name as UTF-8, or as code page 437", async () => {
        const utf8 = await build([{ path: "é", content: "" }]);
        setCentral(utf8, 0, 8, 0, 2);
        const old = await build([{ path: "ab", content: "" }]);
        setCentral(old, 0, 8, 0, 2);
        // 0x82 is é and 0x9c is £ in code page 437.
        for (const at of findAll(old, "ab")) old.set([0x82, 0x9c], at);

        for (const [bytes, path] of [
            [utf8, "é"],
            [old, "é£"],
        ] as const) {
            const result = await readZip({ bytes, ...limits });
            expect(result.isValid && result.files[0]!.path).toBe(path);
        }
    });

    it("refuses a name marked UTF-8 that is not", async () => {
        const bytes = await build([{ path: "ab", content: "" }]);
        for (const at of findAll(bytes, "ab")) bytes.set([0x82, 0x9c], at);

        await expectReason(bytes, "damaged");
    });

    it.each(["../a", "/abc", "c:ab", "a\\bc", "a/.."])(
        "refuses the path %j, also when the filter leaves it out",
        async (path) => {
            const bytes = await build([{ path: "abcd", content: "x" }]);
            const name = new TextEncoder().encode(path.padEnd(4, "x"));
            for (const at of findAll(bytes, "abcd")) bytes.set(name, at);

            await expectReason(bytes, "unsafePath");
            await expect(
                readZip({ bytes, ...limits, filter: () => false }),
            ).resolves.toEqual({ isValid: false, reason: "unsafePath" });
        },
    );

    it("refuses two entries with one path", async () => {
        const bytes = await build([
            { path: "a", content: "1" },
            { path: "b", content: "2" },
        ]);
        // The name of the second file, in both of its headers.
        const view = new DataView(bytes.buffer);
        const list = view.getUint32(bytes.length - 6, true);
        bytes[view.getUint32(list + 47 + 42, true) + 30] = 97;
        setCentral(bytes, 1, 46, 97, 1);

        await expectReason(bytes, "damaged");
    });

    it("refuses entries that overlap", async () => {
        const bytes = await build([
            { path: "a", content: "first" },
            { path: "b", content: "second" },
        ]);
        setCentral(bytes, 0, 20, 20, 4);

        await expectReason(bytes, "damaged");
    });

    it("refuses data that reaches into the list of files", async () => {
        const bytes = await build([{ path: "a", content: "first" }]);
        setCentral(bytes, 0, 20, 500, 4);

        await expectReason(bytes, "damaged");
    });

    it("refuses a list that is not where the end record says", async () => {
        const bytes = await build([{ path: "a", content: "x" }]);
        setCentral(bytes, 0, 0, 0, 4);
        await expectReason(bytes, "damaged");

        const shifted = await build([{ path: "a", content: "x" }]);
        shifted[shifted.length - 6]! += 1;
        await expectReason(shifted, "damaged");
    });

    it("refuses two headers that name different files", async () => {
        const bytes = await build([{ path: "a", content: "x" }]);
        bytes[30] = 98;

        await expectReason(bytes, "damaged");
    });

    it.each([
        ["a wrong checksum", 16, 1],
        ["a size too small", 24, 10],
        ["a size too large", 24, 9000],
    ])("refuses %s", async (_, field, value) => {
        for (const content of [sentence, "x"]) {
            const bytes = await build([{ path: "a", content }]);
            setCentral(bytes, 0, field, value, 4);

            await expectReason(bytes, "damaged");
        }
    });

    it("refuses broken compressed data", async () => {
        const bytes = await build([{ path: "a", content: sentence }]);
        bytes.fill(0xff, 31, 36);

        await expectReason(bytes, "damaged");
    });

    it.each([
        ["an encrypted file", 8, 0x801, "encrypted"],
        ["an encrypted list", 8, 0x2800, "encrypted"],
        ["another compression", 10, 12, "unsupported"],
    ])("refuses %s", async (_, field, value, reason) => {
        const bytes = await build([{ path: "a", content: "x" }]);
        setCentral(bytes, 0, field, value, 2);

        await expectReason(bytes, reason);
    });

    it("refuses ZIP64 sizes and a ZIP64 locator", async () => {
        const marked = await build([{ path: "a", content: "x" }]);
        setCentral(marked, 0, 24, 0xffffffff, 4);
        await expectReason(marked, "unsupported");

        const empty = await createZip({ files: [] });
        const locator = new Uint8Array(42);
        locator.set([0x50, 0x4b, 0x06, 0x07]);
        locator.set(empty, 20);
        await expectReason(locator, "unsupported");
    });

    it("refuses one of several disks", async () => {
        const bytes = await createZip({ files: [] });
        bytes[4] = 1;

        await expectReason(bytes, "unsupported");
    });

    it("refuses a folder entry that holds data", async () => {
        const bytes = await build([{ path: "ab", content: "x" }]);
        for (const at of findAll(bytes, "ab")) bytes[at + 1] = 47;

        await expectReason(bytes, "damaged");
    });

    it("refuses an archive cut anywhere, or with bytes around it", async () => {
        const bytes = toBytes(python);

        for (let length = 0; length < bytes.length; length += 1) {
            await expectReason(bytes.subarray(0, length), "damaged");
            await expectReason(bytes.subarray(length + 1), "damaged");
        }
        await expectReason(new Uint8Array([...bytes, 0]), "damaged");
        await expectReason(new Uint8Array([0, ...bytes]), "damaged");
    });

    it.each([sentence.repeat(1000), "x".repeat(2000)])(
        "stops at maximumSize, counted over all files",
        async (content) => {
            const bytes = await build([
                { path: "a", content },
                { path: "b", content },
            ]);
            const read = (maximumSize: number) =>
                readZip({ bytes, maximumSize, maximumFiles: 2 });

            await expect(read(content.length * 2)).resolves.toMatchObject({
                isValid: true,
            });
            await expect(read(content.length * 2 - 1)).resolves.toEqual({
                isValid: false,
                reason: "tooLarge",
            });
        },
    );

    it("stops at maximumSize for stored data", async () => {
        const bytes = await build([{ path: "a", content: "abc" }]);

        await expect(
            readZip({ bytes, maximumSize: 2, maximumFiles: 1 }),
        ).resolves.toEqual({ isValid: false, reason: "tooLarge" });
    });

    it("stops at the size a header claims, when the data is longer", async () => {
        const bytes = await build([
            { path: "a", content: new Uint8Array(5_000_000) },
        ]);
        setCentral(bytes, 0, 24, 10, 4);

        await expectReason(bytes, "damaged");
    });

    it("counts only the files it reads against maximumFiles", async () => {
        const bytes = toBytes(python);
        const options = { bytes, maximumSize: 1000, maximumFiles: 1 };

        await expect(readZip(options)).resolves.toEqual({
            isValid: false,
            reason: "tooLarge",
        });
        await expect(
            readZip({ ...options, filter: (path) => path === "a.txt" }),
        ).resolves.toMatchObject({ isValid: true });
    });

    it("lets an error of the filter through", async () => {
        await expect(
            readZip({
                bytes: toBytes(python),
                ...limits,
                filter: () => {
                    throw new RangeError("from the filter");
                },
            }),
        ).rejects.toThrow("from the filter");
    });

    it.each([0, -1, 1.5, Number.NaN])(
        "refuses a limit of %s",
        async (limit) => {
            const bytes = await createZip({ files: [] });

            await expect(
                readZip({ bytes, ...limits, maximumSize: limit }),
            ).rejects.toThrow(
                `readZip: maximumSize must be a positive integer or Infinity, received ${limit}`,
            );
            await expect(
                readZip({ bytes, ...limits, maximumFiles: limit }),
            ).rejects.toThrow(RangeError);
        },
    );

    it("takes Infinity as no limit", async () => {
        await expect(
            readZip({
                bytes: toBytes(python),
                maximumSize: Number.POSITIVE_INFINITY,
                maximumFiles: Number.POSITIVE_INFINITY,
            }),
        ).resolves.toMatchObject({ isValid: true });
    });
});

/** Decodes a fixture. */
function toBytes(base64: string): Uint8Array {
    return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

/** Decodes the text of a file. */
function readText(content: Uint8Array): string {
    return new TextDecoder().decode(content);
}

/** An archive to damage. */
function build(
    files: Parameters<typeof createZip>[0]["files"],
): Promise<Uint8Array> {
    return createZip({ files });
}

/** Overwrites a number in one entry of the list at the end. */
function setCentral(
    bytes: Uint8Array,
    index: number,
    field: number,
    value: number,
    length: number,
): void {
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    let position = view.getUint32(bytes.length - 6, true);
    for (let skipped = 0; skipped < index; skipped += 1) {
        position += 46 + view.getUint16(position + 28, true);
    }
    for (let byte = 0; byte < length; byte += 1) {
        view.setUint8(position + field + byte, (value >>> (8 * byte)) & 0xff);
    }
}

/** The positions of the UTF-8 bytes of a text. */
function findAll(bytes: Uint8Array, text: string): number[] {
    const wanted = new TextEncoder().encode(text);

    return [...bytes.keys()].filter((at) =>
        wanted.every((byte, index) => bytes[at + index] === byte),
    );
}

/** Expects an archive to be refused. */
async function expectReason(bytes: Uint8Array, reason: string): Promise<void> {
    await expect(readZip({ bytes, ...limits })).resolves.toEqual({
        isValid: false,
        reason,
    });
}
