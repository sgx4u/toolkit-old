import { describe, expect, it } from "vitest";
import { createFacts } from "../../../test/create-facts.js";
import { deriveRoutes } from "./derive-routes.js";

describe("deriveRoutes", () => {
    it("lists each method and path once, with every handler", () => {
        const http = { method: "GET", path: "/links" };
        const facts = [
            createFacts("src/a.ts", { plain: {}, "A.list": { http } }),
            createFacts("src/b.ts", {
                GET: { http },
                POST: { http: { method: "POST", path: "/links" } },
            }),
        ];

        expect(deriveRoutes(facts)).toEqual([
            {
                id: "route:GET /links",
                http,
                file: "src/a.ts",
                handlers: ["src/a.ts#A.list", "src/b.ts#GET"],
            },
            {
                id: "route:POST /links",
                http: { method: "POST", path: "/links" },
                file: "src/b.ts",
                handlers: ["src/b.ts#POST"],
            },
        ]);
    });
});
