import { expect, it } from "vitest";
import { createTemporaryDirectory } from "../../../test/temporary-directory.js";
import { updateNotes } from "./update-notes.js";

it("writes the project stub once", async () => {
    const notesDirectory = await createTemporaryDirectory();
    const options = { notesDirectory, facts: [], requiredKinds: [] };

    expect(await updateNotes(options)).toMatchObject({ written: 1, kept: 0 });
    expect(await updateNotes(options)).toMatchObject({ written: 0, kept: 1 });
});
