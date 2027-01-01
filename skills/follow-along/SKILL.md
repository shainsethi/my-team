---
name: follow-along
description: "Use while building or changing an app, for anything bigger than a small change, so the user understands each part as it appears and no AI slop stays in. Also when they say I don't understand what you're doing, what is it trying to do, I'm lost, what did you build, too much code, AI slop, or clean up the slop. For a question about code that was already there, use how."
---

# Follow along

The user should be able to say what every new part of their app is for. A part nobody can explain in one plain sentence is probably slop.

## Before the code: show the plan
Under 12 lines:
1. **The story,** with a real example: "Maria taps Copy, the project is saved again with a new name, and the copy opens."
2. **The parts,** as a small drawing made of text and arrows, because a chat can't show other kinds. Each part gets its job in a few plain words, and new ones say NEW:
   ```
   Copy button  ->  copyProject (NEW)  ->  saved projects
   you tap it       makes the copy         keeps it on the phone
   ```
3. **What I left out,** in one line.

A new package, or more than three new files: say what each one is for, or do without it.

## After each piece: let the user try it
A piece is something they can see or tap, not "the types are done". Then, in under 8 lines:
- **Try it:** where to go, what to tap, what they should see.
- **What happens inside:** two or three sentences, following the tap, with the file and line.
- **A new word,** at most one, explained with this example.
- **Next:** the next piece in one line.

Go on without waiting, unless the next piece needs a choice only they can make.

## Before "done": what is left
For each new file, function, option and package, ask: **what would a user lose without it?** Nothing: delete it and run the checks again. Then tell them what came out, and each part that stays with its one sentence. If one sentence isn't enough, that part does two jobs: split it.

## When they are lost
Don't say the same thing again with more words. Start smaller, with a new example:
1. One sentence: what this is for.
2. Draw the first two parts. Then draw it again with one more part. Stop when they have what they asked about.
3. Ask which part is still unclear.
4. Still lost: show that one part in two other ways, like a small table and a few words, and let them pick. Save the pick in `~/.my-team/other-skills/about-me.md` under "How to explain things to me", and change the old line if there is one.

The step-by-step drawing comes from `teach` in [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack).
