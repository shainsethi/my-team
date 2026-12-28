# My team

I use a few Claude accounts and Gemini, and I want them all to work the same way. So they all read this folder: the steps for each kind of job, the checks they have to pass, and the mistakes I already corrected. After the setup, yours read it too.

![Map: the skills, steps and agents for plan, design, build, test, release and maintain](map.svg)

## Using it

I just say what I want. The rules in [`AGENTS.md`](AGENTS.md) tell the AI which file to follow:

| I say something like | It follows |
|---|---|
| I want to build an app that does X | [`steps/new-app.md`](steps/new-app.md) |
| can we also add the LinkedIn links to the posts | [`steps/feature.md`](steps/feature.md) |
| this is broken | [`steps/fix-bug.md`](steps/fix-bug.md) |
| this code is a mess, clean it up | [`steps/change-code.md`](steps/change-code.md) |
| put it live | [`steps/release.md`](steps/release.md) |
| explain how the login works | the skill [`how`](skills/how/SKILL.md) |

Every step ends with a check. Before it may say "done", the AI has to show me the result: the output of the test, or a picture of the screen.

## How it learns

```mermaid
flowchart LR
    A["I correct something"] --> B{"Did it happen<br/>before?"}
    B -->|no| C["one line in lessons/"]
    B -->|yes| D["an automatic check in kit/"]
    D --> E["the line is deleted"]
```

Every file in [`lessons/`](lessons) starts with "Read when", so the AI opens only the one or two that fit the job. A file can hold 20 lessons. After that an old one has to go before a new one comes in.

## Does it work?

Partly. This is from 28 December 2026, on the third day of using it:

- I hardly have to name a skill anymore. Since 26 December a skill was used 35 times, and I had to name it only once. Before that it was 83 times out of 150.
- We sent 12 of my real messages again to see which file or skill the AI opens. Two about writing opened no writing skill, so we added a rule. Now all 12 open the right one.
- I don't know yet if my apps come out better than with plain Claude. No real coding job has gone through the step files. After ten I'll count what I still had to correct, and take out what didn't help.

## Set it up

You need [Node](https://nodejs.org) 22 or newer, git, and [gitleaks](https://github.com/gitleaks/gitleaks), which looks for passwords before each commit in this folder. So far I only tried it on Linux. The pretend phone that some agents test with only works there.

After the setup, every Claude and Gemini chat on your computer follows these rules, so read [`AGENTS.md`](AGENTS.md) first and change what you don't agree with.

```bash
git clone https://github.com/shainsethi/my-team.git
cd my-team
node setup.mjs
```

It prints which accounts it connected. If one is missing, set `CLAUDE_CONFIG_DIR` to its folder and run it again. It never replaces a file of yours. If you already have a `CLAUDE.md`, it gives you the one line to add to it. `node setup.mjs undo` takes everything out again.

Then make a folder called `other-skills` in here. Git leaves it out, so it never gets into a commit. Your AI does read it, so keep passwords out of it. Put an `about-me.md` in it with who you are, how you like your answers and where your notes are. Your own skills can go in there too. Run the setup again after adding one.

## What's in the folder

```
AGENTS.md       the rules every chat starts with, under 1,000 words
steps/          what to do for each coding job
lessons/        mistakes I corrected, one file per topic
skills/         my coding skills
borrowed/       skills from other people
agents/         helpers for big jobs, like a tester or a code reviewer
kit/            checks that run by themselves, and a second look by Gemini
other-work.md   big decisions, reviews, and when to start an agent
```

My rules use these skills from other people, so they come with it, each with its licence. Vercel and Kadajett only name theirs, so those have a note instead. If you already have one, the setup leaves yours in place.

| From | Skills | Licence |
|---|---|---|
| [superpowers](https://github.com/obra/superpowers) by Jesse Vincent | `brainstorming`, `systematic-debugging`, `test-driven-development`, `writing-plans`, and six that these lead to | MIT |
| [humanizer](https://github.com/blader/humanizer) by Siqi Chen | `humanizer` | MIT |
| [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus | `impeccable` and its five agents. It downloads a program from its author the first time | Apache 2.0 |
| [Anthropic](https://github.com/anthropics/skills) | `frontend-design` | Apache 2.0 |
| [Matt Pocock](https://github.com/mattpocock/skills) | `to-tickets`, changed a little so it works alone | MIT |
| [ponytail](https://github.com/dietrichgebert/ponytail) by Dietrich Gebert | `ponytail-audit` | MIT |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx | `taste-copywriting` | MIT |
| [Addy Osmani](https://github.com/addyosmani/agent-skills) | `security-and-hardening`, `performance-optimization` | MIT |
| [Vercel](https://github.com/vercel-labs/agent-skills) | `vercel-react-best-practices`, `web-design-guidelines` | MIT |
| [Kadajett](https://github.com/kadajett/agent-nestjs-skills) | `nestjs-best-practices` | MIT |
| [Currents](https://github.com/currents-dev/playwright-best-practices-skill) | `playwright-best-practices` | MIT |
| [Trail of Bits](https://github.com/trailofbits/skills) | `supply-chain-risk-auditor` | CC BY-SA 4.0 |

Four of my own (`correct`, `how`, `reframe`, `in-your-own-words`) started in [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, under the MIT licence.

To change something in here, read [`CONTRIBUTING.md`](CONTRIBUTING.md).
