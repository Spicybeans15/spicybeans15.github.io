title: Algebra 2
group: Math
level: High school
blurb: Polynomials, logarithms, sequences and probability, building on Algebra.

# Functions and quadratics
> Moving graphs around, and solving every quadratic.
## Transforming graphs | predict how a change to a formula moves its graph
Start from a parent function such as $f(x) = x^2$. Adding outside the function moves the graph up or down: $x^2 + 3$ sits 3 units higher. Changing $x$ inside moves it sideways, in the direction that often surprises people: $(x - 4)^2$ moves 4 units right, because the smallest value now happens when $x = 4$.

Multiplying outside stretches the graph vertically. $2x^2$ is twice as tall at every $x$, and $-x^2$ flips the graph over the x-axis. Put together, $g(x) = -2(x - 4)^2 + 3$ is a parabola opening downward with its highest point at $(4, 3)$.
## Completing the square | rewrite a quadratic to find its vertex
A quadratic in the form $a(x - h)^2 + k$ shows its vertex, $(h, k)$. Completing the square gets you there. Take $x^2 + 6x + 2$. Half of 6 is 3, and $3^2 = 9$. Add and subtract 9: $(x^2 + 6x + 9) - 9 + 2 = (x + 3)^2 - 7$. The vertex is $(-3, -7)$.

The same move solves equations. If $(x + 3)^2 - 7 = 0$, then $(x + 3)^2 = 7$, so $x = -3 \pm \sqrt{7}$. Doing this to $ax^2 + bx + c = 0$ in general produces the quadratic formula.
## Complex numbers | solve a quadratic that has no real solutions
No real number squares to a negative, so mathematicians define $i$ with $i^2 = -1$. Then $\sqrt{-9} = 3i$. A complex number has the form $a + bi$. Add by combining like parts: $(2 + 3i) + (4 - i) = 6 + 2i$. Multiply as with binomials, then replace $i^2$: $(2 + 3i)(4 - i) = 8 - 2i + 12i - 3i^2 = 11 + 10i$.

The discriminant $b^2 - 4ac$ tells you what to expect. Positive gives two real solutions, zero gives one, and negative gives two complex ones. For $x^2 - 4x + 13 = 0$ it is $16 - 52 = -36$, so $x = \frac{4 \pm 6i}{2} = 2 \pm 3i$.

# Polynomials and rational functions
> Higher powers, and fractions made of polynomials.
## Graphs of polynomials | sketch a polynomial from its factors
The term with the highest power controls the ends of the graph. With an even degree and a positive leading coefficient, both ends rise. With an odd degree and a positive leading coefficient, the left end falls and the right end rises. A negative leading coefficient flips both.

Factors give the zeros. $p(x) = (x + 2)(x - 1)^2$ is zero at $-2$ and at $1$. The graph crosses the axis at $-2$. At $1$ the factor is squared, so the graph touches the axis and turns back. A polynomial of degree $n$ has at most $n$ real zeros and at most $n - 1$ turning points.
## Rational expressions | simplify and add algebraic fractions
A rational expression is a fraction of polynomials. Factor first, then cancel common factors: $\frac{x^2 - 9}{x^2 + 3x} = \frac{(x - 3)(x + 3)}{x(x + 3)} = \frac{x - 3}{x}$. The original was undefined at $x = -3$ and $x = 0$, and both restrictions still apply. Cancel only factors, never separate terms.

To add, use a common denominator, as with ordinary fractions: $\frac{1}{x} + \frac{2}{x + 1} = \frac{(x + 1) + 2x}{x(x + 1)} = \frac{3x + 1}{x(x + 1)}$.
## Radical equations | solve an equation with a root and catch false answers
To solve an equation with a square root, isolate the root and square both sides. For $\sqrt{x + 6} = x$, squaring gives $x + 6 = x^2$, so $x^2 - x - 6 = 0$ and $(x - 3)(x + 2) = 0$. The candidates are $3$ and $-2$.

Now check. $\sqrt{9} = 3$ works. $\sqrt{4} = 2$, which is not $-2$, so $-2$ fails. It is called an extraneous solution. Squaring can create these because $a^2 = b^2$ is true both when $a = b$ and when $a = -b$. Always test answers in the original equation.

