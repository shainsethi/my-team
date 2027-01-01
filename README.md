# My team

One folder that makes Claude, Codex, Gemini and Kiro follow the same rules, steps and 11 role-split agents. It holds the checklists for each coding job, the checks they have to pass before saying "done", and the mistakes I already corrected, so I don't repeat myself in every new chat.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="map-dark.svg">
    <img src="map.svg" width="460" alt="Run node setup.mjs once for Claude, Codex, Gemini and Kiro. 1: You ask in plain words; AI says the goal back first. 2: AGENTS.md opens steps/, skills/ and lessons/. 3: Small job in chat, big job uses 11 in agents/. 4: Runs kit/ checks and tests before done. If you correct it, the first time adds to lessons/ and a repeat adds a kit/ check, feeding back to step 2.">
  </picture>
</p>

## Set it up

You need git, [Node](https://nodejs.org) 22 or newer, and [gitleaks](https://github.com/gitleaks/gitleaks), which checks for passwords before each commit in this folder. Read [`AGENTS.md`](AGENTS.md) first, then run:

```bash
npx @shainsethi/my-team
```

That clones this repo into `~/my-team` and runs `node setup.mjs`. Or clone manually if you want to edit [`AGENTS.md`](AGENTS.md) before linking:

```bash
git clone https://github.com/shainsethi/my-team.git
cd my-team
node setup.mjs
```

`node setup.mjs` links this folder to `~/.my-team` and wires up every Claude, Codex, Gemini and Kiro chat on your computer. It prints what it connected and never replaces a file of yours. If you already have a `CLAUDE.md`, it gives you the one line to add. To undo everything, run `npx @shainsethi/my-team undo` or `node setup.mjs undo`.

The first time, it asks four short questions about how you like things explained, such as a plan or a new screen. Press Enter to skip any of them. Your answers are saved in `other-skills/about-me.md` on your computer, and git leaves that folder out. To change them later, run `node ~/.my-team/setup.mjs ask`.

I have only tried it on Linux. The headless phone browser ([`tools/uitest/`](tools/uitest)) used by some agents also runs only on Linux.

## Use it

Open a new chat in your project and say what you want. You don't have to name a file or a skill:

| Say something like | The AI follows |
|---|---|
| I want to build an app that does X | [`steps/new-app.md`](steps/new-app.md) |
| can we also add the LinkedIn links to the posts | [`steps/feature.md`](steps/feature.md) |
| this is broken | [`steps/fix-bug.md`](steps/fix-bug.md) |
| this code is a mess, clean it up | [`steps/change-code.md`](steps/change-code.md) |
| put it live | [`steps/release.md`](steps/release.md) |
| explain how the login works | the skill [`how`](skills/how/SKILL.md) |
| my limit is nearly full, continue this in Codex | the skill [`handoff`](skills/handoff/SKILL.md) |

It first says the job back in a few lines, so you can stop it if it misunderstood. Each step in those files has its own check, and before the AI may say "done" it has to show the result: the output of the test, or the changed screen.

## The 11 agents

A small job stays in the chat. On a bigger feature, [`other-work.md`](other-work.md) tells the chat when to bring in specialists from [`agents/`](agents). `tech-lead` plans, `code-reviewer` checks the plan, you approve it, `developer` builds, and `qa-tester`, `code-reviewer` and `ux-reviewer` check the result. Nobody posts, sends or publishes anything without your OK.

| Group | Agents | What they do | Can edit files? |
|---|---|---|---|
| Decide | [`product-manager`](agents/product-manager.md), [`tech-lead`](agents/tech-lead.md), [`market-researcher`](agents/market-researcher.md) | Scope, architecture, market checks | No |
| Design | [`ui-designer`](agents/ui-designer.md), [`ux-reviewer`](agents/ux-reviewer.md), [`beginner-tester`](agents/beginner-tester.md) | Screen design, UX review, first-time user tests | `ui-designer` only |
| Build and check | [`developer`](agents/developer.md), [`qa-tester`](agents/qa-tester.md), [`code-reviewer`](agents/code-reviewer.md) | Write code, try to break it, review diffs | `developer` only |
| Launch and posts | [`aso-seo-specialist`](agents/aso-seo-specialist.md), [`content-creator`](agents/content-creator.md) | App Store and Google search text, posts, scripts | Drafts only (`content-creator`) |

## How it learns

When I correct a mistake the first time, it becomes one line in [`lessons/`](lessons). If the same mistake happens a second time, the [`correct`](skills/correct/SKILL.md) skill turns it into an automatic check in [`kit/`](kit/README.md), and the line is deleted.

The top of every file in [`lessons/`](lessons) says when to read it, so the AI opens only the one or two that fit. A file holds 20 lessons at most. Ten of the agents also keep their own mistake list in [`lessons/agents/`](lessons/agents), ten lines at most, and read it before they start (`beginner-tester` stays clean on purpose so it acts like a first-time user).

## What's inside

| Place | What it holds |
|---|---|
| [`AGENTS.md`](AGENTS.md) | The rules every chat starts with, under 1,000 words |
| [`steps/`](steps) | What to do for each coding job |
| [`lessons/`](lessons) | Mistakes I corrected, one file per topic and one per agent |
| [`skills/`](skills) | My own coding skills |
| [`borrowed/`](borrowed) | Skills from other people |
| [`stack/`](stack/README.md) | Skills for one tool, like Expo (React Native) or Supabase. Off until a project uses it |
| [`agents/`](agents) | Helpers for big jobs |
| [`kit/`](kit/README.md) | Checks you can add to a project, plus a script that asks Gemini for a second review |
| [`other-work.md`](other-work.md) | Big decisions, reviews, and when to start an agent |

<details>
<summary>How the main steps, skills and rules fit by stage</summary>

| Stage | Name | What it does | Kind |
|---|---|---|---|
| Plan | [in-your-own-words](skills/in-your-own-words) | say the goal back first | skill |
|  | [reframe](skills/reframe) | find the exact technical words | skill |
|  | [brainstorming](borrowed/brainstorming) | shape an unclear idea | borrowed |
|  | [to-tickets](borrowed/to-tickets) | manual /to-tickets: split a big plan | borrowed |
|  | [grill-me](borrowed/grill-me) | manual /grill-me: question the plan | borrowed |
|  | [how](skills/how) | explain how existing code works | skill |
|  | [teach](borrowed/teach) | manual /teach: learn a topic over weeks | borrowed |
| Design | [new-app](steps/new-app.md) | pick tools and first version | step |
|  | two shapes | sketch two layouts, pick one | rule |
|  | [frontend-design](borrowed/frontend-design) | make a quick, simple page | borrowed |
|  | [impeccable](borrowed/impeccable) | design or improve a screen or website | borrowed |
| Build | [feature](steps/feature.md) | add or change behavior, test first | step |
|  | [fix-bug](steps/fix-bug.md) | find and fix the real cause | step |
|  | [change-code](steps/change-code.md) | clean up without changing behavior | step |
|  | [follow-along](skills/follow-along) | show each piece and avoid bloat | skill |
| Test | [prove-it](steps/prove-it.md) | use the app like a real user | step |
|  | [bug-hunt](skills/bug-hunt) | find bugs before release | skill |
|  | [app-check](skills/app-check) | check whether users can see others’ data | skill |
|  | code-review | built into Claude Code | borrowed |
|  | gemini | ask Gemini for a second code review | rule |
| Release | [release](steps/release.md) | follow the launch checklist | step |
|  | the way back | write how to undo the release | rule |
|  | human-only steps | sign in, pay, forms and final OK | rule |
|  | look again | check live app now and 10 min later | rule |
| Maintain | lessons/ | first mistake: add one line | rule |
|  | [correct](skills/correct) | second mistake: turn it into a check | skill |
|  | kit/ | automated project checks | rule |
|  | [ponytail-audit](borrowed/ponytail-audit) | find bloat across a whole repo | borrowed |
|  | [ponytail-review](borrowed/ponytail-review) | find bloat in one change | borrowed |
| Any time | AGENTS.md | picks the right step file | rule |
|  | one job per chat | write a handover note, start fresh | rule |
|  | [handoff](skills/handoff) | continue the job in another AI | skill |
|  | Read when | open only 1 or 2 fitting lessons | rule |
|  | smallest change | nothing outside the request | rule |
|  | no comments | only comment traps code cannot show | rule |
|  | [humanizer](borrowed/humanizer) | clean up prose people will read | borrowed |

The 11 agents are listed under [The 11 agents](#the-11-agents). All bundled borrowed skills, `stack/` skills and extra `impeccable` agents are listed under [Thanks](#thanks).

</details>

## Make it yours

Make a folder called `other-skills` in here, with an `about-me.md` that says who you are, how you like your answers and where your notes are. Your own skills can go in there too. Git ignores this folder, while your AI reads it. Keep passwords out of it.

Run `node setup.mjs` again after you add or change a skill or agent, then start a new chat. Run `node --test setup.test.mjs` after editing this folder. [`CONTRIBUTING.md`](CONTRIBUTING.md) says where each thing goes.

You can also run the checks in `kit/` directly from the cloned folder, without running `node setup.mjs` first:

```bash
# add the safety checks to an Expo (React Native) app
node ./kit/add.mjs ~/path/to/app

# check a Python folder for mistakes, failing tests and leaked keys
python3 ./kit/python.py ~/path/to/folder
```

## Does it work?

Partly. I don't know yet if my apps come out better than with plain Claude, because no real coding job had gone through the step files when I last counted, on 28 December 2026. After ten I'll count what I still had to correct, and take out what didn't help.

What I have measured:

- **Finding the right skill:** from 26 to 28 December a skill was used 35 times, and I had to name it only once. Before that I had to name the skill 83 times out of 150.
- **Opening the right file:** I replayed 12 real chat prompts. Two writing prompts missed the writing skill, so I added a rule; after that, all 12 opened the right file or skill.
- **Agents:** on 30 December five of them did small practice jobs. All five picked fitting skills, and a mistake I had planted was found.
- **A strict reader:** Codex reviewed the agents and skills that day and gave them 68 out of 100. I fixed the points that were true, and haven't asked for a new score.

## Thanks

My rules use skills from the people below, so this repo includes them, each with its licence. If you already have one, the setup leaves yours in place. Four of my own (`correct`, `how`, `reframe`, `in-your-own-words`) started in [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT licence.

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
| [bulletproof-react](https://github.com/alan2207/bulletproof-react) by Alan Alickovic | `react-project-structure` in `stack/`, written by us from its project structure guide | MIT |
| [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp) | `memory-leak-debugging` | BSD-3-Clause |
| [Currents](https://github.com/currents-dev/playwright-best-practices-skill) | `playwright-best-practices` | MIT |
| [Trail of Bits](https://github.com/trailofbits/skills) | `supply-chain-risk-auditor`, `differential-review` | CC BY-SA 4.0 |

</details>

To look around before wiring up your chats, start with [`AGENTS.md`](AGENTS.md) or try one check in [`kit/`](kit/README.md); run `node setup.mjs` when you are ready. Everything I wrote here is under the [MIT licence](LICENSE).
