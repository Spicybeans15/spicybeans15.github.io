title: Java Programming
group: Computers
level: High school
blurb: The language of many school courses and Android apps: write programs, use objects and solve problems with arrays.

# Getting started
> Values, types and your first programs.
## Your first program | write and run a Java program
Java code lives in classes. A program starts at a method called main.

```java
public class Hello {
  public static void main(String[] args) {
    System.out.println("Hello!");
  }
}
```

Save it as Hello.java, because the file name must match the public class. The command `javac Hello.java` compiles it into bytecode, and `java Hello` runs that on the Java Virtual Machine. The same bytecode runs on any computer that has a JVM. Statements end with a semicolon, and braces mark where a block begins and ends. `println` starts a new line afterward, and `print` does not. Lines starting with `//` are comments, which Java ignores.
## Variables and types | choose a type and predict integer division
Every variable has a type that never changes. The common ones are `int` for whole numbers, `double` for decimals, `boolean` for true or false, and `String` for text.

```java
int score = 7;
double price = 2.5;
boolean done = false;
String name = "Ada";
final int MAX = 100;   // cannot change
System.out.println(7 / 2);          // 3
System.out.println(7 / 2.0);        // 3.5
System.out.println(7 % 2);          // 1
System.out.println((double) 7 / 2); // 3.5
```

Dividing two ints throws away the decimal part, which causes many bugs. The `%` operator gives the remainder. A cast such as `(int) 3.9` cuts off the decimals and gives 3. It does not round.
## Strings | use common String methods
A `String` is an object, so it has methods. Positions start at 0.

```java
String s = "computer";
s.length()          // 8
s.substring(0, 3)   // "com"
s.substring(3)      // "puter"
s.indexOf("put")    // 3
s.indexOf("z")      // -1
s.equals("Computer") // false
```

`substring(a, b)` begins at `a` and stops before `b`. Strings never change. Methods return new ones, so you must store the result: `s = s.toUpperCase();`. Compare text with `equals`, not `==`. The `==` operator asks whether two variables point to the same object, not whether the letters match. A `+` joins text: `"Total: " + 5` gives `Total: 5`.

# Decisions and loops
> Making choices and repeating work.
## If and boolean logic | combine conditions correctly
An `if` runs a block only when its condition is true.

```java
if (temp > 30) {
  System.out.println("Hot");
} else if (temp > 15) {
  System.out.println("Mild");
} else {
  System.out.println("Cold");
}
```

Only the first true branch runs, so order matters. `&&` means and, `||` means or, `!` means not. Java stops as soon as it knows the answer. That is useful: `if (n != 0 && 10 / n > 2)` never divides by zero. De Morgan's laws help you to simplify: `!(a && b)` is the same as `!a || !b`, and `!(a || b)` is the same as `!a && !b`.
## Loops | write a loop that stops at the right time
Use a `for` loop when you know how many times to repeat, and a `while` loop when you do not.

```java
int sum = 0;
for (int i = 1; i <= 5; i++) {
  sum += i;
}
System.out.println(sum);  // 15

int n = 100, steps = 0;
while (n > 1) {
  n = n / 2;
  steps++;
}
System.out.println(steps); // 6
```

Check three things: where it starts, when it stops and what changes. If nothing changes the condition, it never ends. The most common mistake is being off by one. `i < 5` from 0 runs five times, and `i <= 5` from 0 runs six. A loop inside a loop runs fully each time the outer one goes around.
## Methods | write a method that returns a value
A method is a named block of code that you can reuse. Its first line gives the return type, the name and the parameters.

```java
public static double average(double a, double b) {
  return (a + b) / 2;
}

double m = average(4, 9);  // 6.5
```

`void` means that nothing is returned. A `return` ends the method at once. Variables made inside a method exist only there. When you pass a number, Java copies the value, so changing the parameter does not change the original. Two methods can share a name if their parameters differ, which is called overloading. Keep each method to one job, and name it with a verb.

