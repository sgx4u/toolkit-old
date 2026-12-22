/**
 * Which ISO 3166-1 form `isCountryCode` accepts.
 *
 * `"either"` allows alpha-2 and alpha-3.
 */
export type CountryCodeFormatType = "alpha-2" | "alpha-3" | "either";
export type IsCountryCodeArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * Which form to accept.
     *
     * @defaultValue `"either"`
     */
    format?: CountryCodeFormatType;
};
