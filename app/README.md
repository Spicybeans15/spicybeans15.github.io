# Cairn

A study app that runs on your own computer. Bring material, check it, then study from lessons, notes, quizzes, cards and a tutor that shows its sources.

Run `npm install` once, start it with `npm start`, then open http://localhost:4870. It needs Node 24 or newer. The AI features also need your own `OPENROUTER_API_KEY` environment variable; never put a key in these files.

- Your notebooks and recordings are in `data/`. Back up that folder to keep them.
- Text you approve is sent to OpenRouter when you use an AI feature. Free models may keep what they receive.
- Recordings are transcribed on this computer with Whisper Small and are not sent anywhere. The model is in `models/`; `npm run get-speech-model` downloads it again (about 252 MB). Without it, audio goes to OpenRouter, which needs at least $0.50 of credit.
- Podcast voices also run on this computer, with Kokoro (English). `npm run get-voice-model` downloads them again (about 92 MB). The script is written by the online AI.
- Voice chat hears you on this computer with Moonshine Base (English). `npm run get-live-model` downloads it again (about 67 MB). What you say is sent to the online AI as text; your voice is not. It answers with the same Kokoro voice and draws on a whiteboard.
- Textbooks are in `courses/*.md`. An honors book names a `base:` book and adds to it. Chapter videos are listed in `courses/videos.txt`; `node scripts/check-videos.js` checks each one with YouTube and rebuilds `videos.json`.
- The textbooks were written by Claude and have not been checked by a teacher. Guided notes are made from the textbook chapter or your approved text, because the AI cannot watch the video.
- Time counts toward the daily goal only while a study page is open and in use. Videos play from youtube-nocookie.com, so watching one contacts YouTube.
- Accounts are optional and stay on this computer, each in its own folder inside `data/`. A lost password cannot be reset.
- To use Cairn on your other devices, install [Tailscale](https://tailscale.com/download) here and there with the same Tailscale account, make a Cairn account on this computer, then run `npm run private-link` in this folder. It prints the address to open. `npm run private-link off` ends it. This computer must be awake with Cairn running. Never turn on Tailscale's Funnel for Cairn: that is its public mode, and Cairn refuses it.
- Suggested study links are in `courses/sites.json`. Free reading for each chapter is listed in `courses/refs.txt`; `node scripts/check-refs.js` opens every link and rebuilds `refs.json`. A busy site can fail once, so run it again before you believe that a link is gone.
- Key words for each book are in `courses/words.txt`. Final test questions are in `courses/decks.txt` and `courses/lessons.txt`.
- "Continue with Google" needs a free registration with Google by whoever runs Cairn. The steps are on the sign-in sheet in the app. The two codes are kept in `data/google.json` and never leave the server except to Google.
- Folders are made in the sidebar. Drag a notebook in, or choose the folder at the top of its page. Deleting a folder keeps its notebooks.
- The app was first called Fieldnote, so the database file is still `data/fieldnote.db`.
- To use other models, set `CAIRN_MODEL`, `CAIRN_FALLBACK_MODEL`, `CAIRN_AUDIO_MODEL` or `CAIRN_VIDEO_MODEL`. Setting a video model lets the AI draft notes from YouTube links.
- Run the tests with `npm test`. The design is in `docs/design.md`.

## Exam prep, units and policies

- Each textbook has midterm and finals prep (`public/prep.js`). The midterm covers the first half of the units unless the course file has a `midterm:` line. Honors-only lessons have their questions in `courses/honors.txt`.
- Routes made from a textbook are split into units.
- Policy pages: `/privacy`, `/terms`, `/cookies`, `/refunds`, `/licenses`. YouTube loads only after a choice (`public/consent.js`). Accounts need an age check and can be deleted from the profile.
- `test/contrast.test.js` checks every color theme against WCAG AA.
