title: Precalculus
group: Math
level: High school
blurb: Trigonometry, vectors and limits: everything you need before calculus.

# Trigonometric functions
> Angles, circles and waves.
## Radians and the unit circle | convert between degrees and radians
A radian measures an angle by arc length. On a circle of radius 1, an angle of 1 radian cuts off an arc of length 1. A full turn is $2\pi$ radians, so $180° = \pi$ radians. To convert degrees to radians, multiply by $\frac{\pi}{180}$: $60° = \frac{\pi}{3}$.

On the unit circle, start at $(1, 0)$ and turn counterclockwise through an angle $\theta$. The point you reach is $(\cos\theta, \sin\theta)$. This defines sine and cosine for every angle, not only those in a right triangle. At $\frac{\pi}{3}$ the point is $(\frac12, \frac{\sqrt3}{2})$. In the second quadrant cosine is negative and sine is positive.
## Graphs of sine and cosine | read amplitude, period and shift from an equation
As the angle grows, sine repeats every $2\pi$, making a wave between $-1$ and $1$. In $y = A\sin(B(x - C)) + D$ with $B > 0$, each letter has a job. $|A|$ is the amplitude, the height from the midline to a peak. The period is $\frac{2\pi}{B}$. $C$ shifts the wave right and $D$ sets the midline.

For $y = 3\sin(2x) + 1$, the amplitude is 3, the period is $\pi$ and the midline is $y = 1$, so values run from $-2$ to $4$. Waves like this describe tides, sound and hours of daylight.
## Inverse trig functions | find an angle from a ratio
Inverse trig functions turn a ratio back into an angle. $\sin^{-1}(\frac12) = \frac{\pi}{6}$. Many angles have a sine of $\frac12$, so each inverse function returns only one from an agreed range. For $\sin^{-1}$ and $\tan^{-1}$ the answers lie between $-\frac{\pi}{2}$ and $\frac{\pi}{2}$. For $\cos^{-1}$ they lie from $0$ to $\pi$.

A ramp rising 1 foot over 12 feet makes an angle of $\tan^{-1}(\frac{1}{12}) \approx 4.8°$. Note that $\sin^{-1}x$ does not mean $\frac{1}{\sin x}$, which has its own name, cosecant.

# Trigonometric identities and triangles
> Rewriting trig expressions, and measuring any triangle.
## Basic identities | simplify a trigonometric expression
An identity is an equation that is true for every allowed value. The most useful is $\sin^2\theta + \cos^2\theta = 1$, which is the Pythagorean theorem on the unit circle. Dividing by $\cos^2\theta$ gives $\tan^2\theta + 1 = \sec^2\theta$.

To simplify, rewrite everything in sines and cosines. For example, $\tan\theta\cos\theta = \frac{\sin\theta}{\cos\theta}\cos\theta = \sin\theta$. If $\sin\theta = \frac35$ and $\theta$ is in the second quadrant, then $\cos^2\theta = 1 - \frac{9}{25} = \frac{16}{25}$. Cosine is negative there, so $\cos\theta = -\frac45$.
## Sum and double-angle formulas | find exact values for new angles
The sine of a sum is not the sum of the sines. The correct formulas are $\sin(a + b) = \sin a\cos b + \cos a\sin b$ and $\cos(a + b) = \cos a\cos b - \sin a\sin b$.

With them you can find exact values. $\sin 75° = \sin(45° + 30°) = \frac{\sqrt2}{2}\cdot\frac{\sqrt3}{2} + \frac{\sqrt2}{2}\cdot\frac12 = \frac{\sqrt6 + \sqrt2}{4} \approx 0.966$. Setting $a = b$ gives the double-angle formulas: $\sin 2a = 2\sin a\cos a$ and $\cos 2a = \cos^2 a - \sin^2 a$.
## Laws of sines and cosines | solve a triangle without a right angle
In any triangle, call the sides $a$, $b$, $c$ and the angles opposite them $A$, $B$, $C$. The law of sines says $\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$. Use it when you know a side and its opposite angle.

