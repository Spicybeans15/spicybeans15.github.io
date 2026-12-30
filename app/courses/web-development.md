title: Web Development
group: Computers
level: High school
blurb: Build real web pages with HTML, CSS and JavaScript, from your first heading to a working app.

# Pages with HTML
> The structure underneath every website.
## How the web works | explain what happens when you open a page
When you enter an address, your browser asks the Domain Name System for the matching IP address. It then sends a request to that server, using HTTP or its encrypted form, HTTPS. The server sends back a response with a status code. 200 means OK, and 404 means not found.

The response usually contains HTML, which describes the structure of the page. The HTML points to more files: CSS for appearance, JavaScript for behavior, and images. The browser fetches those and draws the page. Code that runs in the browser is called front end, and code that runs on the server is called back end.
## Your first page | write a valid HTML page
HTML uses tags to mark what each piece of content is. Most elements have an opening tag and a closing tag.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>My page</title>
  </head>
  <body>
    <h1>Hello!</h1>
    <p>This is my <strong>first</strong> page.</p>
  </body>
</html>
```

The head holds information about the page, and the body holds what visitors see. Save this as index.html and open it in a browser. Nest tags neatly: a tag opened inside another must be closed inside it.
## Links, images and meaning | choose tags by meaning, not by looks
Attributes add details to a tag. A link needs an address, and an image needs a source and a description.

```html
<nav><a href="about.html">About me</a></nav>
<img src="cat.jpg" alt="A gray cat asleep on a keyboard">
<ul><li>Cats</li><li>Coding</li></ul>
```

The alt text is read aloud to people who cannot see the image, and shown if the image fails to load. Pick tags for what they mean. Use header, nav, main and footer for the parts of a page, and use headings in order. This helps screen readers and search engines. Do not choose h3 just because its size looks right, since CSS controls size.

# Style with CSS
> Color, spacing and layout.
## Selectors and rules | style chosen parts of a page
A CSS rule has a selector and a block of declarations. The selector picks elements, and each declaration sets a property.

```css
p { color: #333; line-height: 1.6; }
.warning { color: darkred; font-weight: bold; }
#menu { background: lightblue; }
```

A plain name selects a tag, a dot selects a class, and a hash selects the one element with that id. When rules conflict, the more specific one wins: an id beats a class, and a class beats a tag. Between equals, the later rule wins. Prefer classes, because you can reuse them.
## The box model | control the space around an element
Every element is a box. From the inside out, it has content, padding, a border and a margin. Padding is space inside the border, and margin is space outside it.

```css
* { box-sizing: border-box; }
.card { width: 300px; padding: 20px; border: 2px solid gray; margin: 10px; }
```

By default, width covers only the content, so padding and border make the box bigger. With border-box, the 300 pixels include the padding and border, which is easier to plan. When something is the wrong size, open the browser's developer tools and inspect its box.
## Layout for every screen | build a layout that fits phones and laptops
Flexbox lines things up in a row or a column. Grid makes rows and columns together.

```css
.menu { display: flex; gap: 1rem; justify-content: space-between; }
.photos { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
@media (max-width: 600px) { .menu { flex-direction: column; } }
```

The grid fits as many columns of at least 200 pixels as it can. The media query changes the menu on narrow screens. Also add a viewport meta tag to the head, or phones will show a shrunken desktop page: `<meta name="viewport" content="width=device-width, initial-scale=1">`.

# Behavior with JavaScript
> Making pages respond.
## Values, functions and conditions | write a small JavaScript function
JavaScript runs in the browser. Use const for names that will not be reassigned, and let for ones that will.

```js
const name = "Ada";
let score = 0;

function grade(points) {
  if (points >= 90) { return "A"; }
  return "Keep going";
}

console.log(`${name}: ${grade(95)}`); // Ada: A
```

Text inside backticks can include values with a dollar sign and braces. Compare with three equals signs, which checks both the value and its type. With two, "5" == 5 is true, which hides mistakes. Look for errors in the browser's console.
## Changing the page | respond to a click
The browser turns your HTML into a tree of objects called the DOM. JavaScript can find elements in it, change them and listen for events.

```html
<button id="add">Add one</button> <span id="count">0</span>
<script>
  let n = 0;
  const out = document.querySelector("#count");
  document.querySelector("#add").addEventListener("click", () => {
    n = n + 1;
    out.textContent = n;
  });
</script>
```

Use textContent for plain text. Putting text typed by a user into innerHTML is dangerous, because it can contain code that runs on your page. That attack is called cross-site scripting.
## Lists and data | show a list from an array
An array holds a list, and an object holds named values. Loop over an array to build a page from data.

```js
const books = [
  { title: "Holes", pages: 233 },
  { title: "Dune", pages: 412 },
];
const list = document.querySelector("#books");
for (const b of books) {
  const item = document.createElement("li");
  item.textContent = `${b.title} (${b.pages} pages)`;
  list.append(item);
}
const long = books.filter((b) => b.pages > 300); // only Dune
```

Keeping data apart from the code that displays it makes changes easier. Add a book to the array, and the page updates itself the next time it loads.

# Building something real
> Forms, live data and putting it online.
## Forms | read and check what a user types
Forms collect input. Every field needs a label, so that everyone can tell what it is for.

```html
<form id="signup">
  <label>Email <input type="email" name="email" required></label>
  <button>Join</button>
</form>
<script>
  document.querySelector("#signup").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    console.log(data.get("email"));
  });
</script>
```

preventDefault stops the page from reloading. The browser checks required fields and email shapes for you. A server must check everything again, because anyone can bypass checks that run in the browser.
## Getting data with fetch | load data without reloading the page
An API lets programs ask each other for data, often sent as JSON. Fetching takes time, so JavaScript uses promises, and await pauses the function until the answer arrives.

```js
async function loadBooks() {
  try {
    const response = await fetch("books.json");
    if (!response.ok) throw new Error(`Status ${response.status}`);
    return await response.json();
  } catch (error) {
    console.log("Could not load the books:", error.message);
    return [];
  }
}
```

fetch does not fail on a 404, so check response.ok yourself. Never put a secret key in front-end code, because every visitor can read it.
## Launching and improving | check a site before you share it
Version control with Git records each change, so you can go back. Hosting services can put a site made of plain HTML, CSS and JavaScript files online, often at no cost for small projects.

Before sharing, run through a list. Try it on a phone. Use it with only the keyboard: can you reach every button and see where you are? Check that text stands out from its background. Shrink large images, since they are often the main reason pages load slowly. Look for errors in the console. Then watch a friend use it without helping them. The place where they get stuck is the next thing to fix.
