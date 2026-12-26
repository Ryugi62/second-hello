# Second Hello: spec

## 0. Purpose
Help a five-person hiring team notice when the person in a later interview, or on day one, is not the person they first met, without a face scan, a voice print or a verdict on anyone.

## 1. Success and non-goals
- A first-time visitor can go through both sides of the demo alone, in 21 presses to the first result.
- Works at 390 and 1280 px, in Chromium and WebKit, in dark and light, with a keyboard only.
- Non-goals: rejecting people, storing candidate data, sending anything to a server, catching a stand-in who was told three or more pictures.

## 2. Words used in the code
| Word | Meaning | Code |
|---|---|---|
| set | six pictures of one kind; there are six sets | `SETS`, `CHOICES`, `PICTURES` |
| deal | the one picture per set that came up in the first interview | `deal()`, `dealt` |
| code | five characters that stand for a deal | `toCode`, `fromCode` |
| pick | the answer for one set; `null` is "I'm not sure" | `picks` |
| continue / ask | the only two outcomes | `compare().next` |
| run | one pass through an interview or the demo | `runs` |
| shared screen | a page the candidate can see | `SHARED` |

## 3. Layers
`core`, `pictures` (rules and data) <- `flow` (what happens next) <- `view` (HTML text) <- `app` (browser). Inner files never import outer ones.

## 4. Acceptance criteria
- AC1 Given a deal, when it is turned into a code and back, then it is the same deal.
- AC2 Given two or fewer matches, then the outcome is ask; three or more is continue.
- AC3 Given a shared screen in the second interview, then its HTML is identical whatever was dealt, and never holds the code.
- AC4 Given a first interview in progress, when the page is reloaded, then the same picture is still there. Going home erases the run.
- AC5 Given picture three, when the browser goes back, then picture two shows and earlier answers are kept.
- AC6 Given an erased run, when the browser goes forward into it, then the home page shows.
- AC7 Given the stand-in demo, when the browser goes back, then the first result still shows the first deal.
- AC8 Given the error-rate page, then every number comes from `askChance` or `toldChance`, and `toldChance` agrees with counting every guess.
- AC9 The words fail, fake, fraud, score and suspicious appear on no page.
- AC10 The tab title never names a dealt picture.
- AC11 Given an empty or mistyped code, then the text stays, the reason shows under the field, and focus returns to it.
- AC12 No page makes a network request after loading (also blocked by the page's content security policy).
