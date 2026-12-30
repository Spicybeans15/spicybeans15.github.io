title: Calculus (AP level)
group: Math
level: High school, AP level
blurb: Limits, derivatives and integrals, matched to a first college course. Not connected to the College Board.

# Limits and derivatives
> Slope at a single point.
## Limits and continuity | evaluate a limit algebraically
A limit is the value a function approaches. If $f$ is continuous at $a$, the limit there is just $f(a)$. If substitution gives $\frac00$, rewrite. For $\lim_{x \to 0}\frac{\sqrt{x + 4} - 2}{x}$, multiply the top and bottom by $\sqrt{x + 4} + 2$ to get $\frac{x}{x(\sqrt{x + 4} + 2)}$, which approaches $\frac14$.

One limit to remember is $\lim_{x \to 0}\frac{\sin x}{x} = 1$, with $x$ in radians. The intermediate value theorem says that a continuous function on $[a, b]$ takes every value between $f(a)$ and $f(b)$. So if $f(1) < 0$ and $f(2) > 0$, there is a zero between 1 and 2.
## The derivative | explain what a derivative means and use the power rule
The derivative of $f$ is $f'(x) = \lim_{h \to 0}\frac{f(x + h) - f(x)}{h}$. It is the slope of the tangent line and the instantaneous rate of change. If $f$ is position, $f'$ is velocity.

The power rule says that the derivative of $x^n$ is $nx^{n-1}$. Constants multiply through, and sums can be done term by term, so $f(x) = 4x^3 - 5x + 7$ has $f'(x) = 12x^2 - 5$. Also learn $(\sin x)' = \cos x$, $(\cos x)' = -\sin x$, $(e^x)' = e^x$ and $(\ln x)' = \frac1x$. A function with a derivative at a point is continuous there, but a continuous function such as $|x|$ can have a corner with no derivative.
## Product, quotient and chain rules | differentiate a combined function
For a product, $(fg)' = f'g + fg'$. For a quotient, $\left(\frac fg\right)' = \frac{f'g - fg'}{g^2}$. So $(x^2\sin x)' = 2x\sin x + x^2\cos x$.

For a function inside another, use the chain rule: $\frac{d}{dx}f(g(x)) = f'(g(x))\,g'(x)$. Differentiate the outside, leave the inside alone, then multiply by the derivative of the inside. For $(3x^2 + 1)^5$, the result is $5(3x^2 + 1)^4 \cdot 6x = 30x(3x^2 + 1)^4$. Forgetting the inside derivative is the most common mistake in calculus.

# Using derivatives
> Rates, shapes and best values.
## Implicit differentiation and related rates | relate two changing quantities
When $y$ is not isolated, differentiate both sides and treat $y$ as a function of $x$. For $x^2 + y^2 = 25$: $2x + 2y\frac{dy}{dx} = 0$, so $\frac{dy}{dx} = -\frac xy$. At $(3, 4)$ the slope is $-\frac34$.

Related rates use the same idea with time. A 10-foot ladder slides so that its base moves away at 2 feet per second. With $x^2 + y^2 = 100$, we get $x\frac{dx}{dt} + y\frac{dy}{dt} = 0$. When $x = 6$, $y = 8$, so $\frac{dy}{dt} = -\frac{6 \cdot 2}{8} = -1.5$ feet per second. Substitute the numbers only after differentiating.
## Shapes of graphs | find maxima, minima and inflection points
Where $f' > 0$, $f$ rises. Where $f' < 0$, it falls. Critical points are inputs in the domain where $f'$ is zero or undefined. If $f'$ changes from positive to negative there, $f$ has a local maximum.

The second derivative describes bending. Where $f'' > 0$ the graph is concave up, like a cup. An inflection point is where the concavity changes. For $f(x) = x^3 - 3x$, $f'(x) = 3x^2 - 3$ is zero at $\pm1$. $f''(x) = 6x$ is negative at $-1$ and positive at $1$, so there is a local maximum at $-1$, a local minimum at $1$ and an inflection point at $0$.
## Optimization and the mean value theorem | find the best value in a real situation
To optimize, write the quantity as a function of one variable, find its critical points, and compare values, including the endpoints. With 40 meters of fence for a rectangle, the sides are $x$ and $20 - x$, so the area is $A = 20x - x^2$. $A' = 20 - 2x = 0$ at $x = 10$, so a 10 by 10 square is best, with area 100.

