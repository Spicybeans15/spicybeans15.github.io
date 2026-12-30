title: Algebra Honors
base: algebra
group: Math
level: High school honors
blurb: Everything in Algebra, with harder equations, complex numbers, logarithms and sequences.

# Expressions and equations
## Absolute value equations and inequalities | solve absolute value equations and check for false solutions
The absolute value of a number is its distance from zero, so $|x| = 5$ has two solutions, 5 and −5. To solve $|2x - 3| = 7$, split it into two equations. $2x - 3 = 7$ gives $x = 5$, and $2x - 3 = -7$ gives $x = -2$. An equation such as $|x| = -4$ has no solution, because a distance cannot be negative.

Inequalities split in two different ways. $|x| < 5$ means the distance from zero is less than 5, so $-5 < x < 5$. $|x| > 5$ means it is more than 5, so $x < -5$ or $x > 5$. Always check answers when the variable appears on both sides. For $|x - 1| = 2x$, the two cases give $x = -1$ and $x = 1/3$. Substituting −1 gives $2 = -2$, which is false, so only $1/3$ works.
# Lines and systems
## Composite and inverse functions | build a composite function and find an inverse
Functions can be chained. $f(g(x))$ means apply $g$ first, then put the result into $f$. If $f(x) = 2x + 1$ and $g(x) = x^2$, then $f(g(3)) = f(9) = 19$, but $g(f(3)) = g(7) = 49$. Order matters.

An inverse function undoes another. To find it, write $y = 2x + 1$, swap the variables to get $x = 2y + 1$, and solve: $y = (x - 1)/2$. So $f^{-1}(x) = (x - 1)/2$. The −1 here is a label, not an exponent. You can check an inverse by composing: $f(f^{-1}(x))$ should give $x$. The graphs of a function and its inverse are mirror images across the line $y = x$. A function has an inverse function only if each output comes from exactly one input, so $x^2$ needs its inputs limited, for example to $x \ge 0$.
# Exponents and polynomials
## Polynomial division and the remainder theorem | divide a polynomial and use the remainder to test a factor
Polynomials can be divided much like whole numbers. Dividing $x^2 + 5x + 6$ by $x + 2$ gives $x + 3$ with remainder 0, so $x + 2$ is a factor. Dividing $x^2 + 5x + 7$ by $x + 2$ gives $x + 3$ with remainder 1.

The remainder theorem offers a shortcut: when a polynomial $p(x)$ is divided by $x - a$, the remainder is $p(a)$. To test whether $x - 2$ is a factor of $x^3 - 4x^2 + x + 6$, work out $p(2) = 8 - 16 + 2 + 6 = 0$. The remainder is 0, so it is a factor. Dividing leaves $x^2 - 2x - 3$, which factors into $(x - 3)(x + 1)$. The full factorization is $(x - 2)(x - 3)(x + 1)$, and the zeros are 2, 3 and −1.
# Quadratics and growth
## Complex numbers and the discriminant | tell how many real solutions a quadratic has and write complex ones
The part of the quadratic formula under the root, $b^2 - 4ac$, is called the discriminant. If it is positive, there are two real solutions. If it is zero, there is one. If it is negative, there are no real solutions, because no real number squared is negative.

To go further, mathematicians define $i$ so that $i^2 = -1$. A complex number has the form $a + bi$. Take $x^2 - 4x + 13 = 0$. The discriminant is $16 - 52 = -36$, and its square root is $6i$. The solutions are $(4 \pm 6i)/2 = 2 \pm 3i$. Complex numbers add part by part, and multiply like binomials: $(2 + 3i)(2 - 3i) = 4 - 9i^2 = 4 + 9 = 13$. The two solutions form a conjugate pair, which always happens when the coefficients are real.

# Logarithms and sequences
> Undoing exponents, and adding up patterns.
## What a logarithm is | convert between exponential and logarithmic form
A logarithm answers the question "what exponent?" Because $2^5 = 32$, we write $\log_2 32 = 5$. In general, $\log_b y = x$ means the same as $b^x = y$. When no base is written, a logarithm in a high school course usually has base 10. The natural logarithm, $\ln$, has base $e$, which is about 2.718.

A logarithm is the inverse of an exponential function. So $\log_{10} 1000 = 3$ and $\log_{10} 0.01 = -2$. The logarithm of 1 is 0 in every base, because any allowed base to the power 0 is 1. You cannot take the real logarithm of zero or of a negative number, since no power of a positive base gives those results. Logarithmic scales, such as pH, squeeze a huge range of values into small numbers.
## Logarithm rules and equations | use logarithm rules to solve for an exponent
Three rules come straight from the exponent rules. $\log(MN) = \log M + \log N$. $\log(M/N) = \log M - \log N$. $\log(M^k) = k \log M$. There is no rule for the logarithm of a sum, so $\log(M + N)$ cannot be split.

The third rule lets you bring an unknown exponent down. To solve $3^x = 20$, take logarithms of both sides: $x \log 3 = \log 20$, so $x = \log 20 / \log 3$, which is about 2.73. The same method shows how long money takes to double. At 6% yearly growth, solve $1.06^t = 2$, which gives $t = \log 2 / \log 1.06$, about 11.9 years. After solving an equation with logarithms, check each answer in the original. Reject any that would need the logarithm of a number that is not positive.
## Arithmetic and geometric sequences | find a term and a sum in each kind of sequence
An arithmetic sequence adds the same amount each time. With first term $a_1$ and common difference $d$, the nth term is $a_n = a_1 + (n - 1)d$. For 4, 7, 10, …, the 20th term is $4 + 19 \times 3 = 61$. The sum of the first $n$ terms is $n(a_1 + a_n)/2$, so the first 20 add to $20 \times 65 / 2 = 650$.

A geometric sequence multiplies by the same ratio $r$ each time, so $a_n = a_1 r^{n-1}$. For 3, 6, 12, …, the 8th term is $3 \times 2^7 = 384$. The sum of the first $n$ terms is $a_1(1 - r^n)/(1 - r)$, when $r$ is not 1. If $r$ is between −1 and 1, the terms shrink toward zero, and even an endless sum has a value: $a_1/(1 - r)$. For example, $1/2 + 1/4 + 1/8 + …$ adds up to 1.
