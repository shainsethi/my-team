# Lessons about screens

Read when: you add or change anything a person sees or taps.

**Rules:** a component does one job. Over the project's own line limit, or 150 without one, split it by job, not by length. Timers, listeners and subscriptions stop when the component closes. Console logs are fine while you search for a bug, and gone before you finish.

- **One box was unticked and another one changed.** The list moved 32 px when Safari's bar hid, so the tap landed on the wrong row. Never size anything from the window's height.
- **Two quick taps undid each other.** New state was made from an old copy. Use `setX((now) => ...)`.
- **A double tap on the X lost a photo.** Leaving threw work away without asking. Ask before anything unsaved is lost.
- **Falling leaves showed through the words.** The words had no solid color behind them. "Behind" only works when what's in front is solid.
- **A number appearing in a button pushed its neighbour.** Keep room for what can appear later.
- **Pretty colors were too pale for words.** Measure the contrast (4.5 or more) in light and dark. A test does it.
- **Four tool names filled the headline, and two more were coming.** Names that can grow go in their own row that wraps. Test it with two and four extra.
- **The usage mockup felt congested.** Show fewer details at once and leave more space around each account.
- **"You just added a background image for the sake of it?"** A huge faded logo filled the empty space on the website. Empty space is fine. Each picture must tell the visitor something, or it goes.
