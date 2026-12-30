title: Differential Equations
group: Math
level: College level
blurb: Equations about change: how populations grow, coffee cools and springs bounce, and how to solve them.

# First steps
> What the equation says before you solve it.
## What a differential equation is | read a differential equation and check a solution
An ordinary equation asks for a number. A differential equation asks for a function. It tells you how something changes, and you must find the thing itself. For example,

$$\frac{dy}{dt} = 2y$$

says: the rate at which $y$ grows is twice $y$. The order is the highest derivative that appears, so this one is first order.

To check a solution, put it in. Try $y = 5e^{2t}$. Its derivative is $10e^{2t}$, and $2y$ is also $10e^{2t}$. It works. So does any $y = Ce^{2t}$, a whole family, one for each constant $C$. An initial condition such as $y(0) = 5$ picks out one. Checking is much easier than solving, so always do it.
## Slope fields | sketch solutions from a slope field
You can see the solutions without solving. The equation $y' = f(t, y)$ gives a slope at each point of the plane. Draw a short line with that slope at many points, and you have a slope field. A solution is a curve that follows the lines, as a leaf follows a stream.

Take $y' = y(1 - y)$. At $y = 0$ and $y = 1$ the slope is zero, so these are flat solutions, called equilibria. Between them the slope is positive, so curves climb toward 1. Above 1 it is negative, so they fall toward 1. Hence 1 is stable: start near it and you move closer. And 0 is unstable: start a little above it and you move away. You know how every solution ends, and have done no calculus.
## Euler's method | step along a solution by hand
Most differential equations in real life have no neat formula. Then we walk. Start at the known point, find the slope there, take a small step in that direction, and repeat:

$$y_{n+1} = y_n + h\,f(t_n, y_n)$$

Take $y' = y$ with $y(0) = 1$, and steps of $h = 0.5$. First step: $1 + 0.5 \cdot 1 = 1.5$. Second: $1.5 + 0.5 \cdot 1.5 = 2.25$. So the method says $y(1) \approx 2.25$. The true value is $e \approx 2.718$. We were too low as the curve bends up and each step follows a straight line. Halve the step and the error is cut to about half. Computers use cleverer steps, such as Runge-Kutta, but the idea is the same.

# First-order equations
> Two methods that solve most of them.
## Separation of variables | solve a separable equation
If you can get all the $y$ on one side and all the $t$ on the other, integrate both sides. Take $y' = ty$ with $y(0) = 3$.

$$\frac{dy}{y} = t\,dt \quad\Rightarrow\quad \ln|y| = \frac{t^2}{2} + C$$

Raise $e$ to both sides: $y = Ae^{t^2/2}$, where $A$ stands for the constant. Now use the start: $y(0) = A = 3$, so $y = 3e^{t^2/2}$.

Two traps. Add the constant at the moment you integrate, not at the end, or it lands in the wrong place. And when you divide by $y$, you leave out the case $y = 0$. Check by hand if it is a solution too. Here it is.
## Linear equations and integrating factors | solve a first-order linear equation
A linear equation has the form $y' + p(t)y = q(t)$. The trick is to multiply it by something that turns the left side into the derivative of a product. That something is $\mu = e^{\int p\,dt}$.

Take $y' + 2y = 6$ with $y(0) = 0$. Here $\mu = e^{2t}$. Multiply:

$$\left(e^{2t}y\right)' = 6e^{2t}$$

Integrate: $e^{2t}y = 3e^{2t} + C$, so $y = 3 + Ce^{-2t}$. The start gives $C = -3$, hence $y = 3 - 3e^{-2t}$. Look at what it means. The part with $e^{-2t}$ fades away, called the transient. What stays, 3, is the steady state. You could have found it at once: set $y' = 0$ and get $2y = 6$.
## Growth, cooling and mixing | build an equation from a story
Turn words into rates. "Grows in proportion to its size" is $P' = kP$, and so $P = P_0e^{kt}$. It doubles every $\ln 2 / k$. With $k = 0.05$ a year, that is about 13.9 years.

Nothing grows forever. The logistic equation $P' = kP(1 - P/M)$ slows down as $P$ gets close to $M$, the most the place can feed. Growth is fastest at half of $M$. Newton's law of cooling says that a cup cools at a rate that fits the gap between it and the room: $T' = -k(T - T_{room})$. For tanks, use rate in minus rate out. If 5 liters a minute flow in with 2 grams of salt a liter, and 5 flow out of a mixed 100-liter tank, then $S' = 10 - \frac{5S}{100}$. In the end the salt settles at 200 grams.

# Second-order equations
> Springs, swings and circuits.
## The characteristic equation | solve a second-order equation with constant coefficients
Newton's law, $F = ma$, has a second derivative in it, so second-order equations are everywhere. For $ay'' + by' + cy = 0$, guess $y = e^{rt}$. Each derivative brings down an $r$, and what is left is ordinary algebra:

