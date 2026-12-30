title: Computer Science
group: Computers
level: High school
blurb: How computers store information, solve problems and talk to each other.

# How computers work
> From switches to programs.
## Binary | convert between binary and decimal
Computers are built from tiny switches that are either on or off, so they store everything as bits, which are 0s and 1s. Eight bits make a byte. In binary, each place is worth twice the place to its right: 1, 2, 4, 8, 16 and so on.

To read 1011, add the places that hold a 1: $8 + 2 + 1 = 11$. To write 13 in binary, find the powers of two that add up to it: $8 + 4 + 1$, so 1101. With $n$ bits you can make $2^n$ different patterns. One byte therefore has 256, enough for the numbers 0 to 255.
## Data as numbers | explain how text, images and sound are stored
Everything in a computer is numbers plus an agreement about what they mean. Text uses a code that gives each character a number. In ASCII, capital A is 65. Unicode extends this to the world's writing systems and emoji.

An image is a grid of pixels, often with a red, green and blue value from 0 to 255 for each. Sound is stored by measuring the wave thousands of times a second. More measurements give better quality and bigger files. Lossless compression, as in ZIP files, can be reversed exactly. Lossy compression, as in JPEG, throws away detail that people are unlikely to notice.
## Hardware and software | describe what the CPU, memory and storage do
The CPU carries out instructions in a cycle: fetch one, work out what it means, and execute it. It does this billions of times a second. Memory, or RAM, holds the programs and data in use now. It is fast, but loses its contents when the power goes off. Storage, such as a solid-state drive, is slower and keeps its contents.

Software is the set of instructions. The operating system, such as Windows, Linux or Android, shares the hardware between programs. Programs are usually written in languages people can read, then translated into the machine code that the CPU understands.

# Algorithms
> Clear steps for solving problems.
## What an algorithm is | write clear steps for a task
An algorithm is a precise list of steps that solves a problem and finishes. Computers follow instructions exactly, so vague steps fail. "Add some sugar" is not precise enough, while "add 20 grams of sugar" is.

Every algorithm can be built from three patterns: sequence, which means doing steps in order; selection, which means choosing with a condition; and repetition, which means looping. To find the largest number in a list, remember the first one. Look at each of the others, and if it is larger, remember it instead. At the end, you are holding the largest. A good approach to big problems is to break them into smaller ones, which is called decomposition.
## Searching and sorting | compare linear and binary search
Linear search checks items one at a time. In a list of 1,000 names, it may need 1,000 checks. If the list is sorted, binary search is far quicker. Look at the middle item, decide which half must contain the target, and discard the other half. For 1,000 items this takes at most 10 checks.

Sorting puts items in order. Selection sort repeatedly picks the smallest remaining item. It is easy to understand but slow for long lists. Merge sort splits the list in half, sorts each half, and merges the results, which is much faster on large data.
## Efficiency | compare how running time grows
What matters most for large inputs is how the work grows, not the exact number of seconds. Big O notation describes this growth. Linear search is $O(n)$: twice the data, twice the work. Binary search is $O(\log n)$: twice the data, one more step. Selection sort is $O(n^2)$: twice the data, four times the work.

The difference becomes huge. For a million items, $n^2$ is a trillion steps, while $n \log_2 n$ is about 20 million. Some problems have no known fast solution, so programmers use heuristics, which give good answers without a guarantee of the best one. A few problems, such as the halting problem, cannot be solved by any algorithm for every case.

# Networks and security
> How computers communicate, and how to stay safe.
## How the internet works | trace what happens when you open a web page
The internet is a network of networks. Data is split into small packets, each labeled with a destination IP address. Routers pass packets along, and different packets may take different routes. The TCP protocol puts them back in order and asks again for any that are lost.

When you open a website, your device first asks the Domain Name System, DNS, for the site's IP address. Your browser then sends a request to that server using HTTP, and the server sends back the page. The World Wide Web is only one service that runs on the internet. Email and video calls are others.
## Encryption | explain why encryption protects data
Encryption scrambles a message so that only someone with the right key can read it. A Caesar cipher shifts each letter by a fixed amount. It is easy to break, because there are only 25 shifts to try.

Modern methods use keys so long that trying them all is not practical. In symmetric encryption, both sides share one key. In public-key encryption, anyone can lock a message with your public key, but only your private key opens it. Websites that use HTTPS combine the two. The padlock in your browser means that the connection is encrypted. It does not prove that the site is honest.
## Staying secure | recognize common attacks
Many attacks target people rather than machines. Phishing messages pretend to be from someone you trust, and push you to act quickly. Check the real address, and go to the site yourself instead of using the link.

Use a long, different password for each account, which a password manager makes easy. Turn on two-factor authentication, so that a stolen password is not enough. Install updates, because they fix known holes. Malware is software meant to do harm. Ransomware, for example, locks your files and demands payment. Keeping a separate backup is the best protection against losing them.

# Computing and society
> What computing does to the world.
## Data and privacy | explain what data trails reveal
Apps and websites collect a lot of data: what you click, where you are, and what you buy. Some makes the service work, and some is used for advertising or sold. Metadata, which is data about data, can reveal a great deal. A list of whom you called and when says much, even without the words.

Removing names does not always make people anonymous, since a few details such as birth date, sex and postal code can identify many of them. Laws like Europe's GDPR give people some rights over their data. You can lower the risk by checking app permissions and sharing less.
## Artificial intelligence | explain how machine learning uses data
In ordinary programs, people write the rules. In machine learning, a system finds patterns in examples. Shown many labeled photos of cats and dogs, a model adjusts its internal numbers until its guesses improve. It is then tested on new photos, because doing well only on the training examples is not enough.

Large language models learn to predict text, and can write and answer questions. They can also state false things with confidence, so important claims need checking. If the training data is unbalanced, the results can be unfair. Some face recognition systems, for example, have made more mistakes with darker-skinned women.
## Effects of computing | weigh the benefits and harms of a technology
A new technology often helps some people and harms others, sometimes in ways nobody planned. Social media connects distant friends, and also spreads false information quickly. Automation removes some jobs, changes many, and creates new ones.

The digital divide is the gap between people who have good access to devices and the internet and those who do not. It affects schoolwork, jobs and health care. Software is also protected by law. Open-source licenses let others use and change code under stated conditions, while copying other work without permission can break copyright. A useful habit is to ask who benefits, who is left out, and what could go wrong.
