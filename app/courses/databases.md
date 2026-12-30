title: Databases and SQL
group: Computers
level: High school
blurb: Ask a million rows a question and get an answer at once. Tables, queries, joins and good design.

# Tables and questions
> Store it once, ask it anything.
## Why not a spreadsheet? | explain what a database adds
Your club keeps its members in a spreadsheet. Then two people edit it at once, someone types "Sept" where others wrote "9," and a third deletes a row by mistake. A *database* is built for this. It holds data in *tables* with fixed columns, checks what goes in, lets many people work at once and finds one row among millions in a blink. When you log in, post or buy, a database answers.

Each table is about one kind of thing. A *row* is one of them, such as one student. A *column* is a fact about each, such as grade. A column has a type: whole number, text, date. Most databases are *relational* and speak SQL, said "S-Q-L" or "sequel." Edgar Codd of IBM laid out the idea in 1970. SQLite, which is free, is inside nearly all phones. You can use it at home. This app does.
## SELECT and WHERE | pick columns and rows with a query
In SQL you say what you want, not how to get it. Say that we have a table of songs:

```sql
SELECT title, year
FROM songs
WHERE year >= 2020 AND genre = 'pop';
```

SELECT names the columns. FROM names the table. WHERE keeps only the rows for which the test is true. A star, as in SELECT *, means all columns. Text goes in single quotes. You can use AND, OR and NOT, but put brackets around the OR part when you mix them. To match a part of a text, use LIKE with a percent sign for "anything": title LIKE 'Love%' finds all titles that start with Love. The words of SQL can be in small letters, but capitals make them easy to see.
## Sorting and limits | sort results and handle missing values
Rows come in no fixed order unless you ask for one.

```sql
SELECT title, plays
FROM songs
ORDER BY plays DESC
LIMIT 5;
```

This gives the five most played songs. DESC means from high to low. Without it, you get low to high. SELECT DISTINCT genre FROM songs lists each genre once. Now for a trap. If a value is not known, the cell holds NULL. That is not zero and not an empty text. It means "we do not know." So the test year = NULL is never true, as you cannot say whether one unknown equals another. Write year IS NULL. And a row with an unknown year is left out both by year > 2000 and by NOT (year > 2000).

# Counting and grouping
> From rows to answers.
## Totals and averages | use COUNT, SUM and AVG
Often you do not want the rows but a number about them.

```sql
SELECT COUNT(*), SUM(plays), AVG(plays), MAX(year)
FROM songs;
```

Out comes one row. COUNT(*) counts all rows, but COUNT(year) skips those where the year is NULL. AVG skips them as well. That matters: if five of ten students took a test, AVG(score) is the mean of the five, not of the ten. You can give a result a better name with AS, such as AVG(plays) AS average_plays. And you can do math right in the query, such as price * amount AS total.
## GROUP BY | get one answer for each group
How many songs are there in each genre? You could run one query for each. Or do this:

```sql
SELECT genre, COUNT(*) AS songs, AVG(plays) AS average_plays
FROM songs
GROUP BY genre
ORDER BY songs DESC;
```

Think of it as sorting cards into piles and then counting each pile. You get one row for each pile. So each column that you select must either be the one you group by, or be worked out over the pile. It makes no sense to ask for title here: which of the 40? You can group by two columns too, such as genre and year. Then there is one pile for each pair that occurs.
## HAVING and the order of steps | tell WHERE from HAVING
WHERE looks at rows before they are put in piles. HAVING looks at the piles after that.

```sql
SELECT genre, COUNT(*) AS songs
FROM songs
WHERE year >= 2000
GROUP BY genre
HAVING COUNT(*) >= 10;
```

In words: take the songs from 2000 on, sort them by genre, and show only genres with at least ten. You write a query in one order, but it is worked out in another: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. This explains why WHERE COUNT(*) > 10 gives an error. At that point, nothing has been counted yet. When a query puzzles you, walk through the steps in this order and picture the table after each.