$$ar^2 + br + c = 0$$

Take $y'' - 5y' + 6y = 0$. Then $r^2 - 5r + 6 = 0$ gives $r = 2$ and $r = 3$, so $y = C_1e^{2t} + C_2e^{3t}$. There are two constants, so you need two facts, such as the place and the speed at the start. If the root is double, use $e^{rt}$ and $te^{rt}$. The sum of two solutions is again a solution, since the equation is linear. This is called superposition.
## Springs and damping | describe the three kinds of damping
A mass on a spring obeys $mx'' + cx' + kx = 0$, where $k$ is the stiffness and $c$ the friction. With no friction, $x$ swings like a cosine for ever, at $\omega = \sqrt{k/m}$. A stiffer spring is quicker, and a heavier mass is slower.

With friction, look at $c^2 - 4mk$. If it is negative, the roots are complex, $r = \alpha \pm \beta i$. That gives $e^{\alpha t}$ times sines and cosines of $\beta t$: a swing that dies away, called underdamped. If it is positive, there is no swing, and it creeps back: overdamped. If it is zero, it is critically damped, the fastest way back without overshooting. That is what you want for a car's shock absorber or a door closer.
## Forcing and resonance | find a particular solution and explain resonance
Now push the system: $x'' + 4x = 12$. The full answer is the solution without the push, plus any one solution with it. Try a constant: $x = 3$ works. So $x = C_1\cos 2t + C_2\sin 2t + 3$. The rule of thumb is to guess something shaped like the push: a polynomial for a polynomial, sines and cosines for a sine.

If the push comes at the system's own frequency, as in $x'' + 4x = \cos 2t$, that guess fails, since it already solves the equation without a push. Multiply by $t$, and get $x = \frac{t}{4}\sin 2t$. It grows without end. This is resonance. It is how you get high on a swing with small pushes. In real things friction sets a limit, but engineers still work hard to keep the two frequencies apart.

# Systems and transforms
> Many unknowns at once, and a powerful shortcut.
## Systems and the phase plane | tell from eigenvalues how a system behaves
Often two things change each other. Write them together: $\mathbf{x}' = A\mathbf{x}$, with a matrix $A$. If $\mathbf{v}$ is an eigenvector of $A$ with eigenvalue $\lambda$, then $e^{\lambda t}\mathbf{v}$ is a solution. The whole answer is a mix of these.

Plot one unknown against the other, and you get the phase plane, a map of all that can happen. The eigenvalues tell the story. Both negative: everything falls into the middle, a stable node. Both positive: everything flies out. One of each: a saddle, which is unstable. Complex: spirals, going in if the real part is negative and out if it is positive. Purely imaginary: closed loops for ever. To find them, use the trace and determinant: $\lambda^2 - \text{tr}(A)\lambda + \det(A) = 0$.
## Predators and disease | explain what two famous systems predict
Let $x$ be rabbits and $y$ foxes. The Lotka-Volterra equations are $x' = ax - bxy$ and $y' = -cy + dxy$. Rabbits grow alone and are lost when they meet foxes. Foxes die alone and grow when they meet rabbits. There is a balance at $x = c/d$ and $y = a/b$. Around it the two go in loops, the foxes always a little behind.

For a disease, split people into susceptible, infected and recovered, as shares of the whole: $S' = -\beta SI$, $I' = \beta SI - \gamma I$, $R' = \gamma I$. Infection grows only while $\beta S > \gamma$. At the start $S$ is about 1, so what matters is $R_0 = \beta/\gamma$. If it is above 1, the disease spreads. Once enough people are immune that $S$ is under $1/R_0$, it dies out. That is herd immunity. If $R_0 = 4$, three quarters must be immune.
## The Laplace transform | use a Laplace transform on a simple equation
The Laplace transform turns calculus into algebra:

$$\mathcal{L}\{f\} = F(s) = \int_0^\infty e^{-st}f(t)\,dt$$

You mostly use a table: $1 \to \frac{1}{s}$, $e^{at} \to \frac{1}{s-a}$, $\sin bt \to \frac{b}{s^2+b^2}$. The key rule is that a derivative becomes $sF(s) - f(0)$, so the start is built in.

Solve $y' + 2y = 6$ with $y(0) = 0$ again. Transform: $sY + 2Y = \frac{6}{s}$, so $Y = \frac{6}{s(s+2)}$. Split it with partial fractions: $\frac{3}{s} - \frac{3}{s+2}$. Read the table backward: $y = 3 - 3e^{-2t}$, the same as before. It is slow for easy equations, but shines when the push is a switch turned on at some moment, or a sudden blow.
