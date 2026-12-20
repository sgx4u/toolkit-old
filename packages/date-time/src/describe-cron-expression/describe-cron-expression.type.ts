import type { CronScheduleType } from "../types/cron.type.js";

/** How a cron description writes hours. */
export type DescribeCronExpressionOptionsType = {
    /**
     * `"h12"` writes AM and PM. `"h23"` writes hours from 00 through 23.
     *
     * @defaultValue `"h12"`
     */
    hourCycle?: "h12" | "h23";
};

export type DescribeCronExpressionArgumentsType =
    DescribeCronExpressionOptionsType & {
        /** A cron expression or a parsed schedule. */
        schedule: string | CronScheduleType;
    };
