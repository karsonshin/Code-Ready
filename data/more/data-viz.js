OR.mk('cs', { id: 'data-viz', order: 124, tag: 'Data science', title: 'Data visualization', minutes: 45,
  blurb: 'Choosing the right chart, encoding data honestly, colour for data, avoiding misleading graphics, dashboards, storytelling, and tools (matplotlib, Plotly, D3, BI).',
  s: [
    ['why-viz', 'Why visualise, and the grammar of a chart', `We use charts to **see patterns, compare, spot outliers and communicate**. Anscombe's quartet shows why: four datasets with identical averages, variances and correlations look completely different when plotted. Numbers summarise; pictures reveal.

**Two purposes, two designs:**
- **Exploratory:** for you, fast and rough, many views, to find out what is in the data.
- **Explanatory:** for an audience, one clear message, polished, annotated.

**Every chart is a mapping from data to visual channels.** Data fields map to **marks** (points, lines, bars, areas) with **encodings** (position, length, colour, size, shape). This is the "grammar of graphics" idea behind ggplot2, Altair and Vega-Lite.

**Channels ranked by how accurately people read them** (best to worst): position on a common scale, position on unaligned scales, length, angle/slope, area, volume, colour saturation and hue. That ranking is why a **bar chart** (length from a common baseline) beats a **pie chart** (angle and area) for comparing values.

**Data types decide the encoding:**
- **Categorical** (nominal): colour hue, position, shape.
- **Ordinal** (ordered categories): ordered position, light-to-dark colour.
- **Quantitative** (numbers): position, length, size, continuous colour.
- **Temporal:** position along an x-axis, left to right.

**Before charting:** clean the data, check for missing values and duplicates, decide the question the chart answers, and note the **unit and time period**.`],
    ['choose-chart', 'Choosing the right chart', `Start from the **question**, not the chart type.

| You want to show | Use | Avoid |
|---|---|---|
| Compare values across categories | **Bar chart** (horizontal if labels are long), sorted | 3D bars, pies with many slices |
| Change over time | **Line chart** (one to a few series) | Bars for dense time series |
| Part of a whole (few parts) | Stacked bar, or pie/donut with up to about 5 slices | Pies with tiny slices |
| Distribution of one variable | **Histogram**, density plot, box plot, violin | Bar chart of means only |
| Relationship between two numbers | **Scatter plot** (add a trend line) | Dual axes that imply false links |
| Correlation of many variables | Heatmap of a correlation matrix | Huge unreadable scatter matrices |
| Ranking | Sorted bar or **lollipop** chart | Unsorted bars |
| Geography | **Choropleth** (rates, not raw counts) or symbol map | Colouring by population count only |
| Flow or process | Sankey, funnel | Pie |
| Hierarchy | Treemap, sunburst (sparingly) | Deep nested pies |
| Two-point change | **Slope chart** or dumbbell | Two separate bars |
| Single key number | Big number with context (vs target, vs last period) | A gauge for everything |

**Rules of thumb:**
- Bars **must** start at zero (the length is the data). Lines need not, but say so.
- Sort categories by value unless they have a natural order (months, ages).
- Use **small multiples** (the same chart repeated per category, with shared axes) instead of cramming ten lines into one plot.
- Too many categories: show the top N and group the rest as "Other".
- **Overplotting:** thousands of points hide each other; use transparency, hexbin, density contours, or sampling.
- Log scales suit data spanning orders of magnitude; label them clearly.`],
    ['colour-data', 'Colour, labels and clarity', `**Colour for data has three jobs:**
1. **Categorical palette:** distinct hues for categories. Use no more than about 6 to 8; beyond that, colour stops being distinguishable, so group, facet or label directly.
2. **Sequential palette:** one hue from light to dark for ordered low-to-high values (population density, temperature).
3. **Diverging palette:** two hues meeting at a neutral midpoint for values with a meaningful centre (profit vs loss, above vs below average).

**Rules:**
- **Do not use a rainbow** (for example "jet") for continuous data: it creates false bands and is unreadable in greyscale. Use perceptually uniform scales (viridis, cividis, Blues).
- Design for **colour-blind readers**: avoid red-green pairs as the only difference; use blue/orange, vary lightness, and add direct labels or shapes.
- Use **grey for context and colour for the story**: mute everything except the series you are talking about.
- Keep colour meaning **consistent** across all charts in a report (if "North" is blue once, it is blue everywhere).

**Labels and annotations do the telling:**
- Write an **active headline** that states the finding: "Sales fell 12% after the price rise", not "Sales by month".
- Label lines **directly** at their ends instead of using a distant legend.
- Always show **units**, the time range and the **source**.
- Annotate key events ("Product launch") on the chart.
- Remove **chartjunk**: heavy gridlines, borders, 3D effects, drop shadows, redundant legends. Maximise the **data-ink ratio** (Tufte): every mark should carry information.
- Make text readable at the size it will be shown (a slide needs larger fonts than a report).`],
    ['misleading', 'Honest charts: how graphics mislead', `Misleading charts are rarely lies; they are small design choices with big effects. Learn to spot and avoid them.

- **Truncated y-axis on bars:** starting at 95 instead of 0 makes a 2-point difference look enormous.
- **Cherry-picked time window:** show the full range or explain the window; a decline "since March" may be a seasonal dip.
- **Dual axes:** two scales on one chart let you make any two series appear correlated. Prefer two stacked charts with aligned x-axes.
- **Area and volume exaggeration:** scaling a circle's **radius** by the value makes its area grow with the square. Scale **area** by the value, or use bars.
- **3D charts and perspective:** distort lengths and angles.
- **Pie charts that do not total 100 percent**, or with many slices.
- **Inconsistent scales** between charts that are meant to be compared; use the same axis range.
- **Correlation presented as causation:** ice-cream sales and drownings both rise in summer. A chart cannot prove cause.
- **Missing context:** a raw count (crimes) without the denominator (per 100,000 people) misleads; use **rates** for maps.
- **Averages that hide the spread:** show the distribution (box plot, histogram), especially with outliers or skew.
- **Survivorship and sampling bias:** the data may not represent everyone.
- **Smoothing and interpolation** that invent data points.

**A checklist before publishing:** Does the axis start at zero for bars? Are units and sources shown? Would a different (honest) design change the message? Could a reader misread the colour scale? Have I shown uncertainty (error bars, confidence intervals) where it matters?

When the honest chart is less dramatic than the misleading one, publish the honest one; trust is the whole point of data.`],
    ['dashboards', 'Dashboards and metrics', `A **dashboard** is a screen that lets someone monitor and decide quickly. It should answer a small set of questions for a specific audience and role, not display every metric you have.

**Design principles:**
- **Start with the decisions:** who uses it, how often, and what action follows? An executive wants five KPIs; an analyst wants filters and drill-down.
- **Top-left is prime:** put the most important summary numbers first; details below.
- **Show context for every number:** compare to a target, the previous period, or a benchmark; a lone "1,284" means nothing. Use sparklines for trend.
- **Limit to about 5 to 9 visuals** per view; use tabs or drill-down for more.
- **Consistent layout, scales and colour** across panels.
- **Interactivity with purpose:** date range, filters, tooltips with exact values, click-to-drill. Default to a sensible view.
- **Performance matters:** a dashboard that takes 30 seconds to load will not be used. Pre-aggregate data, cache, and limit live queries.

**Good metrics** are **actionable, comparable, understandable and tied to a goal**. Avoid **vanity metrics** (total signups without retention). Pair each metric with a **guardrail** (growth with quality or cost). Define every metric precisely (who counts as an "active user"?) in a shared glossary, or two dashboards will disagree.

**Operational vs analytical dashboards:** operational (real-time health: latency, errors, orders per minute) vs analytical (trends and exploration: cohorts, funnels, retention).

**Common KPIs:** revenue, conversion rate, churn, retention, average order value, customer acquisition cost, lifetime value, on-time delivery, error rate, p95 latency.

**Tools:** Tableau, Power BI, Looker, Metabase, Superset, Grafana (time-series operations), and notebooks for exploration.`],
    ['story', 'Data storytelling', `A chart is evidence; a **story** is why it matters and what to do.

**Structure of an explanatory presentation:**
1. **Context:** who is the audience, what do they already know and care about?
2. **Conflict / insight:** what did the data reveal that is surprising or important?
3. **Resolution / recommendation:** what should we do, with what expected effect?

**Practical moves:**
- Lead with the **answer**, then the evidence (the "pyramid" approach). Executives want the conclusion first.
- **One message per chart**, stated in the title.
- Guide attention: highlight the key series with colour and grey the rest; use annotations and arrows; reveal complex charts step by step on slides.
- **Know your audience's numeracy** and avoid jargon ("p-value", "RMSE") unless they use it daily.
- **Show uncertainty honestly:** ranges and error bars; explain what they mean in plain words.
- Pair numbers with **human examples** where appropriate.
- Offer a clear **call to action** and the next question you would investigate.

**Common mistakes:** showing every analysis you did, burying the finding on slide 14, tiny text, inconsistent colours, no takeaway, and walking through a chart axis by axis instead of telling what it means.

**Reports and slides vs dashboards:** a report/slide is a curated narrative at a point in time; a dashboard is a living tool. Do not paste a dashboard into a slide and hope.

**Practice:** take one chart from the news; rewrite its headline to state the insight, remove clutter, add an annotation, and fix the axis. You will see why design choices matter.`],
    ['tools', 'Tools and code: matplotlib, Plotly, D3 and BI', `**Python**
~~~
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("sales.csv", parse_dates=["month"])
fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(df["month"], df["revenue"], color="#2f6fed", linewidth=2)
ax.set_title("Revenue grew 18% year over year")
ax.set_ylabel("Revenue (USD)")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
plt.show()
~~~
- **matplotlib:** the foundation; full control, more code. **seaborn:** statistical charts with good defaults (histograms, box plots, heatmaps) built on matplotlib. **Plotly / Altair / Bokeh:** interactive charts; Altair is declarative (Vega-Lite grammar).
- ~pandas~ ~.plot()~ gives a quick first look: ~df.groupby("region").revenue.sum().plot.bar()~.

**R:** **ggplot2** implements the grammar of graphics: ~ggplot(df, aes(x, y, colour = group)) + geom_line()~.

**JavaScript:** **D3** (low-level, bind data to SVG elements; maximum flexibility), **Chart.js** and **Recharts** (ready-made charts), **Vega-Lite** (declarative JSON specs).

**BI tools:** Tableau, Power BI, Looker Studio, Metabase, Superset, Grafana. They connect to databases, let non-programmers build dashboards, and handle sharing and permissions. Know when a quick BI chart beats custom code (most business reporting) and when code wins (custom, reproducible, embedded).

**Good habits:** keep chart code in a function so you can reuse it; set a consistent theme; save as **SVG/PDF** (vector) for print and **PNG** at a high resolution for slides; store the query or notebook alongside the chart so results are **reproducible**; and test charts with different data sizes and extreme values.

**Accessibility:** add alt text or a short data table for each chart, make sure colour contrast is sufficient, and allow keyboard access for interactive ones.`]
  ],
  q: [
    ['Which chart is best for comparing the sizes of several categories?', ['Pie chart with many slices', 'Sorted bar chart', '3D donut', 'Radar chart'], 1, 'Length from a common baseline is the most accurately read channel.'],
    ['Why must bar charts start at zero?', ['Tradition', 'Bar length encodes the value, so truncating distorts comparison', 'Software requires it', 'Colour contrast'], 1, 'A truncated baseline exaggerates differences.'],
    ['Which palette fits data with a meaningful midpoint such as profit versus loss?', ['Rainbow', 'Sequential', 'Diverging', 'Random'], 2, 'Diverging palettes use two hues meeting at a neutral centre.'],
    ['What is a good fix for overplotting in a scatter plot of 100,000 points?', ['Use bigger markers', 'Transparency, hexbin or density plots', 'Switch to a pie chart', 'Add 3D'], 1, 'Reducing opacity or aggregating makes dense regions visible.'],
    ['Why can dual-axis charts mislead?', ['They are slow', 'Adjusting the two scales can make unrelated series appear correlated', 'They cannot be labelled', 'They need more colours'], 1, 'The apparent relationship depends on the arbitrary scale choice.'],
    ['For a map comparing regions, what is usually better than raw counts?', ['Rates normalised by population', 'Bigger fonts', 'Brighter colours', 'Random order'], 0, 'Raw counts mostly show where more people live.'],
    ['What should an explanatory chart title do?', ['Describe the axes only', 'State the finding', 'Be as short as possible', 'Use jargon'], 1, 'Active headlines such as “Sales fell 12% after the price rise” tell the message.'],
    ['Which channel do people read most accurately?', ['Colour hue', 'Area', 'Position on a common scale', 'Volume'], 2, 'Position on a common scale beats length, angle, area and colour.'],
    ['What is a small multiples chart?', ['A tiny font', 'The same chart repeated for each category with shared axes', 'A multi-colour pie', 'A table'], 1, 'It lets viewers compare patterns across groups without clutter.'],
    ['What is a vanity metric?', ['A metric that is hard to compute', 'A number that looks impressive but does not guide decisions', 'A KPI with a target', 'A guardrail'], 1, 'Total signups without retention is a typical example.']
  ],
  c: [
    ['viz-channel', 'Best-to-worst visual channels?', 'Position on a common scale, then length, angle/slope, area, volume, colour saturation/hue.'],
    ['viz-bar', 'Bar chart rule?', 'Start the axis at zero, sort by value unless the order is natural.'],
    ['viz-line', 'When use a line chart?', 'To show change over time, for one or a few series.'],
    ['viz-hist', 'Histogram vs bar chart?', 'A histogram bins one numeric variable to show its distribution; a bar chart compares categories.'],
    ['viz-box', 'What does a box plot show?', 'Median, quartiles (the box), the typical range (whiskers) and outliers.'],
    ['viz-scatter', 'Use of a scatter plot?', 'To show the relationship between two numeric variables and spot clusters and outliers.'],
    ['viz-heat', 'When use a heatmap?', 'For a matrix of values such as correlations or counts by hour and day.'],
    ['viz-choro', 'Choropleth caution?', 'Map rates not counts, and remember large areas dominate visually.'],
    ['viz-rainbow', 'Why avoid rainbow colour scales?', 'They create false boundaries, are not ordered perceptually and fail for colour-blind readers. Use viridis or a single-hue scale.'],
    ['viz-cat', 'How many categorical colours?', 'About 6 to 8 at most; then group, facet or label directly.'],
    ['viz-ink', 'Data-ink ratio?', 'Tufte: maximise the share of ink that shows data; remove chartjunk.'],
    ['viz-radius', 'Bubble size pitfall?', 'Scale area, not radius, by the value; radius scaling exaggerates differences.'],
    ['viz-dual', 'Danger of dual axes?', 'Arbitrary scales can suggest false correlation; use aligned stacked charts instead.'],
    ['viz-dash', 'Dashboard rule of thumb?', 'About 5 to 9 visuals, key KPIs top-left, context for each number, fast load.'],
    ['viz-story', 'Explanatory structure?', 'Context, insight, recommendation; lead with the answer.'],
    ['viz-tools', 'Python viz stack?', 'matplotlib (base), seaborn (statistical), Plotly/Altair (interactive).']
  ]
});
