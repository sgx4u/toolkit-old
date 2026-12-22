import { describe, expect, it } from "vitest";
import { extractEmailReply } from "./extract-email-reply.js";

const reply = "Hi Sam,\n\nFriday works for me.\n\nThanks,\nJane";

describe("extractEmailReply", () => {
    it.each([
        "On Fri, 1 May 2026 at 10:00, Sam Lee <sam@x.com> wrote:",
        "On May 1, 2026, at 10:00 AM, Sam Lee <sam@x.com> wrote:",
        "On Fri, 1 May 2026 at 10:00, Sam Lee <\nsam@x.com> wrote:",
        "On Fri, 1 May 2026 at 10:00, Sam Lee <sam@x.com>\nwrote:",
        "Am Fr., 1. Mai 2026 um 10:00 Uhr schrieb Sam Lee <sam@x.com>:",
        "Am 01.05.2026 um 10:00 schrieb Sam Lee <\nsam@x.com>:",
        "Le ven. 1 mai 2026 à 10:00, Sam Lee <sam@x.com> a écrit\u00A0:",
        "El vie, 1 may 2026 a las 10:00, Sam Lee (<sam@x.com>) escribió:",
        "Il giorno ven 1 mag 2026 alle ore 10:00 Sam Lee <sam@x.com> ha scritto:",
        "Em sex., 1 de mai. de 2026 às 10:00, Sam Lee <sam@x.com> escreveu:",
        "Op vr 1 mei 2026 om 10:00 schreef Sam Lee <sam@x.com>:",
        "Op 1 mei 2026, om 10:00 heeft Sam Lee <sam@x.com> het volgende geschreven:",
    ])("removes the quoted mail below %j", (attribution) => {
        const marked = `${reply}\n\n${attribution}\n> Friday?\n>\n> Sam`;
        const unmarked = `${reply}\n\n${attribution}\n\nFriday?\n\nSam`;

        expect(extractEmailReply(marked)).toBe(reply);
        expect(extractEmailReply(unmarked)).toBe(reply);
    });

    it.each([
        [
            "an Outlook header block",
            "________________________________\nFrom: Sam Lee <sam@x.com>\nSent: Friday, May 1, 2026 10:00 AM\nTo: Jane\nSubject: Friday\n\nFriday?",
        ],
        [
            "a bold header block",
            "*From:* Sam\n*Sent:* Friday\n*To:* Jane\n*Subject:* Friday\n\nFriday?",
        ],
        [
            "a German header block",
            "Von: Sam\nGesendet: Freitag\nAn: Jane\nBetreff: Freitag\n\nFreitag?",
        ],
        [
            "a French header block",
            "De : Sam\nEnvoyé : vendredi\nÀ : Jane\nObjet : Vendredi",
        ],
        [
            "a Spanish header block",
            "De: Sam\nEnviado el: viernes\nPara: Jane\nAsunto: Viernes",
        ],
        [
            "an Italian header block",
            "Da: Sam\nInviato: venerdì\nA: Jane\nOggetto: Venerdì",
        ],
        [
            "a Portuguese header block",
            "De: Sam\nEnviada em: sexta\nPara: Jane\nAssunto: Sexta",
        ],
        [
            "a Dutch header block",
            "Van: Sam\nVerzonden: vrijdag\nAan: Jane\nOnderwerp: Vrijdag",
        ],
        ["an original message line", "-----Original Message-----\nFriday?"],
        [
            "a forwarded message",
            "---------- Forwarded message ---------\nFrom: Sam\nFriday?",
        ],
        [
            "an Apple Mail forwarded message",
            "Begin forwarded message:\n\nFrom: Sam\nSubject: Friday\nDate: 1 May 2026\nTo: Jane\n\nFriday?",
        ],
        ["a signature", "-- \nJane Doe\nAcme Inc."],
        ["a signature without its space", "--\nJane Doe"],
        ["an iPhone line", "Sent from my iPhone"],
        ["a Samsung line", "Sent from my Samsung Galaxy smartphone."],
        ["an Outlook app line", "Get Outlook for iOS<https://aka.ms/o0ukef>"],
        ["a German phone line", "Von meinem iPhone gesendet"],
        ["a French phone line", "Envoyé de mon iPhone"],
        ["a Spanish phone line", "Enviado desde mi iPhone"],
        ["an Italian phone line", "Inviato da iPhone"],
        ["a Portuguese phone line", "Enviado do meu iPhone"],
        ["a Dutch phone line", "Verstuurd vanaf mijn iPhone"],
    ])("removes %s", (_, rest) => {
        expect(extractEmailReply(`${reply}\n\n${rest}`)).toBe(reply);
    });

    it("keeps replies written between quoted lines", () => {
        const mail = [
            "On 1 May 2026, Sam wrote:",
            "",
            "See my answers below.",
            "",
            "> Does Friday work?",
            "",
            "Yes.",
            "",
            "> And where?",
            ">> The usual?",
            "",
            "The usual.",
            "-- ",
            "Jane",
        ].join("\r\n");

        expect(extractEmailReply(mail)).toBe(
            "See my answers below.\n\nYes.\n\nThe usual.",
        );
    });

    it("looks for quote marks only below the attribution line", () => {
        const mail =
            "> Q?\nYes.\n\nOn 1 May 2026, Sam wrote:\n\nOld text without marks.";

        expect(extractEmailReply(mail)).toBe("Yes.");
    });

    it("reads a whole Gmail reply from a phone", () => {
        const mail =
            "Yes please.\r\n\r\nSent from my iPhone\r\n\r\n> On 1 May 2026, at 10:00, Sam wrote:\r\n> \r\n> Friday?\r\n";

        expect(extractEmailReply(mail)).toBe("Yes please.");
    });

    it.each([
        "",
        "Just a plain message.\r\nWith two lines.\r\n",
        "On the phone he wrote:\nnothing.",
        "On 3 points I agree with what you wrote.",
        "From: now on we meet on Fridays.\nSee you.",
        "Totals\n__________\n42",
        "Please book:\nFrom: Berlin\nDate: 5 May\nTo: Paris\n\nThanks",
        "Begin forwarded message:\nthat is what the button says.",
        "Sent from my phone line to yours, the file is attached.\nBye",
        "> only a quote",
        "-- \nonly a signature",
        "On 1 May 2026, Sam wrote:\n\nFriday?",
        "-----Original Message-----\nFriday?",
    ])("gives back %j unchanged", (mail) => {
        expect(extractEmailReply(mail)).toBe(mail);
    });
});
