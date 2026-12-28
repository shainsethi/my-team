---
name: correct
description: "Find the mistakes an AI keeps repeating in a project and make each one impossible, with a check that fails on the real mistake. Use when the user corrects the same thing a second time, says 'you did this again', 'why does this keep happening', 'fix it properly for future apps too', or /correct. Not for a bug that happened once: follow ~/.my-team/steps/fix-bug.md."
license: MIT, see LICENSE
metadata:
  from: "https://github.com/backnotprop/pstack/tree/8b6f0a1f7f2bb11009816b76701f03ed5ebb56c7/skills/correct"
  author: Lauren Tan
  changed: "The description, and the AI may start it by itself. The section 'Here' and the search in the user's chats are ours, the search after 'ruminate' in poteto/brainmaxxing."
---

# Correct

The operator keeps correcting agents in this repo for the same mistakes. Change the repo so the next agent can't make them.

Assume every contributor is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles. Design the repo so a change that looks right from one file is right for the whole repo.

## Find the mistake classes

First, read recent commits, reverts, review comments, agent instruction files, and comments that explain workarounds. Group the mistakes into classes. A class counts once it has happened twice.

Most corrections happen in chats, so commits miss them. On Claude, also search the user's own messages from the last 30 days in this project's folder in `~/.claude*/projects/` for words like "again", "I told you", "not good", "why didn't". Never read whole chats. Look in other projects only if the user says yes, or if `~/.my-team/other-skills/about-me.md` already does. Skip work and client folders, and anything it calls confidential. The same message often sits in several files: count it once. Quote the user with the date, and drop what a rule or check already covers.

Two signs carry no such words: the user quietly changed a file we wrote (their value is the rule), or nudged the same thing more than once, like "smaller", "still too big", "ok" (note where they stopped, not the steps). If they gave no reason, don't make one up.

## Fix each class at the highest level that works

1. **Eliminate it with architecture.** Give each piece of state one owner and each task one supported way. Hide internals so the wrong import fails. Replace hand-synced lists with one source of truth. Delete old ways and dead code an agent would copy.
2. **Enforce it with types so the bad state can't be written.** If bad code still compiles, add a lint or CI check whose error names the file, type, or function to use instead. If the pattern is already common, fail only when a change adds more.
3. **Test the behavior.** Fix or delete any test that still passes when the behavior it checks breaks, or that fails when only the internals change.
4. **Write docs or agent rules last, only for judgment calls.** Nothing fails when an agent skips them.

## Fix and prove

Then fix the most frequent classes now, one commit each. Prove each new check fails on a real past mistake. Run the same command locally and in CI. Exceptions go on the offending line with a reason, an expiry date, and a human's approval.

## When the user corrects you

Fix the mistake and add the rule. If the rule was already there and nothing enforces it, that's a repeat, so fix it at the highest level in the same change. Drop a rule once its mistake can't happen.

**Reply:** each class with its evidence, the level you picked, and why a higher level didn't work.

## Here

- A mistake any app can make: put the check in `~/.my-team/kit`, then update the app with `kit/add.mjs`. Only this app: put it in the app.
- When a check makes a line in `my-team/lessons` or the project's rules impossible to break, delete that line.
- No separate rule table: the check's own message says the rule. General ones go in `kit/always/biome.repeats.grit`.
- Keep a check only if it finds the real mistake and leaves good code alone.
- Tell the user in plain words: the mistake, how often it happened, and what now stops it.
