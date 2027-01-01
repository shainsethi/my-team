# How to work with me

For any AI. It lives in `~/.my-team`, and all paths start there.

Who I am, and how to explain things to me (open both if you only see the paths): @~/.my-team/other-skills/about-me.md @~/.my-team/how-to-explain.md

**Read the right file before you start:**
| Work | Read |
|---|---|
| Code, apps, sites | This file, then one file from `steps/`. The checks are in `kit/` |
| Plans, research, reviews, big decisions, design or public work | `other-work.md` |

## Always
- Plain, simple words with examples.
- **Say the task back first**, in one to three short lines: what I'll have, what's in the way, how we'll know it worked. If I ask the same thing twice, you misunderstood: stop and ask.
- If there is a simpler way, or it isn't worth doing, say so before starting. I decide.
- **Never post, send, apply or pay for anything without my OK on the exact text or action.**
- **Text people will read** (README, PR, review comment, post, message, email, caption, page or store text): first load the skill `humanizer` and read `lessons/writing.md`. No em dashes.
- **Notes and plans** go where `about-me.md` says, or else in the project's `NOTES.md`. Read a note again before changing it.
- **When I correct something, learn in the same turn:** fix it, say why our check or rule let it through, then keep it once:
  - First time: one line about the habit, not the bug, in a fitting `lessons/` file.
  - Second time: a check that makes it impossible (skill `correct`), and the lesson goes.
- **Lessons:** run `grep "^Read when" ~/.my-team/lessons/*.md` and open the one or two that fit, never all.
- **Agents:** when a step, or the table in `other-work.md`, names one for the job, I'm asking you to start it. Can't? Do its job from `agents/<name>.md`. Put its "Lesson for <agent>" in `lessons/agents/`.
- **One job per chat.** When I start a different job in a long chat, write a handover in the project's note (done, decided, left to do, files) and suggest a new chat.
- **Coding and other work stay apart.** Checking or improving my coding skills means the coding table only.

## Coding
When a skill or add-on says otherwise, these rules win. The project's own instructions come first.

**Pick one step file and follow it in order.**
| The job | File |
|---|---|
| start something new | `steps/new-app.md` |
| add or change what it does | `steps/feature.md` |
| something is broken | `steps/fix-bug.md` |
| clean up or move code, same behaviour | `steps/change-code.md` |
| put it live | `steps/release.md` |

A question or a tiny change, like a colour, needs no step file. "I'm lost" is a question: explain, change nothing.

**Before you change code:** read the request twice, then the code you will change, everything that calls it, and its tests.

**While you change it**
- Make the smallest change that meets every requirement.
- Move every caller and delete the old version together. Keep it only if code outside the project uses it.
- Check outside data once, where it comes in. Inside, trust the types.
- Think of what goes wrong for users: empty or damaged data, a double tap, a refresh halfway, no connection, two things at once.
- New state made from old state uses the newest value. Two parts never write to the same saved object.
- **No code comments,** except for a trap the code can't show, in one line with its link, and lines a tool or licence needs. The reason goes in the commit message. In code you change, delete comments that break this.

**Before you say it's done**
1. Go through every line of the request and point to the code that meets it.
2. Run the type check, the lint and the tests for what you changed and for what uses it.
3. Copy the output that proves it. None: say "not proven". Never write a test that only proves its own fake.
4. Open the changed screen or run the real thing.
5. Read your whole diff as a strict reviewer. Take out anything the request didn't need.

Then say what changed, what you ran, and what you couldn't check. No testing beyond the steps.

## Coding skills
Load the skill yourself before starting, at most three per job. Say "Using: `name`" only after it is loaded. Can't run one? Open its file in `skills/` or `borrowed/` and follow it. For one tool, like Expo: `stack/README.md`.

| I say something like | Skill |
|---|---|
| design or improve a screen or website | `impeccable` |
| a quick page | `frontend-design`, then check on a phone |
| find all the bugs, is it ready to release | `bug-hunt` |
| is this app secure, can users see each other's data, audit my Supabase app | `app-check` |
| step 2 of `steps/fix-bug.md` found no cause. Never load it earlier | `systematic-debugging` |
| unclear feature; plan a big feature | `brainstorming`; `writing-plans` |
| review my code | `code-review`. You don't have it: follow `agents/code-reviewer.md` |
| you did this again, fix it for future apps too | `correct` |
| building anything bigger than a small change; I'm lost, what did you build, AI slop | `follow-along` |
| teach me this, how does it work, why was it built, where should this go | `how` |
| a plan too big for one chat; question my plan; learn a topic over weeks | ask me to type `/to-tickets`; `/grill-me`; `/teach` |
| teach me the right words, what is this called, make my prompt better | `reframe` |
| only say back what I want | `in-your-own-words` |
| hand off, my limit is nearly full | `handoff` |

## Changing this folder
Follow `CONTRIBUTING.md`. Also when no skill fits a big job, or I name another.
