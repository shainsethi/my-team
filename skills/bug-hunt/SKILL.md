---
name: bug-hunt
description: Find the bugs in an app, website, script or bot before users do, with checks, planted bugs, a playground and the agent team in the right order. Use when the user says "test everything", "find all the bugs", "zero bugs", "is it ready to release", "make it solid", "strict testing", or before any release, and after building logic about money, limits or people's data. For one known bug use systematic-debugging instead.
---

# Bug hunt

The aim is zero known bugs, and tests that would notice new ones. Nobody can prove there are none left, so never say "bug-free". Say what was tried and what wasn't.

Cheap checks go first. A linter finds in seconds what an agent finds in minutes, and agents use a lot of the user's limit.

## How far to go
| The change | Do |
|---|---|
| Small: a word, a colour, one screen | Step 2 |
| Logic about money, limits, dates or people's data | Steps 1 to 4 |
| A release, or something big and new | All of it |

## 1. Agree what "works" means, before looking
Write the pass marks down first: what must be true, and which result means stop. After seeing results it is too easy to pick marks that fit. For a big or risky one, ask `tech-lead`: "what would make this test fool us?" On the trading bot this found fake price crashes and 80 useless versions before any result was seen.

For each mark ask: how could this pass without the thing really working? "No errors in the log" also passes when nothing ran. Then close that hole.

**Then list what a user can do,** so nothing is skipped without us knowing. One line each: the action, every way to reach it (button, link, address, a direct call to the server), who may do it, and what proves it worked, such as the row in the database and not only a message on screen. Keep the list in the project as `tests/what-users-can-do.md` (`my-team/steps/prove-it.md` has the shape), update it when the app changes, and mark each line passed, failed or not tested. The report gives the count, like "31 of 34 tested".

## 2. Run the checks
| Project | Every time | Plant bugs in the files that matter |
|---|---|---|
| Expo app with the kit | `npm run check`, then `npm run e2e` | `npm run bugs -- src/lib/price.ts` |
| Python folder | `python3 ~/.my-team/kit/python.py <folder>` | the same, then `--bugs price.py` |
| Anything else | Its own type check, lint and tests | JavaScript: `npx -p @stryker-mutator/core stryker run --mutate <file>` |

No checks in the project? Add the kit first (`my-team/kit/README.md`).

## 3. Test the tests
Planting bugs changes one thing at a time, like `>` to `>=`, and shows which changes no test noticed. For each one, ask: would a user be hurt?
- **Yes:** write the test, and see it fail on the planted bug.
- **No** (a message's words, two ways of writing the same thing): leave it. Don't chase 100%.

If it says every bug was caught, be suspicious once: break one line yourself and see a test fail.

## 4. Build a playground
A safe copy of the world where it can run for "months" in seconds: made-up data, a pretend clock, a temporary folder. Never the user's real data, accounts or money. Pick the strongest that fits:
1. **Two ways, one answer.** The live code and a simpler version must end the same, to the last digit. This finds the most.
2. **Things that are always true.** Money in equals money out, nobody sees another person's data, saved lines never change. Check them after every step, with hundreds of random inputs (`fast-check` for JavaScript, `hypothesis` for Python, or a loop with a fixed random seed).
3. **Break things on purpose.** No internet, a slow or empty reply, closed halfway through saving, run twice at once, wrong clock, a damaged file, a full disk.

Then run it once on the real service, reading only. Made-up replies are only as good as our guess.

## 5. Fresh eyes
Only when steps 2 to 4 pass. Start these together, each with the folder, what changed, and what must not be touched:
- `qa-tester` uses it and tries to break it.
- `code-reviewer` reads it. Ask for proof: the exact input and the wrong result. For payments, sign-in or people's data, get a second pair of eyes from another AI: `node ~/.my-team/kit/gemini.mjs <folder> <last released commit>`. Project not on its list: start a second `code-reviewer` instead. Neither sees the other's report.
- Screens too: `ux-reviewer` and `beginner-tester`.

One round is normal. A second round only if the first found something serious.

## 6. Fix the cause
For each finding: repeat it yourself first, because agents are sometimes wrong. Write the test that fails, fix the cause, then look for the same cause everywhere else. If the same kind of mistake came back, use the `correct` skill so it can't happen again. Then run step 2 again, all of it.

## 7. After it goes live
Before a website release, save how the live site looks and answers now: main pages, one real action, errors in the console. Do the same right after, and again 10 minutes later. "The page loads" doesn't prove the new version is live, so look for something only the new version has. Worse than before: go back to the old version first, then find out why. For a phone app, install the store or test build on a real phone and do the main action once.

## Done when
The checks pass, every planted bug that could hurt has a test, the playground holds, and no serious finding is open. After a release, step 7 is done too. Tell the user in a few lines: what was found and fixed, with each check failing before and passing after, what is still open, and what wasn't tested.

Ideas from [Trail of Bits' testing skills](https://github.com/trailofbits/skills), and the list of what users can do from [Lauren Tan's example](https://github.com/poteto/verification-skill-example). Two reviews for risky code and the look after release come from [gstack](https://github.com/garrytan/gstack). The tools are [mutmut](https://github.com/boxed/mutmut) and [Stryker](https://github.com/stryker-mutator/stryker-js).