The mean value theorem says that if $f$ is continuous on $[a, b]$ and differentiable inside, then at some point $f'(c) = \frac{f(b) - f(a)}{b - a}$. If you drive 120 miles in 2 hours, at some moment your speed was exactly 60.

# Integrals
> Adding up tiny pieces.
## Area and Riemann sums | estimate the area under a curve
To estimate the area under a curve, slice it into thin rectangles and add their areas. This is a Riemann sum. For $f(x) = x^2$ on $[0, 2]$ with 4 right-hand rectangles of width 0.5, the sum is $0.5(0.25 + 1 + 2.25 + 4) = 3.75$. The true area is $\frac83 \approx 2.67$. The estimate is high because $f$ is increasing and we used right endpoints.

As the rectangles get thinner, the sums approach the definite integral, $\int_a^b f(x)\,dx$. Area below the x-axis counts as negative.
## The fundamental theorem of calculus | evaluate a definite integral
An antiderivative of $f$ is a function $F$ with $F' = f$. The fundamental theorem links slopes and areas: $\int_a^b f(x)\,dx = F(b) - F(a)$, for continuous $f$. So $\int_0^2 x^2\,dx = \frac{2^3}{3} - 0 = \frac83$.

The other half says $\frac{d}{dx}\int_a^x f(t)\,dt = f(x)$. Differentiation and integration undo each other. An indefinite integral needs a constant, because the derivative of a constant is 0: $\int 6x^2\,dx = 2x^3 + C$. If $f$ is a rate, its integral is the total change. Integrating velocity gives displacement.
## Substitution | reverse the chain rule
Substitution undoes the chain rule. Look for an inside function whose derivative also appears. For $\int 2x(x^2 + 1)^3\,dx$, let $u = x^2 + 1$, so $du = 2x\,dx$. The integral becomes $\int u^3\,du = \frac{u^4}{4} + C = \frac{(x^2 + 1)^4}{4} + C$.

With a definite integral, change the limits as well. For $\int_0^1 2x(x^2 + 1)^3\,dx$, $u$ runs from 1 to 2, so the value is $\frac{16}{4} - \frac14 = \frac{15}{4}$. Check any antiderivative by differentiating it.

# Using integrals
> Areas, volumes and equations about change.
## Area between curves and average value | find the area between two graphs
The area between two curves is the integral of the top minus the bottom. For $y = x$ and $y = x^2$, first find where they meet: $x = 0$ and $x = 1$. Between them the line is on top, so the area is $\int_0^1 (x - x^2)\,dx = \frac12 - \frac13 = \frac16$.

The average value of $f$ on $[a, b]$ is $\frac{1}{b - a}\int_a^b f(x)\,dx$. For $x^2$ on $[0, 3]$ it is $\frac13 \cdot 9 = 3$. If the curves cross, split the integral at the crossing, because the top and bottom switch.
## Volumes | find the volume of a solid by slicing
Slice a solid into thin pieces, find the area of each slice, and integrate. When a region is spun around the x-axis, each slice is a disk with area $\pi[f(x)]^2$. Spinning $y = \sqrt x$ from 0 to 4 gives $\pi\int_0^4 x\,dx = 8\pi$.

If there is a gap between the region and the axis, each slice is a washer: $\pi\int (R^2 - r^2)\,dx$, with outer radius $R$ and inner radius $r$. Square each radius separately. $R^2 - r^2$ is not $(R - r)^2$. For other shapes, use the known cross-section, such as $s^2$ for squares.
## Differential equations | solve a separable equation
A differential equation relates a function to its derivative. In a separable one, move each variable to its own side. For $\frac{dy}{dx} = 2xy$ with $y > 0$: $\frac{dy}{y} = 2x\,dx$, so $\ln y = x^2 + C$ and $y = Ae^{x^2}$. If $y(0) = 3$, then $A = 3$.

When something grows in proportion to its size, $\frac{dy}{dt} = ky$, the solution is $y = y_0e^{kt}$. This describes population growth, radioactive decay and continuous interest. A slope field draws a short line with the correct slope at many points, so you can see the solutions without solving.
