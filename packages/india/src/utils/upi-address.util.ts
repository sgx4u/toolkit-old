/** Reports whether text has the shape of a UPI ID, `name@handle`. */
export function isUpiAddress(text: string): boolean {
    return /^[A-Za-z0-9._-]{2,256}@[A-Za-z]{2,64}$/.test(text);
}
