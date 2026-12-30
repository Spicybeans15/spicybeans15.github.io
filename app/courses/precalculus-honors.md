title: Precalculus Honors
base: precalculus
group: Math
level: High school honors
blurb: Everything in Precalculus, with trig equations, parametric curves, complex powers and induction.

# Trigonometric identities and triangles
## Trigonometric equations | find every solution of a trig equation
Trig equations usually have endless solutions, because the functions repeat. To solve $2\sin x - 1 = 0$, get $\sin x = \frac12$. In one turn, sine equals $\frac12$ at $\frac{\pi}{6}$ and $\frac{5\pi}{6}$. All solutions are those angles plus any multiple of $2\pi$.

Some equations are quadratics in disguise. For $2\cos^2 x + 3\cos x + 1 = 0$, factor to $(2\cos x + 1)(\cos x + 1) = 0$. Then $\cos x = -\frac12$ or $\cos x = -1$. From $0$ up to $2\pi$, the solutions are $\frac{2\pi}{3}$, $\frac{4\pi}{3}$ and $\pi$. Avoid dividing by a trig function, since that can throw solutions away.
## The ambiguous case | decide how many triangles fit the facts
Knowing two sides and an angle that is not between them may give no triangle, one or two. Suppose $A = 30°$, $a = 6$ and $b = 10$. The law of sines gives $\sin B = \frac{10\sin 30°}{6} \approx 0.833$.

Two angles have that sine: $B \approx 56.4°$ and $B \approx 123.6°$. Check each. $30° + 56.4° < 180°$ works, and $30° + 123.6° = 153.6° < 180°$ works too, so there are two different triangles. If $a$ were 4, $\sin B$ would be 1.25, which is impossible, so no triangle would exist.
# Vectors and polar coordinates
## Parametric equations | describe motion with a parameter
Parametric equations give $x$ and $y$ separately in terms of a third variable, often time. The equations $x = 2t$, $y = t^2$ say where a point is at each moment, and also which way it is moving. Since $t = \frac{x}{2}$, the path is $y = \frac{x^2}{4}$. Eliminating $t$ gives the path but loses the timing.

A ball thrown at speed $v$ and angle $\theta$, with no air resistance, follows $x = vt\cos\theta$, $y = vt\sin\theta - \frac12 gt^2$. The equations $x = 3\cos t$, $y = 3\sin t$ trace a circle of radius 3 counterclockwise, because $x^2 + y^2 = 9$.
## Complex numbers in polar form | raise a complex number to a power
A complex number $a + bi$ can be plotted at the point $(a, b)$. In polar form it is $r(\cos\theta + i\sin\theta)$, where $r = \sqrt{a^2 + b^2}$. To multiply two complex numbers, multiply the distances and add the angles.

Repeating this gives De Moivre's theorem: $[r(\cos\theta + i\sin\theta)]^n = r^n(\cos n\theta + i\sin n\theta)$. To find $(1 + i)^8$, note that $r = \sqrt2$ and $\theta = \frac{\pi}{4}$. The power is $(\sqrt2)^8(\cos 2\pi + i\sin 2\pi) = 16$.
# Toward calculus
## Proof by induction | prove a statement for every whole number
Induction proves a statement for all whole numbers in two steps. First show that it is true for $n = 1$. Then show that if it is true for some $k$, it must be true for $k + 1$. Like dominoes, the first falls and each knocks over the next.

Prove $1 + 2 + \dots + n = \frac{n(n+1)}{2}$. For $n = 1$, both sides are 1. Now assume it for $k$. Adding $k + 1$ to both sides gives $\frac{k(k+1)}{2} + (k + 1) = \frac{(k+1)(k+2)}{2}$, which is the formula with $n = k + 1$. So it holds for every $n$.
## The limit definition of the derivative | compute a derivative from first principles
The slope of the line through two points on a graph is $\frac{f(x + h) - f(x)}{h}$. As $h$ shrinks to 0, that line turns into the tangent, and its slope is the derivative: $f'(x) = \lim_{h \to 0}\frac{f(x + h) - f(x)}{h}$.

For $f(x) = x^2$: $\frac{(x + h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h$. As $h \to 0$ this becomes $2x$. So at $x = 3$ the tangent has slope 6. You cannot simply set $h = 0$ at the start, because that gives $\frac00$. Simplify first, then take the limit.
