# Prove it in the real app

Use when: another step file sends you here. Passing tests alone aren't proof.

1. **Open the project's `tests/what-users-can-do.md`.** None: make it like the example below. Find the answers by running things, not by asking me. *Check: every command in it was run once.*
2. **Start the app.** *Check: it's ready, and it is your version: look for something only the new one has.*
3. **Do the changed action as a user would,** through every way listed, never by calling an inner function. *Check: a picture before and after, and what was saved: the row, file or message.*
4. **Try to break it:** the real-user cases in `AGENTS.md` that fit. *Check: what happened each time.*
5. **Stop only what you started** and keep the pictures. *Check: each line says passed, failed or not tested.*

Test data only. Never real accounts, payments or messages.

```md
# What users can do
Start: <command>, ready when <what you see>
Sign in: <test user, and how to make one>
Use it with: <the project's own tool, or tools/uitest in my-team, see agents/qa-tester.md>
Stop: <command>

| Action | Ways to reach it | Who may | What proves it | Result |
|---|---|---|---|---|
```
