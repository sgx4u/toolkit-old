/** Arguments of {@link parseReadableCode}. */
export type ParseReadableCodeArgumentsType = {
    /** What the person typed. */
    text: string;
    /**
     * Characters the code has, from 1 to 128, hyphens not counted.
     *
     * @defaultValue 8
     */
    length?: number;
    /**
     * Whether the last character is a check character.
     *
     * @defaultValue false
     */
    hasCheckCharacter?: boolean;
};
