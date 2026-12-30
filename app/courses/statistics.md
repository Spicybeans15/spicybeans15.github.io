title: Statistics
group: Math
level: High school
blurb: Make sense of data, chance and the claims people build on them.

# Describing data
> Turning a pile of numbers into a picture.
## Center | choose between mean and median
The mean is the sum of the values divided by how many there are. The median is the middle value when they are in order, or the average of the two middle ones. The mode is the most common value.

Outliers pull the mean but barely move the median. Five people earn 30, 32, 35, 38 and 40 thousand dollars. The mean and median are both 35 thousand. If the last person instead earns 400 thousand, the mean jumps to 107 thousand while the median stays at 35. This is why typical incomes and house prices are usually reported as medians.
## Spread | interpret standard deviation and IQR
Two classes can share an average of 75 and be very different: one may have every score near 75, and the other a mix of 50s and 100s. Spread describes this.

The range is the largest value minus the smallest. The interquartile range, IQR, is the width of the middle half of the data, $Q_3 - Q_1$, and it resists outliers. Standard deviation is roughly the typical distance of values from the mean. It is never negative, and it is zero only when all values are equal. A common rule flags values more than 1.5 IQRs beyond the quartiles as possible outliers.
## Pictures of data | read a distribution's shape
Different graphs answer different questions. A histogram groups numbers into intervals and shows the shape of the data. A box plot shows the median, quartiles and extremes, and is good for comparing groups. Bar charts are for categories.

Describe a distribution by its shape, center, spread and unusual values. It is skewed right if it has a long tail toward high values, as incomes do. Then the mean is usually above the median. Always read the axes. A bar chart whose vertical axis starts at 95 instead of 0 can make a tiny difference look huge.

# Relationships
> How two measurements go together.
## Scatter plots and correlation | interpret a correlation coefficient
A scatter plot shows pairs of measurements as points. Look for direction, form and strength. The correlation coefficient $r$ measures how closely the points follow a straight line. It runs from $-1$ to $1$. Values near either end mean a strong linear relationship, and near 0 a weak one.

The sign gives direction, not strength: $r = -0.9$ is stronger than $r = 0.5$. Correlation only describes straight-line patterns, so a perfect U shape can have $r$ near 0. Always look at the plot, because one outlier can change $r$ a lot.
## Lines of best fit | make a prediction and find a residual
A regression line summarizes a linear pattern: $\hat{y} = a + bx$. The slope $b$ is the predicted change in $y$ for each increase of 1 in $x$. Suppose predicted score $= 50 + 6 \times$ hours studied. Each extra hour goes with 6 more predicted points, and 5 hours predicts 80.

A residual is the actual value minus the predicted one. A student who studied 5 hours and scored 84 has a residual of 4. The least-squares line makes the sum of squared residuals as small as possible. Avoid extrapolating. At 20 hours this line predicts 170, which is impossible on a 100-point test.
## Correlation is not causation | spot a confounding variable
Ice cream sales and drownings rise together. Ice cream does not cause drowning. Hot weather leads to more of both. A hidden factor like this is called a confounding variable.

When A and B are correlated, A may cause B, B may cause A, something else may cause both, or it may be chance. A well-designed experiment is the most reliable way to show cause. Researchers assign people to groups at random, which tends to balance the hidden factors. If the groups then differ by more than chance would explain, the treatment is a likely cause.

# Probability
> Measuring chance.
## Basic probability | combine probabilities correctly
Probability runs from 0 (impossible) to 1 (certain). When outcomes are equally likely, it is the number of favorable outcomes divided by the total. The chance of rolling a 5 or 6 on a fair die is $\frac{2}{6} = \frac{1}{3}$.

The probability that something does not happen is 1 minus the probability that it does. This makes "at least one" questions easy. For at least one head in three fair flips, subtract the chance of no heads: $1 - \left(\frac{1}{2}\right)^3 = \frac{7}{8}$. For A or B, add the probabilities and subtract the overlap, so that it is not counted twice.
## Independence and conditions | calculate a conditional probability
Events are independent if one does not change the probability of the other. Then you multiply: two heads in a row has probability $\frac{1}{2} \times \frac{1}{2} = \frac{1}{4}$. A fair coin has no memory. After five heads, the next flip is still 50-50. Believing otherwise is the gambler's fallacy.

Conditional probability, $P(A \mid B)$, is the chance of A given that B happened. Draw two cards without replacement. The first is an ace with probability $\frac{4}{52}$. If it was, the second is an ace with probability $\frac{3}{51}$. Order matters: most professional basketball players are tall, but most tall people are not professional players.
## The normal distribution | use the 68-95-99.7 rule
Many measurements, such as heights within one sex, are close to a normal distribution, a symmetric bell curve. About 68 percent of values lie within 1 standard deviation of the mean, 95 percent within 2, and 99.7 percent within 3.

A z-score tells how many standard deviations a value is from the mean: $z = \frac{x - \mu}{\sigma}$. If test scores have mean 500 and standard deviation 100, a score of 700 has $z = 2$. About 2.5 percent of scores are higher. Z-scores let you compare results from different scales. Not all data are normal, so check the shape first.

# Drawing conclusions
> From a sample to the wider world.
## Good samples | recognize sampling bias
A population is the whole group you care about, and a sample is the part you measure. A random sample gives everyone a known chance of being chosen, which protects against bias.

Bias is a systematic error, and a bigger sample does not fix it. In 1936 the Literary Digest magazine received over two million replies and still predicted the wrong winner of the US presidential election. Its mailing lists favored wealthier people, and only some of those asked replied. Online polls have a similar problem, since people choose themselves. The wording of a question can create bias as well.
## Margin of error | interpret a confidence interval
Different random samples give slightly different results. The margin of error describes this natural variation. If a poll finds 52 percent support with a margin of 3 points, a reasonable range is 49 to 55 percent. This is called a confidence interval.

With 95 percent confidence, the method captures the true value in about 95 of 100 such samples. Larger samples give smaller margins, but slowly: to cut the margin in half, you need about four times the sample. The margin covers only random variation. It says nothing about bias from bad questions or missing groups.
## Testing a claim | explain what a p-value means
A significance test asks whether a result would be surprising if nothing special were going on. That starting assumption is the null hypothesis. Say you suspect a coin is unfair and get 60 heads in 100 flips.

The p-value is the probability of a result at least this extreme if the null hypothesis is true. For this coin it is a little under 6 percent. Researchers often call results below 5 percent statistically significant, but that line is a convention. A p-value is not the probability that the null hypothesis is true. Significant also does not mean important: a tiny effect can be significant in a huge sample.
