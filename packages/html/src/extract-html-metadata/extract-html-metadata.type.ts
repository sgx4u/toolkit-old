export type ExtractHtmlMetadataArgumentsType = {
    /** The HTML of the page. */
    html: string;

    /**
     * The address of the page, to resolve its relative addresses against.
     *
     * @defaultValue relative addresses stay as written
     */
    baseUrl?: string;
};

/** What a page says about itself. A field the page does not give is left out. */
export type HtmlMetadataType = {
    /** `og:title`, `twitter:title` or `<title>`. */
    title?: string;

    /** `og:description`, `twitter:description` or the `description` meta. */
    description?: string;

    /** The address of the preview picture, from Open Graph or Twitter. */
    image?: string;

    /** `og:site_name` or `application-name`. */
    siteName?: string;

    /** `og:url` or the `canonical` link. */
    canonicalUrl?: string;

    /** The address of the `icon` link, or else of `apple-touch-icon`. */
    icon?: string;

    /** The `lang` of `<html>`, or else `og:locale` with `-`. */
    language?: string;

    /** `og:type`, such as `"article"`. */
    type?: string;
};
