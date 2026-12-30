title: Data Science
group: Computers
level: High school
blurb: Ask a question, clean the data, find the pattern and tell the truth about it, with Python along the way.

# Working with data
> Questions, tables and tidying up.
## Asking a good question | turn a vague idea into a question data can answer
Data science joins statistics, programming and knowledge of a subject. It begins with a question, not a computer. "Is our school healthy?" is too vague. "Do students who sleep at least eight hours miss fewer days?" can be measured.

Decide what each row stands for. If one row is one student, then sleep and absences are columns. Next ask where the data comes from and who is missing. A survey about internet use that is done only online will miss people without internet. Data always has a history, and knowing it protects you from wrong conclusions. The work then goes around in a loop: ask, collect, clean, explore, model, share, and ask again.
## Tables in Python | load a table and pick rows and columns
Most data science in Python uses a library called pandas. Its table is a DataFrame.

```python
import pandas as pd

df = pd.read_csv("students.csv")
print(df.head())        # first five rows
print(df.shape)         # (rows, columns)
print(df["sleep"].mean())

rested = df[df["sleep"] >= 8]
print(rested["absences"].mean())
print(df.sort_values("sleep").tail(3))
```

A CSV file is plain text with commas between values. `df["sleep"]` picks a column. A condition inside the brackets keeps only the rows where it is true. To combine conditions, put each in parentheses and use `&` for and, or `|` for or. Always look at a few rows before you calculate anything.
## Cleaning data | decide what to do with missing and odd values
Real data is messy. The same city may appear as "NYC," "New York" and "new york." An age may be 999 because someone used it to mean unknown. Dates may be written in two orders.

```python
df["city"] = df["city"].str.strip().str.lower()
df = df.drop_duplicates()
print(df.isna().sum())          # missing values per column
df = df[df["age"].between(5, 110)]
```

For missing values you can drop the rows, fill them in or leave them marked. Each choice can change the answer, so say what you did. Ask why they are missing. If the tired students skipped the survey, the average sleep will look too good. Never change the original file. Write the steps as code, so that anyone can repeat them.

# Seeing patterns
> Summaries and charts that tell the truth.
## Summaries | choose between the mean and the median
The mean is the total divided by the count. The median is the middle value when they are in order. If five friends earn 20, 22, 25, 28 and 30 thousand, the mean and median are both 25. Replace the 30 with 300 and the mean jumps to 79, while the median stays at 25. For incomes and house prices, the median is usually more honest.

Spread matters too. The range runs from smallest to largest. The interquartile range covers the middle half. The standard deviation tells about how far values sit from the mean. Groups can hide in an average, so split the data: `df.groupby("grade")["sleep"].mean()` gives one mean for each grade.
## Choosing a chart | match a chart to the question
Use a line chart for change over time, a bar chart to compare categories, a histogram for the shape of one number, and a scatter plot for the relationship between two numbers. A pie chart works only for a few parts of one whole, and people judge angles less well than lengths.

```python
import matplotlib.pyplot as plt

plt.scatter(df["sleep"], df["score"])
plt.xlabel("Hours of sleep")
plt.ylabel("Test score")
plt.title("Sleep and test scores")
plt.show()
```

Label both axes with units. Give the chart a title that states the finding. Use color to mean something, and do not depend on red against green alone, because some people cannot tell them apart.
## Charts that mislead | spot a misleading chart
The bars of a bar chart must start at zero, since we compare their lengths. Starting at 95 makes 96 and 98 look worlds apart. A line chart may start elsewhere if it is clearly marked. Other tricks include choosing only the months that fit a story, using two different scales on one chart, and drawing pictures that grow in both height and width, so that twice as much looks four times as large.

Ask what is being counted and out of how many. "Accidents doubled" could mean from one to two. A map of total cases often just shows where people live, so use a rate, such as cases per 100,000 people. When you make charts yourself, ask whether a reader who took a quick look would come away with the truth.

# Drawing conclusions
> What data can and cannot prove.
## Correlation and cause | give other explanations for a correlation
Correlation, written r, runs from -1 to 1. Near 1, two things rise together. Near -1, one falls as the other rises. Near 0, there is no straight-line pattern, though there may be a curve, so always look at the plot.

Correlation alone does not show cause. Ice cream sales and drownings rise together because of hot weather, which is a hidden cause called a confounder. The cause may also run the other way, or the match may be chance. If you compare hundreds of things, some will match by luck. The best evidence comes from an experiment that assigns people to groups at random, because then the groups differ only by chance and by what you changed.
## Samples and uncertainty | explain what a margin of error means
We usually study a sample and want to know about a larger population. A random sample gives everyone a known chance to be picked. A large sample does not repair a biased one. In 1936 a magazine polled more than two million people and predicted the wrong winner of the US presidential election, because its lists leaned toward wealthier people and those who replied were not typical.

Even a fair sample varies. A margin of error describes that. For a simple random sample it is roughly $1/\sqrt{n}$ at 95 percent confidence, so 1,000 people give about 3 points. To cut it in half you need four times as many people. If one candidate has 51 percent and another 49, with a margin of 3, the poll does not tell you who is ahead.
## Making predictions | explain why a model is tested on new data
A model is a simple description used to predict. The simplest is a straight line. If score = 50 + 4 × sleep, then 7 hours predicts 78, and each extra hour goes with 4 more points. The gap between the prediction and the real value is the residual.

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    df[["sleep"]], df["score"], random_state=1)
model = LinearRegression().fit(X_train, y_train)
print(model.score(X_test, y_test))
```

Hold back some data and test on it. A model that has only memorized its examples does well on them and badly on new ones, which is called overfitting. Do not trust a line far outside the data. It might predict that 20 hours of sleep gives a score of 130.

# Data and people
> Fairness, privacy and telling the story.
## Bias in data | explain how fair-looking code can give unfair results
A model learns from the past, including its unfairness. If a company mostly hired men, a model trained on those choices may score women lower without anyone writing such a rule. Removing the column for gender may not help, because other columns, such as clubs or schools, can stand in for it.

Check results separately for each group, not only overall. A system that is 95 percent accurate might be 99 percent accurate for one group and 80 for another. Researchers found gaps like this in face-analysis systems in 2018, with the most errors for women with darker skin. Ask who is helped, who could be harmed, who can appeal, and whether the system should be built at all.
## Privacy | explain why removing names is not enough
Taking out names does not make data anonymous. In the 1990s, the researcher Latanya Sweeney showed that a birth date, a ZIP code and a sex are enough to identify most people in the United States, and she found a governor's medical records that way.

Collect only what you need, keep it only as long as you need it, and protect it. Ask permission in words that people understand. Report groups rather than individuals, and hide very small groups. Laws such as the European Union's GDPR give people rights over their data, including the right to see it and, in many cases, to have it deleted. A good test is to ask how you would feel if the row were about you.
## Telling the story | present a finding honestly in one minute
Begin with the answer, not with your method. "Students who sleep eight hours or more missed two fewer days" is better than ten slides about cleaning. Then show one clear chart, and say what it means for the listener.

Be open about limits: how many people were in the data, who was missing, and what else could explain the result. Use "is linked to" instead of "causes" unless you ran an experiment. Give numbers that people can feel, such as "3 in every 10 students" rather than "0.3." Share your code and data when you can, so that others can check you. If someone finds a mistake, thank them and fix it, because that is how the work gets better.
