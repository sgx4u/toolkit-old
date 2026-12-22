import { toConfusableSkeleton } from "../to-confusable-skeleton/to-confusable-skeleton.js";
import type { AreConfusableArgumentsType } from "./are-confusable.type.js";

/**
 * Tells whether two texts look alike, such as a name and its spoof.
 *
 * It is `true` when both have the same {@link toConfusableSkeleton}, which
 * includes two equal texts. Case matters: lower the case of both first to
 * ignore it.
 *
 * @example
 * areConfusable({ first: "paypal", second: "p\u0430ypal" }); // true
 * areConfusable({ first: "paypal", second: "paypa1" }); // true
 * areConfusable({ first: "paypal", second: "PayPal" }); // false
 * @see {@link toConfusableSkeleton}
 */
export function areConfusable({
    first,
    second,
}: AreConfusableArgumentsType): boolean {
    return toConfusableSkeleton(first) === toConfusableSkeleton(second);
}
