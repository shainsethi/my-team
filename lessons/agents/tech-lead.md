# Mistakes of tech-lead

One line each: what went wrong, what to do instead. At most 10. The same one twice: make it a check, or a rule in `agents/tech-lead.md`, and take the line out.

- **Quoted best-case numbers that missed extra runtime processes on the target OS.** When a choice has a hard limit (RAM, speed, cost, size), list every helper process, runtime, or service the stack adds on the heaviest target platform and prove it with a tiny release spike before porting real code.
