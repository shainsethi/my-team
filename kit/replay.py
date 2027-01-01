"""When I say something, does the right skill or file open, or the right agent start? Sends real messages to Claude in their real folders, read-only.

python3 -I replay.py messages.md             every message once
python3 -I replay.py messages.md readme 3    only messages with this word, three times
python3 -I replay.py test                    offline self-check

messages.md has a table: | what I said | folder | what should open |
The last cell is part of a name, like "humanizer" or "fix-bug", several with "or" between them, or "nothing".
For an agent write "agent tech-lead": reading its file is not starting it.
A run stops when the right thing opens. Use it for the message that opened the wrong thing, after you changed the rule for it.
"""
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

LOOK = ["Skill", "Read", "Glob", "Grep", "WebSearch", *(f"Bash({c} *)" for c in ("cat", "grep", "head", "ls", "git log", "git status"))]
WRITE = ("Write", "Edit", "NotebookEdit")
AGENTS = {file.stem for file in (Path(__file__).resolve().parent.parent / "agents").glob("*.md")}
MOST_STEPS = 40
STEPS_FOR_NOTHING = 6


def messages(text):
    table = [[cell.strip() for cell in line.strip("| ").split("|")] for line in text.splitlines() if line.startswith("|")]
    return table[2:]


def judge(events, want):
    """Reads until the answer is known. Gives back yes or no, and what was opened."""
    opened, steps = [], 0
    for event in events:
        for block in event["message"]["content"] if event["type"] == "assistant" else []:
            if block["type"] != "tool_use":
                continue
            steps += 1
            used = json.dumps(block["input"])
            reads = block["name"] == "Read" or re.search(r"\b(cat|head)\b", block["input"].get("command", ""))
            agent = block["input"].get("subagent_type") if block["name"] in ("Agent", "Task") else None
            if block["name"] == "Skill" or agent in AGENTS or (reads and "my-team/" in used):
                opened.append(f"agent {agent}" if agent else block["input"].get("skill") or used)
                if want == "nothing" and (agent or block["name"] == "Skill"):
                    return False, opened
                if any(name in opened[-1] for name in want.split(" or ")):
                    return True, opened
            if block["name"] in WRITE or steps == MOST_STEPS:
                return want == "nothing", opened
            if want == "nothing" and steps == STEPS_FOR_NOTHING:
                return True, opened
        if event["type"] == "result" and not event.get("is_error"):
            return want == "nothing", opened
    return False, [*opened, "Claude stopped without an answer"]


def send(message):
    say, folder, want = message
    env = {name: value for name, value in os.environ.items() if not name.startswith("CLAUDE") or name == "CLAUDE_CONFIG_DIR"}
    command = ["claude", "-p", say, "--output-format", "stream-json", "--verbose", "--strict-mcp-config",
               "--permission-mode", "dontAsk", "--allowedTools", ",".join(LOOK), "--no-session-persistence"]
    with subprocess.Popen(command, cwd=Path(folder).expanduser(), env=env, stdin=subprocess.DEVNULL,
                          stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True) as claude:
        answer = judge(map(json.loads, claude.stdout or ()), want)
        claude.kill()
    return answer


def test():
    def used(name, **given):
        return {"type": "assistant", "message": {"content": [{"type": "tool_use", "name": name, "input": given}]}}
    rules, skill, write = used("Read", file_path="/x/my-team/steps/fix-bug.md"), used("Skill", skill="humanizer:humanizer"), used("Write", file_path="README.md")
    assert judge([rules], "fix-bug")[0]
    assert judge([used("Read", file_path="/x/app/fix-bug.md")], "fix-bug")[0] is False, "a file of the app is not ours"
    assert judge([skill, write], "how or humanizer")[0]
    assert judge([write, skill], "humanizer")[0] is False, "too late: it was already writing"
    assert judge([rules, write], "nothing")[0]
    assert judge([skill], "nothing")[0] is False
    assert judge([used("Bash", command="cat ~/.my-team/steps/fix-bug.md")], "fix-bug")[0]
    assert judge([used("Grep", path="~/.my-team/", pattern="how")], "how")[0] is False, "looking for a word is not opening a skill"
    agent = used("Agent", subagent_type="tech-lead", prompt="x")
    assert judge([agent], "agent tech-lead")[0]
    assert judge([used("Read", file_path="/x/my-team/agents/tech-lead.md")], "agent tech-lead")[0] is False, "reading about an agent is not starting it"
    assert judge([agent], "nothing")[0] is False
    assert judge([used("Agent", subagent_type="web-fetch"), {"type": "result"}], "nothing")[0], "a helper that is not ours"
    assert judge([{"type": "result"}], "nothing")[0]
    assert judge([{"type": "result", "is_error": True}], "nothing")[0] is False, "Claude stopped with an error"
    assert judge([], "nothing")[0] is False, "Claude never started"
    assert messages("text\n| a | b | c |\n|---|---|---|\n| say | ~ | how |\n") == [["say", "~", "how"]]
    print("ok")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    if sys.argv[1] == "test":
        sys.exit(test())
    word, times = (sys.argv[2:] + ["", "1"][len(sys.argv) - 2:])[:2]
    chosen = [m for m in messages(Path(sys.argv[1]).expanduser().read_text()) if word in " ".join(m)]
    with ThreadPoolExecutor(4) as pool:
        answers = list(pool.map(send, [m for m in chosen for _ in range(int(times))]))
    for i, (say, _, want) in enumerate(chosen):
        runs = answers[i * int(times):(i + 1) * int(times)]
        print(f"{sum(right for right, _ in runs)} of {len(runs)}  {want:32} {say[:70]}")
        for right, opened in runs:
            if not right:
                print("          instead:", ", ".join(o[:90] for o in opened) or "nothing opened")
    sys.exit(not answers or not all(right for right, _ in answers))
