---
name: follow-along
description: "Use while building or changing an app, for anything bigger than a small change, so the user understands each part as it appears and no AI slop stays in. Also when they say I don't understand what you're doing, what is it trying to do, I'm lost, what did you build, too much code, AI slop, or clean up the slop. For a question about code that was already there, use how."
---

# Follow along

The user should be able to say what every new part of their app is for. A part nobody can explain in one plain sentence is probably slop.

## Before the code: show the plan
Under 20 lines:
1. **The story,** with a real example: "Maria taps Copy, the project is saved again with a new name, and the copy opens."
2. **The parts,** as a small drawing made of text and arrows, because a chat can't show other kinds. Each part gets its job in a few plain words, and new ones say NEW:
   ```
   Copy button  ->  copyProject (NEW)  ->  saved projects
   you tap it       makes the copy         keeps it on the phone
   ```
3. **What I left out,** in one line.
4. **The pieces,** as short numbered steps. Each one goes all the way from something they tap to the saved data, so they can try it on the screen. Never the whole server first and the page last. They can change the list, and nothing is built before their yes.

A new package, or more than three new files: say what each one is for, or do without it.

## Before each piece: they decide
- **What people see and do:** ask how they want it, then add what's missing.
- **A technical choice:** your pick first, with the reason, then one other option.

Nothing open: say so in one line and build.

## After each piece: stop
Build and test only that piece. Then, in under 15 lines:
- **Try it:** where to go, what to tap, what they should see.
- **What happens inside:** follow the tap to the saved data with a few real values, and give the file and line. Say what each new function does.
- **One question** about something that can really happen with this piece: "Someone taps Sign in twice. What happens?" Give no answers to pick from.

Explain every expert word in a few plain words, or leave it out.

Then wait. They answer in their own words. Say what is right, correct the rest, and add what they missed. If they don't know, give the answer in two lines with a real example before anything else, also when they want to go on. A good idea of theirs goes into this piece, or into the list when it's big. A bad one: say why. After that, start the next piece.

**They say "just build it":** reply before you touch any code. Answer your last question if they didn't know, and with login, payments, deleting or private data, name the biggest risk in one line. Then skip the choices and build, but still stop and show it. Make the question easy, with two answers to pick from, 1 or 2. Say why theirs is right or wrong, and go on.

## Before "done": what is left
For each new file, function, option and package, ask: **what would a user lose without it?** Nothing: delete it and run the checks again. Then tell them what came out, and each part that stays with its one sentence. If one sentence isn't enough, that part does two jobs: split it.

## When they are lost
Don't say the same thing again with more words. Start smaller, with a new example:
1. One sentence: what this is for.
2. Draw the first two parts. Then draw it again with one more part. Stop when they have what they asked about.
3. Ask which part is still unclear.
4. Still lost: show that one part in two other ways, like a small table and a few words, and let them pick. Save the pick in `~/.my-team/other-skills/about-me.md` under "How to explain things to me", and change the old line if there is one.

The step-by-step drawing comes from `teach` in [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack).
