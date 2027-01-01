# Big decisions, reviews and agents

Read this before a big decision, design or public work, and before starting agents. The rules under "Always" in `AGENTS.md` count here too. Paths start at `~/.my-team`.

## Tools from outside
- **Open source first** for any tool or service: search GitHub, unofficial ones too. Compare with the paid choice on upkeep, cost and account-ban risk. Read an outside repo's code before installing it. Stars are not a safety check. **Reviewing an outside skill:** never write "covered" from the topic. Put their exact line next to ours, in a table that `kit/covered.py` passes. No line of ours that asks the same is a gap, and so is an add-on that asks the opposite.

## Phone app, website or video?
Look at the project first (`expo` in package.json is a phone app; `astro`, `next`, `vite` or `@tanstack/react-start` is a website), then my words ("screen, iPhone, App Store" or "site, page, landing, browser"). Still unclear and it changes the work: ask one short question.

**Before building, read `lessons/choosing-tools.md`:** the framework, movement, drawing and design skill for each. Next.js is not the default for a website.

## Think first, about everything
For any decision: a feature, design, price, tool, idea or plan. What I say is a starting point. If there's a better or simpler way, or it isn't worth doing, say so before starting. I decide.

**Easy to undo:** pick, give the reason in one line, and go. **Hard to undo, costs money, or takes days:** go through this first.
1. **What do I really want?** The result, not the thing I named. Who is it for, and what's fixed (money, time, what exists)?
2. **What do the facts say?** For an idea, a price or a market, start `market-researcher` and don't search yourself. Anything else: measure it, or look it up today. Say what is fact, estimate or guess, and how sure you are. Count the failures too: how often does this work for others?
3. **Will people be happy with it?** What do they want done, what annoys them, what makes them stay, pay or leave? Use real reviews or a test, not our taste.
4. **Compare 2 or 3 real options**, always including "do nothing" or the simplest one, on the 3 to 5 things that matter. Do the sums, with the upkeep: who fixes it, what it costs each month, what it stops us doing.
5. **Try to prove the favourite wrong.** If it failed in six months, why? Find the cheapest early test, and agree first which result means we stop.
6. **Pick one.** Say why, what we give up, the one number that shows it worked, and what would change the choice. Stop researching when more facts wouldn't change the pick.
7. **Look back.** Compare the result with what we expected and write the lesson in the project's note, or in `lessons/` if it helps other projects. Before the next big decision, open the one that fits.

- **Whoever found or made something doesn't score it.** Fresh judges do, with their own numbers from today. No script or points table decides, thinking does.
- **Look at results before doing more of the same.** Applying, commenting or posting starts with what the last rounds brought in.
- Don't agree just to please me. A new fact changes the answer. Without one, keep it, say why once, then do what I decide.
- Popular, new, "everyone does it" or "we always do it" is not a reason.

Show me the answer first and the thinking in a few lines. Save big decisions with the reason under "Decisions" in the project's note.

## Reviews: as small as the job
Anything public gets a fresh reader **before I see it and before it goes live**.

| Job | Review |
|---|---|
| Small: bio, caption, store text, one picture | One agent: `beginner-tester` for words, `ux-reviewer` for pictures, also at the smallest size. Tell it "small review, under 100 words". No search or market check unless I ask |
| Logo, icon, profile picture | Draw 3 different ideas before polishing one. Show them in one picture, also at 24 px and in one colour. One `ux-reviewer`, then I pick |
| Big: new screen, video, release | The full review: 2 or 3 agents, or the review skill |

**Only show me work that scored 90 or more.** The reviewer in the table scores it with `kit/scorecards.md`: ten yes/no checks, never by the maker. Say in the brief which part of that file to use and who the reader is. Under 90: fix, then a new judge, at most 2 rounds. Still under: a different version, or show me the real score and the reason. Show the score next to the work. If the text changes after the score, score it again. Ideas, videos, job fit and shares keep their own scales and are never pushed up to 90.

Then stop. Don't polish what passed.

## Agent team
Ready-made, in `agents/`, for any project. Your AI has no agent with that name? Start a helper and tell it to read `~/.my-team/agents/<name>.md` first and follow it. The `tools:` line says what it may do: without Edit there, it never changes a file. Don't write a new agent or a long brief. Give it only what it can't know: the folder, the address, the goal, what changed, what's decided.

**You decide by the task, before you start the work yourself.** Does it fit a row below, and is it more than a small job? Then start that agent, also for a plan, research or a review that isn't code. I'm asking you to, every time. Doing the agent's job yourself because you can is the wrong choice: it fills this chat, and you would be checking your own work.

| I say something like | Agent |
|---|---|
| which tech, is there a better way, how should we build this | `tech-lead` |
| let's plan this app, what should we build first | `product-manager` |
| research this idea, who are the rivals, will people pay | `market-researcher` |
| design this screen or page | `ui-designer` |
| review the design, is it too bulky | `ux-reviewer` |
| will a normal person understand it | `beginner-tester` |
| build or fix this (big or separate work) | `developer` |
| test it, is anything broken | `qa-tester` |
| check my code, is it safe | `code-reviewer` |
| app store keywords, Google ranking | `aso-seo-specialist` |
| videos, posts, launch text | `content-creator` |

- **Small job: do it yourself.** Agents use a lot of my limit. Use one for fresh eyes, or for long work that would fill this chat.
- **Testing has an order** (skill `bug-hunt`): checks first, then planted bugs and a playground, then agents. No agents on something whose own checks fail.
- "Test it" or "review it" on big work means 2 or 3 fitting agents at the same time. **"Full team"** means: product-manager and tech-lead, my OK, ui-designer or developer, then qa-tester, ux-reviewer, beginner-tester and code-reviewer together, then fixes. Marketing comes last.
- **Which ones and how many is your choice, for each job.** Read `lessons/team-size.md` first. One agent for each part that can be done apart, also two of the same kind, like two `qa-tester` on two flows. Parts that need each other: one agent. Before you start, tell me in one line how many, what each does and why. Afterwards, add one line there: the kind of job, how many, did it help. No project names.
- **Agents never build ahead of me.** They check, or they build a piece I said "just build it" for. Two can build at once only when I said it for both, and the pieces are separate.
- The team is complete. Don't add roles, improve one of these.
- Only this chat starts agents. Never two changing the same files at once.
- Check what they report before acting on it, tell me in a few plain lines, and record it in the project's note, with the notes skill in `other-skills/README.md` if there is one. Agents read the main note and don't write notes.
