import type { QrCodeErrorCorrectionType } from "../create-qr-code/create-qr-code.type.js";

/** Arguments of `formatQrCodeSvg`. */
export type FormatQrCodeSvgArgsType = {
    /** The text the code holds. */
    text: string;
    /**
     * A higher level survives more damage and holds less text.
     *
     * @defaultValue `"medium"`
     */
    errorCorrection?: QrCodeErrorCorrectionType;
    /**
     * Light modules around the code, a whole number of 0 or more. Scanners
     * expect 4, so lower it only when the page around the code is light.
     *
     * @defaultValue `4`
     */
    margin?: number;
    /**
     * The color of the dark modules, as any CSS color. Keep it much darker
     * than the background.
     *
     * @defaultValue `"#000000"`
     */
    color?: string;
    /**
     * The color behind the code, as any CSS color; `"transparent"` draws
     * none.
     *
     * @defaultValue `"#ffffff"`
     */
    backgroundColor?: string;
    /** The name screen readers give the picture. Empty text adds none. */
    title?: string;
};
