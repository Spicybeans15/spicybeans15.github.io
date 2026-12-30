title: Discrete Math
group: Math
level: High school, honors
blurb: Logic, counting, networks and proof: the math of separate things, and the foundation of computer science.

# Logic and sets
> Say exactly what you mean.
## Statements and truth tables | decide when a combined statement is true
A statement is a sentence that is either true or false. "7 is prime" is one. "Close the door" is not. Join statements with connectives. "And," written $p \land q$, is true only when both parts are true. "Or," written $p \lor q$, is true when at least one is true, including both. "Not," written $\neg p$, flips the value.

A truth table lists every case. Two statements give 4 rows, three give 8, and $n$ give $2^n$. Tables show when two forms always agree. De Morgan's laws say that $\neg(p \land q)$ is the same as $\neg p \lor \neg q$. In words, "not both" means "at least one is missing." Programmers use this every day to simplify conditions.
## If, then | work with conditionals, converses and contrapositives
The conditional $p \to q$ reads "if p, then q." It makes a promise, and it is false only when $p$ is true and $q$ is false. "If it rains, I will bring an umbrella" is not broken on a dry day, whatever I carry.

The converse swaps the parts: $q \to p$. It may well be false even if the first is true. "If it is a square, it has four sides" is true, but "if it has four sides, it is a square" is not. The contrapositive swaps and negates: $\neg q \to \neg p$. It always has the same truth value as the original. "If it does not have four sides, it is not a square." When both $p \to q$ and $q \to p$ hold, we write $p \leftrightarrow q$, "if and only if."
## Sets | use set notation and Venn diagrams
A set is a collection of different things, and order does not matter. We write $3 \in A$ for "3 is in A." The union $A \cup B$ holds everything in either set. The intersection $A \cap B$ holds what they share. $A \subseteq B$ means that every element of $A$ is in $B$. The empty set $\emptyset$ has nothing in it and is a subset of every set.

A set with $n$ elements has $2^n$ subsets, because each element is either in or out. To count a union, add the sizes and take away the overlap, which was counted twice:

$$|A \cup B| = |A| + |B| - |A \cap B|$$

If 18 students play a sport, 12 play music and 5 do both, then $18 + 12 - 5 = 25$ do at least one.

# Counting
> How many ways?
## The multiplication rule | count choices made in stages
If one choice can be made in $m$ ways and then another in $n$ ways, together there are $m \times n$ ways. With 4 shirts and 3 pairs of pants you have 12 outfits. A 4-digit PIN has $10^4 = 10{,}000$ possibilities. If no digit may repeat, there are $10 \times 9 \times 8 \times 7 = 5{,}040$.

When choices are separate cases and you make only one of them, add instead. "A soup or a salad" from 3 soups and 5 salads gives 8 choices. The word "at least" is often easier backwards. How many 4-digit PINs have at least one 7? Count those with none, $9^4 = 6{,}561$, and subtract: $10{,}000 - 6{,}561 = 3{,}439$.
## Permutations and combinations | choose the right formula
Does order matter? If so, count permutations. The number of ways to line up $n$ different things is $n! = n \times (n-1) \times \cdots \times 1$, so 5 books stand in $5! = 120$ orders. To fill $r$ ordered places from $n$ things:

$$P(n, r) = \frac{n!}{(n-r)!}$$

If order does not matter, count combinations. Divide by the $r!$ orders of each group:

$$\binom{n}{r} = \frac{n!}{r!\,(n-r)!}$$

From 8 runners, gold, silver and bronze can be given in $P(8,3) = 336$ ways. A team of 3 from the same 8 can be picked in $\binom{8}{3} = 56$ ways. Ask yourself: if I swap two of them, is it a different result?
## Pascal and the pigeonhole | use two powerful counting ideas
Pascal's triangle starts with 1, and each number is the sum of the two above it. Row $n$ holds $\binom{n}{0}, \binom{n}{1}, \ldots, \binom{n}{n}$. Row 4 is 1, 4, 6, 4, 1. These are also the coefficients of $(a+b)^4$, and each row adds up to $2^n$. It was known in India, Persia and China centuries before Pascal wrote about it.

The pigeonhole principle sounds too simple to be useful: if you put more than $n$ things into $n$ boxes, some box has at least two. So in any group of 13 people, two were born in the same month. In a drawer with black and white socks, any 3 socks include a pair. The hard part is choosing the boxes.

