title: Electronics
group: Science
level: High school
blurb: Batteries, lights, transistors and tiny computers: learn how gadgets work, then build your own.

# Current in a loop
> The three numbers behind every circuit.
## Voltage, current, resistance | use Ohm's law
Think of water in a pipe. *Voltage* is the push. *Current* is how much flows each second. *Resistance* is how narrow the pipe is. We measure them in volts (V), amps (A) and ohms (Ω). They are tied by Ohm's law: $V = IR$. A 9 V battery across a 450 Ω resistor drives $\frac{9}{450} = 0.02$ A. That is 20 milliamps (mA), about right for a small light.

Current needs a closed loop. Open it anywhere, and all of it stops. That is all that a switch does. By custom, we draw current from plus to minus. The electrons really drift the other way, but the math comes out the same. If plus and minus touch with almost no resistance between them, you get a short circuit: a huge current, heat and maybe fire. So stay with batteries and USB power, and never open things that plug into the wall. Even unplugged, some hold a charge.
## Series and parallel | find total resistance both ways
In *series*, parts sit one after the other. The same current runs through each, and the resistances add: 100 Ω and 200 Ω make 300 Ω. Old holiday lights were like this, so one dead bulb put them all out. In *parallel*, parts sit side by side. Each gets the full voltage, and the currents add. Two 100 Ω resistors in parallel make only 50 Ω, since the current has two ways to go. The rule is $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2}$. The rooms of your home are wired in parallel.

Two resistors in series share out the voltage. This is a *voltage divider*: $V_{out} = V_{in} \cdot \frac{R_2}{R_1 + R_2}$. With 9 V, 1000 Ω and 2000 Ω, you get $9 \cdot \frac{2000}{3000} = 6$ V across the second. Swap one for a part that changes with light or heat, and you have made a sensor.
## Power and energy | work out watts and battery life
Power tells how fast energy is used: $P = IV$, in watts. A phone charger that gives 5 V and 2 A delivers 10 W. With Ohm's law you can also write $P = I^2 R$. This is why thin wires get warm when a lot of current runs through them, and why a part has a power limit. A usual small resistor can take a quarter of a watt. Give it more, and it will smell, then smoke.

Batteries are rated in milliamp hours, mAh. A 2000 mAh battery can give 2000 mA for one hour, or 20 mA for 100 hours, in theory. In real life you get less. A light that draws 20 mA in blinks, on for half the time, uses 10 mA on average and lasts twice as long. Small devices sleep most of the time for just this reason.

# Parts on the bench
> What the little things do.
## Resistors, capacitors, coils | say what each part is for
A *resistor* limits current. Its colored bands give its value: brown, black, red means 1, 0 and two more zeros, or 1000 Ω. A *capacitor* stores charge on two plates that face each other. It fills up and empties quickly, and so it smooths out bumps in the power. It is measured in farads, mostly in millionths of one, µF. A *coil*, or inductor, stores energy in a magnetic field and resists fast change.

Put a resistor and a capacitor together, and you have a timer. The time $RC$ in seconds tells how long it takes to fill to about 63 percent. With 100,000 Ω and 10 µF, that is $100000 \times 0.00001 = 1$ second. After some five times that, it is nearly full. Big capacitors can bite long after the power is off. Some have a plus and a minus side. If you put those in backward, they can burst.
## Diodes and LEDs | choose a resistor for an LED
A *diode* is a one-way street for current. It is used to turn the back-and-forth current from the wall into the one-way kind. An *LED* is a diode that glows. Its longer leg is plus. It needs a certain voltage to turn on, about 2 V for red and 3 V for blue or white. Beyond that, the current shoots up. So an LED always needs a resistor to hold it back.

How big? Take the supply, subtract the LED's voltage and divide by the current that you want. For a red LED on 5 V with 15 mA: $\frac{5 - 2}{0.015} = 200$ Ω. If you do not have that one, take the next larger, 220 Ω. It will be a bit less bright, and safe. Blue LEDs that worked well came only in the 1990s. They made white LED lamps possible and won a Nobel Prize in 2014.
## Transistors | explain a transistor as a switch and as an amplifier
A *transistor* lets a small signal control a big one. Think of a tap: a light turn of the hand rules a strong stream. In a common kind, a small current into the *base* lets a larger one, perhaps 100 times as large, flow from *collector* to *emitter*. So a sensor that gives a weak signal can start a motor. Fully off or fully on, it is a switch. In between, it is an amplifier, as in a guitar amp.

