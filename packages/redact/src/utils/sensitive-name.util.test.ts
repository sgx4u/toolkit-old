import { describe, expect, it } from "vitest";
import { isSensitiveName, normalizeName } from "./sensitive-name.util.js";

describe("isSensitiveName", () => {
    it("knows secret names in any spelling", () => {
        for (const name of [
            "password",
            "X-API-Key",
            "client_secret",
            "refreshToken",
            "Set-Cookie",
            "user[password]",
            "token[]",
            "password[0]",
            "user[password][1]",
            "passphrase",
            "ssh_passphrase",
            "passcode",
            "passwordHash",
            "password2",
            "password_confirmation",
            "PIN",
            "cvv",
            "cvc",
            "DB_PASS",
            "dbPass",
            "encryptionKey",
            "signing_key",
            "secret_key_base",
            "Ocp-Apim-Subscription-Key",
            "confirmPass",
            "otpCode",
        ]) {
            expect(isSensitiveName(name)).toBe(true);
        }
        for (const name of [
            "tokenCount",
            "code",
            "key",
            "passenger",
            "shipping",
            "bypass",
            "compass",
            "primaryKey",
            "pinned",
            "items[0]",
            "",
        ]) {
            expect(isSensitiveName(name)).toBe(false);
        }
        expect(isSensitiveName("Lic-ence", new Set(["licence"]))).toBe(true);
        expect(normalizeName("%zz")).toBe("%zz");
    });
    it.each([
        "SMTP_PASS",
        "MYSQL_PWD",
        "REDIS_PASS",
        "userPass",
        "SMTPPass",
        "user[smtp_pass]",
        "passwordConfirm",
        "X-Auth-Key",
        "auth key",
        "AccountKey",
        "account_key",
    ])("counts %s as secret", (name) => {
        expect(isSensitiveName(name)).toBe(true);
    });

    it.each(["bypass", "compass", "BYPASS", "pass_rate", "passed"])(
        "leaves %s visible",
        (name) => {
            expect(isSensitiveName(name)).toBe(false);
        },
    );
});
