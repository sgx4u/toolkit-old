export type GetOrderKeyBetweenArgumentsType = {
    /**
     * Key of the item that will sit just before the new one. Omit it to place
     * the new item at the start of the list. A key this function did not make
     * throws.
     */
    before?: string;
    /**
     * Key of the item that will sit just after the new one. Omit it to place
     * the new item at the end of the list. A key this function did not make
     * throws.
     */
    after?: string;
};
