# Second Hello

**Is this the same person you met last time?** Second Hello helps a small hiring team notice when the person in a later interview, or on day one, is not the person they first met. It uses no face scan and no voice print, and it never rejects anyone.

**Try it:** https://ryugi62.github.io/second-hello/ and press *Try it in 1 minute*. You play the same person first, then a stand-in.

## How it works
1. **First interview.** The page deals six random pictures, one from each of six sets. The candidate tells a short work story about each. The interviewer gets a five-character code to paste into the hiring notes.
2. **Next interview.** The interviewer types the code, then shares the screen. The candidate points to the picture they talked about in each set of six, or says they're not sure.
3. **Three or more match:** carry on. **Two or fewer:** the page suggests one friendly question to ask, and what to do after that, easiest first.

The pictures are dealt at random, so a résumé, a profile or a borrowed account doesn't help a stand-in guess them.

## Error rates
**These are worked out from the rule. We haven't tested people.** "Asked again" means two or fewer of six matched.

| Who's in the second interview | Asked again |
|---|---|
| A stand-in who has never seen the pictures | 93.8% |
| A stand-in who was told half of them | 20.3% |
| The real person, if they remember each picture 90% of the time | 0.1% |
| The real person, at 80% | 1.7% |
| The real person, at 70% | 7.0% |
| The real person, at 60% | 17.9% |

**What it misses:** a stand-in who was told all six pictures, and the same stand-in in every interview. For the second one, use the code again on day one.

**What we don't know:** how well real candidates remember the pictures after days or weeks.

## Privacy and consent
- The candidate sees what happens, what is kept and how to skip it before anything starts. Skipping doesn't count against them.
- The only thing kept is the code, in the team's own notes. It stands for six pictures and says nothing about the person.
- No account, no server, no analytics. The page's security policy blocks it from sending requests from code. GitHub Pages hosts the files and, like any host, sees that a page was opened.
- While an interview is running, the pictures stay in that browser tab so a reload doesn't lose the place. Going back to the home page erases them.

## Run and test it
No install and no build. You need Node 20 or later for the tests.

```
npm test                 # rules, pages, and that shared pages never give the answer away
node eval/run.mjs        # prints every number in the table above
python3 -m http.server 8123
python3 e2e/walk.py      # presses through every page in Chromium and WebKit (needs Playwright)
```

`tests/core.test.mjs` checks the first row by counting all 46,656 possible sets of guesses.

## What we used
- No outside libraries, fonts, pictures or services in the page. All 36 pictures were drawn for this project.
- Playwright, for the press-through test only.
- AI tools (Claude) helped write the code, the words and the drawings.
- Built for Hack the Halls from 26 December 2026. No earlier code was reused.

MIT license. See [SPEC.md](SPEC.md) for the rules the tests check.
