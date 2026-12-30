# My team

One folder that makes Claude, Codex, Gemini and Kiro work the same way. It holds the steps for each kind of coding job, the checks they have to pass before they say "done", and the mistakes I already corrected, so I don't explain myself again in every new chat.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="map-dark.svg">
  <img src="map.svg" width="460" alt="A circle: I say what I want, then plan, design, build, test, release and maintain. What I correct makes the next round better.">
</picture>

## Set it up

You need git, [Node](https://nodejs.org) 22 or newer, and [gitleaks](https://github.com/gitleaks/gitleaks), which looks for passwords before each commit in this folder.

```bash
git clone https://github.com/shainsethi/my-team.git
cd my-team
node setup.mjs
```

From then on, every Claude, Codex, Gemini and Kiro chat on your computer follows these rules. Read [`AGENTS.md`](AGENTS.md) first and change what you don't agree with.

The setup prints what it connected and never replaces a file of yours. If you already have a `CLAUDE.md`, it gives you the one line to add. To take everything out again, run `node setup.mjs undo`.

I have only tried it on Linux. The pretend phone that some agents test with works only there.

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

A small job stays in the chat. For a big one there are eleven [agents](agents), helpers with one job each. For example, `tech-lead` plans, `developer` builds, and `code-reviewer` reads the result without having written it.

## How it learns

```mermaid
flowchart LR
    A["I correct something"] --> B{"Did it happen<br/>before?"}
    B -->|no| C["one line in lessons/"]
    B -->|yes| D["an automatic check"]
    D --> E["the line is deleted"]
```

The top of every file in [`lessons/`](lessons) says when to read it, so the AI opens only the one or two that fit. A file holds 20 lessons at most. Ten of the agents also keep a list of their own mistakes, ten lines at most, and read it before they start.

## What's inside

| Place | What it holds |
|---|---|
| [`AGENTS.md`](AGENTS.md) | The rules every chat starts with, under 1,000 words |
| [`steps/`](steps) | What to do for each coding job |
| [`lessons/`](lessons) | Mistakes I corrected, one file per topic and one per agent |
| [`skills/`](skills) | My own coding skills |
| [`borrowed/`](borrowed) | Skills from other people |
| [`stack/`](stack/README.md) | Skills for one tool, like Expo or Supabase. Off until a project uses it |
| [`agents/`](agents) | Helpers for big jobs |
| [`kit/`](kit/README.md) | Checks you can add to a project, and a second look by Gemini |
| [`other-work.md`](other-work.md) | Big decisions, reviews, and when to start an agent |

<details>
<summary>Every skill, step, agent and rule</summary>

| Stage | Name | What it does | Kind |
|---|---|---|---|
| Plan | [in-your-own-words](skills/in-your-own-words) | say it back first | skill |
|  | [reframe](skills/reframe) | find the right words | skill |
|  | [brainstorming](borrowed/brainstorming) | no clear plan yet | borrowed |
|  | [to-tickets](borrowed/to-tickets) | I type it: cuts up a big plan | borrowed |
|  | [grill-me](borrowed/grill-me) | questions my plan | borrowed |
|  | [how](skills/how) | teach me how and why | skill |
|  | [teach](borrowed/teach) | I type it: a course over weeks | borrowed |
| Design | [new-app](steps/new-app.md) | tools and first version | step |
|  | two shapes | sketch both, pick one | rule |
|  | [follow-along](skills/follow-along) | the plan as a drawing | skill |
|  | [frontend-design](borrowed/frontend-design) | draw a new screen | borrowed |
|  | [impeccable](borrowed/impeccable) | improve a screen | borrowed |
| Build | [feature](steps/feature.md) | add or change, test first | step |
|  | [fix-bug](steps/fix-bug.md) | find the real cause | step |
|  | [change-code](steps/change-code.md) | tidy, same result | step |
|  | [follow-along](skills/follow-along) | show me each piece | skill |
| Test | [prove-it](steps/prove-it.md) | use the app like a user | step |
|  | [bug-hunt](skills/bug-hunt) | find bugs before users | skill |
|  | [app-check](skills/app-check) | can users see others’ data? | skill |
|  | code-review | comes with Claude Code | borrowed |
|  | gemini | another AI tries to break it | rule |
| Release | [release](steps/release.md) | follow this list | step |
|  | [bug-hunt](skills/bug-hunt) | the full round | skill |
|  | [aso-seo-specialist](agents/aso-seo-specialist.md) | store text and keywords | agent |
|  | the way back | how to undo it | rule |
|  | my part | sign in, pay, forms, OK | rule |
|  | look again | now and after 10 minutes | rule |
| Maintain | lessons/ | first time: one line | rule |
|  | [correct](skills/correct) | second time: a check | skill |
|  | kit/ | checks that run alone | rule |
|  | [ponytail-audit](borrowed/ponytail-audit) | find slop in a whole app | borrowed |
|  | [ponytail-review](borrowed/ponytail-review) | find slop in one change | borrowed |
| Any time | AGENTS.md | picks the step file | rule |
|  | [follow-along](skills/follow-along) | I am lost: smaller, with a drawing | skill |
|  | [reframe](skills/reframe) | I am lost: teach me the word | skill |
|  | one job per chat | handover note, new chat | rule |
|  | [handoff](skills/handoff) | go on in another AI | skill |
|  | Read when | open 1 or 2 lessons | rule |
|  | smallest change | nothing extra | rule |
|  | no comments | the code says it | rule |
|  | [humanizer](borrowed/humanizer) | before any text for people | borrowed |
| Agents, for a big job | [product-manager](agents/product-manager.md) | what to build first | agent |
|  | [tech-lead](agents/tech-lead.md) | how to build it | agent |
|  | [market-researcher](agents/market-researcher.md) | will people pay | agent |
|  | [ui-designer](agents/ui-designer.md) | draws the screens | agent |
|  | [developer](agents/developer.md) | writes the code | agent |
|  | [qa-tester](agents/qa-tester.md) | tries to break it | agent |
|  | [code-reviewer](agents/code-reviewer.md) | reads the code | agent |
|  | [ux-reviewer](agents/ux-reviewer.md) | judges the design | agent |
|  | [beginner-tester](agents/beginner-tester.md) | acts like a new user | agent |
|  | [aso-seo-specialist](agents/aso-seo-specialist.md) | be found in stores | agent |
|  | [content-creator](agents/content-creator.md) | posts and scripts | agent |

Not set up yet: a tool that reports crashes from live apps.

</details>

## Make it yours

Make a folder called `other-skills` in here, with an `about-me.md` that says who you are, how you like your answers and where your notes are. Your own skills can go in there too. Git leaves this folder out, so it never gets into a commit, but your AI does read it. Keep passwords out of it.

Run `node setup.mjs` again after you add a skill or an agent, or change an agent, then start a new chat. [`CONTRIBUTING.md`](CONTRIBUTING.md) says where each thing goes.

The checks in `kit/` also work by themselves:

```bash
# add the safety checks to an Expo app
node ~/.my-team/kit/add.mjs ~/path/to/app

# check a Python folder for mistakes, failing tests and leaked keys
python3 ~/.my-team/kit/python.py ~/path/to/folder

# test this folder after changing it
node --test setup.test.mjs
```

## Does it work?

Partly. I don't know yet if my apps come out better than with plain Claude, because no real coding job had gone through the step files when I last counted, on 28 December 2026. After ten I'll count what I still had to correct, and take out what didn't help.

What I have measured:

- **Finding the right skill:** from 26 to 28 December a skill was used 35 times, and I had to name it only once. Before that it was 83 times out of 150.
- **Opening the right file:** we sent 12 of my real messages again. Two about writing opened no writing skill, so we added a rule, and then all 12 opened the right one.
- **Agents:** on 30 December five of them did small practice jobs. All five picked fitting skills, and a mistake we had planted was found.
- **A strict reader:** Codex gave the agents and skills 68 out of 100 that day. We fixed the points that were true, and haven't asked for a new score.

## Thanks

My rules use skills from the people below, so they come with it, each with its licence. If you already have one, the setup leaves yours in place. Four of my own (`correct`, `how`, `reframe`, `in-your-own-words`) started in [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT licence.

<details>
<summary>Who made what, and the licences</summary>

| From | Skills | Licence |
|---|---|---|
| [superpowers](https://github.com/obra/superpowers) by Jesse Vincent | `brainstorming`, `systematic-debugging`, `test-driven-development`, `writing-plans`, and eleven that go with these | MIT |
| [humanizer](https://github.com/blader/humanizer) by Siqi Chen | `humanizer` | MIT |
| [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus | `impeccable` and its five agents. It downloads a program from its author the first time | Apache 2.0 |
| [Anthropic](https://github.com/anthropics/skills) | `frontend-design` | Apache 2.0 |
| [Matt Pocock](https://github.com/mattpocock/skills) | `to-tickets`, changed a little so it works alone, `teach` and `grill-me` | MIT |
| [ponytail](https://github.com/dietrichgebert/ponytail) by Dietrich Gebert | `ponytail-audit`, `ponytail-review` and the four that go with them | MIT |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx | `taste-copywriting` | MIT |
| [Addy Osmani](https://github.com/addyosmani/agent-skills) | `security-and-hardening`, `performance-optimization`, `documentation-and-adrs`, `api-and-interface-design`, `accessibility-engineering`, `deprecation-and-migration`, `observability-and-instrumentation`, `browser-testing-with-devtools`, and `frontend-ui-engineering` in `stack/` | MIT |
| [Vercel](https://github.com/vercel-labs/agent-skills) | `web-design-guidelines`, and two for React in `stack/` | MIT |
| [Expo](https://github.com/expo/skills) | Seven for phone apps, in `stack/` | MIT |
| [Supabase](https://github.com/supabase/agent-skills) | Two for Supabase and Postgres, in `stack/` | MIT |
| [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp) | `memory-leak-debugging` | BSD-3-Clause |
| [Currents](https://github.com/currents-dev/playwright-best-practices-skill) | `playwright-best-practices` | MIT |
| [Trail of Bits](https://github.com/trailofbits/skills) | `supply-chain-risk-auditor`, `differential-review` | CC BY-SA 4.0 |

Vercel names its licence without including a file, so its skills have a note instead.

</details>

Everything else in here is mine, and you can use it under the [MIT licence](LICENSE).
