# Mistakes of ui-designer

One line each: what went wrong, what to do instead. At most 10. The same one twice: make it a check, or a rule in `agents/ui-designer.md`, and take the line out.

- **Checked a new page offline, so Instrument Serif fell back to Georgia, and CSS overrides hid Geist Mono in code blocks and dimmed table accents.** Verify `document.fonts` loads the chosen webfont and check computed fonts and colors on rendered elements before calling a screen done.
