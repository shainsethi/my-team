# Checks

The `bug-hunt` skill says when to use what.

## Python folders

`python3 ~/.my-team/kit/python.py ~/path/to/folder` checks mistakes, types, tests and leaked keys in about 5 seconds. It runs the folder's own tests, and changes nothing itself. Add `--bugs price.py` to plant bugs in that file and see which ones no test notices. It can't change numbers written outside a function, such as `LIMIT = 5`, so check by hand that a test fails when you change those. It needs `uv` and `gitleaks`.

## Does the right skill open?

`python3 -I ~/.my-team/kit/replay.py messages.md` sends real messages to Claude in their real folders and shows what opened. It can't change anything there. Run it for the one message that opened the wrong thing, by adding a word from it. It uses the Claude limit, and stops each message as soon as the right thing opens.

To see which skills cost room and are never used, type `/skill-doctor` in Claude.

## Other people's skills

`node ~/.my-team/kit/borrow.mjs` fetches the skills in `borrowed/` and `stack/` again, at the versions in `borrowed/sources.json`. With `newest` it takes the authors' newest ones. Then read `git add -N borrowed stack && git diff borrowed stack`, which also shows new files, before you commit: an AI will follow that text. To add one, write it in `sources.json` first.

`python3 ~/.my-team/kit/covered.py <their folder> <our note.md>` refuses a row that says their rule is the same as ours without both lines quoted word for word, and lists files nobody judged. It can't tell whether two lines mean the same. So a fresh agent then attacks every "same" row: what would their rule forbid that ours lets through, and does an add-on we use ask the opposite? On 28 Dec 2026 that found 10 wrong rows out of 50.

## A second AI on risky code

`node ~/.my-team/kit/gemini.mjs <folder> [commit]` sends the change since that commit to Gemini, which tries to break it. It uses the Antigravity limit, not Claude's. The code goes to Google, so it only runs in a project where you said yes once: `git -C <folder> config my-team.gemini yes`. It stops if it finds a password or key. Needs `agy` and `gitleaks`.

## Expo apps

The same safety checks for every Expo app. Add them, or update them later, with one command:

```bash
node ~/.my-team/kit/add.mjs ~/path/to/app
```

It needs a clean git folder, so you can see and undo what it changed. It also needs `brew install gitleaks`.

| When | What is checked |
|---|---|
| Before each commit, about 5 seconds | Passwords and keys, types, layout, mistakes, unused code and packages, copied code, small tests |
| When you ask, `npm run bugs -- src/lib/price.ts` | Plants bugs in that file one at a time, and lists the ones no small test notices |
| After each push, on GitHub | All of it again on a clean computer, the iPhone and Android builds, and every page on a small phone, a dark phone and Safari's engine |

| Folder | Who owns it |
|---|---|
| `always/` | This kit. Replaced in the app each time, so change it here, not in the app |
| `once/` | The app. Copied the first time, never overwritten: its own rules, example addresses and review list |
| `package-parts.json` | The commands and exact package versions |

Every page in `src/app` is tested by itself: it opens, prints no error, has a title, fits the screen, and works with a screen reader. Nothing moves when the browser's bar hides, and each tick box changes only itself. Rules can be tested without a screen: `tests/load.mjs` lets a small test open the app's own files. Tests for what the app really does go in the app's `tests/e2e`.

To try Safari's engine here before pushing: `sh safari.sh ~/path/to/app` (needs podman, and downloads about 2.6 GB the first time).

`always/tests/new-lines.test.mjs` looks only at lines a change adds in `src`: comments, casts, saved data used without a check, empty catches, and em dashes in text. Older lines are left alone.

`always/biome.repeats.grit` stops mistakes that came back more than once, and says what to write instead. The `correct` skill adds to it.

**A check only stays if it finds real mistakes.** If it complains about good code, fix the rule here and update the apps.

Not covered: the real camera, buzzing, printing and payments. Those need a real phone.
