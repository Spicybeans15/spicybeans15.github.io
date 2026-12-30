# Cairn: design

Approved 29 December 2026.

**Intent.** An original study app: bring your own material, get notes, short guided lessons,
quizzes, spaced flashcards and a tutor that shows where its answers come from.
It covers the same jobs as AI study tools such as Turbo, with its own name, layout, art, wording and code.

**Approaches considered.** Local web app (picked: private files, key stays on the server, no hosting);
hosted site (needs logins, hosting, running costs); browser-only page (cannot protect a key).

**First version**
- Material: PDF, Word, text, pasted text, audio upload, microphone recording, YouTube, or just a topic.
- Every source is a draft until the user has read and approved it. Nothing is generated from a draft.
- Approved text is cut into numbered passages. Notes, cards, questions and tutor answers cite them.
- Lessons unlock in order, once the short check at the end is answered correctly.
- Cards are scheduled by how well they were remembered.

**Second version:** podcasts are built: two original hosts, a script that cites passages, and local Kokoro voices. Folders, voice chat and the whiteboard are built too.

**Voice chat.** Hands-free: the page notices when speech starts and stops, Moonshine transcribes it locally, and the tutor answers step by step.
Speaking over the tutor stops it, and only the steps already spoken are kept in the conversation.

**Whiteboard.** The AI never draws or sends markup. It names what to show (title, note, formula, sequence, comparison, graph, diagram),
the server checks every field, and the page's own code lays it out and draws it. AI models are poor at spacing, so `layout.js` does that.
When the tutor asks a question the lesson stops until the student answers or gives up. Finished boards are kept in a Whiteboards folder, where the student can draw, type and go on.

**Drawings.** `public/pictures.js` holds ready-made labelled pictures (DNA wound on histones, a ribosome, a circuit) and the shared drawing instructions; `public/stamps.js` holds small drawings and rough coastlines; `public/ink.js` draws them by hand, stroke by stroke. The AI picks a picture by name, rings a label in it, or sketches from simple parts, and `server/lib.js` checks every part.

**Left out:** payments, and any online copy. The server listens only on this computer.

**AI.** OpenRouter, called only by the local server. Defaults are free models, because the account has no credit.
Override with CAIRN_MODEL, CAIRN_FALLBACK_MODEL, CAIRN_AUDIO_MODEL and CAIRN_VIDEO_MODEL.
Speech runs locally with Whisper Small when `models/` is present, at the user's request, so audio stays on the computer.
Free models cannot read YouTube links, so without a video model the user pastes the text themselves.

**Textbooks.** Original text at high school level, 100 books in all, in seven groups, with honors editions of the courses that usually have one and some first-year college books. Each has key words, free reading and videos by other people, a printable study sheet (`studySheet` in `public/desk.js`) and a final test. Starting a course makes an ordinary notebook with its lessons already planned. College courses are wanted later; `level:` is ready for them.

**Daily goal and streak.** Goals of 5 to 90 minutes. A day counts when its goal is met. The home page fills the remaining minutes: cards closest to being forgotten, then lessons, then practice.

**Spaced lessons.** A notebook can allow 1, 2 or 3 new lessons a day. After that, new lessons rest until midnight and everything else stays open. A finished lesson's questions become cards, first due the next day.

**Practice.** Reword buttons, explain it back, timed mock exams on one unit or the whole route, quizzes made from past mistakes, a recap of the last seven days, two card games (Pair up and Climb), and guided notes for videos.

**Pebble.** An original mountain goat who cheers for lessons, chapters, courses, goals, exams and records. It never blocks the page and respects the reduced-motion setting.

**Covers.** Each textbook has an original drawing in `public/covers.js`. Honors books reuse the base drawing on a darker ground with a medal. A course without a drawing gets the contour pattern.

**Accounts.** Optional, and kept on this computer. Each account has its own folder and database under `data/`, so nothing is mixed. Passwords are stored as salted scrypt hashes, sign-in is slowed after repeated failures, and the cookie is HttpOnly and SameSite=Strict. The first account can take over the notebooks already here. Profile pictures are twelve drawings in `public/avatars.js`; uploads are left out on purpose. Other devices reach the same server through a private link.

**Private link.** Tailscale Serve carries HTTPS from the student's own devices to this computer; the server still listens only on 127.0.0.1. It accepts exactly one outside name, saved in `data/private-link.json`, and refuses Tailscale's public mode (Funnel). Over the link nothing is shown before sign-in, and accounts cannot be created.

**Home page.** Cairn opens here, and a refresh comes back here. In order: where you left off, today’s goal, coming tests, flashcards, what to work on (mistakes and quizzes under 80%), recent lessons, what to learn next, and the last seven days. Ideas come from what was studied most in the last weeks, matched locally to textbook chapters, checked videos and the links in `courses/sites.json`. Only a link opened in a new tab from an open Cairn tab keeps its place.

**Selecting text.** In lessons and notes, a selection can be highlighted, revised or added to. The AI's version is shown first and saved only on approval, and never over text that changed in the meantime.

**Sharing.** A `.cairn` file the student sends themselves. Progress, chats, quiz results and recordings stay out of it.

**Final tests.** `public/final.js`. About 20 questions over the whole book with no clock, and 80% passes. The result is shown unit by unit with the lessons to read again. Passing gives a certificate. The best score is kept.

**Learning paths.** `public/paths.js` lines textbooks up for a goal, such as medicine or law. `LATEST` in the same file fills the New button.

**Practice problems.** `public/workout.js` makes questions on the spot, with wrong answers from common mistakes and the working shown. Word lists are in `public/facts.js`. The tests work the answers out another way.

**The lab.** `public/labs.js`: small experiments to play with. The rules are plain functions, so tests compare them with known values.

**Reference desk.** `public/desk.js` and `deskdata.js`: formula sheets, periodic table, graphs, timelines (with a quiz and an ordering game), unit converter, verbs and citations.

**Looks.** Colors and text size are chosen in the app, and every choice is tested for a contrast of at least 4.5 to 1.

**Money and math.** Lessons write math between dollar signs, so `money` in `public/extras.js` keeps prices such as $5 and $10 from being read as formulas.
