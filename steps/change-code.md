# Clean up or move code

Use when: the code should get simpler and the app should do exactly the same.

1. **Say what must stay the same.** A bug or a new wish you find on the way is a separate job: write it down and go on. *Check: a list of what the code does today.*
2. **Hold it with a test** before you touch anything. *Check: it passes now, and fails when you break one line on purpose.*
3. **Say what gets simpler:** fewer branches, fewer places, fewer files to open. Nothing does: stop and tell me. *Check: one sentence.*
4. **Delete what nobody uses first.** *Check: a search shows no use, and the tests pass.*
5. **Move in small steps.** Every caller moves and the old way goes in the same change. In 10 or more places, let a small script do it and count. *Check: tests pass after each step, and a search for the old name finds nothing, in text too.*
6. **Prove it** with `steps/prove-it.md`, on one path that uses the moved code. *Check: same result before and after.*
7. **More than three files:** start the agent `code-reviewer`. *Check: its answer.*
8. **Finish** with "Before you say it's done" in `AGENTS.md`.
