/* Offer Ready: Data science essentials. Statistics, experiments, and machine learning for data science and data engineering interviews.
   Python examples were run with Python 3.11 + numpy/pandas/torch; outputs are pasted as comments. SciPy and scikit-learn snippets are marked where they were not run. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  OR.cs.push({
    id: 'data-science', order: 24, title: 'Data science essentials', tag: 'Data science', minutes: 150,
    blurb: 'Descriptive statistics, probability and Bayes, distributions, sampling and confidence intervals, hypothesis tests, A/B testing end to end, causation and Simpson\'s paradox, regression, the ML workflow and leakage, bias-variance, core models, metrics for imbalanced data, feature engineering, a scikit-learn pipeline, PyTorch basics, and product analytics case questions.',
    sections: [
      {
        id: 'descriptive',
        title: 'Descriptive statistics: center, spread, shape',
        caption: 'In this lesson’s salary example, one extreme value moves the mean much more than the median.',
        diagram: {
          title: 'Why median and mean can tell different stories',
          nodes: [
            { id: 'sample', label: '10 salaries; one at 250k', kind: 'client', detail: { why: 'The sample is right-skewed because one value is much larger than the rest.' } },
            { id: 'mean', label: 'Mean: 80.6k', kind: 'service', detail: { why: 'The mean uses every value, so the 250k salary pulls it upward.' } },
            { id: 'median', label: 'Median: 62k', kind: 'service', detail: { why: 'The median is based on rank and is less affected by one extreme value.' } }
          ],
          edges: [
            { from: 'sample', to: 'mean', label: 'average' },
            { from: 'sample', to: 'median', label: 'middle value' }
          ]
        },
        body: `
**Descriptive statistics** summarize a pile of numbers with a few values, so you can talk about the data before modelling it. ([Summary statistics](https://en.wikipedia.org/wiki/Summary_statistics).) Every analytics interview assumes you can pick the right summary and explain why.

**Center** (a "typical" value):

- The **mean** is the sum divided by the count. It uses every value, so one extreme value (an **outlier**) drags it.
- The **[median](https://en.wikipedia.org/wiki/Median)** is the middle value after sorting (the average of the two middle values for an even count). Outliers barely move it.
- The **mode** is the most frequent value. Useful for categories ("most common plan").

**Spread** (how far values sit from the center):

- **[Variance](https://en.wikipedia.org/wiki/Variance)** is the average squared distance from the mean. The *sample* variance divides by n - 1 instead of n (Bessel's correction), because a sample underestimates spread around its own mean.
- **[Standard deviation](https://en.wikipedia.org/wiki/Standard_deviation)** (std) is the square root of variance, so it is back in the original units.
- **[Percentiles](https://en.wikipedia.org/wiki/Percentile)**: the p-th percentile is the value below which about p% of the data falls. p50 is the median; p25 and p75 are the quartiles; their gap is the **interquartile range (IQR)**, a spread measure that ignores outliers. Latency is reported as p50/p95/p99 because averages hide slow tails.

**Shape**: **[skewness](https://en.wikipedia.org/wiki/Skewness)** measures asymmetry. *Right-skewed* data (income, order value, session length) has a long tail of large values, so mean > median.

\`\`\`py
import statistics as st
salaries = [52, 55, 58, 60, 61, 63, 65, 70, 72, 250]   # thousands; one outlier
print("mean  ", st.mean(salaries))                     # 80.6
print("median", st.median(salaries))                   # 62.0
print("mode  ", st.mode([1, 2, 2, 3, 3, 3]))           # 3
print("var   ", round(st.variance(salaries), 1))       # 3580.9  (sample, n-1)
print("stdev ", round(st.stdev(salaries), 1))          # 59.8
print("p25/p50/p75", st.quantiles(salaries, n=4))      # [57.25, 62.0, 70.5]
\`\`\`

One salary of 250 lifts the mean by almost 20 above the median, and the standard deviation (59.8) is larger than most of the gaps in the data. For skewed data, report the median and percentiles; a log transform often makes such data roughly symmetric before modelling.

**Trade-off:** the mean is mathematically convenient (it adds up: total revenue = mean x count) and is what tests like the t-test compare; the median is robust but does not add up across groups.

**Interview trap:** "average order value went up" can be one whale customer. Always ask for the distribution (median, p90, count) before trusting a mean. Another trap: percentile definitions differ slightly between tools (interpolation methods), so p90 in SQL and in Python may not match exactly on small data.

**Learn more:** [Python statistics module](https://docs.python.org/3/library/statistics.html) · [Skewness](https://en.wikipedia.org/wiki/Skewness)
`
      },
      {
        id: 'probability',
        title: 'Probability, conditional probability and Bayes',
        body: `
**Probability** is a number from 0 to 1 for how likely an event is. Three ideas cover most interview questions.

**[Conditional probability](https://en.wikipedia.org/wiki/Conditional_probability)** is the probability of A *given* that B happened, written P(A | B) = P(A and B) / P(B). You shrink the world to the cases where B is true, then ask how often A is true there.

**[Independence](https://en.wikipedia.org/wiki/Independence_(probability_theory))**: A and B are independent when knowing one tells you nothing about the other, so P(A | B) = P(A), equivalently P(A and B) = P(A) x P(B). Two fair coin flips are independent. "User clicked an ad" and "user bought" usually are not.

**[Bayes' theorem](https://en.wikipedia.org/wiki/Bayes%27_theorem)** flips a conditional around:

P(A | B) = P(B | A) x P(A) / P(B)

P(A) is the **prior** (belief before the evidence), P(B | A) the **likelihood**, P(A | B) the **posterior**. P(B) is usually found with the **[law of total probability](https://en.wikipedia.org/wiki/Law_of_total_probability)**: add up B's probability across every way it can happen.

**Worked example.** A condition affects 1% of people. A test catches 95% of real cases (sensitivity) and wrongly flags 5% of healthy people (false positive rate). You test positive. How likely is it you have the condition?

\`\`\`py
p_d, sens, fpr = 0.01, 0.95, 0.05
p_pos = sens * p_d + fpr * (1 - p_d)          # total probability of a positive
print(f"P(+) = {p_pos:.4f}")                  # 0.0590
print(f"P(D | +) = {sens * p_d / p_pos:.3f}") # 0.161
# Same thing with counts out of 10,000 people
sick, healthy = 100, 9900
tp, fp = 0.95 * sick, 0.05 * healthy          # 95 true positives, 495 false positives
print(round(tp / (tp + fp), 3))               # 0.161
\`\`\`

Only about 16%. Most positives come from the huge healthy group, because 5% of 9,900 (495) beats 95% of 100 (95). Ignoring the prior is called the **[base rate fallacy](https://en.wikipedia.org/wiki/Base_rate_fallacy)**. The "count out of 10,000" method is the safest way to answer this in an interview: it is hard to get wrong and easy for the interviewer to follow.

Where this shows up at work: fraud and anomaly alerts (rare positives, so most alerts are false even with a "95% accurate" model), spam filters (naive Bayes multiplies per-word likelihoods, assuming words are independent given the class), and precision on imbalanced data (see the metrics section).

**Other quick rules:** P(not A) = 1 - P(A); P(A or B) = P(A) + P(B) - P(A and B); "at least one" is easiest as 1 - P(none). Example: 1 - 0.95^20 = 0.64 is the chance of at least one false alarm in 20 independent tests at 5% each.

**Interview trap:** confusing P(positive | disease) with P(disease | positive). They can be wildly different; Bayes and the base rate connect them.

**Learn more:** [Bayes' theorem](https://en.wikipedia.org/wiki/Bayes%27_theorem) · [Base rate fallacy](https://en.wikipedia.org/wiki/Base_rate_fallacy)
`
      },
      {
        id: 'distributions',
        title: 'Distributions and where each appears',
        body: `
A **probability distribution** says which values a random quantity can take and how likely each is. Recognizing the right one lets you compute probabilities quickly and pick the right test.

| Distribution | What it models | Parameters | Typical example |
|---|---|---|---|
| [Normal](https://en.wikipedia.org/wiki/Normal_distribution) | sums/averages of many small effects | mean mu, std sigma | measurement error, sample means (by the CLT) |
| [Binomial](https://en.wikipedia.org/wiki/Binomial_distribution) | count of successes in n independent yes/no trials | n, p | conversions out of n visitors |
| [Poisson](https://en.wikipedia.org/wiki/Poisson_distribution) | count of events in a fixed window at a steady rate | rate lambda | support tickets per hour, errors per minute |
| [Exponential](https://en.wikipedia.org/wiki/Exponential_distribution) | waiting time between Poisson events | rate lambda (mean 1/lambda) | time until the next request |
| [Uniform](https://en.wikipedia.org/wiki/Continuous_uniform_distribution) | every value in [a, b] equally likely | a, b | random number generators, hash buckets |

Key facts:

- **Normal**: symmetric bell curve; about 68% of values fall within 1 std of the mean and about 95% within 2 (precisely 1.96 for 95%). The **z-score** (x - mean) / std says how many standard deviations a value is from the mean.
- **Binomial**: mean n x p, variance n x p x (1 - p). With large n it looks normal, which is why conversion-rate tests use a z-test.
- **Poisson**: mean = variance = lambda. If your counts have variance much bigger than the mean, the data is **overdispersed** and Poisson is the wrong model.
- **Exponential** is **memoryless**: having waited 10 minutes does not change the distribution of the remaining wait.

\`\`\`py
import math
from statistics import NormalDist
z = NormalDist()
print(round(z.cdf(1) - z.cdf(-1), 4), round(z.cdf(2) - z.cdf(-2), 4))   # 0.6827 0.9545
n, p, k = 20, 0.1, 3                       # P(exactly 3 conversions of 20 at p = 0.1)
print(round(math.comb(n, k) * p**k * (1 - p)**(n - k), 4))            # 0.1901
lam = 4                                    # tickets average 4 per hour
pois = lambda k: math.exp(-lam) * lam**k / math.factorial(k)
print(round(pois(0), 4), round(1 - sum(pois(i) for i in range(8)), 4))  # 0.0183 0.0511
print(round(math.exp(-lam * 0.5), 4))      # P(no ticket for 30 min) = 0.1353
\`\`\`

Reading the output: an hour with 8 or more tickets happens about 5% of the time even when nothing is wrong, so a naive "alert at 8" rule fires roughly once a day. That is the kind of reasoning interviewers want for alert thresholds.

**Heavy tails.** Many business quantities (revenue per user, file sizes, latency) are heavy-tailed: rare values are huge. Means converge slowly there, and you need bigger samples or robust summaries (median, trimmed mean, log scale).

**Interview trap:** assuming everything is normal. Counts are binomial or Poisson, durations are skewed, and revenue is heavy-tailed. What *is* often normal is the **sampling distribution of an average**, which is the next section.

**Learn more:** [Normal distribution](https://en.wikipedia.org/wiki/Normal_distribution) · [Poisson distribution](https://en.wikipedia.org/wiki/Poisson_distribution) · [scipy.stats](https://docs.scipy.org/doc/scipy/reference/stats.html)
`
      },
      {
        id: 'sampling-clt',
        title: 'Sampling, the CLT, standard error and confidence intervals',
        body: `
You almost never see a whole **population** (every user, every transaction). You see a **[sample](https://en.wikipedia.org/wiki/Sampling_(statistics))** and estimate from it. The questions are: how wrong might the estimate be, and does the sample represent the population?

**Sampling bias** happens when the sample is not representative: surveying only active users, analysing only customers who did not churn (**survivorship bias**), or a logging bug that drops mobile events. No formula fixes bias; more data from a biased process is just more biased data.

The **[central limit theorem (CLT)](https://en.wikipedia.org/wiki/Central_limit_theorem)**: if you take many independent samples of size n and compute each sample's mean, those means are approximately normally distributed around the true mean, *even when the underlying data is not normal*, as long as n is large enough and the variance is finite. The spread of those means is the **[standard error](https://en.wikipedia.org/wiki/Standard_error)** (SE) = sigma / sqrt(n).

\`\`\`py
import random, statistics as st
from statistics import NormalDist
random.seed(1)
def sample_mean(n):                        # population: exponential, mean 10, very skewed
    return st.mean(random.expovariate(1 / 10) for _ in range(n))
means = [sample_mean(50) for _ in range(5_000)]
print(round(st.mean(means), 2))            # 10.01
print(round(st.stdev(means), 2), round(10 / 50**0.5, 2))   # 1.44 vs theory 1.41
one = [random.expovariate(1 / 10) for _ in range(50)]
m, se = st.mean(one), st.stdev(one) / len(one) ** 0.5
zc = NormalDist().inv_cdf(0.975)           # 1.960
print(f"95% CI = ({m - zc*se:.2f}, {m + zc*se:.2f})")   # (7.57, 12.54)
\`\`\`

The simulation matches theory: means of skewed data cluster around 10 with spread close to 10 / sqrt(50).

A **[confidence interval (CI)](https://en.wikipedia.org/wiki/Confidence_interval)** is estimate +/- critical value x SE. For 95% with a large sample, the critical value is 1.96. For small samples with unknown sigma, use the t distribution's critical value (slightly larger). For a proportion p-hat, SE = sqrt(p-hat x (1 - p-hat) / n).

**Correct interpretation:** "If we repeated this sampling procedure many times, about 95% of the intervals built this way would contain the true mean." It is *not* "there is a 95% probability the true mean is in this particular interval" (that is a Bayesian credible-interval statement). Interviewers check this wording.

**The sqrt(n) law** is the most useful fact here: to halve the SE you need four times the data. That drives A/B test durations and sample sizes.

**Bootstrap** (rule-of-thumb alternative when formulas are awkward, for example for a median or a ratio): resample your data with replacement thousands of times, compute the statistic each time, and take the 2.5th and 97.5th percentiles.

**Interview traps:** (1) the CLT is about *means*, not about the raw data becoming normal; (2) it needs independent observations, so 1,000 page views from 10 users are not 1,000 independent samples (the randomization unit matters, see A/B testing); (3) very heavy tails need much larger n than the "n = 30" folk rule suggests.

**Learn more:** [Central limit theorem](https://en.wikipedia.org/wiki/Central_limit_theorem) · [Confidence interval](https://en.wikipedia.org/wiki/Confidence_interval)
`
      },
      {
        id: 'hypothesis-testing',
        title: 'Hypothesis testing: p-values, errors and power',
        body: `
A **[hypothesis test](https://en.wikipedia.org/wiki/Statistical_hypothesis_test)** asks whether the data is surprising under a default assumption.

- The **null hypothesis (H0)** is the boring default: "the new checkout has the same conversion rate as the old one."
- The **alternative (H1)** is what you suspect: "the rates differ" (two-sided) or "the new one is higher" (one-sided).
- A **test statistic** (z, t, chi-square) measures how far the data is from what H0 predicts, in units of its standard error.
- The **significance level alpha** (often 0.05) is the false-alarm rate you accept, chosen *before* looking.

The **[p-value](https://en.wikipedia.org/wiki/P-value)** is the probability, *assuming H0 is true*, of seeing a result at least as extreme as the one observed. If p < alpha you reject H0.

What a p-value is **not** (the most common interview trap):

- not the probability that H0 is true;
- not the probability the result is due to chance;
- not a measure of effect size or importance. With millions of users, a 0.01% lift can have p < 0.001 and still be worthless.

The American Statistical Association published a [statement on p-values](https://www.amstat.org/asa/files/pdfs/p-valuestatement.pdf) listing these misreadings; it is short and worth reading once.

**[Two kinds of error](https://en.wikipedia.org/wiki/Type_I_and_type_II_errors):**

| | H0 true (no real effect) | H0 false (real effect) |
|---|---|---|
| Reject H0 | **Type I error** (false positive), rate alpha | correct (true positive), rate = power |
| Keep H0 | correct | **Type II error** (false negative), rate beta |

**[Power](https://en.wikipedia.org/wiki/Power_(statistics))** = 1 - beta = the chance of detecting an effect of a given size if it is real. A common target is 80%. Power rises with sample size, effect size and alpha, and falls with noisier data.

The **minimum detectable effect (MDE)** is the smallest effect your test can reliably detect at the chosen alpha and power. Sample size per group for comparing two proportions is approximately (z for alpha/2 + z for power)^2 x (p1(1-p1) + p2(1-p2)) / MDE^2:

\`\`\`py
from statistics import NormalDist
Z = NormalDist()
def n_per_group(p1, mde, alpha=0.05, power=0.8):
    p2 = p1 + mde
    za, zb = Z.inv_cdf(1 - alpha / 2), Z.inv_cdf(power)
    return int((za + zb) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / mde ** 2) + 1
print(n_per_group(0.10, 0.01))   # 14749 per group to detect 10% -> 11%
print(n_per_group(0.10, 0.02))   # 3839 per group for 10% -> 12%
\`\`\`

Halving the effect you want to detect needs about four times the users, the sqrt(n) law again.

"Not significant" means "we could not tell", not "there is no effect". An underpowered test that fails to reject is weak evidence of anything. Report the confidence interval of the difference along with the p-value: it shows both direction and plausible size.

**Learn more:** [p-value](https://en.wikipedia.org/wiki/P-value) · [Power](https://en.wikipedia.org/wiki/Power_(statistics)) · [Sample size determination](https://en.wikipedia.org/wiki/Sample_size_determination)
`
      },
      {
        id: 'common-tests',
        title: 'The t-test, chi-square and multiple comparisons',
        body: `
Pick the test from the *type of data* and the *question*:

| Question | Data | Test |
|---|---|---|
| Do two groups differ in mean? | numeric (load time, revenue) | two-sample [t-test](https://en.wikipedia.org/wiki/Student%27s_t-test), usually [Welch's](https://en.wikipedia.org/wiki/Welch%27s_t-test) |
| Same users before and after? | paired numeric | paired t-test |
| Do two rates differ? | yes/no per unit | two-proportion z-test, or chi-square on a 2x2 table |
| Are two categorical variables related? | counts in a table | [chi-square test](https://en.wikipedia.org/wiki/Chi-squared_test) of independence |
| Do observed counts match expected shares? | counts | chi-square goodness of fit (used for SRM checks) |
| Means of 3+ groups | numeric | ANOVA, then pairwise tests with correction |
| Small or very skewed samples | numeric | Mann-Whitney U (rank-based) or bootstrap |

A **t-test** divides the difference in means by its standard error. **Welch's** version does not assume both groups have equal variance, which makes it the safer default. The **degrees of freedom** (df) set which t distribution to compare against; with large samples t is effectively z.

A **chi-square test** compares observed counts with the counts you would expect if the variables were unrelated: sum of (observed - expected)^2 / expected.

\`\`\`py
import math, statistics as st
from statistics import NormalDist
a = [212, 198, 230, 205, 221, 199, 240, 210, 215, 208]   # page load ms, old
b = [190, 201, 185, 195, 188, 199, 192, 205, 187, 196]   # new
va, vb = st.variance(a) / len(a), st.variance(b) / len(b)
t = (st.mean(a) - st.mean(b)) / math.sqrt(va + vb)
df = (va + vb) ** 2 / (va**2 / (len(a) - 1) + vb**2 / (len(b) - 1))
print(f"t = {t:.2f}, df = {df:.1f}")                      # t = 4.26, df = 13.1
obs = [[200, 1800], [250, 1750]]                          # converted yes/no: A 10%, B 12.5%
rows = [sum(r) for r in obs]; cols = [sum(c) for c in zip(*obs)]; n = sum(rows)
chi2 = sum((obs[i][j] - rows[i]*cols[j]/n) ** 2 / (rows[i]*cols[j]/n) for i in range(2) for j in range(2))
p = 2 * (1 - NormalDist().cdf(math.sqrt(chi2)))           # exact for 1 degree of freedom
print(f"chi2 = {chi2:.2f}, p = {p:.4f}")                  # chi2 = 6.26, p = 0.0124
\`\`\`

In real work you call SciPy (shown, not run in the environment used to write this page): \`scipy.stats.ttest_ind(a, b, equal_var=False)\` and \`scipy.stats.chi2_contingency(obs, correction=False)\`.

**[Multiple comparisons](https://en.wikipedia.org/wiki/Multiple_comparisons_problem).** Each test at alpha = 0.05 has a 5% false-alarm chance. Run 20 independent tests on noise and the chance of at least one "significant" result is 1 - 0.95^20 = 64%. Testing many metrics, segments ("it worked for Android users in Ohio!") or variants inflates false positives. This is also called p-hacking or [data dredging](https://en.wikipedia.org/wiki/Data_dredging). Fixes:

- **[Bonferroni](https://en.wikipedia.org/wiki/Bonferroni_correction)**: test each at alpha / m (0.05 / 20 = 0.0025). Simple, conservative.
- **Benjamini-Hochberg**: controls the **[false discovery rate](https://en.wikipedia.org/wiki/False_discovery_rate)** (expected share of false positives among the discoveries); less strict, popular when screening many metrics.
- Best: pre-register **one primary metric**, treat the rest as exploratory, and confirm surprising segment results with a new test.

**Interview trap:** a t-test on per-*page-view* data when you randomized *users*. Views from one user are correlated, so the naive SE is too small and p-values look better than they are. Analyse at the randomization unit (or use the delta method / cluster-robust errors).

**Learn more:** [Welch's t-test](https://en.wikipedia.org/wiki/Welch%27s_t-test) · [Chi-squared test](https://en.wikipedia.org/wiki/Chi-squared_test) · [False discovery rate](https://en.wikipedia.org/wiki/False_discovery_rate)
`
      },
      {
        id: 'ab-testing',
        title: 'A/B testing end to end',
        body: `
An **[A/B test](https://en.wikipedia.org/wiki/A/B_testing)** (online controlled experiment) randomly assigns units to control (A) or treatment (B) and compares a metric. Randomization is what lets you claim *causation*: on average the groups differ only by the change, the logic of a [randomized controlled trial](https://en.wikipedia.org/wiki/Randomized_controlled_trial). Walk through it in this order in an interview.

**1. Hypothesis and metric.** "Showing delivery dates on the product page increases purchase conversion." Choose:

- a **primary (success) metric**, sensitive and tied to the goal (purchases per user);
- **guardrail metrics** that must not get worse: latency, crash rate, refunds, unsubscribes, revenue per user;
- avoid metrics that can be gamed (clicks rise but purchases fall).

**2. Randomization unit.** Usually the **user** (consistent experience, independent units). Page-view randomization gives more samples but users flip between variants. Use clusters (city, store, driver) when users interact, as in marketplaces or social features, where treatment can leak to control (**network effects / interference**).

**3. Sample size and duration.** From baseline rate, MDE, alpha and power (previous section). Then duration = needed users / eligible traffic per day, rounded **up to whole weeks** so every weekday is covered (behaviour differs by day). Rule of thumb: at least one or two full weeks.

**4. Launch and checks.** Start with a small ramp (1-5%) to catch bugs. Run an **A/A test** occasionally (identical variants) to validate the pipeline: it should "win" only about alpha of the time. Check **sample ratio mismatch (SRM)**: if you planned 50/50 but got 50,400 vs 49,100 users, a chi-square goodness-of-fit test says this is very unlikely by chance:

\`\`\`py
import math
from statistics import NormalDist
a, b = 50_400, 49_100; n = a + b
chi2 = (a - n/2)**2 / (n/2) + (b - n/2)**2 / (n/2)
p = 2 * (1 - NormalDist().cdf(math.sqrt(chi2)))
print(f"chi2 = {chi2:.1f}, p = {p:.2e}")   # chi2 = 17.0, p = 3.77e-05 -> SRM: do not trust results
\`\`\`

SRM means assignment or logging is broken (bot filtering, a redirect that loses users, a crash in one arm). Fix the cause; do not analyse the result.

**5. Do not peek.** Checking the p-value every day and stopping the first time it dips below 0.05 inflates the false-positive rate far above 5%. Either fix the sample size in advance, or use a method designed for continuous monitoring (sequential tests, always-valid p-values) that your platform supports.

**6. Analyse.** Compute the difference and its confidence interval at the randomization unit; check guardrails; look at pre-planned segments only. **Novelty effect**: users click a new thing because it is new, then the lift fades; **change aversion** is the opposite. Plot the effect by day, or by days-since-first-exposure, to see either. Use CUPED-style variance reduction (adjusting with each user's pre-experiment metric) if your platform has it: it shrinks noise and needed sample size.

**7. Decide.** Ship if the primary metric wins, guardrails hold, and the effect is large enough to matter. Consider a **holdout** group kept on the old version to measure long-term impact.

**Interview traps:** peeking; ignoring SRM; randomizing by user but analysing per view; declaring a winner from one of twenty metrics; stopping on a weekend spike.

**Learn more:** [A/B testing](https://en.wikipedia.org/wiki/A/B_testing) · [Novelty effect](https://en.wikipedia.org/wiki/Novelty_effect)
`
      },
      {
        id: 'causation',
        title: "Correlation, causation, confounders and Simpson's paradox",
        body: `
**Correlation** measures how two variables move together. Pearson's r runs from -1 to 1 and captures *linear* association only: a perfect U-shape can have r near 0. **Causation** means changing X changes Y. [Correlation does not imply causation](https://en.wikipedia.org/wiki/Correlation_does_not_imply_causation) because of:

- **[Confounders](https://en.wikipedia.org/wiki/Confounding)**: a third variable drives both. Ice cream sales and drownings both rise in summer (temperature). Users who use feature X retain better, but power users both use more features *and* retain better.
- **Reverse causation**: Y causes X. Engaged users turn on notifications; notifications may not create engagement.
- **Selection bias**: you only see a filtered population (only users who finished onboarding).
- **Chance**: test enough pairs and some correlate by luck.

**[Simpson's paradox](https://en.wikipedia.org/wiki/Simpson%27s_paradox)**: a trend that holds in every subgroup reverses when the groups are combined, because group sizes differ. Made-up recovery data for two treatments:

\`\`\`py
data = {("A", "mild"): (81, 87),    ("B", "mild"): (234, 270),
        ("A", "severe"): (192, 263), ("B", "severe"): (55, 80)}   # (recovered, total)
for sev in ("mild", "severe"):
    for t in ("A", "B"):
        r, n = data[(t, sev)]; print(f"{sev:6} {t}: {r/n:.0%}")
for t in ("A", "B"):
    r = sum(v[0] for k, v in data.items() if k[0] == t)
    n = sum(v[1] for k, v in data.items() if k[0] == t)
    print(f"overall {t}: {r/n:.0%}")
# mild A: 93%  mild B: 87%  severe A: 73%  severe B: 69%
# overall A: 78%  overall B: 83%
\`\`\`

A is better for mild cases *and* for severe cases, yet B looks better overall. Why: A was given mostly to severe cases (263 of 350), which recover less often. Severity is a confounder. Product version: conversion rises in every country but falls overall because the mix shifted toward a low-converting country. **Always check mix shift** when an aggregate moves.

Which view is right depends on the causal story. If severity influences both treatment choice and outcome, compare within severity. If the grouping variable is itself caused by the treatment, splitting by it can be wrong. This is why analysts draw a small causal diagram (a DAG: arrows from causes to effects) before choosing what to control for.

**Getting causal answers without an experiment** (know the names and one-line ideas):

- **Difference-in-differences**: compare the before/after change in a treated group with the change in an untreated group over the same period.
- **Regression with controls**: include confounders as features; only works for confounders you measured.
- **Matching / propensity scores**: compare treated users with similar untreated users.
- **Regression discontinuity**: compare units just above and below a cutoff (for example, a loyalty tier threshold).
- **Instrumental variables**: use something that shifts X but affects Y only through X.

All of them rest on assumptions you must state. A randomized experiment remains the gold standard when it is possible and ethical.

**Interview trap:** "Users who used the new feature spent 30% more, so the feature works." Answer: self-selection; power users opt in. Propose an A/B test, or at least compare against similar users before launch.

**Learn more:** [Simpson's paradox](https://en.wikipedia.org/wiki/Simpson%27s_paradox) · [Confounding](https://en.wikipedia.org/wiki/Confounding)
`
      },
      {
        id: 'regression',
        title: 'Linear and logistic regression',
        body: `
**[Linear regression](https://en.wikipedia.org/wiki/Linear_regression)** models a numeric target as a weighted sum of features: y = b0 + b1 x1 + b2 x2 + error. **[Ordinary least squares](https://en.wikipedia.org/wiki/Ordinary_least_squares)** (OLS) picks the coefficients that minimize the sum of squared errors.

**Reading coefficients:** b1 is the expected change in y for a one-unit increase in x1 *holding the other features fixed*. The intercept b0 is the prediction when all features are 0 (often not meaningful on its own).

\`\`\`py
import numpy as np
rng = np.random.default_rng(0)
n = 200
sqft = rng.uniform(500, 2500, n); age = rng.uniform(0, 50, n)
price = 50 + 0.2 * sqft - 1.5 * age + rng.normal(0, 30, n)       # true model, $1000s
X = np.column_stack([np.ones(n), sqft, age])                      # column of 1s = intercept
coef, *_ = np.linalg.lstsq(X, price, rcond=None)
pred = X @ coef
r2 = 1 - ((price - pred) ** 2).sum() / ((price - price.mean()) ** 2).sum()
print(coef.round(2), round(r2, 3))      # [48.46  0.2  -1.37] 0.945
\`\`\`

The fit recovers roughly +0.2 per square foot and -1.4 per year of age. **[R²](https://en.wikipedia.org/wiki/Coefficient_of_determination)** (coefficient of determination) = 1 - (unexplained variation / total variation): the share of variance in y the model explains. It never decreases when you add features, so compare models with adjusted R² or, better, validation error.

**Assumptions** (memorize as LINE): **L**inearity of the relationship, **I**ndependent errors, **N**ormal errors (matters for small-sample inference, not for prediction), **E**qual variance of errors (homoscedasticity). Also watch **multicollinearity**: highly correlated features make individual coefficients unstable and hard to interpret, even if predictions are fine. Check residual plots: a funnel shape means unequal variance; a curve means a missing non-linear term.

**[Logistic regression](https://en.wikipedia.org/wiki/Logistic_regression)** predicts a probability for a yes/no target. It models the **log-odds** linearly and maps it to a probability with the **[sigmoid](https://en.wikipedia.org/wiki/Sigmoid_function)** function, sigmoid(z) = 1 / (1 + e^-z), which squashes any number into (0, 1).

**[Odds](https://en.wikipedia.org/wiki/Odds)** = p / (1 - p). A probability of 0.8 is odds of 4 ("4 to 1"). Log-odds = ln(odds).

\`\`\`py
sigmoid = lambda z: 1 / (1 + np.exp(-z))
b0, b1 = -3.0, 0.8                      # log-odds = b0 + b1 * x
for x in (0, 3.75, 6):
    p = sigmoid(b0 + b1 * x); print(f"x={x}: p={p:.3f}, odds={p/(1-p):.3f}")
# x=0: p=0.047, odds=0.050 | x=3.75: p=0.500, odds=1.000 | x=6: p=0.858, odds=6.050
print(round(np.exp(b1), 3))             # 2.226: each +1 in x multiplies the odds by 2.23
\`\`\`

So a logistic coefficient is read as an **odds ratio**: exp(b1). It is *not* "probability rises by b1". The model is trained by maximizing likelihood (equivalently minimizing **log loss** / cross-entropy), not by least squares. The output is a score; turning it into a yes/no needs a **threshold** (0.5 is only a default; tune it to the cost of errors).

**Interview traps:** interpreting coefficients causally (regression shows association unless the design is causal); forgetting to scale features before comparing coefficient sizes or applying regularization; and using linear regression for a 0/1 target (predictions outside [0, 1]).

**Learn more:** [Linear regression](https://en.wikipedia.org/wiki/Linear_regression) · [Logistic regression](https://en.wikipedia.org/wiki/Logistic_regression) · [scikit-learn linear models](https://scikit-learn.org/stable/modules/linear_model.html)
`
      },
      {
        id: 'ml-workflow',
        title: 'The ML workflow: framing, splits, cross-validation, leakage',
        body: `
Most failed ML projects fail before modelling. Walk through these steps.

**1. Frame the problem.** What decision will the prediction drive, and what does an error cost? "Predict churn" becomes "each Monday, score active subscribers by probability of cancelling in the next 30 days, so the retention team can call the top 500". That fixes the **target** (cancelled within 30 days), the **prediction time** (Monday), the **unit** (subscriber), the metric (precision in the top 500) and a **baseline** to beat (for example, "users with the most support tickets"). Sometimes the right answer is a rule or a SQL query, not a model.

**2. Split the data.** Three [sets](https://en.wikipedia.org/wiki/Training,_validation,_and_test_data_sets):

- **training set**: the model learns parameters from it;
- **validation set**: you compare models and tune **hyperparameters** (settings you choose, like tree depth);
- **test set**: touched once at the end for an honest estimate. Tuning on it makes it a second validation set.

Splitting rules: **stratify** by the label for imbalanced classification (keep the same positive rate in each split); **split by time** when predicting the future (train on January-September, validate on October, test on November); **split by group** (user, patient) when one entity has many rows, so the same user is never in both train and test.

**3. [Cross-validation](https://en.wikipedia.org/wiki/Cross-validation_(statistics))** (k-fold): split training data into k folds, train on k - 1 and validate on the remaining one, rotate, and average. It uses data efficiently and shows variance across folds. Use **TimeSeriesSplit**-style forward chaining for time data and GroupKFold for grouped data.

**4. Avoid [leakage](https://en.wikipedia.org/wiki/Leakage_(machine_learning)).** Leakage is information in training that would not be available at prediction time, giving great offline scores and a useless model. Common forms:

- **Target leakage**: a feature computed from the outcome (a "refund_issued" flag when predicting fraud; "days_since_cancel" when predicting churn).
- **Time leakage**: features using data after the prediction time; random splits of time-series data.
- **Preprocessing leakage**: fitting scalers, imputers, or feature selection on all data before splitting.

The last one is subtle, so here is proof. 100 rows of pure noise (5,000 random features, random labels), so honest accuracy must be about 50%:

\`\`\`py
# abridged: the full script (synthetic data, nearest-centroid model, 5 folds) was run; the key difference:
feats_all = top_features(X, y)          # LEAK: picks the 20 features most correlated with y using ALL rows
# ...inside each CV fold:
feats = top_features(X[tr], y[tr])      # honest: pick features using the training fold only
# leaky CV accuracy : 0.88
# honest CV accuracy: 0.48
\`\`\`

Selecting features on all rows let the test folds leak into the choice, so noise looked 88% predictive. The fix is to put every learned preprocessing step inside a **pipeline** that is fit only on training folds (see the scikit-learn section).

**5. Iterate**: baseline, simple model, error analysis (look at the worst mistakes), better features, then fancier models. **6. Deploy and monitor**: watch input drift, prediction distribution and the real outcome once it arrives.

**Interview trap:** "my model has 99% accuracy" with a random split of time data or duplicated users across splits. First question back: how did you split?

**Learn more:** [scikit-learn cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) · [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html)
`
      },
      {
        id: 'bias-variance',
        title: 'Bias-variance, overfitting and regularization',
        body: `
A model's error on new data comes from three sources ([bias-variance trade-off](https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff)):

- **Bias**: error from wrong assumptions. A straight line fitted to a curve misses it no matter how much data you give it. High bias = **underfitting**.
- **Variance**: error from sensitivity to the particular training sample. A very flexible model fits the noise, and a different sample would give a very different model. High variance = **[overfitting](https://en.wikipedia.org/wiki/Overfitting)**.
- **Irreducible noise**: randomness no model can predict.

Flexible models lower bias but raise variance. The signs: underfitting has high training *and* validation error; overfitting has low training error and much higher validation error.

\`\`\`py
import numpy as np
rng = np.random.default_rng(3)
x = np.sort(rng.uniform(-1, 1, 40)); y = np.sin(3 * x) + rng.normal(0, 0.2, 40)
xv = rng.uniform(-1, 1, 200);         yv = np.sin(3 * xv) + rng.normal(0, 0.2, 200)
def fit_poly(deg, lam=0.0):
    X, Xv = np.vander(x, deg + 1), np.vander(xv, deg + 1)
    w = np.linalg.solve(X.T @ X + lam * np.eye(deg + 1), X.T @ y)   # ridge (L2) when lam > 0
    mse = lambda A, t: np.mean((A @ w - t) ** 2)
    return mse(X, y), mse(Xv, yv)
for deg in (1, 3, 15):
    print(deg, [round(float(v), 3) for v in fit_poly(deg)])
print("15 + L2", [round(float(v), 3) for v in fit_poly(15, lam=1e-3)])
# 1  [0.187, 0.188]   underfit: both high
# 3  [0.043, 0.047]   about right
# 15 [0.03, 0.128]    overfit: train low, validation high
# 15 + L2 [0.034, 0.052]  regularization pulls it back
\`\`\`

**Fixes for overfitting:** more data; fewer or simpler features; a simpler model (shallower trees); **regularization**; early stopping (stop training when validation error stops improving); ensembles like random forests; dropout in neural networks. **Fixes for underfitting:** more expressive model, better features, less regularization.

**[Regularization](https://en.wikipedia.org/wiki/Regularization_(mathematics))** adds a penalty on large coefficients to the loss, trading a little bias for less variance:

- **L2 (ridge)**: penalty lambda x sum of squared coefficients. Shrinks all coefficients smoothly toward zero; handles correlated features well. The snippet above uses it.
- **L1 (lasso)**: penalty lambda x sum of absolute coefficients. Pushes some coefficients *exactly* to zero, so it also selects features.
- **Elastic net**: a mix of both.

The strength (lambda; in scikit-learn \`alpha\` for Ridge/Lasso and \`C = 1/strength\` for LogisticRegression, where *smaller* C means *more* regularization) is a hyperparameter chosen by cross-validation. Features must be on comparable scales first, otherwise the penalty hits features with small units harder.

**Learning curves** (error vs training-set size) tell you whether more data will help: if validation error is still falling and far from training error, more data helps; if both have flattened at a high level, you need a better model or features, not more rows.

**Interview trap:** "my training accuracy is 100%, great". That is usually a warning sign. Another: saying L1 and L2 both "remove features"; only L1 produces exact zeros.

**Learn more:** [Bias-variance trade-off](https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff) · [Regularization](https://en.wikipedia.org/wiki/Regularization_(mathematics))
`
      },
      {
        id: 'core-models',
        title: 'Core models: trees, forests, boosting, k-means, kNN',
        body: `
Know each model at an intuitive level: how it predicts, what it is good at, and how it fails.

**[Decision tree](https://en.wikipedia.org/wiki/Decision_tree_learning).** A flowchart of yes/no questions ("visits per week < 4?"). Training picks, at each node, the split that makes the child groups purest, measured by **Gini impurity** (1 - sum of squared class shares) or entropy for classification, and variance for regression. Pros: readable, handles mixed feature types, no scaling needed, captures interactions. Cons: a deep tree memorizes the training data (high variance). Control with max depth and minimum samples per leaf.

**[Random forest](https://en.wikipedia.org/wiki/Random_forest).** Many deep trees, each trained on a bootstrap sample of rows and considering a random subset of features at each split; predictions are averaged (or voted). Averaging many decorrelated, overfit trees cancels much of their variance (**bagging**). A strong, low-tuning baseline for tabular data.

**[Gradient boosting](https://en.wikipedia.org/wiki/Gradient_boosting).** Trees built *sequentially*: each small tree fits the errors (more precisely, the gradient of the loss) left by the trees so far, and its contribution is shrunk by a **learning rate**. Typically the top performer on tabular data. Implementations: scikit-learn's HistGradientBoosting, [XGBoost](https://xgboost.readthedocs.io/en/stable/), [LightGBM](https://lightgbm.readthedocs.io/en/stable/), CatBoost. It overfits if you add too many trees, so use early stopping on a validation set. Forest vs boosting in one line: bagging reduces variance by averaging independent trees; boosting reduces bias by correcting errors step by step.

**[k-nearest neighbours (kNN)](https://en.wikipedia.org/wiki/K-nearest_neighbors_algorithm).** No training: to predict, find the k closest training points and vote (or average). Needs **[feature scaling](https://en.wikipedia.org/wiki/Feature_scaling)** because distances are dominated by large-unit features. Slow at prediction time on big data and weak in high dimensions (every point is "far" from every other).

**[k-means](https://en.wikipedia.org/wiki/K-means_clustering)** (unsupervised clustering). Pick k centers; assign each point to its nearest center; move each center to the mean of its points; repeat until stable. You choose k (elbow plot, silhouette score, or business need). Assumes roughly round, similar-size clusters; sensitive to scaling, outliers and the random start (run several starts).

\`\`\`py
import numpy as np
rng = np.random.default_rng(5)
a = rng.normal([2, 20], [0.5, 4], size=(50, 2)); b = rng.normal([6, 60], [0.8, 8], size=(50, 2))
X = np.vstack([a, b])                      # (visits per week, avg basket $)
Xs = (X - X.mean(0)) / X.std(0)            # scale, or dollars dominate distances
centers = Xs[rng.choice(len(Xs), 2, replace=False)]
for _ in range(10):                        # k-means (Lloyd's algorithm)
    labels = np.argmin(((Xs[:, None, :] - centers) ** 2).sum(-1), axis=1)
    centers = np.array([Xs[labels == k].mean(0) for k in range(2)])
print(np.bincount(labels))                 # [50 50]
y = np.array([0] * 50 + [1] * 50)          # kNN: 5 nearest neighbours vote
new = (np.array([5, 50]) - X.mean(0)) / X.std(0)
print(y[np.argsort(np.linalg.norm(Xs - new, axis=1))[:5]])   # [1 1 1 1 1] -> class 1
\`\`\`

**Quick chooser (rule of thumb):** tabular data, want accuracy: gradient boosting; want a fast robust baseline: random forest or logistic regression; need to explain to stakeholders: logistic regression or a shallow tree; images, audio, text: neural networks (often pre-trained); no labels: clustering.

**Interview trap:** "random forests can't overfit". Each tree overfits; the average is robust but can still overfit noisy data. And tree models do not need scaling, but kNN, k-means, SVMs, and regularized linear models do.

**Learn more:** [scikit-learn ensembles](https://scikit-learn.org/stable/modules/ensemble.html) · [scikit-learn trees](https://scikit-learn.org/stable/modules/tree.html) · [scikit-learn clustering](https://scikit-learn.org/stable/modules/clustering.html)
`
      },
      {
        id: 'metrics',
        title: 'Metrics and imbalanced data',
        body: `
For classification, start from the **confusion matrix**: true positives (TP), false positives (FP), false negatives (FN), true negatives (TN).

- **Accuracy** = (TP + TN) / all. Misleading when one class is rare.
- **[Precision](https://en.wikipedia.org/wiki/Precision_and_recall)** = TP / (TP + FP): of what we flagged, how much was right. Matters when false alarms are expensive (blocking a good customer).
- **Recall** (sensitivity, true positive rate) = TP / (TP + FN): of the real positives, how many we caught. Matters when misses are expensive (fraud, disease).
- **[F1](https://en.wikipedia.org/wiki/F-score)** = harmonic mean of precision and recall, 2PR / (P + R). One number when both matter; it ignores TN.
- **[ROC-AUC](https://en.wikipedia.org/wiki/Receiver_operating_characteristic)**: area under the curve of true positive rate vs false positive rate across all thresholds. Equals the probability that a random positive scores higher than a random negative. 0.5 is random, 1.0 perfect. Threshold-independent.
- **PR-AUC** (average precision): area under precision vs recall. Its baseline is the positive rate, not 0.5, and it focuses on how well you rank the rare class.

\`\`\`py
import numpy as np
rng = np.random.default_rng(11)
y = (rng.random(10_000) < 0.01).astype(int)          # about 1% positives (fraud-like)
score = rng.normal(0, 1, y.size) + 2.0 * y
pred = (score > 1.5).astype(int)
tp = ((pred == 1) & (y == 1)).sum(); fp = ((pred == 1) & (y == 0)).sum()
fn = ((pred == 0) & (y == 1)).sum(); tn = ((pred == 0) & (y == 0)).sum()
# TP=63 FP=659 FN=19 TN=9259
# accuracy 0.932 | always-'no' accuracy 0.992
# precision 0.087 recall 0.768 F1 0.157
# ROC-AUC 0.946 | PR-AUC 0.289, baseline = positive rate 0.008
\`\`\`

Read this carefully. Predicting "no fraud" for everyone scores 99.2% accuracy, beating our model, and is useless. ROC-AUC of 0.946 looks excellent, yet precision is 8.7%: 10 of every 11 alerts are false. With rare positives, ROC-AUC is flattered by the huge number of easy negatives, so **prefer PR-AUC plus precision/recall at the operating threshold** for imbalanced problems.

**Handling imbalance:**

- choose the threshold from business costs (cost of FP vs FN) on validation data, rather than 0.5;
- class weights (\`class_weight="balanced"\` in many scikit-learn models) or resampling (undersample negatives, oversample positives) *on the training folds only*;
- report metrics at a fixed budget: "precision in the top 500 scored users";
- if you resample, remember predicted probabilities are no longer calibrated to the real base rate.

**Regression metrics:** **[MAE](https://en.wikipedia.org/wiki/Mean_absolute_error)** (mean absolute error) is in target units and robust to outliers; **[RMSE](https://en.wikipedia.org/wiki/Root_mean_square_deviation)** (root mean squared error) punishes big misses more. Errors [1, -1, 2, -2, 1, 20] give MAE 4.5 but RMSE 8.28: the single miss of 20 dominates RMSE. Pick RMSE when big misses are disproportionately bad (inventory stockouts), MAE when every unit of error costs the same. MAPE (percentage error) breaks near zero actuals. R² is relative to predicting the mean.

**Interview trap:** answering "which metric?" without asking about the cost of each error type and the class balance. The best answer ties the metric to the decision.

**Learn more:** [scikit-learn model evaluation](https://scikit-learn.org/stable/modules/model_evaluation.html) · [Precision and recall](https://en.wikipedia.org/wiki/Precision_and_recall) · [ROC](https://en.wikipedia.org/wiki/Receiver_operating_characteristic)
`
      },
      {
        id: 'feature-engineering',
        title: 'Feature engineering',
        body: `
**[Feature engineering](https://en.wikipedia.org/wiki/Feature_engineering)** turns raw data into columns a model can learn from. On tabular problems, better features usually beat a fancier model. It is also where data engineering and data science meet: features are just well-designed, leak-free aggregates.

**Numeric features**

- **Scaling** ([feature scaling](https://en.wikipedia.org/wiki/Feature_scaling)): standardize (subtract mean, divide by std) or min-max to [0, 1]. Needed for distance-based and regularized linear models, not for trees.
- **Log transform** for skewed values (\`log1p(amount)\`, where log1p(x) = log(1 + x) handles zeros).
- **Binning** (age bands) when the relationship is step-like, or to reduce noise.
- **Ratios and differences**: revenue per visit, days since signup.

**Categorical features**

- **[One-hot encoding](https://en.wikipedia.org/wiki/One-hot)**: one 0/1 column per category. Fine for low cardinality; use \`handle_unknown="ignore"\` for categories unseen in training.
- **Target encoding** (replace a category with the mean target for that category): powerful for high-cardinality columns like zip codes, but leaks unless computed out-of-fold.
- **Frequency encoding**: replace with how often the category appears.

**Missing values**: impute (median for numbers, a "missing" category for strings) *and* add an "is_missing" flag, because missingness itself is often predictive (no phone number on file).

**Time and behaviour** (the most valuable in product data): recency, frequency and monetary value (RFM); counts over rolling windows (orders in last 7/30/90 days); trends (this week vs last week); hour of day, day of week. Everything must be computed **as of the prediction time** (a point-in-time cutoff), or you leak the future.

\`\`\`py
import pandas as pd, numpy as np
orders = pd.DataFrame({
    "user": ["u1", "u1", "u2", "u3", "u3", "u3"],
    "ts": pd.to_datetime(["2026-11-01 09:00", "2026-11-20 22:30", "2026-11-05 13:15",
                          "2026-11-02 08:00", "2026-11-03 08:05", "2026-11-28 19:40"]),
    "amount": [20.0, 35.0, 500.0, 12.0, 15.0, np.nan],
})
cutoff = pd.Timestamp("2026-12-01")                    # features use only rows before this
feats = (orders[orders.ts < cutoff]
    .assign(amount=lambda d: d.amount.fillna(d.amount.median()),   # in a real pipeline: median from TRAIN only
            log_amount=lambda d: np.log1p(d.amount))
    .groupby("user")
    .agg(n_orders=("ts", "size"), total=("amount", "sum"),
         avg_log_amount=("log_amount", "mean"), last_ts=("ts", "max"))
    .assign(days_since_last=lambda d: (cutoff - d.last_ts).dt.days)
    .drop(columns="last_ts"))
print(feats.round(2))
#       n_orders  total  avg_log_amount  days_since_last
# u1           2   55.0            3.31               10
# u2           1  500.0            6.22               25
# u3           3   47.0            2.79                2
\`\`\`

**Text** (briefly): bag-of-words / TF-IDF counts for classic models, or embeddings from a pre-trained model. **Interactions**: products of features help linear models; trees find them on their own.

**Feature stores** (rule-of-thumb context): teams that serve models in production often keep feature definitions in one place so the same logic produces training data (historical, point-in-time correct) and online features (fresh, low latency). The problem they solve is **training-serving skew**, where features are computed differently offline and online.

**Interview trap:** computing a "user lifetime total" over all history and using it to predict an event in the middle of that history. Always ask: would this value have been known at prediction time?

**Learn more:** [scikit-learn preprocessing](https://scikit-learn.org/stable/modules/preprocessing.html) · [Feature engineering](https://en.wikipedia.org/wiki/Feature_engineering)
`
      },
      {
        id: 'sklearn-pipeline',
        title: 'A scikit-learn pipeline, end to end',
        body: `
[scikit-learn](https://scikit-learn.org/stable/modules/compose.html) is the standard Python library for classic ML. Every model follows one API: \`fit(X, y)\` learns, \`predict(X)\` / \`predict_proba(X)\` predicts, and transformers have \`transform(X)\`. A **[Pipeline](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html)** chains preprocessing and a model into one object, so cross-validation refits the preprocessing on each training fold. That is the clean fix for preprocessing leakage. A **ColumnTransformer** applies different steps to different columns.

This example predicts churn from a synthetic table. It needs scikit-learn and was **not run** in the environment used to write this page (its SciPy build is incompatible with the installed NumPy), so no output is shown; the API calls are standard.

\`\`\`py
import numpy as np, pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

rng = np.random.default_rng(0)
n = 2_000
df = pd.DataFrame({
    "tenure_months": rng.integers(1, 60, n),
    "monthly_fee": rng.normal(40, 10, n).round(2),
    "plan": rng.choice(["basic", "pro", "team"], n),
    "support_calls": rng.poisson(1.5, n),
})
df.loc[rng.random(n) < 0.05, "monthly_fee"] = np.nan             # some missing values
logit = -2 + 0.6 * df.support_calls - 0.04 * df.tenure_months
df["churned"] = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)

X, y = df.drop(columns="churned"), df.churned
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=0)             # test set locked away

prep = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")),
                      ("scale", StandardScaler())]),
     ["tenure_months", "monthly_fee", "support_calls"]),
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan"]),
])
model = Pipeline([("prep", prep), ("clf", LogisticRegression(max_iter=1000))])

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
scores = cross_val_score(model, X_train, y_train, cv=cv, scoring="average_precision")
print("CV PR-AUC:", scores.mean().round(3), "+/-", scores.std().round(3))

model.fit(X_train, y_train)                                       # refit on all training data
proba = model.predict_proba(X_test)[:, 1]
print("test PR-AUC:", average_precision_score(y_test, proba).round(3))
\`\`\`

What to point out when you present this:

- The imputer's median and the scaler's mean/std are learned inside each CV fold, never from validation or test rows.
- \`stratify=y\` keeps the churn rate equal across splits.
- The test set is used exactly once, after model choices are final.
- To tune, wrap the pipeline in \`GridSearchCV\` or \`RandomizedSearchCV\` with parameter names like \`clf__C\` (step name, two underscores, parameter).
- To try a tree model, swap the \`clf\` step for \`HistGradientBoostingClassifier()\`; it handles missing values natively and does not need scaling.
- The fitted pipeline is one object you can save (with \`joblib\` or \`skops\`) and load in a batch scoring job, so training and serving apply the same transformations.

**Interview trap:** calling \`scaler.fit_transform(X)\` on the whole dataset, then \`train_test_split\`. It is a small leak for scaling and a large one for feature selection or target encoding. Pipelines remove the temptation.

**Learn more:** [Pipelines and composite estimators](https://scikit-learn.org/stable/modules/compose.html) · [Common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html)
`
      },
      {
        id: 'pytorch',
        title: 'PyTorch in one section: tensors, autograd, a training loop',
        body: `
PyTorch is on the resume, so expect "walk me through a training loop". **[PyTorch](https://docs.pytorch.org/tutorials/beginner/basics/intro.html)** is a Python library for building and training neural networks.

**[Tensors](https://docs.pytorch.org/docs/stable/tensors.html)** are n-dimensional arrays, like NumPy arrays, that can live on a GPU (\`.to("cuda")\`) and can record the operations applied to them. Shape bugs are the most common error, so print \`.shape\` often.

**[Autograd](https://docs.pytorch.org/docs/stable/autograd.html)** is automatic differentiation. When a tensor has \`requires_grad=True\`, PyTorch builds a graph of operations during the forward computation; calling \`.backward()\` on a scalar loss walks that graph backwards ([backpropagation](https://en.wikipedia.org/wiki/Backpropagation)) and stores the gradient (the slope of the loss with respect to each parameter) in \`.grad\`. Gradient descent then moves each parameter a small step against its gradient.

\`\`\`py
import torch
from torch import nn
torch.manual_seed(0)
w = torch.tensor(3.0, requires_grad=True)
loss = (w * 2 - 4) ** 2           # d(loss)/dw = 2 * (2w - 4) * 2 = 8 at w = 3
loss.backward()
print("grad:", w.grad.item())     # grad: 8.0

# A tiny binary classifier: is x1 + x2 > 1 ?
X = torch.rand(1000, 2)
y = (X.sum(dim=1) > 1).float().unsqueeze(1)                       # shape (1000, 1)
model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 1))   # outputs logits
loss_fn = nn.BCEWithLogitsLoss()  # sigmoid + log loss in one, numerically stable
opt = torch.optim.Adam(model.parameters(), lr=0.05)
for epoch in range(200):
    model.train()
    opt.zero_grad()               # 1. clear old gradients (they accumulate otherwise)
    loss = loss_fn(model(X), y)   # 2. forward pass
    loss.backward()               # 3. backprop: fill .grad on every parameter
    opt.step()                    # 4. update weights
model.eval()
with torch.no_grad():             # inference: no graph, less memory
    acc = ((model(X) > 0).float() == y).float().mean().item()
print(f"final loss {loss.item():.3f}, accuracy {acc:.3f}")   # final loss 0.021, accuracy 0.996
\`\`\`

Pieces to name:

- **\`nn.Module\`** (here \`nn.Sequential\`) holds layers and their parameters. \`nn.Linear\` computes x W^T + b; \`nn.ReLU\` is max(0, x), the non-linearity that lets stacked layers learn curves.
- **Loss function**: \`BCEWithLogitsLoss\` for binary, \`CrossEntropyLoss\` for multi-class (both take raw **logits**, unnormalized scores; do not apply sigmoid/softmax first), \`MSELoss\` for regression.
- **Optimizer**: SGD or Adam; the **learning rate** is the most important hyperparameter.
- **Mini-batches**: real data uses a \`Dataset\` and \`DataLoader\` to feed shuffled batches; one **epoch** is one pass over the data. (The toy example uses the whole set as one batch.)
- **Validation**: evaluate on held-out data each epoch with \`model.eval()\` and \`torch.no_grad()\`; stop early when it stops improving.

**Common bugs (interview favourites):** forgetting \`zero_grad()\` (gradients add up across steps); forgetting \`model.eval()\` (dropout and batch norm behave differently in training mode); applying softmax before \`CrossEntropyLoss\`; label shape mismatch ((N,) vs (N, 1)); tensors on different devices; evaluating on the training data. \`torch.compile(model)\` can speed up training in PyTorch 2.x but is optional.

**When to reach for PyTorch vs scikit-learn:** tabular data with thousands of rows, use scikit-learn or gradient boosting; images, audio, text, or fine-tuning a pre-trained model, use PyTorch.

**Learn more:** [PyTorch basics tutorial](https://docs.pytorch.org/tutorials/beginner/basics/intro.html) · [Autograd tutorial](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html) · [Optimization loop](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html)
`
      },
      {
        id: 'product-cases',
        title: 'Product and analytics case questions',
        body: `
Data science and analytics interviews often include an open case: **"Daily active users dropped 10% yesterday. How do you investigate?"** There is no single answer; they grade structure, questions and prioritization. Say your plan out loud.

**1. Clarify the metric.** How is it defined (what counts as "active")? Which time zone? Compared with what: yesterday, same weekday last week, forecast? Is 10% outside normal variation? A drop on a holiday may be expected. Define the **[KPI](https://en.wikipedia.org/wiki/Key_performance_indicator)** before chasing it.

**2. Rule out data problems first.** These are the most common cause and the fastest to check:

- Did the pipeline run fully? Late or partial partitions, a failed job, a duplicated or missing day.
- Logging changes: a new app release that stopped sending an event, a tracking SDK update, bot filtering rules changed.
- Definition changes: someone edited the dbt model or dashboard query.
- Compare with an independent source (server logs vs client events, payments vs orders).

**3. Check external and internal events.** Outage or latency spike, a release, a marketing campaign ending, pricing change, competitor launch, holiday, app store issue, a change in a partner (search ranking, payment provider).

**4. Segment to localize.** Break the drop down by platform (iOS / Android / web), app version, country, acquisition channel, new vs returning users, browser. If one segment holds the whole drop ("Android, app version 8.2"), you have found the trail. Remember **mix shift** (Simpson's paradox): the overall number can drop when every segment is flat but the mix moves toward a lower segment.

**5. Decompose the metric.** Write it as a product or sum and see which factor moved:

- Revenue = users x conversion rate x average order value.
- DAU = new users + returning users; returning = previous actives x retention.
- **[Funnel analysis](https://en.wikipedia.org/wiki/Funnel_analysis)**: visit -> search -> product page -> cart -> checkout -> payment. Which step's rate fell?

**6. Form a hypothesis, test it, size it.** "Android 8.2 shipped a login bug; Android returning users fell 40%, which explains 9 of the 10 points." Then recommend: roll back, fix, and add a monitor so it is caught sooner next time.

**Other common case prompts:**

- **"How would you measure the success of feature X?"** Goal of the feature, a primary metric, guardrails, how you would test it (A/B), and leading vs lagging indicators.
- **"Should we launch? Metric A up, metric B down."** Quantify both, check significance and guardrails, consider long-term effects and which metric ties to the company goal.
- **"Estimate the number of ..."** Break into factors, state assumptions, sanity-check the order of magnitude.

For the SQL side of these questions (funnels, retention cohorts, window functions), see [SQL for data work](#/cs/sql-data).

**Interview traps:** jumping to a story ("users are bored") before checking the data pipeline; no structure; never quantifying how much of the drop a cause explains; not proposing a follow-up action.

**Learn more:** [Funnel analysis](https://en.wikipedia.org/wiki/Funnel_analysis) · [A/B testing](https://en.wikipedia.org/wiki/A/B_testing)
`
      }
    ],
    quiz: [
      { kind: 'concept', q: 'A dataset of order values is strongly right-skewed with a few huge orders. Which summary best describes the typical order?', choices: ['The median, because it is barely affected by extreme values', 'The mean, because it uses every value', 'The standard deviation', 'The maximum'], answer: 0, explain: 'Right skew pulls the mean toward the long tail. The median stays near the typical value. Standard deviation measures spread, not center.' },
      { kind: 'concept', q: 'A condition affects 2% of people. A test has 90% sensitivity and a 10% false positive rate. Roughly what is P(condition | positive)?', choices: ['About 16%', 'About 90%', 'About 50%', 'About 2%'], answer: 0, explain: 'Out of 1,000 people: 20 sick, 18 true positives; 980 healthy, 98 false positives. 18 / (18 + 98) is about 15.5%. The low base rate dominates.' },
      { kind: 'concept', q: 'Which statement about a p-value of 0.03 is correct?', choices: ['If there were no real effect, results at least this extreme would occur about 3% of the time', 'There is a 3% chance the null hypothesis is true', 'There is a 97% chance the treatment works', 'The effect is large and important'], answer: 0, explain: 'A p-value is computed assuming H0 is true. It is not the probability that H0 is true, and it says nothing about effect size.' },
      { kind: 'complexity', q: 'Your A/B test can detect a 2-point lift with 4,000 users per arm. About how many users per arm do you need to detect a 1-point lift at the same alpha and power?', choices: ['About 16,000', 'About 8,000', 'About 5,600', 'About 4,000'], answer: 0, explain: 'Sample size scales with 1 / MDE squared. Halving the effect requires about four times the sample.' },
      { kind: 'bug', q: 'An analyst checks the A/B dashboard every morning and stops the test the first day p < 0.05. What is wrong?', choices: ['Repeated peeking inflates the false-positive rate well above 5%', 'Nothing, a significant result is significant', 'The test should use a one-sided alternative', 'They should have used a chi-square test instead'], answer: 0, explain: 'Each look is another chance for noise to cross the threshold. Fix the sample size in advance or use a sequential method designed for monitoring.' },
      { kind: 'concept', q: 'A 50/50 test ends with 50,400 users in control and 49,100 in treatment. What should you do first?', choices: ['Treat it as a sample ratio mismatch and find the assignment or logging bug before reading results', 'Reweight the arms and report the lift', 'Ignore it; 1% imbalance is normal at this size', 'Extend the test until the counts match'], answer: 0, explain: 'A chi-square goodness-of-fit test gives p around 4e-5, so this is not chance. SRM signals broken randomization or logging, which can bias the metric.' },
      { kind: 'pattern', q: "Treatment A beats B within every hospital, but B looks better in the combined data. What is this?", choices: ["Simpson's paradox caused by different case mixes across groups", 'Regression to the mean', 'A type II error', 'Multicollinearity'], answer: 0, explain: 'When group sizes differ and the grouping variable affects the outcome, aggregation can reverse a trend. Compare within the confounding variable.' },
      { kind: 'concept', q: 'In logistic regression a feature has coefficient 0.7. How do you interpret it?', choices: ['Each one-unit increase multiplies the odds of the outcome by about e^0.7 = 2.0', 'Each one-unit increase raises the probability by 0.7', 'Each one-unit increase raises the probability by 70%', 'The feature explains 70% of the variance'], answer: 0, explain: 'Logistic regression is linear in log-odds, so exp(coefficient) is an odds ratio. The change in probability depends on where you start on the sigmoid.' },
      { kind: 'bug', q: 'A model selects the 20 features most correlated with the label using all rows, then runs 5-fold cross-validation and reports 88% accuracy. The features are random noise. What happened?', choices: ['Feature selection leaked the validation folds into the model; selection must happen inside each training fold', 'Cross-validation always overestimates by about 40 points', 'The model is underfitting', 'There are too few folds'], answer: 0, explain: 'Any learned preprocessing (selection, scaling, imputation, target encoding) must be fit only on training data, which is what a Pipeline inside CV does.' },
      { kind: 'concept', q: 'Training error is very low but validation error is much higher. Which change is most likely to help?', choices: ['Add regularization or simplify the model', 'Add more polynomial features', 'Remove regularization', 'Evaluate on the training set instead'], answer: 0, explain: 'A large train-validation gap signals high variance (overfitting). Regularization, simpler models, or more data reduce variance.' },
      { kind: 'concept', q: 'What is a key practical difference between L1 and L2 regularization?', choices: ['L1 can shrink some coefficients exactly to zero, effectively selecting features; L2 shrinks all smoothly', 'L2 produces exact zeros and L1 does not', 'L1 only works for classification', 'L2 does not need scaled features'], answer: 0, explain: 'The absolute-value penalty creates corners that push coefficients to zero. Both penalties assume comparable feature scales.' },
      { kind: 'pattern', q: 'Fraud is 0.5% of transactions. Which evaluation is most informative?', choices: ['PR-AUC plus precision and recall at the chosen threshold', 'Accuracy', 'ROC-AUC alone', 'R-squared'], answer: 0, explain: 'Accuracy is dominated by the majority class, and ROC-AUC can look excellent while precision is poor. PR-AUC and threshold metrics focus on the rare class.' },
      { kind: 'concept', q: 'How does gradient boosting differ from a random forest?', choices: ['Boosting builds trees sequentially, each fitting the remaining errors; a forest averages independently trained trees', 'Boosting uses one deep tree; a forest uses many', 'A forest builds trees sequentially; boosting trains them in parallel on bootstrap samples', 'They are the same algorithm with different names'], answer: 0, explain: 'Bagging (forests) mainly reduces variance by averaging; boosting reduces bias by correcting errors step by step with a learning rate.' },
      { kind: 'bug', q: 'A PyTorch loop computes loss, calls loss.backward() and opt.step(), but never calls opt.zero_grad(). What happens?', choices: ['Gradients accumulate across iterations, so updates use the sum of old and new gradients', 'PyTorch raises an error', 'Nothing; zero_grad is only for GPUs', 'The model switches to evaluation mode'], answer: 0, explain: 'PyTorch adds new gradients into .grad by design (useful for gradient accumulation). Without clearing, steps become wrong and often unstable.' },
      { kind: 'pattern', q: 'Daily active users fell 10% overnight. What should you check first?', choices: ['Data issues: pipeline completeness, logging or tracking changes, metric definition changes', 'Run a survey asking users why they left', 'Retrain the churn model', 'Launch a marketing campaign'], answer: 0, explain: 'Sudden drops are very often instrumentation or pipeline problems, and they are fast to rule out. Then check events and segment the drop.' },
      { kind: 'concept', q: 'You run 20 independent tests on metrics where nothing changed, each at alpha = 0.05. Roughly how likely is at least one significant result?', choices: ['About 64%', 'About 5%', 'About 20%', 'About 100%'], answer: 0, explain: '1 - 0.95^20 is about 0.64. Use a primary metric, Bonferroni or Benjamini-Hochberg, and confirm surprising results.' }
    ],
    cards: [
      { id: 'mean-median', front: 'When prefer the median over the mean?', back: 'For skewed data or outliers (income, order value, latency). The mean is pulled by the tail; the median is not.' },
      { id: 'sample-var', front: 'Why does sample variance divide by n - 1?', back: "Bessel's correction: a sample's spread around its own mean underestimates the population spread." },
      { id: 'bayes', front: "Bayes' theorem?", back: 'P(A|B) = P(B|A) P(A) / P(B). Prior times likelihood, normalized by the total probability of the evidence.' },
      { id: 'base-rate', front: 'Base rate fallacy?', back: 'Ignoring how rare the condition is. A 95%-accurate test for a 1% condition gives only about 16% P(condition | positive).' },
      { id: 'poisson', front: 'When is a Poisson distribution a good model?', back: 'Counts of independent events in a fixed window at a steady rate (tickets per hour). Mean equals variance.' },
      { id: 'clt', front: 'What does the central limit theorem say?', back: 'Means of large independent samples are approximately normal around the true mean with SE = sigma / sqrt(n), even if the data is not normal.' },
      { id: 'ci', front: 'Correct reading of a 95% confidence interval?', back: 'The procedure captures the true value in about 95% of repeated samples. Not "95% probability the value is in this interval".' },
      { id: 'pvalue', front: 'What is a p-value?', back: 'Probability, assuming H0 is true, of a result at least as extreme as observed. Not P(H0 true), not effect size.' },
      { id: 'type-errors', front: 'Type I vs type II error?', back: 'Type I: false positive (reject a true H0), rate alpha. Type II: false negative (miss a real effect), rate beta; power = 1 - beta.' },
      { id: 'power', front: 'What raises statistical power?', back: 'Larger sample, larger true effect, higher alpha, lower noise (e.g. variance reduction like CUPED).' },
      { id: 'sqrt-n', front: 'The sqrt(n) law?', back: 'Standard error falls with sqrt(n): halving the detectable effect needs about 4x the sample.' },
      { id: 'welch', front: 'Why default to Welch\'s t-test?', back: 'It does not assume equal variances in the two groups and loses little when they are equal.' },
      { id: 'multiple', front: 'Fixes for multiple comparisons?', back: 'One pre-registered primary metric; Bonferroni (alpha / m); Benjamini-Hochberg to control the false discovery rate; confirm with a new test.' },
      { id: 'srm', front: 'What is sample ratio mismatch?', back: 'Observed arm sizes differ from the planned split more than chance allows (chi-square test). Signals broken assignment or logging; do not trust results.' },
      { id: 'peeking', front: 'Why is peeking at an A/B test bad?', back: 'Stopping when p first dips below 0.05 inflates false positives. Fix sample size or use sequential testing.' },
      { id: 'novelty', front: 'Novelty effect?', back: 'Users engage with something because it is new; the lift fades. Check the effect over days since first exposure.' },
      { id: 'guardrail', front: 'What is a guardrail metric?', back: 'A metric that must not get worse (latency, crashes, refunds, unsubscribes) even if the primary metric improves.' },
      { id: 'confounder', front: 'What is a confounder?', back: 'A variable that influences both the supposed cause and the outcome, creating a correlation without causation.' },
      { id: 'odds-ratio', front: 'How to read a logistic regression coefficient b?', back: 'exp(b) is the odds ratio: each unit increase multiplies the odds by exp(b).' },
      { id: 'leakage', front: 'Three kinds of data leakage?', back: 'Target leakage (feature derived from the outcome), time leakage (future data or random splits of time data), preprocessing fit on all data.' },
      { id: 'bias-variance', front: 'Underfitting vs overfitting symptoms?', back: 'Underfit: high train and validation error (bias). Overfit: low train, high validation error (variance).' },
      { id: 'l1-l2', front: 'L1 vs L2 regularization?', back: 'L1 (lasso) drives some coefficients to exactly zero; L2 (ridge) shrinks all smoothly. Scale features first; tune strength by CV.' },
      { id: 'imbalanced', front: 'Metrics for a 1%-positive problem?', back: 'Precision, recall, F1 at a chosen threshold and PR-AUC. Accuracy and ROC-AUC alone can look great while precision is poor.' },
      { id: 'rmse-mae', front: 'RMSE vs MAE?', back: 'RMSE squares errors, so big misses dominate; MAE treats every unit of error equally and is robust to outliers.' },
      { id: 'train-loop', front: 'The four lines of a PyTorch training step?', back: 'opt.zero_grad(); loss = loss_fn(model(x), y); loss.backward(); opt.step().' }
    ],
    related: { label: 'Python for data work', href: '#/cs/python-data', note: 'pandas, NumPy and the Python data tooling used to compute everything in this track.' }
  });
})();
