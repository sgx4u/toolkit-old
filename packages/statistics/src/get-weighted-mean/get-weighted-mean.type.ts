import type { IterateeType } from "../types/iteratee.type.js";

export type GetWeightedMeanArgumentsType<Item> = [Item] extends [number]
    ? {
          /** The numbers to average. */
          array: readonly number[];
          /**
           * A property key, or a function of the item, its index and the array,
           * that reads the weight of an item. Each weight is a finite number of
           * at least 0.
           */
          weight: IterateeType<number, number>;
          /**
           * A property key or function that reads the value of an item. When
           * omitted, the item itself is the value.
           */
          value?: IterateeType<number, number>;
      }
    : {
          /** Items that `value` and `weight` read one number from. */
          array: readonly Item[];
          /**
           * A property key, or a function of the item, its index and the array,
           * that reads the weight of an item. Each weight is a finite number of
           * at least 0.
           */
          weight: IterateeType<Item, number>;
          /** A property key or function that reads the value of an item. */
          value: IterateeType<Item, number>;
      };
