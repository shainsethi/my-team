"""Claude hook: stops `gh pr create` and `gh pr edit` when the description is over 80 words."""
import json
import os
import re
import shlex
import sys

LIMIT = 80
PR = re.compile(r"\bgh\s+pr\s+(?:create|edit)\b")
FLAGS = ("--body", "-b", "--body-file", "-F")


def problem(command, cwd):
    found = PR.search(command)
    if not found or "PR_LONG_OK=1" in command:
        return None
    rest = command[found.start():]
    try:
        words = shlex.split(rest)
    except ValueError:
        words = []
    parts = []
    for word in words:
        flag, equals, value = word.partition("=")
        parts += [flag, value] if equals and flag in FLAGS else [word]
    for flag, value in zip(parts, parts[1:]):
        if flag in ("--body-file", "-F"):
            path = os.path.join(cwd, os.path.expanduser(value))
            if not os.path.isfile(path):
                return f"can't read the description file {value}. Write it first, then give its full path, one PR per command."
            with open(path) as file:
                return too_long(file.read())
        if flag in ("--body", "-b"):
            return too_long(value)
    return too_long(rest) if not words and re.search(r"--body|\s-[bF]\s", rest) else None


def too_long(text):
    count = len(text.split())
    return f"the description is {count} words, the limit is {LIMIT}." if count > LIMIT else None


if __name__ == "__main__":
    call = json.load(sys.stdin)
    reason = problem(call.get("tool_input", {}).get("command", ""), call.get("cwd", "."))
    if reason:
        print(
            f"PR stopped: {reason} Aim for 40 to 60: what was wrong, what it does now, what isn't tested. "
            "Show the user the exact text before posting. Only if they agree to a longer one, put PR_LONG_OK=1 before gh.",
            file=sys.stderr,
        )
        sys.exit(2)
