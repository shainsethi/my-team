# Mistakes of ux-reviewer

One line each: what went wrong, what to do instead. At most 10. The same one twice: make it a check, or a rule in `agents/ux-reviewer.md`, and take the line out.

- **A narrow README diagram passed at 90/100 while sitting awkwardly left-aligned on a wide page.** Always inspect an image inside its real surrounding layout (such as a 900 px GitHub README column and a 360 px phone), not only cropped alone.
- **Offline screenshots hid a thin webfont (`Instrument Serif`) by falling back to Georgia.** Never pass typography from fallback-font screenshots; verify with the real webfont loaded, or flag the font as not verified.
