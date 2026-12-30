title: Geometry Honors
base: geometry
group: Math
level: High school honors
blurb: Everything in Geometry, with formal proof, coordinate proof, circle equations and deeper trigonometry.

# Foundations
## Logic and indirect proof | write a converse and contrapositive, and prove something by contradiction
Most theorems are conditional statements: if P, then Q. The converse swaps the parts: if Q, then P. It may be false even when the original is true. "If a shape is a square, then it is a rectangle" is true, but its converse is not. The contrapositive, "if not Q, then not P", is always equivalent to the original.

An indirect proof assumes the opposite of what you want and shows that this leads to something impossible. Suppose you want to prove that a triangle cannot have two right angles. Assume it does. Those two angles already add to 180°, which leaves 0° for the third angle. A triangle's third angle must be greater than 0°, so the assumption is false. The statement is therefore proved. One counterexample is enough to show that a general claim is false, but no number of examples can prove that it is true.
# Triangles
## Special segments and triangle inequalities | locate a centroid and decide whether three lengths make a triangle
Three kinds of lines in a triangle always meet at a point. The medians, which join each vertex to the middle of the opposite side, meet at the centroid. It divides each median 2 to 1, with the longer part next to the vertex. The perpendicular bisectors of the sides meet at the circumcenter, which is the same distance from all three vertices. The angle bisectors meet at the incenter, which is the same distance from all three sides.

Any two sides of a triangle must add to more than the third. Lengths 3, 4 and 8 cannot make a triangle, because 3 + 4 is less than 8. With sides of 5 and 9, the third side must be longer than 4 and shorter than 14. In any triangle the longest side is opposite the largest angle. The squares of the sides show its type: if c is the longest side and $c^2 > a^2 + b^2$, the triangle is obtuse, and if $c^2 < a^2 + b^2$, it is acute.
# Circles and polygons
## Chords, secants and tangents | use products of segments to find a missing length
A tangent touches a circle at one point and is perpendicular to the radius there. Two tangents drawn from the same outside point have equal lengths. If a tangent of length 12 is drawn to a circle of radius 5, the outside point is 13 from the center, because the tangent, radius and line to the center form a right triangle.

When two chords cross inside a circle, the products of their parts are equal. If one chord is cut into 3 and 8 and the other into 4 and x, then 24 = 4x, so x = 6. From an outside point, the whole length of a secant times its outside part is the same for every secant. It also equals the square of a tangent from that point. An angle formed by two chords crossing inside a circle is half the sum of the two arcs it cuts off. An angle formed by two secants meeting outside is half the difference of the arcs.
# Coordinates and solids
## Coordinate proof and the equation of a circle | prove a property with coordinates and write a circle's equation
Coordinates turn a proof into algebra. To show that the diagonals of a rectangle are equal, place its corners at (0, 0), (a, 0), (a, b) and (0, b). By the distance formula, both diagonals have length $\sqrt{a^2 + b^2}$. Because a and b can be any positive numbers, this covers every rectangle.

A circle is the set of points at a fixed distance from its center. With center (h, k) and radius r, the distance formula gives $(x - h)^2 + (y - k)^2 = r^2$. If an equation is written out, complete the square to find the center. For $x^2 + y^2 - 6x + 4y - 12 = 0$, group and add: $(x^2 - 6x + 9) + (y^2 + 4y + 4) = 12 + 9 + 4$. This becomes $(x - 3)^2 + (y + 2)^2 = 25$, a circle with center (3, −2) and radius 5.

# Trigonometry beyond right triangles
> Special triangles, and laws that work for any triangle.
## Special right triangles | find exact side lengths in 45-45-90 and 30-60-90 triangles
Two right triangles appear so often that their ratios are worth knowing. In a 45-45-90 triangle the legs are equal and the hypotenuse is a leg times $\sqrt{2}$. It is half of a square cut along its diagonal. A square with sides of 10 has a diagonal of $10\sqrt{2}$, about 14.1.

In a 30-60-90 triangle, the side opposite 30° is the shortest. The hypotenuse is twice as long, and the side opposite 60° is the short side times $\sqrt{3}$. This is half of an equilateral triangle. An equilateral triangle with sides of 8 has a height of $4\sqrt{3}$ and an area of $\frac{1}{2} \times 8 \times 4\sqrt{3} = 16\sqrt{3}$. These ratios give exact trigonometric values: $\sin 30° = 1/2$, $\cos 30° = \sqrt{3}/2$, $\tan 45° = 1$.
## Law of sines | solve a triangle from two angles and a side
Sine, cosine and tangent are first defined in right triangles, but any triangle can be solved with two further laws. The law of sines says that the ratio of a side to the sine of its opposite angle is the same for all three: $\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}$. Use it when you know a side and its opposite angle, plus one more part.

Suppose A = 40°, B = 60° and a = 10. Then $b = 10 \sin 60° / \sin 40°$, about 13.5. The third angle is 80°. Be careful when you know two sides and an angle that is not between them, often written SSA. There may be two possible triangles, one or none, because an angle and its supplement have the same sine. The area of any triangle can also be found with sine: $\frac{1}{2}ab \sin C$.
## Law of cosines | solve a triangle from three sides or two sides and the angle between
The law of cosines extends the Pythagorean theorem: $c^2 = a^2 + b^2 - 2ab \cos C$. When C is 90° its cosine is 0, and the familiar theorem is what remains. Use this law when you know two sides and the angle between them, or all three sides.

Two paths leave a tree at a 50° angle, and people walk 6 km and 8 km along them. Their distance apart satisfies $c^2 = 36 + 64 - 96 \cos 50°$, which is about 38.3, so c is about 6.2 km. To find an angle from three sides, rearrange the law: $\cos C = (a^2 + b^2 - c^2)/(2ab)$. For sides 5, 6 and 7, the largest angle has cosine $(25 + 36 - 49)/60 = 0.2$, so it is about 78.5°. If the cosine is negative, the angle is obtuse.
