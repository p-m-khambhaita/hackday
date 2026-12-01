# Still Here — PRD v1

*A story in three acts about memory, caring and loss, and a practical plan so the people you love aren't left locked out.*

Status: **v1, agreed for hack day build (1 Dec 2026)**. Fictional story, no real data.

## 1. The problem

Almost everyone will face two things: someone they love losing their memory, and someone they love dying.

- **Dementia** is common, and the people around someone with it rarely know how to talk to them. Well-meant habits (correcting, quizzing, arguing about facts) cause distress.
- **After a death**, families are often locked out of photos, email, bank accounts and subscriptions because nothing was set up: no will, no lasting power of attorney, no legacy contacts, no list of where things are.
- Information on both exists, but it's dry, scattered, and easy to put off. People don't act until it's too late.

## 2. Who it's for

**Anyone.** In particular, an adult with an ageing parent who has "been meaning to sort things out".

## 3. Outcome we want

A visitor finishes in about 10–12 minutes and:
1. **Understands** what dementia can feel like from the inside, beyond "forgetting things".
2. **Knows** three or four ways to respond kindly to someone who is confused.
3. **Leaves with a plan**: a printable checklist of what to set up for themselves and for someone they love.

## 4. The experience

One fictional, relatable person: **Nell Hart, 68**, a retired primary-school teacher in Leeds. Widowed four years ago (Tom). Bakes a lemon drizzle every Sunday, grows sweet peas, adores her granddaughter Ruby (7).

The story is told through **Nell's own little website**, which falls apart as her life changes. It's structured as acts with full-screen tale cards (inspired by *Ghost of Tsushima*).

| Act | Title | You are | Mechanic |
|---|---|---|---|
| Prologue | *Before you begin* | — | Content note, accessibility settings, skip to the plan |
| I | *The Tale of the Fading Rooms* | Nell | Her website "forgets": words swap, ticks undo, links lead to the wrong room, nav disappears |
| II | *The Tale of the Steady Hand* | Nell's child | Four conversations. Kind, validating replies steady the lantern; corrections and quizzing crack the room. Includes a scam phone call. |
| III | *The Tale of the Locked Doors* | Nell's child, after her death | A countdown. Her digital life shuts down; you try doors (photos, email, bank, subscriptions, social, a note); the page physically collapses |
| Epilogue | *Before the Lights Go Out* | You | A practical, printable plan: for you, for someone you love, for grief. Support links. |

The emotional payoff: in Act III, almost everything is locked. The one thing Nell prepared, a note in her recipe book, still opens. Its last line calls back to Act I ("don't use salt").

## 5. First release: in scope

1. **Three acts plus epilogue**, each with a tale card.
2. **Act I**: 3 rooms (Kitchen, Garden, Letters) with forgetting effects.
3. **Act II**: 4 conversations, 3 choices each, with feedback on why.
4. **Act III**: 6 doors, a countdown, a collapsing page, Nell's note.
5. **Printable plan** with ticks saved in the browser (this device only).
6. **Content note** up front; **skip to plan** and **pause** always available.
7. **Accessibility settings**: motion (full/reduced), simulation effects (full/gentle/off, with "off" describing effects in words), text size, high contrast, reading spacing, sound on/off.
8. **Works on phone and computer**, installable as a **PWA**, works offline after first visit.
9. **Animations** with anime.js; ambient particle "guiding wind".
10. **Optional VR room** (A-Frame): Nell's memories float and fade; you can hold some of them, but not all.

## 6. Left out (and why)

- **Real medical, legal or financial advice.** We signpost to NHS, GOV.UK and charities instead.
- **Accounts, back end, database.** Not needed; keeps it safe and free to host.
- **Real people, brands, banks or LBG material.** Everything is fictional.
- **AI features.** Not needed for v1; well-written content does the job.
- **Other neurological conditions** (Parkinson's, aphasia, MND). Stretch goal, as an optional wing.

## 7. Assumptions to test

- People will stay for about 10 minutes of story before reaching the plan.
- The "forgetting" effects feel meaningful, not gimmicky or mocking.
- The countdown adds tension without feeling cruel.
- People will actually tick or print the plan.

## 8. Checks that show it works

1. You can go from the content note to the plan, and skip straight there at any point.
2. In Act I, words visibly change and links misdirect; with effects "off", the page describes them instead.
3. In Act II, each choice changes the lantern and explains why.
4. In Act III, the page collapses and Nell's note always opens.
5. The plan prints cleanly, and ticks survive a refresh.
6. The whole thing works by keyboard, at phone width, and with reduced motion.

## 9. Publishing and next steps

- Static site on **GitHub Pages** (`main` branch, root).
- **Next:** an optional wing for other conditions; narration and audio description; translation; a short "share with a sibling" flow; testing with people who have lived experience; review of guidance wording by a relevant charity.

## 10. Sources for guidance wording

Guidance should follow and link to: NHS (dementia symptoms), Alzheimer's Society (communicating), GOV.UK (wills, lasting power of attorney, what to do after a death, Tell Us Once), Cruse Bereavement Support, Dementia UK, Marie Curie, Samaritans.
