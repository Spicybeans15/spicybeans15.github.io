title: Linear Algebra
group: Math
level: High school and early college
blurb: Vectors, matrices and the ideas behind computer graphics, data and search, worked with small numbers.

# Vectors and equations
> Arrows, lists of numbers and systems.
## Vectors | add vectors and multiply them by a number
A vector has a size and a direction. You can draw it as an arrow or write it as a list of numbers. The vector $(3, 4)$ means "go 3 right and 4 up." To add vectors, add matching parts: $(3, 4) + (1, -2) = (4, 2)$. In a drawing, put the second arrow at the tip of the first. To multiply by a number, called a scalar, multiply every part: $2(3, 4) = (6, 8)$, which points the same way and is twice as long. A negative scalar turns it around.

The length of $(3, 4)$ comes from the Pythagorean theorem: $\sqrt{3^2 + 4^2} = 5$. Vectors can have any number of parts. A photo can be one long vector of brightness values, and a customer can be a vector of ages, visits and spending. The rules stay the same even when you cannot draw it.
## The dot product | use the dot product to find an angle
To find the dot product of two vectors, multiply matching parts and add: $(1, 2) \cdot (3, 4) = 1 \cdot 3 + 2 \cdot 4 = 11$. The answer is a number, not a vector. It also equals $|a||b|\cos\theta$, where $\theta$ is the angle between the arrows. So its sign tells you a lot. It is positive when the vectors point in roughly the same direction, negative when they point apart, and zero when they are perpendicular.

Check that $(2, 3)$ and $(-3, 2)$ are perpendicular: $2(-3) + 3(2) = 0$. Yes. Dividing by both lengths gives $\cos\theta$, a score from $-1$ to $1$ for how alike two directions are. Search engines and recommendation systems use this score to compare documents, songs or people.
## Systems of equations | solve a system by elimination
Two lines can meet at one point, never meet or be the same line. So a system of two linear equations has one solution, none or infinitely many. The same three cases hold for any number of equations and unknowns.

Elimination solves a system by adding a multiple of one equation to another. Take $x + 2y = 8$ and $3x - y = 3$. Multiply the first by $3$: $3x + 6y = 24$. Subtract the second: $7y = 21$, so $y = 3$, and then $x = 8 - 6 = 2$. To save writing, keep only the numbers in a grid, called an augmented matrix, and work on its rows. You may swap two rows, multiply a row by a number other than zero, or add a multiple of one row to another. None of these changes the solutions. The method is known as Gaussian elimination.

# Matrices
> Grids of numbers that do things.
## Matrix basics | add and multiply matrices
A matrix is a grid of numbers. A matrix with 2 rows and 3 columns is "2 by 3." You add two matrices of the same size entry by entry. Multiplying is different: each entry of the product is a row of the first dotted with a column of the second. So the number of columns in the first must equal the number of rows in the second.

$$\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \begin{pmatrix} 5 \\ 6 \end{pmatrix} = \begin{pmatrix} 1 \cdot 5 + 2 \cdot 6 \\ 3 \cdot 5 + 4 \cdot 6 \end{pmatrix} = \begin{pmatrix} 17 \\ 39 \end{pmatrix}$$

Order matters. For most matrices $AB$ is not the same as $BA$. The identity matrix $I$ has ones on its diagonal and zeros elsewhere, and it acts like the number 1: $AI = IA = A$.
## Matrices as movements | say what a 2 by 2 matrix does to the plane
A matrix takes in a vector and gives back another. So a 2 by 2 matrix moves every point of the plane. It is a linear transformation: straight lines stay straight, the grid stays evenly spaced, and the origin stays put. To see what it does, watch two arrows. The first column is where $(1, 0)$ lands, and the second column is where $(0, 1)$ lands.

For example, $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$ sends $(1, 0)$ to $(0, 1)$ and $(0, 1)$ to $(-1, 0)$. That is a quarter turn counterclockwise. $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ doubles everything. Multiplying matrices means doing one movement and then another, starting from the right. Now the odd rule for multiplying makes sense, and so does the fact that order matters: turning and then stretching is not the same as stretching and then turning. Every 3D game does this millions of times a second.
## Determinants and inverses | find the inverse of a 2 by 2 matrix
The determinant of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ is $ad - bc$. It tells how the matrix changes area. A determinant of $3$ makes every shape three times as large. A negative one also flips the plane over, like a mirror. If it is $0$, the plane is squashed onto a line or a point, and there is no way back.

If the determinant is not zero, the matrix has an inverse that undoes it:

$$A^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$$

