# Function reference

Every function `@sgx4u/statistics-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                            | What it does                                                                         |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [`binItems`](./src/bin-items/bin-items.ts)                                          | Builds a histogram of the numbers in an array.                                       |
| [`downsampleSeries`](./src/downsample-series/downsample-series.ts)                  | Keeps `count` points of a series that still draw its shape, for a chart.             |
| [`findOutliers`](./src/find-outliers/find-outliers.ts)                              | Returns the items whose value is an outlier, in input order.                         |
| [`getCorrelation`](./src/get-correlation/get-correlation.ts)                        | Returns the Pearson or Spearman correlation of two values per item.                  |
| [`getGeometricMean`](./src/get-geometric-mean/get-geometric-mean.ts)                | Returns the geometric mean of the numbers in an array.                               |
| [`getHarmonicMean`](./src/get-harmonic-mean/get-harmonic-mean.ts)                   | Returns the harmonic mean of the numbers in an array.                                |
| [`getLinearRegression`](./src/get-linear-regression/get-linear-regression.ts)       | Returns the least-squares line of `y` on `x`.                                        |
| [`getMean`](./src/get-mean/get-mean.ts)                                             | Returns the arithmetic mean of the numbers in an array.                              |
| [`getMedian`](./src/get-median/get-median.ts)                                       | Returns the median of the numbers in an array.                                       |
| [`getMode`](./src/get-mode/get-mode.ts)                                             | Returns the most frequent items, in first-seen order.                                |
| [`getPercentile`](./src/get-percentile/get-percentile.ts)                           | Returns a percentile of the numbers in an array.                                     |
| [`getPercentileRank`](./src/get-percentile-rank/get-percentile-rank.ts)             | Returns the percentile, from 0 through 100, at which a number stands in an array.    |
| [`getProduct`](./src/get-product/get-product.ts)                                    | Multiplies the numbers in an array.                                                  |
| [`getProportionInterval`](./src/get-proportion-interval/get-proportion-interval.ts) | Returns the Wilson score interval of a proportion, such as 8 successes in 10 trials. |
| [`getQuartiles`](./src/get-quartiles/get-quartiles.ts)                              | Returns the quartiles of the numbers in an array and their interquartile range.      |
| [`getRunningTotals`](./src/get-running-totals/get-running-totals.ts)                | Returns the running total after each number in an array.                             |
| [`getStandardDeviation`](./src/get-standard-deviation/get-standard-deviation.ts)    | Returns the standard deviation of the numbers in an array.                           |
| [`getSum`](./src/get-sum/get-sum.ts)                                                | Adds up the numbers in an array.                                                     |
| [`getVariance`](./src/get-variance/get-variance.ts)                                 | Returns the variance of the numbers in an array.                                     |
| [`getWeightedMean`](./src/get-weighted-mean/get-weighted-mean.ts)                   | Returns the weighted mean of the values in an array.                                 |
| [`getZScore`](./src/get-z-score/get-z-score.ts)                                     | Returns how many standard deviations a number lies from the mean of an array.        |
| [`normalizeValues`](./src/normalize-values/normalize-values.ts)                     | Returns the numbers of an array scaled to a common range, in input order.            |