# Exponentials and logarithms
> Growth, decay and the tool that undoes them.
## Exponential growth and decay | model a quantity that changes by a fixed percentage
When a quantity changes by the same percentage in each period, use $y = a(1 + r)^t$. Here $a$ is the starting amount, $r$ is the rate as a decimal and $t$ is the number of periods. 500 dollars growing 4% a year becomes $500(1.04)^{10} \approx 740$ dollars after 10 years.

For decay the rate is negative. A 20,000-dollar car losing 15% a year is worth $20000(0.85)^3 \approx 12283$ dollars after 3 years. Linear change adds the same amount each time, and exponential change multiplies by the same factor each time. That is why exponential growth eventually overtakes any straight line.
## Logarithms | switch between exponential and logarithmic form
A logarithm answers the question "what exponent?" $\log_2 8 = 3$ because $2^3 = 8$. In general, $\log_b x = y$ means $b^y = x$, where $b$ is positive and not 1. You can only take the logarithm of a positive number.

Two bases have special names. $\log x$ usually means base 10, and $\ln x$ means base $e \approx 2.718$. The laws of logs mirror the exponent rules: $\log(xy) = \log x + \log y$, $\log\frac{x}{y} = \log x - \log y$, and $\log x^n = n\log x$. There is no rule for $\log(x + y)$.
## Solving exponential equations | find an unknown exponent
When the unknown is an exponent, take logs of both sides. For $3^x = 20$, we get $x \ln 3 = \ln 20$, so $x = \frac{\ln 20}{\ln 3} \approx 2.73$. Check the size: $3^2 = 9$ and $3^3 = 27$, so an answer between 2 and 3 makes sense.

How long does money growing at 5% take to double? Solve $1.05^t = 2$: $t = \frac{\ln 2}{\ln 1.05} \approx 14.2$ years. For an equation with logs, go the other way. If $\log_2(x - 1) = 4$, then $x - 1 = 2^4 = 16$, so $x = 17$.

# Sequences and probability
> Patterns in lists of numbers, and counting chances.
## Arithmetic and geometric sequences | write a formula for a sequence
An arithmetic sequence adds the same number each time. In 5, 8, 11, 14 the common difference is 3, and the $n$th term is $a_n = a_1 + (n - 1)d$. The 20th term is $5 + 19(3) = 62$.

A geometric sequence multiplies by the same number each time. In 3, 6, 12, 24 the common ratio is 2, and $a_n = a_1 r^{n-1}$. The 10th term is $3 \cdot 2^9 = 1536$. To tell them apart, test whether the differences or the ratios stay the same.
## Series | add up a long list quickly
A series is the sum of a sequence. For an arithmetic series, pair the first and last terms: $S_n = \frac{n(a_1 + a_n)}{2}$. The whole numbers from 1 to 100 sum to $\frac{100(101)}{2} = 5050$.

For a geometric series, $S_n = a_1\frac{1 - r^n}{1 - r}$ when $r \ne 1$. For $3 + 6 + 12 + 24$, that is $3 \cdot \frac{1 - 16}{1 - 2} = 45$. If $|r| < 1$, even an endless geometric series has a finite sum, $\frac{a_1}{1 - r}$. So $\frac12 + \frac14 + \frac18 + \dots = \frac{1/2}{1 - 1/2} = 1$.
## Counting and probability | count outcomes with and without order
If one choice can be made in $m$ ways and the next in $n$ ways, together there are $mn$ ways. When order matters, count permutations: ${}_nP_r = \frac{n!}{(n - r)!}$. Gold, silver and bronze among 8 runners can go $8 \cdot 7 \cdot 6 = 336$ ways.

When order does not matter, count combinations: ${}_nC_r = \frac{n!}{r!(n - r)!}$. A committee of 3 from 8 people can be chosen in $\frac{336}{6} = 56$ ways. If 5 of the 8 are seniors, the chance that a random committee is all seniors is $\frac{{}_5C_3}{{}_8C_3} = \frac{10}{56} \approx 0.18$.