For $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$ the determinant is $6 - 5 = 1$, so the inverse is $\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$. A system can be written $Ax = b$, and then $x = A^{-1}b$. In practice computers use elimination, which is faster and more exact.

# Spaces
> What a set of vectors can reach.
## Combinations and span | decide whether a vector can be reached
A linear combination multiplies vectors by numbers and adds the results, such as $2u - 3v$. The span of some vectors is everything you can reach this way. One arrow spans a line. Two arrows that point in different directions span a plane. Two that lie on the same line still span only that line.

Can $(1, 1)$ and $(1, -1)$ reach $(5, 1)$? You need $a + b = 5$ and $a - b = 1$, so $a = 3$ and $b = 2$. Yes. A question about reaching is always a system of equations. Mixing paint is a good picture: with red, yellow and blue you can reach many colors, and a second jar of the same red adds nothing new.
## Independence and basis | test vectors and find a basis
Vectors are linearly independent if none of them is a combination of the others, so each adds a new direction. Two vectors are dependent exactly when one is a multiple of the other. For two vectors in the plane there is a quick test: put them in a matrix, and if the determinant is not zero, they are independent.

A basis is a set of independent vectors that spans the whole space. It gives every vector one and only one address. The usual basis of the plane is $(1, 0)$ and $(0, 1)$, but $(1, 1)$ and $(1, -1)$ work too, and there $(5, 1)$ has the address $3, 2$. Every basis of a space has the same number of vectors, and that number is its dimension. A good choice of basis can make a hard problem easy. JPEG images are small because they describe a picture in a basis of waves, where most of the numbers are close to zero.
## Rank and null space | say what a matrix keeps and what it loses
The rank of a matrix is the number of independent columns it has. It is the dimension of what comes out. The null space is the set of vectors that the matrix sends to zero. It is what gets lost. For a matrix with $n$ columns, the two always add up: rank plus the dimension of the null space equals $n$.

Take $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$. The second column is twice the first, so the rank is 1. The vector $(2, -1)$ goes to $(2 - 2, 4 - 4) = (0, 0)$, so the null space is the line through it. Rank also explains the three cases of a system. If a square matrix has full rank, there is exactly one solution. If not, there are none or infinitely many. In data, low rank is good news: many columns that depend on a few hidden causes can be stored in a small space.

# Big ideas and uses
> Eigenvectors, best fits and where it all shows up.
## Eigenvalues and eigenvectors | find the eigenvalues of a small matrix
Most vectors change direction when a matrix acts on them. An eigenvector does not: it is only stretched, shrunk or flipped. The factor is its eigenvalue: $Av = \lambda v$. To find the eigenvalues, solve $\det(A - \lambda I) = 0$.

For $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ this gives $(2 - \lambda)^2 - 1 = 0$, so $\lambda = 3$ or $\lambda = 1$. The eigenvector for $3$ is $(1, 1)$: check that $(2 + 1, 1 + 2) = (3, 3)$. For $1$ it is $(1, -1)$. Eigenvectors show what a process does in the long run. Apply this matrix again and again, and nearly every vector swings toward $(1, 1)$. Google's first ranking of web pages, PageRank, was an eigenvector of a huge matrix of links.
## Projections and best fit | explain what least squares does
Drop a perpendicular from the tip of a vector $b$ to a line, and you get its projection: the closest point on the line. For a line in the direction of $a$, the projection is $\frac{a \cdot b}{a \cdot a} a$. With $a = (1, 1)$ and $b = (4, 2)$ this is $\frac{6}{2}(1, 1) = (3, 3)$. What is left over, $(1, -1)$, is perpendicular to $a$.

Now suppose that you have ten points that almost lie on a line. No line hits them all, so the system has no solution. Least squares finds the line that makes the sum of the squared errors as small as possible. In fact it projects the data onto the set of answers that a line can give. The equation is $A^TA\hat{x} = A^Tb$, where $A^T$ is $A$ with rows and columns swapped. This is the engine inside trend lines in every spreadsheet.
## Linear algebra at work | connect an idea to a real use
Computer graphics stores each object as points and moves them with matrices. To slide an object as well as turn it, programs add a fourth coordinate, so that a shift becomes a matrix too.

In data science a table is a matrix, with a row for each person and a column for each fact. Principal component analysis finds the directions in which the data vary most, which are eigenvectors, and lets you draw data with a hundred columns on a flat page. A neural network is layers of matrix multiplications with a simple bend, a nonlinear function, between them. Engineers find the frequencies at which a bridge shakes from eigenvalues. Quantum mechanics writes the state of an atom as a vector. If you can add arrows and solve small systems by hand, you already hold the key ideas. Computers only do it with bigger grids.
