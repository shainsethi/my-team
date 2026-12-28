---
name: app-check
description: Check a Supabase-backed web app (TanStack Start, or React with Vite, the Lovable style) for security holes, above all broken access control, who can read or change whose data, and prove each hole before reporting it. Built for apps too big to read in one go. Use when the user says "check this app", "is my app secure", "audit my Supabase app", "can users see each other's data", "row level security", "RLS", "check my Lovable app", "security review before launch", or /app-check. For general bugs use bug-hunt; for one known bug follow ~/.my-team/steps/fix-bug.md.
metadata:
  credits:
    source: Supabase db advisors (free), trailofbits/skills (fp-check, supabase audit), our own benchmark
    url: "https://github.com/trailofbits/skills"
---

# App check

Find who can reach data they shouldn't, in a web app that uses Supabase. Most holes in these apps are the same kind: a rule checks the row's own owner, but not the ids it links to, so one customer reaches another's data. Prove every hole on a copy before it goes in the report. Say "safe" only about something you actually attacked; everything else is "not proven".

This is the Supabase access specialist. For the order of testing (checks, planted bugs, playground, agents) it follows `bug-hunt`.

## Only run this when it's allowed
- **Only the owner's own app, or a customer's app with their written OK.** Scanning a stranger's app for holes is not this skill's job, and Claude will refuse to write the findings anyway.
- **Copies only, on this computer. Never the live site, never real customer data.** A customer's code is a stranger's code: before opening it, look for things that run by themselves (Git hooks, editor tasks, AI settings and hooks, install scripts, hidden characters), as in `bug-hunt`.
- **Destructive tries (delete, overwrite) only against a throwaway local database.**
- A real hole found in someone's app is told to them privately, after the user approves the exact message. Never posted or filed anywhere public.

## Who reads the app
Our benchmark (2026-12-28, wacrm and Atomic CRM, real apps with published holes) showed today's models already find these holes. The value is the plumbing below, not a cleverer prompt.
- **Gemini (AGY) does the first read,** when the owner agrees their code may go to Google. An OK for the audit doesn't cover that, so ask separately. It found every published hole on both apps, but the results are only in that day's chat. In our own exam it never finished in nine tries, so if it stops, Claude does the read.
- **Claude proves and fixes** each suspect AGY raises. Tell it the truth about who gave permission: the user's own app, or a customer's app with their written OK, and where that OK is.
- Either way, nothing is "found" until it's proven on the copy.

## Steps

### 1. Write "who may do what" first, with the owner
Before looking for holes, agree the rules: for a stranger and for each signed-in role, what may they read, add, change and delete, per table and per action (a price list may be public, a booking may not). Claude suggests this from the code; **the owner confirms it.** This list is the answer key. Without it, "a user can read this row" isn't yet a hole.

### 2. Make it safe to run
A local copy of the app and a local Supabase in a container, cut off from your own files. Load only the app's own database migrations and config.

### 3. The free checker first
Run `supabase db advisors` (it does both `--type security` and performance). Write down what it catches: tables with rules but row-level security off, tables open to everyone, policies that are always true. On our benchmark it caught about 2 of 10 holes for nothing, so never redo by hand what it already found.

### 4. List the whole surface
Ask the database for every table, function, view and storage bucket, and find the server routes and edge functions in the code. This gives the "31 of 34 tested" count the report needs, and the list of what each role should reach from step 1.

### 5. Read the rules in pieces
Database rule files run in order and later ones replace earlier ones, so judge the **final state**. Join them in order into one text and read all of it. App code goes route by route. Too big to read at once: let AGY list the suspects first, then Claude reads only those parts closely.

**The one question for every rule:** it checks the row's own owner or account, but does it also check the ids the row points to (the stage, the contact, the conversation)? That missing link is the most common hole in these apps.

### 6. Prove each suspect on the copy
Make two customers, Asha and Ben, with data in every table. For each suspect, send the real request three ways: as a stranger, as Asha reaching Ben's data, and as Ben reaching his own.
- **Look in the database after each try.** Supabase often answers "OK" even when it blocked the change, so the reply alone can fool you. Read the row to see what really happened.
- Passed the attack and the data is safe: mark it safe. Otherwise it's a hole. Anything you didn't attack is "not proven", not "safe".
- The attack script is written for this app during the check, the way `bug-hunt` plants bugs. Keep it small.

### 7. Think about what a script can't
Fake or replayed payments, a price sent from the browser, double booking, and the owner's own rules from step 1. Each suspicion becomes one proven test before it goes in the report.

### 8. Report
Answer first, plain words:
- **Allowed but shouldn't be**, most serious first: the file and rule, who the attacker is, the exact request, what they get or break.
- **Blocked but shouldn't be:** real use that the rules stop.
- **Not tested**, with the count ("31 of 34 actions tested").
Then stop. Say what wasn't covered and how sure you are.

## Done when
Every suspect from steps 3 to 7 was attacked on the copy, every real hole has a proof, and the report says what wasn't tested. Never say "secure" or "no holes"; say what was tried.
