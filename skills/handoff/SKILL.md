---
name: handoff
description: Write a short note so another AI, or another account, can carry on this work without asking the user to explain it again. Use when the user says handoff, hand this off, move this chat, continue this in Codex, Claude, AGY or Kiro, switch to another AI, or my limit is nearly full. Works in every AI that can run a command.
---

# Handoff

The next AI gets this note and the project folder, and nothing else from this chat.

In our test, an AI with only the folder scored 8 of 24 and listed 10 questions for the owner. With a note like this one it scored 22 and had 1 question.

## 1. Write the note
Use the whole chat, not a summary of it. Fill in every label, one line each, under 450 words together. Plain words, exact file names. Nothing to say: write "none".

```
Goal: the result, for whom, and how we know it works
Done: what is finished, and the check that proved it
Half done: what is started, and what is missing
Decided: each choice the next AI could undo by mistake, with its real reason. Ideas we dropped, too
Failed, don't retry: what, and what damage it does
Next: one action on the project, who does it, and the file to start in
Left: the steps after that, in order, and which ones the user wants only later
Needs my yes: what to ask before doing, such as commit, push, publish, pay, delete
Talk to me: how the user likes to be spoken to
```

- **Decided** matters most. Without the reason, the next AI makes one up. A note made from a compact summary lost why we never read login tokens (the provider's terms), and the next AI invented another reason.
- **Next** must be possible without asking the user anything first.
- Say what was not checked. Never call something done because it probably works.
- Leave out emails, logins, keys, other projects, the user's private rules and guesses about people. The note goes to another company.

## 2. Save it
`save.mjs` is next to this file. It adds the time, folder and git facts by itself. Give it your own name and the project's folder:

```
node <folder of this skill>/save.mjs "Claude" "/path/to/project" <<'NOTE'
Goal: ...
NOTE
```

If it refuses, fix the note and run it again. Never save the note another way: it refuses notes with private things in them.

## 3. Tell the user
In three lines: what the next AI will do first, the command that the script printed, and "Close this chat first, because two AIs in one folder overwrite each other's work". If they have the AI usage bar, "Continue in..." is in its menu.
Don't start the other AI yourself.