Most chips use another kind, the MOSFET, which is ruled by voltage on its *gate*. Transistors are made of silicon with tiny amounts of other elements added. This is called doping. The first was built at Bell Labs in 1947 and was about as big as a thumb. Today a phone chip holds more than ten billion. A motor is a coil, and it kicks back when you turn it off. So put a diode across it to protect the transistor.

# Yes and no
> From switches to thinking.
## Logic gates | build truth tables for gates
If a wire has only two states, high or low, you can use it for true and false, 1 and 0. A *gate* takes in such signals and gives one out. NOT flips. AND gives 1 only if both are 1. OR gives 1 if at least one is. XOR gives 1 if they differ. NAND is AND, flipped, and you can build all the others from it alone.

Two switches in series act as an AND: both must be closed for the lamp to light. In parallel, they act as an OR. A car that beeps when the engine is on AND the belt is NOT fastened uses just this. Gates are made of a few transistors each. Early computers used thousands of glass tubes that ran hot and burned out. Transistors do the same in less space than a virus.
## Counting and remembering | explain how gates add and store bits
Add two bits: 0 + 1 = 1, and 1 + 1 = 10 in binary. The right digit is an XOR. The digit to carry is an AND. So two gates make a *half adder*. Chain a few of them, and you can add any numbers. All of a computer's math grows from this.

How can a circuit remember? Feed the output of two gates back into each other. They hold each other in place, like two people leaning back to back. This is a *latch* or, with a clock, a *flip-flop*. It stores one bit as long as the power is on. Eight bits are one byte. A *clock* sends out a steady beat and all parts step together. At 3 GHz, that is three billion steps a second. In the time of one step, light goes about 10 centimeters.
## Analog and digital | explain sampling with numbers
The world is mostly smooth. Sound, light and heat can take on any value. That is *analog*. A computer needs numbers. An *analog-to-digital converter* measures the signal many times a second and rounds each time. Music on a CD is measured 44,100 times a second. You must sample more than twice as fast as the highest tone you wish to keep. We hear up to about 20,000 Hz, so this fits.

The number of bits sets the size of the steps. With 10 bits there are $2^{10} = 1024$ of them. Over 5 V, each step is about 0.005 V. If the reading is 512, the voltage is near 2.5 V. To go the other way and dim an LED, a chip flicks it on and off fast. If it is on for 25 percent of the time, it looks about a quarter as strong. This trick is pulse-width modulation, PWM.

# Build things
> Breadboards, tiny computers and finding faults.
## Breadboards and diagrams | read a circuit diagram and wire it
A *circuit diagram* shows what is joined to what, not where things sit. Learn the signs: a zigzag or a box for a resistor, two lines for a battery with the long one as plus, a triangle with a bar for a diode. A dot where lines cross means that they join. All points marked *ground* are joined too. It is the zero from which you measure.

A *breadboard* lets you build without solder. The five holes in a short row are joined under the plastic. The gap in the middle parts left from right. The long rails at the edge are for plus and ground. The most common mistake is to put both legs of a part in the same row, which shorts it out. Use red wire for plus and black for ground, and thank yourself later. Hook up the power last.
## Tiny computers | write the steps of a simple microcontroller program
A *microcontroller* is a small computer on one chip, with pins that can sense and act. It is in your microwave and your toothbrush. Arduino boards began in Ivrea, Italy, in 2005, so that students could use one without years of study. The program has two parts: a setup that runs once and a loop that runs forever.

```
void setup() { pinMode(13, OUTPUT); }
void loop() {
  digitalWrite(13, HIGH);  delay(500);
  digitalWrite(13, LOW);   delay(500);
}
```

This blinks a light: on for half a second, off for half a second. Now read a sensor, compare the number with a limit, and act. That is a night light, a plant that asks for water or an alarm on the cookie jar. A pin can give only some 20 mA, so a motor needs a transistor.
## Finding the fault | debug a circuit step by step
It never works the first time. That is normal, and people who are good at this are not lucky. They look in order. Is there power? Measure it with a *multimeter* set to volts, across the part. Is the ground joined? Is the LED the right way round? Is anything hot? Then cut the problem in half: test the middle. If it is good there, the fault lies after it.

To measure current, the meter must sit in the loop, not across the battery, or its fuse will blow. To test a wire, turn off the power and listen for the beep. Change one thing at a time and write it down. When it all works, you can *solder* it: heat the joint, not the solder, let it flow, and take the iron away. A good joint looks like a small shiny volcano. Wear glasses, let in fresh air, and wash your hands.
