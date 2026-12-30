title: Coding in Python
group: Computers
level: High school
blurb: Write your first real programs, one small idea at a time.

# First steps
> Values, variables and talking to the user.
## Your first program | write and run a print statement
A program is a list of instructions that the computer carries out from top to bottom. Python is a good first language because it reads almost like English. This is a complete program:

```python
print("Hello, world!")
print("I am learning Python.")
```

The word print is a function, which is a named action. The parentheses hold what you give it, and the quotation marks show that this is text. If you write Print with a capital P, Python reports an error, because names must match exactly. Error messages are useful: the last line says what went wrong, and the lines above say where. Anything after a # is a comment, which Python ignores.
## Variables and types | store values and change their type
A variable is a name for a value. The = sign means "store this", not "is equal to".

```python
age = 15
price = 2.50
name = "Sam"
age = age + 1
print(name, age)
```

This prints Sam 16. The value on the right is worked out first, then stored under the name on the left. Whole numbers are of type int, decimals are float, text is str, and True or False is bool. Types matter: "5" + "5" gives "55", because joining text is not adding numbers. Use int("5") to turn text into a number.
## Input and math | build a small calculator
The input function asks the user for something and always gives back text. Convert it before doing math:

```python
hours = float(input("Hours worked? "))
rate = 12
print(f"You earned {hours * rate} dollars")
```

The f before the quotation marks lets you put values inside curly braces. Python uses * to multiply, / to divide and ** for powers. Two more are handy: // divides and drops the remainder, so 17 // 5 is 3, and % gives the remainder, so 17 % 5 is 2. A number is even if number % 2 is 0. Parentheses control the order, as in ordinary math.

# Decisions and loops
> Programs that choose and repeat.
## If statements | make a program choose
An if statement runs code only when a condition is true:

```python
score = 82
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
else:
    print("Keep going")
```

This prints B. Python checks the conditions in order and runs only the first one that is true. The indented lines belong to the condition above them, so spacing is part of the language. Use == to compare, since a single = stores a value. You can join conditions with and, or and not, as in if age >= 13 and age <= 19.
## For loops | repeat something a set number of times
A for loop repeats its indented block once for each item:

```python
total = 0
for n in range(1, 5):
    total = total + n
print(total)
```

The call range(1, 5) gives 1, 2, 3 and 4. It stops before the second number, which surprises many beginners. So the program prints 10. The pattern here is worth remembering. Start a variable at zero before the loop, update it inside, and use it after. If the print line were indented, it would run on every pass and show each running total.
## While loops | repeat until something changes
A while loop repeats as long as its condition is true. Use it when you do not know in advance how many times to repeat:

```python
guess = ""
while guess != "python":
    guess = input("Password? ")
print("Welcome!")
```

Something inside the loop must be able to make the condition false. Otherwise it never stops, which is an infinite loop. In most terminals, Ctrl+C ends one. The word break leaves a loop at once, and continue skips to the next pass. If you are counting through known items, a for loop is usually clearer.

# Collections and functions
> Organizing data and code.
## Lists | store and change many values
A list holds values in order:

```python
colors = ["red", "green", "blue"]
print(colors[0])
colors.append("gold")
print(len(colors))
```

This prints red and then 4. Positions, called indexes, start at 0, so the last item of a list with 4 items is at index 3. You can also write colors[-1] for the last one. Asking for an index that does not exist causes an IndexError. To go through a list, write for color in colors. The function sum adds a list of numbers, and max finds the largest. A slice such as colors[1:3] gives the items at indexes 1 and 2.
## Dictionaries | look things up by name
A dictionary stores pairs of keys and values, so you can look something up by name instead of by position:

```python
ages = {"Ana": 15, "Ben": 16}
ages["Cy"] = 14
print(ages["Ben"])
for name, age in ages.items():
    print(name, age)
```

Each key can appear only once, and storing a new value under it replaces the old one. Asking for a missing key causes a KeyError. Use ages.get("Dee", 0) to get 0 instead. Dictionaries are ideal for counting: go through the words of a text, and add 1 to the count stored under each word.
## Functions | write a function that returns a value
A function is a named block of code you can use again:

```python
def average(numbers):
    return sum(numbers) / len(numbers)

print(average([80, 90, 100]))
```

This prints 90.0. The name in parentheses is a parameter, and the value you pass in is an argument. The word return sends a result back and ends the function. Returning is different from printing: print only shows a value on the screen, while a returned value can be stored and used. Variables made inside a function exist only there. Short functions that do one thing are easier to test and to fix.

# Building real programs
> Putting the pieces together.
## Finding bugs | debug a program step by step
Every programmer writes bugs. A syntax error means Python cannot read the code, for example because of a missing colon. A runtime error happens while it runs, such as dividing by zero. A logic error gives a wrong answer without any message, and is the hardest to find.

Work like a detective. Make the problem happen again with the smallest example you can. Read the last line of the error. Add print statements to see what the variables really contain, and compare that with what you expected. Change one thing at a time. Explaining the code aloud, line by line, often shows you the mistake. Test unusual cases too, such as an empty list.
## Using modules | use code from Python's library
A module is a file of code that you can bring into your program. Python comes with many:

```python
import random

roll = random.randint(1, 6)
print("You rolled", roll)
```

Unlike range, random.randint(1, 6) includes both ends, so 6 is possible. The math module has math.sqrt and math.pi, and datetime works with dates. To handle errors that you expect, use try and except. Put int(input("Number? ")) inside a try block, and in an except ValueError block print a friendly message instead of letting the program stop.
## A guessing game | combine ideas into a full program
Here is a complete game that uses most of what you have learned:

```python
import random

secret = random.randint(1, 20)
tries = 0
guess = 0
while guess != secret:
    guess = int(input("Guess 1 to 20: "))
    tries += 1
    if guess < secret:
        print("Too low")
    elif guess > secret:
        print("Too high")
print(f"Got it in {tries} tries!")
```

The variable guess starts at 0, which can never be the secret, so the loop always runs at least once. The line tries += 1 is short for tries = tries + 1. Guess the middle each time and you need at most 5 tries, which is binary search. Good next steps are to limit the number of tries, or to offer to play again.