# Objects
> Building your own types.
## Classes and objects | write a class with a constructor
A class is a plan, and an object is a thing built from it.

```java
public class Account {
  private double balance;

  public Account(double start) {
    balance = start;
  }
  public void deposit(double amount) {
    if (amount > 0) balance += amount;
  }
  public double getBalance() {
    return balance;
  }
}
```

`Account a = new Account(50);` calls the constructor, which has the same name as the class and no return type. `a.deposit(20);` changes that object only. Keeping data `private` is called encapsulation. Other code must go through your methods, so nobody can set a balance that makes no sense.
## Static, this and null | tell a static member from an instance member
Instance variables belong to each object. A `static` variable belongs to the class and is shared by all of its objects, which is handy for counting how many have been made. Static methods, such as `Math.max(3, 8)`, are called on the class.

```java
public class Player {
  private static int count = 0;
  private String name;
  public Player(String name) {
    this.name = name;
    count++;
  }
  public static int getCount() { return count; }
}
```

`this` means the current object, so `this.name` is the field and `name` is the parameter. A variable that points to no object holds `null`. Calling a method on it causes a `NullPointerException`. When you assign one object variable to another, both point to the same object, and a change made through one is seen through the other.
## Inheritance | extend a class and override a method
A class can build on another with `extends`. The subclass gets the methods of the superclass and can replace them, which is called overriding.

```java
public class Animal {
  public String sound() { return "..."; }
}
public class Dog extends Animal {
  @Override
  public String sound() { return "Woof"; }
}

Animal a = new Dog();
System.out.println(a.sound()); // Woof
```

The variable's type decides what you may call, and the object's real type decides which version runs. This is polymorphism. Use inheritance only when "is a" is true: a dog is an animal, but a car is not an engine. A car has an engine, so it should hold one as a field. `super(...)` calls the constructor of the superclass and must come first.

# Collections and algorithms
> Working with many values.
## Arrays | go through an array without running off the end
An array holds a fixed number of values of one type.

```java
int[] nums = {4, 9, 2};
System.out.println(nums[0]);     // 4
System.out.println(nums.length); // 3

int max = nums[0];
for (int i = 1; i < nums.length; i++) {
  if (nums[i] > max) max = nums[i];
}
for (int n : nums) {
  System.out.println(n);
}
```

The last position is `length - 1`. Going past it throws an `ArrayIndexOutOfBoundsException`. The second loop, called a for-each loop, is simpler when you only need to read. Setting `n` inside it does not change the array. A 2D array is an array of rows: `grid[r][c]`, with `grid.length` rows and `grid[0].length` columns.
## ArrayList | add and remove items safely
An `ArrayList` can grow and shrink.

```java
import java.util.ArrayList;

ArrayList<String> list = new ArrayList<>();
list.add("ant");
list.add("bee");
list.add(1, "cat");   // ant, cat, bee
list.set(0, "ape");
list.remove(1);       // ape, bee
System.out.println(list.size()); // 2
```

It holds objects, so for numbers use `ArrayList<Integer>`. Java converts between `int` and `Integer` for you. When you remove an item, everything after it moves down one place, so a loop that counts up skips the next item. Go backward instead: `for (int i = list.size() - 1; i >= 0; i--)`. Changing the size of a list inside a for-each loop causes an error.
## Searching, sorting and recursion | compare linear and binary search
A linear search checks every item. A binary search needs sorted data. It checks the middle and throws away half each time, so it needs at most 10 checks for 1,000 items.

```java
public static int factorial(int n) {
  if (n <= 1) return 1;          // base case
  return n * factorial(n - 1);   // smaller problem
}
```

Selection sort finds the smallest item and puts it first, then repeats with the rest. Insertion sort takes each item and slides it into place among those already sorted. Merge sort splits the list, sorts each half and merges them, and is much faster on long lists. A method that calls itself is recursive. It needs a base case that stops it and a call that gets closer to that case. Without one, you get a `StackOverflowError`.
