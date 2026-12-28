# What a reviewer checks here

`npm run check` and `npm run e2e` already find type mistakes, new comments, casts, unchecked saved data, empty catches, messy layout, unused and copied code, leaked keys and broken pages. Don't repeat them. Look for what only a reader can see. Report a problem only with a real case: this input or this tap leads to this wrong result. "Nothing to fix" is a good answer.

## The cause, not the symptom
- Is a rule (a limit, a price, who may delete) checked only in a screen? It belongs in the data, where no screen can forget it.
- Is one fact kept in two places, so they can disagree? Two true/false values that must change together are one state with a name for each case.
- Does a fix use a timer, a flag, a copy or a special case for one screen? Ask what made the bug possible, and whether the same cause is somewhere else.
- Does leaving halfway lose what they made without asking?

## Wrong results
- What happens on a double tap, on Back, after closing a page halfway, or with no internet?
- New state made from old state uses `setX((now) => ...)`. Two taps can come before the screen is drawn again.
- Whose data is it? Check every read, change and delete against the person who is signed in.
- Damaged or old saved data starts again. It never crashes, and never shows someone else's data.
- An effect (`useEffect`, `useFocusEffect`) that does something people notice, like posting: can it run twice, or later than they expect?
- Is everything typed by a person checked before it is used as a link, a price or a file?

## Structure
- `src/app` pages only. `src/components` shared parts. `src/lib` helpers that would work in any app. One folder for each feature.
- A new file sits next to what changes together with it. A page that does three jobs is split by job, not by length.
- Is there already a part for this? List the shared parts of this app here.

## AI slop
- Code for a case that can't happen, or an option nobody uses.
- A wrapper that only passes things on, or a helper used once that hides a simple line.
- A comment that was only deleted. If it defended a quick fix, is the fix itself still there?
- Two names for one thing, or a name that says how instead of what.
- An error that is caught and hidden.
- A test that would still pass if the feature were broken, or that fails when only the inside of the code changes.
