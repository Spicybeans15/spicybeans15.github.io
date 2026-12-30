title: Multivariable Calculus
group: Math
level: First-year college
blurb: Take calculus into three dimensions: surfaces, gradients, multiple integrals and vector fields. Start here after Calculus.

# Space and curves
> Points, vectors and motion in three dimensions.
## Points and vectors in space | find distances, dot products and cross products
A point in space needs three numbers, $(x, y, z)$. The distance from the origin is $\sqrt{x^2 + y^2 + z^2}$, the Pythagorean theorem used twice. A vector has a length and a direction, and we write $\vec{v} = \langle 1, 2, 2 \rangle$. Its length is $|\vec{v}| = \sqrt{1 + 4 + 4} = 3$.

The dot product gives a number: $\langle 1, 2, 2 \rangle \cdot \langle 3, 0, 1 \rangle = 3 + 0 + 2 = 5$. It also equals $|\vec{a}||\vec{b}|\cos\theta$, so it is zero exactly when two nonzero vectors are perpendicular. The cross product $\vec{a} \times \vec{b}$ gives a new vector that is perpendicular to both. Its length is the area of the parallelogram that they span. A plane is fixed by one point and one perpendicular vector: if $\langle a, b, c \rangle$ is the normal, the plane is $ax + by + cz = d$.
## Curves in space | find velocity, speed and arc length
A curve can be given by a vector that depends on time: $\vec{r}(t) = \langle \cos t, \sin t, t \rangle$. This one is a helix, like a spring. Differentiate each part to get the velocity: $\vec{r}'(t) = \langle -\sin t, \cos t, 1 \rangle$. Velocity points along the curve, and its length is the speed.

Here the speed is $\sqrt{\sin^2 t + \cos^2 t + 1} = \sqrt{2}$ at every moment. Add up speed over time to get the distance along the curve:

$$L = \int_a^b |\vec{r}'(t)| \, dt$$

One turn of the helix, from $0$ to $2\pi$, has length $2\pi\sqrt{2}$. Differentiate again for acceleration. Even at a steady speed there is acceleration if the direction changes, which is why you feel pushed in a turning car.
## Functions of two variables | read a surface from its graph and contour map
A function such as $f(x, y) = x^2 + y^2$ takes two numbers and gives one. Its graph is a surface: above each point $(x, y)$ on the floor, go up to height $z = f(x, y)$. This surface is a bowl.

A contour map shows the same thing from above. Each contour, or level curve, joins points where $f$ has the same value. For the bowl, $x^2 + y^2 = c$ is a circle, so the contours are rings. They crowd together where the surface is steep, just as on a hiking map. Slices help as well. Fix $y = 0$ and you see the parabola $z = x^2$. The surface $z = x^2 - y^2$ curves up one way and down the other. It is called a saddle.

# Derivatives
> Slopes in every direction.
## Partial derivatives | differentiate with respect to one variable at a time
On a hillside, the slope depends on which way you walk. The partial derivative $\frac{\partial f}{\partial x}$ is the slope as you walk in the $x$ direction and hold $y$ still. To find it, treat $y$ as a constant. For $f = x^2 y + 3y$:

$$\frac{\partial f}{\partial x} = 2xy \qquad \frac{\partial f}{\partial y} = x^2 + 3$$

You can differentiate again. The mixed ones, first by $x$ and then by $y$ or the other way round, are equal for every function with continuous second derivatives. Here both give $2x$. Near a point, a smooth surface looks flat. That flat piece is the tangent plane, and it gives a good estimate: a small change in $f$ is about $\frac{\partial f}{\partial x}\Delta x + \frac{\partial f}{\partial y}\Delta y$.
## The gradient | find the steepest direction
Put the partial derivatives in a vector and you have the gradient: $\nabla f = \langle f_x, f_y \rangle$. For $f = x^2 + y^2$ at $(1, 2)$ it is $\langle 2, 4 \rangle$. The gradient points in the direction of steepest climb, and its length is the slope that way. Its opposite points straight downhill.

For the slope in any other direction, take the dot product with a vector of length 1 in that direction: $D_{\vec{u}} f = \nabla f \cdot \vec{u}$. Along a contour this is zero, since height does not change there. So the gradient is always perpendicular to the contours. Machine learning uses this. To make an error smaller, a program takes many small steps against the gradient. That is called gradient descent.
## The chain rule and highest points | locate maxima, minima and saddles
If $f$ depends on $x$ and $y$, and both depend on time, then

$$\frac{df}{dt} = \frac{\partial f}{\partial x}\frac{dx}{dt} + \frac{\partial f}{\partial y}\frac{dy}{dt}$$

Each path by which $t$ affects $f$ adds one term. At the top of a smooth hill or the bottom of a bowl, the surface is level, so $\nabla f = \vec{0}$. Such points are critical points, but a saddle has one too. To tell them apart, compute $D = f_{xx} f_{yy} - f_{xy}^2$. If $D > 0$ and $f_{xx} > 0$, it is a low point. If $D > 0$ and $f_{xx} < 0$, it is a high point. If $D < 0$, it is a saddle. If $D = 0$, the test does not decide.

