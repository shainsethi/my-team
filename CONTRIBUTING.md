# Changing this folder

Only when something went wrong: I had to correct the AI, or the wrong file opened. A new skill has to hold something the AI can't know by itself, like a mistake that happened, a number we measured, or how a website really behaves. In one study, skills that an AI wrote from its own head [did worse than no skill at all](https://arxiv.org/abs/2602.12670).

1. Put it in the right place. Your own coding skill goes in `skills/`. Someone else's goes in `borrowed/sources.json`, and then `node kit/borrow.mjs` fetches it, but only if its licence allows copying. Anything personal goes in `other-skills/`, which git leaves out.
2. Add a skill to `map.mjs` and to the table in `AGENTS.md`, an agent to `map.mjs` and `other-work.md`.
3. Run `node map.mjs && node setup.mjs && node --test setup.test.mjs`. The test names what is missing.
4. If the wrong file opened and you changed a rule for it, send that one message again: `python3 -I kit/replay.py messages.md <a word from it>`. The top of that file shows how to write messages down. Each one uses some of your Claude limit, so don't send them all.
5. Commit. No passwords, client work or anything confidential in here. Words that must never get in, like a client's name, go in `other-skills/private-words.txt`, one per line, and every commit is checked for them.

## When a skill goes on an agent's list

Each agent picks from the table under "Your skills" in its own file. A skill goes in with five yeses:

1. The agent really does this job.
2. No other row does it, or "Not when" says which one to take.
3. It did better than no skill in a test, or it helped in our own work. Put the date and version in the commit message. Stars don't count.
4. You counted its words. Over 2,000 gets "(long)".
5. You read all of it, it is safe, and its licence allows copying.

At most 10 rows. Before you add one, run `/skill-doctor` in Claude Code and take out what nobody used. Change the date under the table when you have looked at every row. Look again after a big new version: one design skill made a page in 7 minutes in an October test, and its next big version needed 48 in December.

The first tables hold the skills we already had. Not all of them have passed the third point yet.

## When no skill fits

Small job: do it without one. A big job, or one that keeps coming back: search open source, skills from a tool's own makers first. Check what you find against the five yeses, suggest one at most, and say what it adds and how many words it costs. After the user's yes, put it in `borrowed/sources.json` and run `node kit/borrow.mjs`.

## When the user says "no, use this one"

1. Switch to it now.
2. Add their words and the right skill to the table of messages for `kit/replay.py`. `other-skills/README.md` says where theirs is.
3. Correct the "Use it when" or "Not when" that sent you wrong, in the agent's table or in `AGENTS.md`. Show them a new `AGENTS.md` line first.
4. Send that one message again.

The same mistake a second time: load the skill `correct` and make it a check. Then its lesson goes.

**Keep the learning files small:** 10 lines for an agent's mistakes, 20 lessons in a file, 30 saved messages. Over that, join two that say the same, or take out one that a check now covers. Show the user which line goes before you delete it. A lesson must fix a repeatable thinking habit across future projects, never a one-off framework flag or bug.

## Another AI

To add another AI, put its rules file in `setup.mjs`. Most of them can read `AGENTS.md`.
