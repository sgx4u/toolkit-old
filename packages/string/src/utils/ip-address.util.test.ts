import { describe, expect, it } from "vitest";
import { matchesIpv4, matchesIpv6 } from "./ip-address.util.js";

describe("matchesIpv4", () => {
    it("accepts dotted quads and rejects leading zeros", () => {
        expect(matchesIpv4("127.0.0.1")).toBe(true);
        expect(matchesIpv4("0.0.0.0")).toBe(true);
        expect(matchesIpv4("01.2.3.4")).toBe(false);
        expect(matchesIpv4("256.0.0.1")).toBe(false);
        expect(matchesIpv4("1.2.3")).toBe(false);
        expect(matchesIpv4("1.2.3.4.5")).toBe(false);
        expect(matchesIpv4("1.2.3.a")).toBe(false);
        expect(matchesIpv4("1.2.3.")).toBe(false);
        expect(matchesIpv4("1234.0.0.1")).toBe(false);
    });
});

describe("matchesIpv6", () => {
    it("accepts compressed and IPv4-tailed forms", () => {
        expect(matchesIpv6("::1")).toBe(true);
        expect(matchesIpv6("::")).toBe(true);
        expect(matchesIpv6("1::")).toBe(true);
        expect(matchesIpv6("2001:db8::1")).toBe(true);
        expect(matchesIpv6("1:2:3:4:5:6:7:8")).toBe(true);
        expect(matchesIpv6("::ffff:1.2.3.4")).toBe(true);
        expect(matchesIpv6("1::8")).toBe(true);
    });

    it("rejects zones, extra compression and short forms", () => {
        expect(matchesIpv6("")).toBe(false);
        expect(matchesIpv6("gggg::")).toBe(false);
        expect(matchesIpv6("fe80::1%eth0")).toBe(false);
        expect(matchesIpv6("1::2::3")).toBe(false);
        expect(matchesIpv6("1.2.3.4::")).toBe(false);
        expect(matchesIpv6("::1.2.3")).toBe(false);
        expect(matchesIpv6("1:2:3:4:5:6:7")).toBe(false);
        expect(matchesIpv6("1:2:3:4:5:6:7::8")).toBe(false);
        expect(matchesIpv6(":::1")).toBe(false);
        expect(matchesIpv6("12345::")).toBe(false);
        expect(matchesIpv6("::ffff:1.2.3.4:1")).toBe(false);
        expect(matchesIpv6("1:2:3:4:5:6:7:")).toBe(false);
        expect(matchesIpv6("1.2.3.4:1:2:3:4:5:6")).toBe(false);
    });
});