# Joining tables
> Facts in many places, answers in one.
## Keys | link tables with primary and foreign keys
Suppose that each song row held the artist's name, country and birthday. For an artist with 200 songs, you would write it all 200 times, and a fix would mean 200 changes. Better: make a table *artists*, and give each artist a number, the *id*. This is the *primary key*. It is unique and never empty. In *songs*, the column artist_id holds that number. It is a *foreign key*, since it points to a row in another table.

A name is a poor key. Two people can share one, and names change. If you tell the database that artist_id must exist in artists, it will refuse a song by an artist who is not there. One artist has many songs: that is *one-to-many*. But a song can be on many playlists, and a playlist has many songs. For *many-to-many* you need a table in between, with one row for each pair: playlist_id and song_id.
## JOIN | combine two tables with a query
A join puts together rows that belong to each other.

```sql
SELECT songs.title, artists.name
FROM songs
JOIN artists ON artists.id = songs.artist_id;
```

Read ON as "where these match." Without it, the database pairs each song with each artist. With 1000 songs and 100 artists that is 100,000 rows of nonsense. Short names help: FROM songs AS s, and then s.title. You can join a third table in the same way, one more JOIN and one more ON. And all that you know still works. Add GROUP BY artists.name with COUNT(*), and you have the number of songs for each artist.
## Rows without a match | use LEFT JOIN to find what is missing
A plain JOIN drops all rows that have no partner. An artist with no songs is just gone. If you want to keep them, use LEFT JOIN. It keeps every row of the first table and fills in NULL where there is no match.

```sql
SELECT artists.name, COUNT(songs.id) AS songs
FROM artists
LEFT JOIN songs ON songs.artist_id = artists.id
GROUP BY artists.id;
```

Note COUNT(songs.id), not COUNT(*). For an artist without songs there is still one row, with NULL in it. COUNT(*) would say 1, and COUNT(songs.id) rightly says 0. To find just those without songs, add WHERE songs.id IS NULL in place of the count. "Who has not handed in the homework?" is this same question.

# Design and care
> Change data safely.
## Adding and changing rows | write INSERT, UPDATE and DELETE with care
So far we have only looked. Three words change things:

```sql
INSERT INTO artists (id, name) VALUES (7, 'Nina Simone');
UPDATE artists SET name = 'Dr. Nina Simone' WHERE id = 7;
DELETE FROM artists WHERE id = 7;
```

Look hard at the WHERE. Leave it out, and UPDATE changes *every* row, and DELETE empties the table. There is no undo button. So first run a SELECT with the same WHERE and see what it hits. What if the power fails when money has left one account and has not reached the other? A *transaction* bundles steps: all of them count, or none. You write BEGIN, then the steps, then COMMIT, or ROLLBACK to call it off. And keep backups. Test that you can restore them, too.
## Good design | fix a table that repeats itself
Here is a bad table: order, customer, address, item1, item2, item3. What if someone buys four things? What if a customer moves? Three rules help. One fact in one place. One value in a cell, not a list such as "red, blue." Each column should be about the thing that the table is about. This tidying is called *normalization*.

The good version has four tables: customers, orders, products, and order_items, with one row for each product in an order. It looks like more work, but each fact is there once, and joins bring it back together. Speed is the next matter. An *index* is like the one at the back of a book: the database need not read each page. Put one on columns that you often search. But each index must be kept up to date, so writing gets a bit slower.
## Safety and other kinds | prevent SQL injection and know when other databases fit
A login page builds its query by gluing in what the user types. Someone types ' OR '1'='1 and is let in, as the test is now always true. This is *SQL injection*, one of the oldest holes on the web, and still found. The cure is simple: never glue. Use a *placeholder* and hand over the value on its own.

```sql
SELECT * FROM users WHERE name = ?;
```

Now the text stays text, whatever is in it. Do not store passwords as they are, but only as salted hashes. Collect no more than you need. Law and decency say that people may ask what you hold on them. Some data fits other kinds of database better. *Document* stores keep loose records, *key-value* stores are fast and simple, and *graph* databases follow links between friends. Yet for most projects, a relational one is the right first choice.
