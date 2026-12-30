# Fix a bug

Use when: something is broken, looks wrong, or a test fails.

1. **Make it happen,** with the same taps or input as the person who saw it. Can't: no fix. Say what to log, and stop. *Check: the wrong result, copied or in a picture.*
2. **Find the first place it goes wrong.** List the possible causes and rule them out by running things, not by guessing. *Check: one sentence, "this was possible because ...".*
3. **Write a test that fails because of it.** If a test costs too much, step 1 is the check. *Check: the failing output, copied.*
4. **Fix that cause** with the smallest change. A timer, retry, flag or special case is usually a patch. *Check: the same check now passes, copied.*
5. **Look for the same cause elsewhere.** *Check: what you searched for, and what you found.*
6. **Money, sign-in, people's data, or more than three files:** start the agent `code-reviewer`. *Check: its answer.*
7. **Prove it** with `steps/prove-it.md`, then finish with "Before you say it's done" in `AGENTS.md`.

**The fix didn't work:** take it out before you try the next one. After two, write down what both assumed, and test that.

**This kind of bug came back:** load the skill `correct`, so a check stops it next time.
