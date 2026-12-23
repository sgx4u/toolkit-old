import { describe, expect, it } from "vitest";
import {
    getSourceChannel,
    registerSource,
    createChannel,
} from "./channel.util.js";

describe("channel", () => {
    it("knows only the objects that were registered", () => {
        const source = {};
        const channel = createChannel({
            read: () => 1,
            isEqual: Object.is,
            onError: undefined,
        });
        registerSource(source, channel);

        expect(getSourceChannel(source)).toBe(channel);
        expect(() => getSourceChannel({})).toThrow(TypeError);
    });
});