# Patterns and proof
> Sequences, recursion and certainty.
## Sequences and recursion | write a rule in two ways
A sequence is an ordered list of numbers. An explicit rule gives any term directly: $a_n = 3n + 2$. A recursive rule gives a start and a way to get the next from the last: $a_1 = 5$ and $a_n = a_{n-1} + 3$. Both describe 5, 8, 11, 14.

The Fibonacci sequence is easy to give recursively: $F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$, so 1, 1, 2, 3, 5, 8, 13. The Tower of Hanoi puzzle is recursive too. To move $n$ disks, move $n - 1$ out of the way, move the largest, and move the $n - 1$ back. So $T_n = 2T_{n-1} + 1$, which works out to $T_n = 2^n - 1$. With 10 disks that is 1,023 moves.
## Ways to prove | write a direct proof and a proof by contradiction
Checking examples never proves a rule for all numbers. A direct proof goes from what you know to what you want. Claim: the sum of two even numbers is even. Let them be $2a$ and $2b$. Their sum is $2a + 2b = 2(a + b)$, which is twice a whole number, so it is even.

To prove by contradiction, assume that the claim is false and reach something impossible. Suppose $\sqrt{2} = \frac{a}{b}$ in lowest terms. Then $a^2 = 2b^2$, so $a$ is even, say $a = 2c$. Then $4c^2 = 2b^2$, so $b^2 = 2c^2$ and $b$ is even too. But then the fraction was not in lowest terms. So $\sqrt{2}$ is not a fraction. To show that a claim is false, a single counterexample is enough.
## Proof by induction | prove a rule for every whole number
Induction works like a line of dominoes. Show that the first one falls: the rule holds for $n = 1$. Then show that each one knocks over the next: if the rule holds for $k$, it holds for $k + 1$. Together these prove it for all whole numbers from 1 on.

Claim: $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$. For $n = 1$, both sides are 1. Now suppose it holds for $k$. Add $k + 1$ to both sides:

$$\frac{k(k+1)}{2} + (k+1) = \frac{(k+1)(k+2)}{2}$$

That is the rule for $k + 1$, so the proof is complete. Do not skip the first step. A line of dominoes that nobody pushes does not fall.

# Graphs and numbers
> Networks, codes and algorithms.
## Graphs | describe a network with vertices and edges
In discrete math, a graph is a set of points, called vertices, joined by edges. It can show friends, roads, web links or molecules. The degree of a vertex is the number of edges that meet there. Add up all the degrees and you get twice the number of edges, because each edge has two ends.

In 1736 Leonhard Euler asked whether one could walk through Königsberg and cross each of its seven bridges exactly once. He drew land as points and bridges as edges. Each time you pass through a place you use two edges, so only the start and end may have an odd degree. All four places in the city had one, so the walk was impossible. A connected graph has such a walk only if it has 0 or 2 vertices of odd degree.
## Trees, paths and coloring | solve problems on networks
A tree is a connected graph with no loops. With $n$ vertices it always has $n - 1$ edges. Family trees and folders on a computer are trees. To join towns with the least cable, find a minimum spanning tree: keep adding the cheapest edge that does not make a loop. This is Kruskal's algorithm.

For the shortest route, maps use ideas from Dijkstra's algorithm, which spreads out from the start and always settles the nearest place first. Coloring is another kind of problem. Give each vertex a color so that no neighbors match. It can plan exams: subjects are vertices, and an edge joins two that share a student. The colors are time slots. Any flat map can be colored with just four colors, which was proved in 1976 with the help of a computer.
## Clock arithmetic and codes | calculate with remainders
On a 12-hour clock, 5 hours after 9 is 2. We write $9 + 5 \equiv 2 \pmod{12}$: the numbers 14 and 2 leave the same remainder when divided by 12. This is modular arithmetic. Days of the week work the same way with 7. In 100 days it will be 2 days later in the week, since $100 = 14 \times 7 + 2$.

Many codes rest on it. A Caesar cipher shifts each letter: $y \equiv x + 3 \pmod{26}$. Check digits on books and bank cards use remainders to catch typing errors. Modern encryption such as RSA works with remainders and two huge primes. Multiplying the primes is easy, but nobody knows a fast way for ordinary computers to find them again from the product. The greatest common divisor, found by Euclid's 2,300-year-old algorithm, helps to make the keys.
