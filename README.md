# My team

One folder of rules, checklists and 11 agents that Claude Code, Codex, Gemini and Kiro all read, so every new chat works the same way. The full guide is at [shainsethi.github.io/my-team](https://shainsethi.github.io/my-team/).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="map-dark.svg">
    <img src="map.svg" width="460" alt="A chat. You: I want people to sign in. AI: Here is the plan, in three pieces. Is it OK? You: Yes. AI: First piece is ready. Try it. At the end, separate agents check it. You: You forgot dark mode. AI: Fixed, and noted for next time.">
  </picture>
</p>

## Install

```bash
npx @shainsethi/my-team
```

You need git, [Node](https://nodejs.org) 22 or newer, and [gitleaks](https://github.com/gitleaks/gitleaks), which checks for passwords when you commit a change in `~/my-team`. I have only tried it on Linux.

It downloads this repo to `~/my-team`, connects your AI tools to it, and asks four short questions about how you like things explained.

It never replaces a file of yours. If you already have a `~/.claude/CLAUDE.md`, it prints one line for you to add. If another file is in the way, it tells you which one to move. After either one, run the command again.

The rules are my own, so read [`AGENTS.md`](AGENTS.md) and change what doesn't suit you.

To undo it, run `npx @shainsethi/my-team undo`, then delete `~/my-team` and the line you added, and put back any file you moved. [Install and undo](https://shainsethi.github.io/my-team/install.html) shows each step.

## What to say

Open a new chat in your project and ask in your own words:

- "I want to build an app that does X." It cuts the idea down to a small first version, and builds it after your OK.
- "The save button does nothing on my phone." It makes the bug happen, finds the cause, fixes it, and shows you the same check passing. If it can't make it happen, it tells you what to record and stops.
- "How does the login work?" It explains the code and changes nothing.
- "My limit is nearly full, continue this in Codex." It writes a note for Codex and gives you the command to carry on.

Before a job it says back what you asked for, so you can correct it. Then it picks a checklist for the job, and a skill when one fits. A skill is a how-to file for one kind of task. See [more examples](https://shainsethi.github.io/my-team/skills.html), or [the full list of steps, skills and rules](map.md).

## What happens on a big feature

1. It lists the pieces, and builds nothing before your yes.
2. It builds one piece and stops, so you can try it and answer one question. Then comes the next piece.
3. At the end, separate agents test the app and read the code.

[How a job runs](https://shainsethi.github.io/my-team/job.html) has an example.

## The 11 agents

Small jobs stay in your chat, and bigger ones can bring in agents. Only `ui-designer` and `developer` edit code. `content-creator` writes drafts, and the rest only report back. They are told never to publish anything without your OK. Setup adds them to Claude and Gemini, while Codex and Kiro read them from this folder.

| Agent | What it does | Main skills |
|---|---|---|
| [`product-manager`](agents/product-manager.md) | Decides what to build first and what can wait | [`writing-plans`](borrowed/writing-plans) |
| [`tech-lead`](agents/tech-lead.md) | Compares ways to build it and picks one | [`api-and-interface-design`](borrowed/api-and-interface-design), [`documentation-and-adrs`](borrowed/documentation-and-adrs) |
| [`market-researcher`](agents/market-researcher.md) | Finds facts about rivals, prices and demand | None here. It uses your own research skills, if you have any |
| [`ui-designer`](agents/ui-designer.md) | Designs and builds how a screen looks | [`impeccable`](borrowed/impeccable), [`frontend-design`](borrowed/frontend-design) |
| [`ux-reviewer`](agents/ux-reviewer.md) | Checks that a finished screen is clear | [`web-design-guidelines`](borrowed/web-design-guidelines), [`accessibility-engineering`](borrowed/accessibility-engineering) |
| [`beginner-tester`](agents/beginner-tester.md) | Tries it like someone who has never seen it | None, on purpose |
| [`developer`](agents/developer.md) | Writes the code for something already decided | [`test-driven-development`](borrowed/test-driven-development), [`systematic-debugging`](borrowed/systematic-debugging) |
| [`qa-tester`](agents/qa-tester.md) | Uses the running app and tries to break it | [`bug-hunt`](skills/bug-hunt), [`app-check`](skills/app-check), [`playwright-best-practices`](borrowed/playwright-best-practices) |
| [`code-reviewer`](agents/code-reviewer.md) | Reads the code for bugs, security holes and lost data | [`security-and-hardening`](borrowed/security-and-hardening), [`performance-optimization`](borrowed/performance-optimization) |
| [`aso-seo-specialist`](agents/aso-seo-specialist.md) | Drafts text that helps people find you in app stores and on Google | [`eas-app-stores`](stack/eas-app-stores), [`taste-copywriting`](borrowed/taste-copywriting) |
| [`content-creator`](agents/content-creator.md) | Drafts posts, video scripts and launch text | [`taste-copywriting`](borrowed/taste-copywriting), for page text |

See [what to say to each one](https://shainsethi.github.io/my-team/agents.html).

## When you correct it

The first time, it writes the mistake down as one line in [`lessons/`](lessons) and reads it before the next job like that one. If it happens again, it makes an automatic check and deletes the line. Some [ready-made checks](kit/README.md) for Python folders and Expo apps are included. See [an example](https://shainsethi.github.io/my-team/learning.html), or [how to change this folder](CONTRIBUTING.md) yourself.

## Does it work?

Partly. I don't know yet if my apps come out better than with plain Claude. No real coding job had gone through the checklists when I last counted, on 28 December 2026. After ten, I'll count what I still had to correct and take out what didn't help.

What I have [measured so far](https://shainsethi.github.io/my-team/proof.html):

- From 26 to 28 December a skill was used 35 times, and I had to ask for it by name once. Before that, I had to ask by name 83 times out of 150.
- I replayed 12 real prompts. Two missed the right skill, so I added a rule, and then all 12 were right.
- On 30 December five agents did small practice jobs. All five picked fitting skills, and a mistake I had hidden on purpose was found.
- Codex gave the agents and skills 68 out of 100 that day. I fixed the points that were true, and haven't asked for a new score.

## Thanks

My rules use skills from the people below, so this repo includes them, each with its licence. If you already have one of these skills, the setup leaves yours in place. `stack/` holds the skills for one tool, like Expo. Four of my own (`correct`, `how`, `reframe`, `in-your-own-words`) started in [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT licence. `in-your-own-words` came through [Michael Denyer's version](https://github.com/michael-denyer/pstack-claude) of it.

<details>
<summary>Who made what, and the licences</summary>

| From | Skills | Licence |
|---|---|---|
| [superpowers](https://github.com/obra/superpowers) by Jesse Vincent | `brainstorming`, `systematic-debugging`, `test-driven-development`, `writing-plans`, and eleven that go with these | MIT |
| [humanizer](https://github.com/blader/humanizer) by Siqi Chen | `humanizer` | MIT |
| [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus | `impeccable` and its five agents. It downloads a program from its author the first time | Apache 2.0 |
| [Anthropic](https://github.com/anthropics/skills) | `frontend-design` | Apache 2.0 |
| [Matt Pocock](https://github.com/mattpocock/skills) | `to-tickets` and `grill-me` (both changed to work alone), and `teach` | MIT |
| [ponytail](https://github.com/dietrichgebert/ponytail) by Dietrich Gebert | `ponytail-audit`, `ponytail-review` and the four that go with them | MIT |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx | `taste-copywriting` | MIT |
| [Addy Osmani](https://github.com/addyosmani/agent-skills) | `security-and-hardening`, `performance-optimization`, `documentation-and-adrs`, `api-and-interface-design`, `accessibility-engineering`, `deprecation-and-migration`, `observability-and-instrumentation`, `browser-testing-with-devtools`, and `frontend-ui-engineering` in `stack/` | MIT |
| [Vercel](https://github.com/vercel-labs/agent-skills) | `web-design-guidelines`, and two for React in `stack/` | MIT |
| [Expo](https://github.com/expo/skills) | Seven for phone apps, in `stack/` | MIT |
| [Supabase](https://github.com/supabase/agent-skills) | Two for Supabase and Postgres, in `stack/` | MIT |
| [bulletproof-react](https://github.com/alan2207/bulletproof-react) by Alan Alickovic | `react-project-structure` in `stack/`, written by me from its project structure guide | MIT |
| [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp) | `memory-leak-debugging` | BSD-3-Clause |
| [Currents](https://github.com/currents-dev/playwright-best-practices-skill) | `playwright-best-practices` | MIT |
| [Trail of Bits](https://github.com/trailofbits/skills) | `supply-chain-risk-auditor`, `differential-review` | CC BY-SA 4.0 |

</details>

Everything I wrote here is under the [MIT licence](LICENSE).
