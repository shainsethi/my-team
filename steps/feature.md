# Add or change a feature

Use when: the app should do something new or different.

1. **Write what done means:** one line per thing a user does, with edge cases. *Check: every word of the request is in the list.*
2. **Find how this project already does something like it,** and do it that way. Then the platform's way. *Check: name the file you follow.*
3. **Decide where each fact lives:** one place, everything else reads it. The data or the server enforces a limit, price or permission, not the screen. More than one new file: sketch two shapes (types and function names) and pick the one that's simpler to use. *Check: one line per fact, and why the other shape lost.*
4. **Pick lessons:** run `grep "^Read when" ~/.my-team/lessons/*.md` and open the one or two that fit. *Check: name them.*
5. **Bigger than a small change: show me the plan** with the skill `follow-along`, and wait. Small: go on. *Check: my yes, or "small".*
6. **Build one working piece at a time,** main path first, and show me each one. Rules about money, limits or data: write the test first. *Check: that test failed first, and all pass after each piece.*
7. **Prove it** with `steps/prove-it.md`. *Check: a picture or copied output for each line of step 1.*
8. **Take out what nobody would miss** (`follow-along`). *Check: one sentence for each part that stays.*
9. **Finish** with "Before you say it's done" in `AGENTS.md`.