The law of cosines says $c^2 = a^2 + b^2 - 2ab\cos C$. Use it for two sides and the angle between them, or for three sides. If $a = 5$, $b = 8$ and $C = 60°$, then $c^2 = 25 + 64 - 40 = 49$, so $c = 7$. When $C = 90°$, the cosine is 0 and you get the Pythagorean theorem.

# Vectors and polar coordinates
> Direction, distance and another way to name a point.
## Vectors | add vectors and find magnitude and direction
A vector has both size and direction, like a wind of 10 miles per hour to the north. Written in components, $\langle 3, 4\rangle$ means 3 right and 4 up. Its magnitude is $\sqrt{3^2 + 4^2} = 5$. Its direction is $\tan^{-1}(\frac43) \approx 53°$ above the horizontal.

Add vectors by adding components: $\langle 3, 4\rangle + \langle -1, 2\rangle = \langle 2, 6\rangle$. Multiplying by a number stretches the vector, and a negative number reverses it. When finding a direction, check the quadrant, because the inverse tangent only gives angles between $-90°$ and $90°$.
## The dot product | find the angle between two vectors
The dot product turns two vectors into a number: $\langle a, b\rangle \cdot \langle c, d\rangle = ac + bd$. It also equals $|u||v|\cos\theta$, where $\theta$ is the angle between them. If the dot product of two nonzero vectors is 0, they are perpendicular.

For $u = \langle 1, 2\rangle$ and $v = \langle 3, 1\rangle$, the dot product is 5. The magnitudes are $\sqrt5$ and $\sqrt{10}$, so $\cos\theta = \frac{5}{\sqrt{50}} \approx 0.707$ and $\theta = 45°$. In physics, work is the dot product of force and displacement.
## Polar coordinates | convert between polar and rectangular form
Polar coordinates name a point by its distance from the origin, $r$, and its angle, $\theta$. To convert to rectangular form, use $x = r\cos\theta$ and $y = r\sin\theta$. To go back, use $r^2 = x^2 + y^2$ and $\tan\theta = \frac{y}{x}$, choosing the angle in the correct quadrant.

The polar point $(4, \frac{\pi}{6})$ becomes $(4 \cdot \frac{\sqrt3}{2}, 4 \cdot \frac12) = (2\sqrt3, 2)$. Some curves are far simpler this way. The circle $x^2 + y^2 = 9$ is just $r = 3$. A point has many polar names, since adding $2\pi$ to the angle returns to the same place.

# Toward calculus
> What happens as you get closer and closer.
## Limits | estimate and compute a limit
A limit describes the value a function approaches as its input gets close to a number, even if the function is not defined there. Look at $f(x) = \frac{x^2 - 4}{x - 2}$. At $x = 2$ it gives $\frac00$, which is undefined. But for every other $x$ it equals $x + 2$, so as $x$ approaches 2, $f(x)$ approaches 4.

We write $\lim_{x \to 2} f(x) = 4$. The limit exists only if the function approaches the same value from both sides. Try substituting first. If you get $\frac00$, factor and cancel.
## Continuity and end behavior | decide whether a function is continuous
A function is continuous at $a$ if $f(a)$ exists, the limit as $x \to a$ exists, and the two are equal. Informally, you can draw it there without lifting your pencil. Breaks come in three common kinds: holes, jumps and vertical asymptotes.

Limits also describe what happens far away. As $x$ grows without bound, $\frac1x$ approaches 0. For $\frac{3x^2 + 1}{x^2 - 5}$, divide the top and bottom by $x^2$ to get $\frac{3 + 1/x^2}{1 - 5/x^2}$, which approaches 3.
## Rates of change | estimate how fast something changes at one instant
Average rate of change is slope: $\frac{f(b) - f(a)}{b - a}$. If a ball has fallen $f(t) = 16t^2$ feet after $t$ seconds, its average speed from $t = 1$ to $t = 2$ is $\frac{64 - 16}{1} = 48$ feet per second.

What is its speed at exactly $t = 1$? Take shorter and shorter intervals. From 1 to 1.1 it is $\frac{19.36 - 16}{0.1} = 33.6$. From 1 to 1.01 it is 32.16. The values approach 32. That limit is the instantaneous rate of change, called the derivative, and it is where calculus begins.
