title: Calculus Honors
base: calculus
group: Math
level: High school honors
blurb: Everything in Calculus, with harder integrals, curves in motion, and series that add up forever.

# Limits and derivatives
## L'Hopital's rule | evaluate limits that look like 0/0
If the top and bottom of a fraction both go to 0, or both grow without limit, the limit is undecided, or indeterminate. L'Hopital's rule says that you may take the derivative of the top and of the bottom separately and try again: $\lim \frac{f(x)}{g(x)} = \lim \frac{f'(x)}{g'(x)}$, if the second limit exists.

For $\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$, the first try gives $\frac{0}{0}$. Differentiate: $\frac{e^x - 1}{2x}$, still $\frac{0}{0}$. Again: $\frac{e^x}{2}$, which goes to $\frac12$. Always check that the form is $\frac00$ or $\frac{\infty}{\infty}$ first. This is not the quotient rule. Forms such as $0 \cdot \infty$ must be rewritten as a fraction before you use it.
# Integrals
## Integration by parts and partial fractions | choose a method for a harder integral
Integration by parts undoes the product rule: $\int u\,dv = uv - \int v\,du$. Choose $u$ to be the part that gets simpler when you differentiate it. For $\int x e^x\,dx$, let $u = x$ and $dv = e^x\,dx$. Then the integral is $xe^x - \int e^x\,dx = xe^x - e^x + C$.

When the bottom of a fraction factors, split it. $\frac{1}{x^2 - 1} = \frac{1/2}{x - 1} - \frac{1/2}{x + 1}$, so its integral is $\frac12 \ln|x - 1| - \frac12 \ln|x + 1| + C$. Before anything harder, look for a simple substitution. Check any answer by differentiating it.
## Improper integrals | decide whether an endless area is finite
An improper integral has an infinite limit, or a function that shoots up somewhere in the interval. Replace the problem spot with a letter and take a limit. $\int_1^\infty \frac{1}{x^2}\,dx = \lim_{b \to \infty}\left(1 - \frac1b\right) = 1$. The region goes on forever, but its area is exactly 1. We say that the integral converges.

$\int_1^\infty \frac1x\,dx = \lim_{b \to \infty} \ln b$ grows without limit, so it diverges. In general, $\int_1^\infty \frac{1}{x^p}\,dx$ converges when $p > 1$ and diverges when $p \le 1$. Being close to 0 is not enough. The function has to get there fast enough.
# Using integrals
## Logistic growth and Euler's method | model growth that levels off
Real populations run out of room. The logistic equation $\frac{dP}{dt} = kP\left(1 - \frac{P}{M}\right)$ grows almost exponentially when $P$ is small and levels off at the carrying capacity $M$. Growth is fastest at $P = \frac M2$.

If you cannot solve an equation, step along it. Euler's method uses the slope at each point to guess the next: $y_{new} = y_{old} + \text{slope} \cdot \Delta x$. For $\frac{dy}{dx} = x + y$ with $y(0) = 1$ and steps of 0.5, the first slope is 1, so $y(0.5) \approx 1.5$. There the slope is 2, so $y(1) \approx 2.5$. The true value is about 3.44. Smaller steps bring you closer.
# Curves and motion
> Paths that ordinary functions cannot draw.
## Parametric equations | find the slope and speed of a moving point
Let a third variable, often time, control both coordinates: $x = f(t)$ and $y = g(t)$. Now a path can loop and cross itself. The slope is $\frac{dy}{dx} = \frac{dy/dt}{dx/dt}$, as long as $dx/dt \ne 0$.

Speed is $\sqrt{\left(\frac{dx}{dt}\right)^2 + \left(\frac{dy}{dt}\right)^2}$, and the distance traveled is the integral of speed. For $x = 3\cos t$, $y = 3\sin t$, the speed is always 3. From $0$ to $2\pi$ the distance is $6\pi$, the distance around a circle of radius 3. For the second derivative, differentiate $\frac{dy}{dx}$ with respect to $t$ and divide by $\frac{dx}{dt}$ again.
## Polar curves | find the area inside a polar curve
Polar coordinates give a distance $r$ from the center and an angle $\theta$. To convert, use $x = r\cos\theta$ and $y = r\sin\theta$. $r = 2$ is a circle, and $r = 1 + \cos\theta$ is a heart-shaped curve called a cardioid.

Area comes from thin slices of pie, not rectangles: $A = \frac12\int r^2\,d\theta$. For the cardioid, from 0 to $2\pi$: $\frac12\int (1 + 2\cos\theta + \cos^2\theta)\,d\theta = \frac12(2\pi + 0 + \pi) = \frac{3\pi}{2}$. Sketch the curve first. Many polar curves trace themselves twice, and then you would count the area twice.
## Vectors and arc length | describe motion in a plane with vectors
A position vector $\langle x(t), y(t)\rangle$ points to where an object is. Its derivative is velocity, and the derivative of that is acceleration. Work with each part on its own. Speed is the length of the velocity vector.

If $\vec v = \langle 2t, 3\rangle$ and the object starts at $(1, 0)$, then its position is $\langle 1 + t^2, 3t\rangle$. At $t = 2$ it is at $(5, 6)$ with speed $\sqrt{4^2 + 3^2} = 5$. For the graph of a function, the length from $a$ to $b$ is $\int_a^b \sqrt{1 + [f'(x)]^2}\,dx$. Many of these cannot be done by hand, so use a calculator for the last step.
# Infinite series
> Adding forever and getting an answer.
## Convergence | tell whether a series adds up to a number
A series converges if its running totals approach one number. A geometric series $a + ar + ar^2 + \dots$ converges to $\frac{a}{1 - r}$ when $|r| < 1$. So $1 + \frac12 + \frac14 + \dots = 2$.

If the terms do not go to 0, the series diverges. The reverse is not true: the harmonic series $1 + \frac12 + \frac13 + \dots$ has terms that go to 0, yet it grows without limit. A p-series $\sum \frac{1}{n^p}$ converges when $p > 1$. You can also compare a series with one that you already know.
## Convergence tests | choose a test for a series
The ratio test looks at $L = \lim\left|\frac{a_{n+1}}{a_n}\right|$. If $L < 1$ the series converges, if $L > 1$ it diverges, and if $L = 1$ you learn nothing. It is best for factorials and powers. For $\sum \frac{2^n}{n!}$, the ratio is $\frac{2}{n+1}$, which goes to 0, so it converges.

An alternating series, whose signs switch, converges if its terms shrink steadily to 0. The error after stopping is no larger than the next term. $1 - \frac12 + \frac13 - \dots$ converges to $\ln 2$, although it would diverge if every sign were plus. That is called conditional convergence. If it converges even with all plus signs, the convergence is absolute.
## Taylor series | approximate a function with a polynomial
A Taylor polynomial copies a function near a point by matching its value and its derivatives there: $f(a) + f'(a)(x - a) + \frac{f''(a)}{2!}(x - a)^2 + \dots$ Centered at 0, it is called a Maclaurin series.

Learn these: $e^x = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \dots$, $\sin x = x - \frac{x^3}{3!} + \frac{x^5}{5!} - \dots$ and $\cos x = 1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \dots$ They work for every $x$. With three terms, $\sin(0.5) \approx 0.5 - 0.020833 + 0.000260 = 0.479427$, and the true value is $0.479426$. For other series, use the ratio test to find the interval where they work, and check both ends separately.
