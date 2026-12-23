import type { NumberSelectorType } from "../types/number-selector.type.js";

export type GetWeightedMeanArgumentsType<Item> = [Item] extends [number]
    ? {
          /** The numbers to average. */
          array: readonly number[];
          /**
           * A function of the item, its index and the array that reads the
           * weight of an item. Each weight is a finite number of at least 0.
           */
          weight: NumberSelectorType<number>;
          /**
           * A function that reads the value of an item. When omitted, the item
           * itself is the value.
           */
          value?: NumberSelectorType<number>;
      }
    : {
          /** Items that `value` and `weight` read one number from. */
          array: readonly Item[];
          /**
           * The key of a number property, or a function of the item, its index
           * and the array, that reads the weight of an item. Each weight is a
           * finite number of at least 0.
           */
          weight: NumberSelectorType<Item>;
          /**
           * Key of a number property, or a function that reads the value of an
           * item.
           */
          value: NumberSelectorType<Item>;
      };
