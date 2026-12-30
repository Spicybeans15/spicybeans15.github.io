title: Algebra 2 Honors
base: algebra-2
group: Math
level: High school honors
blurb: Everything in Algebra 2, with matrices, conic sections, the binomial theorem and tougher proofs.

# Functions and quadratics
## Piecewise functions and inequalities | graph a function with several rules and solve a quadratic inequality
A piecewise function uses different rules on different parts of its domain. Let $f(x) = x + 2$ for $x < 1$ and $f(x) = x^2$ for $x \ge 1$. Near $x = 1$, the first rule heads toward 3, while the second gives $f(1) = 1$. The graph jumps, so $f$ is not continuous there. Mark the excluded endpoint with an open circle.

To solve $x^2 - x - 6 > 0$, find where the expression is zero: $x = 3$ and $x = -2$. These split the number line into three parts. Test a value in each. At $-3$ the expression is 6, at $0$ it is $-6$, and at $4$ it is 6. So the solution is $x < -2$ or $x > 3$.
# Polynomials and rational functions
## Rational roots and the fundamental theorem | find every zero of a polynomial
The fundamental theorem of algebra says that a polynomial of degree $n \ge 1$ has exactly $n$ complex zeros, counting repeats. With real coefficients, non-real zeros come in conjugate pairs, $a + bi$ and $a - bi$.

With integer coefficients, any rational zero must be a factor of the constant term over a factor of the leading coefficient. For $x^3 - 3x^2 + 4x - 12$, try factors of 12. At $x = 3$: $27 - 27 + 12 - 12 = 0$. Dividing by $x - 3$ leaves $x^2 + 4$, whose zeros are $\pm 2i$. All three zeros are $3$, $2i$ and $-2i$.
## Asymptotes of rational functions | find holes and asymptotes
Factor the numerator and denominator first. A factor that cancels completely leaves a hole. A factor left in the denominator gives a vertical asymptote. For $\frac{(x - 1)(x + 2)}{(x - 1)(x - 3)}$, there is a hole at $x = 1$ and a vertical asymptote at $x = 3$. The hole's height comes from the simplified form: $\frac{1 + 2}{1 - 3} = -\frac{3}{2}$.

For the ends of the graph, compare degrees. If the denominator's degree is larger, the horizontal asymptote is $y = 0$. If they are equal, it is the ratio of leading coefficients, here $y = 1$. If the numerator's degree is exactly one larger, divide to find a slanted asymptote.
# Sequences and probability
## The binomial theorem | expand a power of a binomial
Expanding $(a + b)^n$ by hand gets long. The binomial theorem gives each term: $\binom{n}{k}a^{n-k}b^k$, for $k$ from 0 to $n$. The coefficients are the rows of Pascal's triangle, where each number is the sum of the two above it. Row 4 is 1, 4, 6, 4, 1.

So $(x + 2)^4 = x^4 + 4x^3(2) + 6x^2(4) + 4x(8) + 16 = x^4 + 8x^3 + 24x^2 + 32x + 16$. You can also find one term alone. In $(x + 3)^7$, the $x^5$ term has $k = 2$: $\binom{7}{2}x^5 \cdot 9 = 189x^5$.
# Matrices and conics
> Tables of numbers that solve systems, and the curves cut from a cone.
## Matrices | multiply matrices and solve a system with an inverse
A matrix is a rectangular table of numbers. You can multiply $AB$ when the number of columns in $A$ equals the number of rows in $B$. Each entry is a row of $A$ times a column of $B$. $\begin{pmatrix}1 & 2\\3 & 4\end{pmatrix}\begin{pmatrix}5\\6\end{pmatrix} = \begin{pmatrix}17\\39\end{pmatrix}$. In general, $AB \ne BA$.

The determinant of $\begin{pmatrix}a & b\\c & d\end{pmatrix}$ is $ad - bc$. If it is not zero, the inverse is $\frac{1}{ad - bc}\begin{pmatrix}d & -b\\-c & a\end{pmatrix}$. A system written as $AX = B$ then has the single solution $X = A^{-1}B$. A zero determinant means there is no solution or infinitely many.
## Circles and parabolas | write equations from geometric descriptions
Slicing a double cone with a plane produces a circle, an ellipse, a parabola or a hyperbola. A circle with center $(h, k)$ and radius $r$ is $(x - h)^2 + (y - k)^2 = r^2$. To read $x^2 + y^2 - 6x + 4y = 3$, complete both squares: $(x - 3)^2 + (y + 2)^2 = 16$. The center is $(3, -2)$ and the radius is 4.

A parabola is the set of points equally far from a point, the focus, and a line, the directrix. With vertex at the origin and focus $(0, p)$, its equation is $x^2 = 4py$. This is why a dish antenna works: signals arriving parallel to the axis reflect to the focus.
## Ellipses and hyperbolas | tell the two apart and find their foci
In an ellipse, the distances to two foci add to a constant. In a hyperbola, they differ by a constant. Centered at the origin, an ellipse is $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$. When $a > b$, its foci are $(\pm c, 0)$ with $c^2 = a^2 - b^2$. For $\frac{x^2}{25} + \frac{y^2}{9} = 1$, $c = 4$.

A hyperbola has a minus sign: $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$. Its foci are $(\pm c, 0)$ with $c^2 = a^2 + b^2$, and its branches approach the lines $y = \pm\frac{b}{a}x$. Planets move in ellipses with the Sun at one focus.
