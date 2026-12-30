title: Game Design
group: Computers
level: High school
blurb: Why games are fun, and how to design, build and test one of your own, on paper or on a screen.

# What makes a game
> Rules, goals and choices.
## The parts of a game | name the building blocks of any game
Tag, chess and Minecraft have things in common. There are players, a goal, rules that limit how you may reach it, and something in the way. If the goal of golf were only to get the ball into the hole, you would carry it there. We accept the awkward rules for the sake of the play.

What players do again and again are the mechanics: jump, trade, draw a card, hide. Out of mechanics grow dynamics, what happens when people play, such as bluffing or racing. Out of these come feelings: tension, pride, laughter. Designers can touch only the rules, but players meet the feelings first. So decide on the feeling you want, and work back to the rules that might cause it.
## Meaningful choices | design a choice that matters
A game is often described as a series of interesting choices. A choice is dull if one answer is always best, or if you cannot tell the options apart. It is interesting if each option gives something and costs something, and you know enough to have a hunch. Fast but weak, or slow but strong? Spend now, or save?

Look for a dominant strategy, a move that always wins. Players will find it, use it, and get bored. Repair it by giving it a cost, a counter or a limit. Rock-paper-scissors works since each move beats one and loses to another. Show the result of choices, too. If what I did changes nothing that I can see, then it was not really a choice.
## The core loop and flow | describe a core loop and keep a game in balance with skill
The core loop is what you do every minute. In many games it is: explore, fight, collect, get stronger, explore further. If the loop is not fun with gray boxes for art, no art will save it. Around it lie larger loops: finish the level, finish the story.

The psychologist Mihaly Csikszentmihalyi described flow, the state of being so absorbed that time disappears. It needs clear goals, quick feedback, and a task that is just hard enough. Too hard makes people anxious, and too easy makes them bored. As players improve, the game must grow with them. Good games go up in waves, not in a line: a hard part, then a rest in which you feel how strong you have become.

# Designing
> Levels, balance and people.
## Teaching without a manual | teach a mechanic through play
Almost nobody reads instructions. Teach by letting people do. The first screen of Super Mario Bros. is famous for this. You start on the left, with room only to the right. A slow enemy comes, and you either jump or lose a life in the first seconds, when it costs nothing. A shining block asks to be hit.

A useful pattern has four steps. Show a new thing where it is safe. Let the player use it with a little danger. Twist it, or mix it with something they know. Then test it. After that, leave it for a while. Bring in one new idea at a time. If testers get stuck, it is not that they are stupid. It is that your level did not teach.
## Balance and chance | use numbers and probability to balance a game
Balance means that different ways to play all have a fair chance, not that all are equal. Start with a simple measure. If a sword does 10 damage once a second and an axe 25 every two seconds, they do 10 and 12.5 a second. The axe is better on paper, but a miss hurts more. Perhaps that is just right. Change one number at a time, and make big changes first: double it or halve it.

Two dice give 7 one time in six, but 2 only one time in 36. So a sum of dice makes average results common, and a single die makes every result as likely. Chance lets a beginner win now and then. Players hate to lose to bad luck, though. If a game says 90 percent, a miss feels like a cheat, so some games secretly help.
## Story, art and sound | use art and sound to support play
In a film you watch what the hero does. In a game you do it, and the strongest stories use that. Let players learn about the world from things they find: an empty chair, a note, a broken door. This is called environmental storytelling. Beware if the story says one thing and the rules another, such as a gentle hero who must beat hundreds of people.

Art must first be clear. Can you tell a friend from an enemy by the outline alone, in half a second? What can be climbed should look climbable. Sound tells you what happened before you have looked. Small touches called juice make actions feel good: a shake, a flash, a tiny pause at the hit. They cost little and are worth much, but give people a way to turn shaking off.

# Building
> From paper to code.
## Paper prototypes | make and test a game on paper
Do not start by coding. Take paper, dice, coins and a pen, and make an ugly version in an hour. An idea in your head is always fun, and on the table you see the truth. You can change a rule in ten seconds, where code takes a day.

Try this. Take a game you know, such as tic-tac-toe, and change one rule. What if you may move your marks after three? What if you do not see the other player's moves? Play each three times. Write down what you changed and what happened. Your first ideas are the ones that everyone has, so make ten small games and throw nine away. The aim of a prototype is to answer one question, not to look good.
## The game loop | explain how a computer runs a game
Under every video game runs a loop. Read the input, update the world, draw the picture, and begin again, often 60 times a second. That leaves about 16.7 milliseconds for each frame. If the work takes longer, the game stutters.

Do not move things by a fixed amount per frame, or the game runs twice as fast on a faster screen. Multiply the speed by the time since the last frame, called delta time. At 200 pixels a second and 0.016 seconds, the hero moves 3.2 pixels. To test for a hit, most games wrap things in simple boxes. Two boxes touch if they overlap from side to side and also from top to bottom. The state of the game, such as menu, playing, paused or over, decides which rules run.
## Tools and teams | choose a tool and keep a project small
You need not write everything yourself. An engine gives you drawing, sound, physics and input. Scratch is a fine start and needs no typing. Godot is free and open, and good for 2D. Unity and Unreal are used by many studios. Choose one that has good lessons for beginners, and stay with it for a while.

Teams have designers, programmers, artists, sound people, testers and producers. Alone, you are all of them, so keep it small. List what you want, then cut it in half, then cut it again. Your first game should take two weeks, not two years. Save versions of your work, with Git or at least with copies. Use only art and music that you made or that you have a license for, and name the makers.

# Testing and sharing
> Players tell you the truth.
## Playtesting | run a playtest and learn from it
Find someone who has not seen the game. Hand it over, and say nothing. This is the hard part. Do not explain or help, as you will not be there when strangers play at home. Watch their hands and faces. Write down where they stop, what they try, and when they smile.

Afterward ask open questions: What were you trying to do? What was confusing? When would you have stopped? Players are nearly always right about where a problem is, and often wrong about how to fix it. "Make the gun stronger" may really mean "I never have time to aim." Five testers will show you most of the big problems. Fix those, and find five new people, since the old ones know too much.
## Games for everyone | make a game more accessible
Many players cannot hear well, see all colors, press fast or hold two buttons. About one man in twelve is colorblind. So never use color alone. Add a shape or a pattern too. Give subtitles, let people change the size of the text and the buttons, and turn off flashing. A choice to slow the game or to skip a fight takes nothing from anyone else.

Such help is good for all. Subtitles are used by people on a noisy bus, too. Look at who is in your game as well: who is the hero, who is only there to be rescued, and who is missing? And if people can talk to each other in it, plan for the ones who will behave badly: mute, block and report from the first day.
## Fair play and business | spot a dark pattern in a game
Games are the largest part of the entertainment business, larger than films and recorded music together. They earn in several ways: you buy it once, pay monthly, watch ads, or play free and buy things inside. Free games often live on a small share of players who spend a lot.

Some designs work against the player. Loot boxes sell a surprise and work much like gambling, and some countries limit them. A timer that punishes you for a day off uses fear, not fun. Invented money hides the real price. Ask of your own game: would I be glad if my little sister played it this way? Then share it. A small site such as itch.io lets you post a game for free. Finish something small, show it, and start the next one.
