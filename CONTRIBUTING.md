# Changing this folder

Only when something went wrong: I had to correct the AI, or the wrong file opened. A new skill has to hold something the AI can't know by itself, like a mistake that happened, a number we measured, or how a website really behaves. In one study, skills that an AI wrote from its own head [did worse than no skill at all](https://arxiv.org/abs/2602.12670).

1. Put it in the right place. Your own coding skill goes in `skills/`. Someone else's goes in `borrowed/sources.json`, and then `node kit/borrow.mjs` fetches it, but only if its licence allows copying. Anything personal goes in `other-skills/`.
2. Add a skill to `map.mjs` and to the table in `AGENTS.md`, an agent to `map.mjs` and `other-work.md`.
3. Run `node map.mjs && node setup.mjs && node --test setup.test.mjs`. The test names what is missing.
4. If the wrong file opened and you changed a rule for it, send that one message again: `python3 -I kit/replay.py messages.md <a word from it>`. The top of that file shows how to write messages down. Each one uses some of your Claude limit, so don't send them all.
5. Commit. No passwords, client work or anything confidential in here. Words that must never get in, like a client's name, go in `other-skills/private-words.txt`, one per line, and every commit is checked for them.

To add another AI, put its rules file in `setup.mjs`. Most of them can read `AGENTS.md`.
