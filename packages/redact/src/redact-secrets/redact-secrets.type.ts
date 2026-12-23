/** The kind of secret that was replaced. */
export type SecretKindType =
    | "github"
    | "gitlab"
    | "aws"
    | "stripe"
    | "openai"
    | "anthropic"
    | "slack"
    | "slackWebhook"
    | "google"
    | "npm"
    | "pypi"
    | "sendgrid"
    | "twilio"
    | "shopify"
    | "discord"
    | "jwt"
    | "privateKey"
    | "huggingface"
    | "groq"
    | "xai"
    | "openrouter"
    | "digitalocean"
    | "supabase"
    | "linear"
    | "notion"
    | "databricks"
    | "resend"
    | "telegram"
    | "authorization"
    | "urlPassword";

/** Writes the replacement for one matched secret. */
export type SecretReplacementType = (
    kind: SecretKindType,
    matched: string,
) => string;

export type RedactSecretsArgumentsType = {
    /** The text to scan. */
    text: string;
    /**
     * The text written in place of each secret, or a function given the
     * kind and the matched text.
     *
     * @defaultValue `"[REDACTED]"`
     */
    replacement?: string | SecretReplacementType;
};
