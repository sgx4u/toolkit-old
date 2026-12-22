import { describe, expect, it } from "vitest";
import { parseCin } from "./parse-cin.js";

describe("parseCin", () => {
    it("reads the parts", () => {
        expect(parseCin(" l17110mh1973plc019786 ")).toEqual({
            cin: "L17110MH1973PLC019786",
            isListed: true,
            industryCode: "17110",
            stateCode: "MH",
            stateName: "Maharashtra",
            incorporationYear: 1973,
            companyType: "PLC",
            registrationNumber: "019786",
        });
    });

    it.each([
        ["L27106CT1999PLC013756", "Chhattisgarh", "PLC"],
        ["L27203OR1981GOI000920", "Odisha", "GOI"],
        ["U72900UR2020FTC010765", "Uttarakhand", "FTC"],
        ["U45201TZ1964PTC000524", "Tamil Nadu", "PTC"],
        [
            "U65100DN2022PLN005712",
            "Dadra and Nagar Haveli and Daman and Diu",
            "PLN",
        ],
    ])("reads %j", (text, stateName, companyType) => {
        expect(parseCin(text)).toMatchObject({
            isListed: text.startsWith("L"),
            stateName,
            companyType,
        });
    });

    it.each([
        "",
        "X17110MH1973PLC019786",
        "L17110XX1973PLC019786",
        "L17110MH1973XYZ019786",
        "L17110MH0973PLC019786",
        "L17110MH1973PLC01978",
        "L17110MH1973PLC0197860",
        "AAB-6661",
    ])("rejects %j", (text) => {
        expect(parseCin(text)).toBeUndefined();
    });
});
