# Second Hello

**Is this the same person you met last time?** Second Hello helps a small hiring team notice when the person in a later interview, or on day one, is not the person they first met. It uses no face scan and no voice print, and it never rejects anyone.

**Live demo:** https://ryugi62.github.io/second-hello/

**Video (1:44, captions on screen, no sound):** https://ryugi62.github.io/second-hello/demo.mp4

Built for [Hack the Halls](https://hackthehalls.devspot.app/). Challenge area: **live interview verification**. It doesn't detect face swaps, cloned voices or coaching. It checks one thing those tools miss: a real person sitting in for another. In October 2026 the [FBI warned](https://www.ic3.gov/PSA/2026/PSA261013) that North Korean IT workers pay people to do this.

## Try it
1. Open the demo and press *Try it in 1 minute*.
2. Press *I'm OK with this* and look at the six pictures.
3. Start the second interview and pick the same six. You should see *Carry on with the interview*.
4. Press *Now try it as a stand-in* and guess. You'll most likely see *Ask one more question first*.

## How it works
1. **First interview.** The page deals six random pictures, one from each of six sets. The candidate tells a short work story about each. The interviewer gets a five-character code to paste into the hiring notes.
2. **Next interview.** The interviewer types the code, then shares the screen. The candidate points to the picture they talked about in each set of six, or says they're not sure.
3. **Three or more match:** carry on. **Two or fewer:** the page suggests one friendly question to ask, and what to do after that, easiest first.

The pictures are dealt at random, so a résumé, a profile or a borrowed account doesn't help a stand-in guess them.

## Error rates
**These are worked out from the rule. We haven't tested people.** "Asked again" means two or fewer of six matched.

| Who's in the second interview | Asked again |
|---|---|
| A stand-in who was told nothing | 93.8% |
| A stand-in who was told one picture | 80.4% |
| A stand-in who was told two | 48.2% |
| A stand-in who was told three or more | 0.0% |
| The real person, if they match each picture 90% of the time | 0.1% |
| The real person, at 80% | 1.7% |
| The real person, at 70% | 7.0% |
| The real person, at 60% | 17.9% |

The stand-in rows assume they guess every picture they weren't told.

**What it misses:** a stand-in who was told three or more pictures, the same stand-in in every interview, and anyone who skips it. If the same stand-in did every interview, using the code again on day one can still catch the swap.

**Why three matches is enough:** needing four would ask a real person at 80% again 9.9% of the time instead of 1.7%.

**What we don't know:** how well real candidates remember the pictures after days or weeks.

## How we tested it
- `tests/core.test.mjs` runs the real rule on every possible set of guesses, all 46,656, and compares the count with the formula behind the table.
- `tests/flow.test.mjs` checks that the pages a candidate sees in the second interview are the same whatever was dealt, so they can't give the answer away.
- `e2e/walk.py` presses through every page in Chromium and WebKit at 320, 390 and 1280 pixels wide, in dark and light.
- We found no shared test dataset on the event page, so there is no score on one here.
- **We dropped our first idea because of a test.** It asked candidates eight questions about their work habits. With 30 candidates made up and played by an AI, the rule flagged only 10 of 30 stand-ins who had read the résumé, and 7 of 30 who had also read the interview summary. So we switched to random pictures. See `eval/first-idea/`.

## Privacy and consent
- The candidate sees what happens, what is kept and how to skip it before anything starts. Skipping doesn't count against them.
- The code is the only thing the page asks the team to keep. It stands for six pictures and says nothing about the person. Anyone who has it can work out the pictures, so don't send it to the candidate.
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

## What we used
- No outside libraries, fonts, pictures or services in the page. All 36 pictures were drawn for this project.
- Playwright, for the press-through test only.
- Claude (Anthropic) wrote most of the code, words and drawings under the entrant's direction, and played the 30 made-up candidates.
- Built for Hack the Halls from 26 December 2026. No earlier code was reused.

MIT license. See [SPEC.md](SPEC.md) for the rules the tests check.