To find the best value under a condition $g(x, y) = c$, use Lagrange multipliers: solve $\nabla f = \lambda \nabla g$ together with the condition. At the best point, the contour of $f$ just touches the curve $g = c$.

# Multiple integrals
> Add up over areas and volumes.
## Double integrals | compute a volume under a surface
A single integral adds thin strips to get an area. A double integral adds thin columns to get a volume. Over a rectangle, integrate one variable at a time, from the inside out:

$$\int_0^2 \int_0^1 xy \, dx \, dy = \int_0^2 \frac{y}{2} \, dy = 1$$

If the region is not a rectangle, the inner limits depend on the outer variable. For the triangle under $y = x$ from $0$ to $1$, $y$ goes from $0$ to $x$. Draw the region first. Sometimes swapping the order turns a hard integral into an easy one, but then the limits must be worked out again. The integral of $1$ over a region is its area. Divide the integral of $f$ by the area to get the average value of $f$.
## Polar and other coordinates | choose coordinates that fit the shape
Circles are awkward in $x$ and $y$ and simple in polar coordinates, where $x = r\cos\theta$ and $y = r\sin\theta$. A small patch has area $r \, dr \, d\theta$. Do not forget the extra $r$: patches farther out are wider. The volume under $z = 4 - x^2 - y^2$ above the floor is

$$\int_0^{2\pi} \int_0^2 (4 - r^2)\, r \, dr \, d\theta = 2\pi \cdot 4 = 8\pi$$

In space, cylindrical coordinates add $z$ to polar ones, with $dV = r \, dz \, dr \, d\theta$. Spherical coordinates use the distance $\rho$ from the center and two angles, with $dV = \rho^2 \sin\phi \, d\rho \, d\phi \, d\theta$. They make the volume of a ball, $\frac{4}{3}\pi R^3$, a short calculation. Let the shape choose.
## Triple integrals and mass | add up density over a solid
A triple integral adds tiny boxes $dV$ through a solid. The integral of $1$ gives the volume. If the density varies, the integral of density gives the mass. For a cube of side 1 with density $1 + z$:

$$\int_0^1 \int_0^1 \int_0^1 (1 + z) \, dx \, dy \, dz = \frac{3}{2}$$

The balance point, or center of mass, is an average weighted by density. Its height is $\bar{z} = \frac{1}{m}\int z \, \delta \, dV$. For the cube this is $\frac{1}{3/2}\left(\frac{1}{2} + \frac{1}{3}\right) = \frac{5}{9}$, a little above the middle, as you would expect with a heavier top. Probability works in the same way: integrate a joint density over a region to get the chance of landing in it.

# Vector fields
> Flow, work and the great theorems.
## Fields and line integrals | compute the work done along a path
A vector field puts an arrow at every point, like a wind map. Gravity and electric force are fields. When you move through a force field, only the part of the force along your path does work. Add it up with a line integral:

$$W = \int_C \vec{F} \cdot d\vec{r} = \int_a^b \vec{F}(\vec{r}(t)) \cdot \vec{r}'(t) \, dt$$

Take $\vec{F} = \langle y, x \rangle$ along $\vec{r}(t) = \langle t, t^2 \rangle$ from $0$ to $1$. The dot product is $t^2 \cdot 1 + t \cdot 2t = 3t^2$, so the work is $1$. This field is the gradient of $f = xy$. For gradient fields, called conservative, the path does not matter: the work is $f(\text{end}) - f(\text{start}) = 1 - 0$. Around any closed loop it is zero.
## Curl and divergence | describe how a field spins and spreads
Imagine a field as flowing water. Divergence measures how much more flows out of a tiny box than flows in: $\nabla \cdot \vec{F} = \frac{\partial P}{\partial x} + \frac{\partial Q}{\partial y} + \frac{\partial R}{\partial z}$. It is positive at a tap and negative at a drain. For $\langle x, y, z \rangle$ it is $3$ everywhere.

Curl measures spin. Put a tiny paddle wheel in the flow. If it turns, the curl is not zero. In the plane, the curl of $\langle P, Q \rangle$ is $\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}$. For $\langle -y, x \rangle$, which circles the origin, it is $2$. The curl of a gradient field is always zero, so curl is a quick test: if it is not zero, the field is not conservative.
## The great theorems | connect a boundary with what is inside
One idea runs through all of calculus: adding up a derivative over a region depends only on what happens at the edge. In one dimension it is the Fundamental Theorem, $\int_a^b f'(x) \, dx = f(b) - f(a)$.

Green's theorem says that the flow around a closed curve in the plane equals the total curl inside: $\oint_C P \, dx + Q \, dy = \iint_D \left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right) dA$. Stokes' theorem says the same for a curved surface in space and its rim. The divergence theorem says that the total flow out through a closed surface equals the total divergence inside. Physicists write the laws of electricity and magnetism, Maxwell's equations, in this language. If you see how the pieces inside cancel and leave only the edge, you have understood the whole course.
