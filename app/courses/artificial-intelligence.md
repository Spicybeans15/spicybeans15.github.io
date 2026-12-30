title: Artificial Intelligence
group: Computers
level: High school
blurb: How machines learn from data, what chatbots really do, and how to use AI wisely.

# What AI is
> From hand-written rules to learning from examples.
## Rules and learning | tell a rule-based program from a learned one
Artificial intelligence is the field of building systems that do tasks we connect with intelligence, such as recognizing speech or planning a route. Early systems often followed rules written by people. A rule-based spam filter might block any message containing "free money".

Machine learning works differently. Instead of writing the rules, you give the computer many examples, and it adjusts itself to find patterns. Show it thousands of messages labeled spam or not spam, and it learns which features matter. Today's systems are narrow: a program that beats champions at chess cannot make breakfast. How close anyone is to a general human-level system is debated.
## A short history | place key moments of AI in order
In 1950 Alan Turing asked whether machines can think, and suggested a test based on conversation. The name "artificial intelligence" comes from a 1955 proposal for a workshop held at Dartmouth College in 1956. Early hopes were too high, and periods of lost funding became known as AI winters.

In 1997 IBM's Deep Blue beat world chess champion Garry Kasparov. In 2012 a neural network called AlexNet did far better than its rivals at labeling photos, helped by large datasets and graphics processors. In 2016 AlphaGo beat Lee Sedol at Go. The transformer design was published in 2017, and ChatGPT brought large language models to a wide public in late 2022.
## Search and planning | explain how a computer looks ahead
Not all AI learns. Many problems can be solved by search. A map app treats places as points and roads as links, each with a cost, and looks for the cheapest path. Trying every route would take too long, so it uses an estimate, called a heuristic, to look in promising directions first. The A* algorithm works this way.

In a game such as tic-tac-toe, a program can assume that the opponent will play well, look ahead at every reply, and choose the move with the best guaranteed result. This is called minimax. Chess has far too many positions for that, so programs look some moves ahead and estimate who is better.

# How machines learn
> Data, training and testing.
## Three kinds of learning | match a problem with a type of learning
In supervised learning, every example has the right answer attached. Predicting a category, such as cat or dog, is classification. Predicting a number, such as a price, is regression.

In unsupervised learning there are no answers. The system looks for structure, such as groups of customers with similar habits. In reinforcement learning, an agent tries actions and receives rewards or penalties, and learns a strategy that earns more reward over time. Game-playing programs and some robots learn this way. Choosing the reward is hard, because the system does what earns reward, which may not be what you meant.
## Training and testing | explain why a model must be tested on new data
A model has adjustable numbers called parameters. During training it makes a prediction, measures its error, and changes its parameters slightly to reduce it. This repeats many times.

A model can do well by memorizing its training examples, then fail on new ones. That is overfitting, like memorizing the answers to a practice test without understanding. To catch it, hold back some data and test on that. If a model scores 99% in training and 70% on the test, it has overfit. Accuracy alone can mislead: if 1 in 100 patients is ill, a model that always says "healthy" is 99% accurate and useless.
## Neural networks | describe what happens inside a network
A neural network is made of layers of simple units, loosely inspired by brain cells. Each unit multiplies its inputs by weights, adds them up, and passes the result through a simple function. For inputs 2 and 3 with weights 0.5 and −1 and a bias of 4, the sum is $2(0.5) + 3(-1) + 4 = 2$.

One unit can do little. Many layers together can represent very complicated patterns. In image networks, early layers often respond to edges, and later ones to shapes and objects. Training sends the error backward through the network, a method called backpropagation, to work out how each weight should change. Networks with many layers are called deep, which is where "deep learning" gets its name.

# Language and images
> What is going on inside chatbots and image generators.
## Large language models | explain how a chatbot produces its answer
A large language model is trained on huge amounts of text to predict what comes next. Text is split into tokens, which are words or parts of words. Given "The cat sat on the", the model gives each possible next token a probability, picks one, adds it, and repeats.

Predicting well requires picking up grammar, facts and patterns of reasoning. More training, using human feedback, makes the model more helpful and safer. The transformer design uses attention, which lets the model weigh how much each earlier token matters. A model does not look facts up in its training text when it answers, though some products let it search the web.
## Why chatbots get things wrong | check an AI answer before you use it
A language model produces likely text, and likely is not the same as true. It can state a false fact or invent a source with full confidence. This is often called hallucination. It may also be out of date, miss context or agree with you too easily.

So check. For anything that matters, find an independent source. Look up every quotation and reference yourself. Ask the model how it got there, but remember that the explanation can be wrong too. Do the math again. Use AI most where you can judge the result. This app's own lessons and answers come from AI as well, so the same advice applies to them.
## Images, voices and fakes | judge whether a picture or clip can be trusted
Many image generators are diffusion models. They are trained by adding noise to pictures and learning to remove it. To create a picture, they start from random noise and clean it up step by step, guided by your words.

The same progress makes convincing fakes, called deepfakes. Odd hands or strange lighting used to give them away, but those signs are fading. Better questions are about the source. Who posted it first? Do trusted outlets report the same event? Does an older version turn up in an image search? If a call from a relative asks for money, hang up and call back on a number you know. Making fake images of real people can seriously hurt them and may be illegal.

# AI and people
> Fairness, work and good judgment.
## Bias and fairness | find where bias can enter a system
A model learns from data, and data reflects the world, including its unfairness. If a company mostly hired men in the past, a model trained on those decisions may prefer men. Leaving out the gender column may not help, because other details can stand in for it.

Bias can enter when choosing data, writing labels, picking a goal or using the system in a new place. A 2018 study found that some commercial face-analysis systems made far more errors on darker-skinned women than on lighter-skinned men. Responses include better data, testing results for each group, explaining decisions, and keeping a person responsible for important ones. People do not always agree on what fair means.
## Work, energy and rules | weigh the effects of AI on society
AI tends to change tasks within jobs before it replaces whole jobs. It can speed up drafting, coding or reading scans, while people check results, deal with others and take responsibility. Some jobs will shrink and others will appear. Economists disagree about how much and how fast.

There are other open questions. Training and running large models uses electricity and water. Artists and writers dispute whether their work may be used for training. Personal data can leak or be misused. Governments have started to write rules, and the European Union passed its AI Act in 2024, with stricter duties for riskier uses.
## Using AI to learn | use AI in a way that makes you better
Whether AI helps you learn depends on who does the thinking. If it writes your essay, it gets the practice and you do not. If it quizzes you, explains a step you missed or finds a hole in your argument, you do the work, and you learn.

Try first, then ask for a hint, not the answer. Ask it to explain an idea two ways. Explain the idea back and ask what you left out. Follow your school's rules, and say when you used AI. Do not share private information, yours or anyone else's. The aim is that you could do it without help next time.
