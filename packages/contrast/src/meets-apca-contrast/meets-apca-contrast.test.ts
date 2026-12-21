import { describe, expect, it } from "vitest";
import { getApcaContrast } from "../get-apca-contrast/get-apca-contrast.js";
import { meetsApcaContrast } from "./meets-apca-contrast.js";

describe("meetsApcaContrast", () => {
    it("passes black on white for every named use", () => {
        for (const usage of [
            "body-text-preferred",
            "body-text",
            "content-text",
            "large-text",
            "spot-text",
            "non-text",
        ] as const) {
            expect(
                meetsApcaContrast({
                    foreground: "black",
                    background: "white",
                    usage,
                }),
            ).toBe(true);
        }
    });

    it("fails a color on itself", () => {
        expect(
            meetsApcaContrast({
                foreground: "#445566",
                background: "#445566",
            }),
        ).toBe(false);
    });

    it("uses body text Lc 75 when usage is left out", () => {
        const contrast = getApcaContrast({
            foreground: "#888",
            background: "#fff",
        })!;
        expect(contrast).toBeLessThan(75);
        expect(
            meetsApcaContrast({ foreground: "#888", background: "#fff" }),
        ).toBe(false);
        expect(
            meetsApcaContrast({
                foreground: "#888",
                background: "#fff",
                usage: "content-text",
            }),
        ).toBe(true);
    });

    it("holds each named use to its published Lc", () => {
        const pair = { foreground: "#767676", background: "#ffffff" };
        const contrast = Math.abs(getApcaContrast(pair)!);
        const thresholds = {
            "body-text-preferred": 90,
            "body-text": 75,
            "content-text": 60,
            "large-text": 45,
            "spot-text": 30,
            "non-text": 15,
        } as const;
        for (const [usage, threshold] of Object.entries(thresholds)) {
            expect(
                meetsApcaContrast({
                    ...pair,
                    usage: usage as keyof typeof thresholds,
                }),
            ).toBe(contrast >= threshold);
        }
    });

    it("accepts a plain Lc number", () => {
        expect(
            meetsApcaContrast({
                foreground: "#888",
                background: "#fff",
                threshold: 60,
            }),
        ).toBe(true);
        expect(
            meetsApcaContrast({
                foreground: "#888",
                background: "#fff",
                threshold: 70,
            }),
        ).toBe(false);
    });

    it("compares the absolute Lc, so light text on dark can pass", () => {
        expect(
            meetsApcaContrast({
                foreground: "white",
                background: "black",
                usage: "body-text-preferred",
            }),
        ).toBe(true);
        expect(
            getApcaContrast({ foreground: "white", background: "black" }),
        ).toBeLessThan(0);
    });

    it("does not round the Lc before the comparison", () => {
        const pair = { foreground: "#888888", background: "#ffffff" };
        const contrast = Math.abs(getApcaContrast(pair)!);
        expect(meetsApcaContrast({ ...pair, threshold: contrast })).toBe(true);
        expect(
            meetsApcaContrast({ ...pair, threshold: contrast + 1e-10 }),
        ).toBe(false);
    });

    it("gives undefined for a see-through background", () => {
        expect(
            meetsApcaContrast({
                foreground: "black",
                background: "rgba(255, 255, 255, 0.5)",
            }),
        ).toBeUndefined();
    });

    it("gives undefined for a string that is not a color", () => {
        expect(
            meetsApcaContrast({ foreground: "nope", background: "white" }),
        ).toBeUndefined();
    });

    it("does not change the argument", () => {
        const options = Object.freeze({
            foreground: Object.freeze({ red: 0, green: 0, blue: 0, alpha: 1 }),
            background: Object.freeze({
                red: 255,
                green: 255,
                blue: 255,
                alpha: 1,
            }),
            usage: "large-text" as const,
        });

        expect(meetsApcaContrast(options)).toBe(true);
    });
});
