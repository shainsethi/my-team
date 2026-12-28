---
name: how
description: "Use when the user asks how something in a project works, why it was built, or says teach me this, explain it simply, how does login work, walk me through payments, what happens when a user does this, or where should this live. It only explains. To change or fix something, follow a file in ~/.my-team/steps/."
metadata:
  credits:
    source: pstack, poteto/how and poteto/teach
    author: Lauren Tan
    url: "https://github.com/poteto/how"
---

# How

Teach the user how a part of a project really works and why it is there, well enough that they could safely change it. Change nothing.

If the question could mean two parts, say which one you took and go on. The user can correct you.

## Find out
1. Start where the user starts: the screen, button, address or command. Follow it through every step to the end result, such as a saved row or a sent message, and back to the screen.
2. Read the code of each step. Never explain from a file's name or from what is usual elsewhere.
3. Find out why it exists: the commits that made it (`git log -L` or `git log -S`) and the project's notes. Keep what the author wrote apart from your guess, and say "nobody wrote down why" when that is so.
4. You are done when you can go from start to finish without skipping a step. Say which part you couldn't follow.

Do it yourself. Use one read-only agent only when it means reading more than about 20 files.

## Teach it
Under 350 words, in words you'd say out loud. Then stop: they can ask for more.
1. **What it is,** in one sentence, for someone who has never seen the code.
2. **Why it was built:** what went wrong, or would go wrong, for a real person without it.
3. **What happens,** as a story with one example. Numbered steps, one short sentence each, with only the file and line at the end: "2. The app asks: throw away this photo? (`leave.ts:24`)". No function names in the sentence unless they need them. Explain each new word once, right there.
4. **A drawing,** when three or more parts talk to each other. Start with two boxes, then draw it again with one more, so they watch it grow. Every arrow says what is passed on, in plain words.
5. **Watch out:** what is easy to break or looks wrong. A real bug: say so, but don't fix it here.
6. **To change it, start here:** one file.
