title: Statistics Honors
base: statistics
group: Math
level: High school honors
blurb: Everything in Statistics, with random variables, sampling distributions, chi-square tests and error analysis.

# Going further with inference
> Using chance to judge evidence.
## Random variables and expected value | find the expected value and spread of a random variable
A random variable assigns a number to each outcome of a chance process. Its expected value is the long-run average: multiply each value by its probability and add. Suppose a game pays 10 dollars with probability 0.1 and nothing otherwise. The expected payout is $10(0.1) + 0(0.9) = 1$ dollar, so paying 2 dollars to play loses 1 dollar a game on average.

The variance is the expected squared distance from the mean: $(10 - 1)^2(0.1) + (0 - 1)^2(0.9) = 9$, so the standard deviation is 3 dollars. Expected values always add. Variances add only when the variables are independent.
## The binomial distribution | find the chance of a number of successes
Use the binomial distribution when there is a fixed number of independent trials, each trial succeeds or fails, and the chance of success stays the same. The probability of exactly $k$ successes in $n$ trials is $\binom nk p^k(1 - p)^{n-k}$.

Guessing on 5 questions with 4 choices each, the chance of exactly 2 right is $\binom52(0.25)^2(0.75)^3 \approx 0.264$. The mean number of successes is $np = 1.25$, and the standard deviation is $\sqrt{np(1-p)} \approx 0.97$.
## Sampling distributions and the central limit theorem | describe how sample means vary
Take many random samples of the same size and record each mean. Those means form a sampling distribution. Its center is the population mean $\mu$, and its standard deviation is $\frac{\sigma}{\sqrt n}$. Quadrupling the sample size cuts that spread in half.

The central limit theorem says that for large samples the distribution of the sample mean is approximately normal, even if the population is not. A common guideline is $n \ge 30$, with more needed when the population is very skewed. The theorem is about means, not single values: a big sample does not make the data themselves normal.
## Errors and power | tell two kinds of mistakes apart
A hypothesis test can go wrong in two ways. A Type I error rejects a null hypothesis that is true, like convicting an innocent person. Its probability is the significance level, $\alpha$. A Type II error fails to reject a null hypothesis that is false, like freeing a guilty one.

Power is the chance of detecting a real effect, and equals 1 minus the chance of a Type II error. A larger sample raises power. So does a larger true effect. Raising $\alpha$ also raises power, but allows more false alarms. Statistically significant does not mean important: with a huge sample, a tiny difference can be significant.
## Chi-square tests | test whether counts fit a claim
Chi-square tests compare the counts you observed with the counts you would expect. The statistic is $\chi^2 = \sum\frac{(O - E)^2}{E}$. Roll a die 60 times and get 8, 12, 9, 11, 6 and 14. A fair die would give about 10 of each. Then $\chi^2 = \frac{4 + 4 + 1 + 1 + 16 + 16}{10} = 4.2$.

With 6 categories there are 5 degrees of freedom, and at the 5% level the cutoff is about 11.07. Since 4.2 is smaller, the data do not give convincing evidence that the die is unfair. For a two-way table, the expected count is row total times column total divided by the grand total. Expected counts should generally be at least 5.
## Inference for regression | decide whether a slope is more than chance
A regression line from a sample has a slope $b$ that estimates the true slope $\beta$. Another sample would give a different slope. The standard error, $SE_b$, measures how much it tends to vary.

To test whether there is any linear relationship, take $\beta = 0$ as the null hypothesis and compute $t = \frac{b}{SE_b}$ with $n - 2$ degrees of freedom. If $b = 2.4$ and $SE_b = 0.8$, then $t = 3$, which is strong evidence with a reasonable sample size. First check the residual plot. It should show no curve and a similar spread throughout. Even a strong relationship in observed data does not prove cause.
