"""The same checks for any Python folder. Changes nothing in it. Needs uv.

python3 ~/.my-team/kit/python.py ~/path/to/folder          about 5 seconds, before every commit
python3 ~/.my-team/kit/python.py ~/path/to/folder --bugs money.py rules.py
    also plants bugs in a copy of those files, one at a time, and lists the ones no test noticed. Name the files where a
    mistake would hurt: every bug runs the tests again, so a whole project takes long.
"""
import ast
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# Only rules that point at real mistakes. A check that complains about good code gets ignored, so drop it here.
LINT = "F,E9,B,BLE,PLE,PLW,ASYNC,S1,S5,S6,DTZ001,DTZ003,DTZ005"
SKIP = "S101,S603,B905,PLW0603,PLW2901"


def run(name, *command, cwd):
    done = subprocess.run(command, cwd=cwd, capture_output=True, text=True, check=False)
    return name, done.returncode == 0, (done.stdout + done.stderr).strip()


def same_words(old, new):
    """True when only the words of a print or an error message changed, which no test needs to notice."""
    def bare(line):
        try:
            tree = ast.parse(line.strip().rstrip(":,") + (": pass" if line.strip().endswith(":") else ""))
        except SyntaxError:
            return line
        for said in ast.walk(tree):
            if isinstance(said, ast.Raise) or (isinstance(said, ast.Call) and getattr(said.func, "id", "") == "print"):
                for node in ast.walk(said):
                    if isinstance(node, ast.Constant) and isinstance(node.value, str) and " " in node.value:
                        node.value = ""
        return ast.dump(tree)
    return bare(old) == bare(new)


def plant(code, tests, targets):
    with tempfile.TemporaryDirectory() as copy:
        copy = Path(copy)
        for file in [*code, *tests]:
            shutil.copy(file, copy)
        names = "".join(f"\n  {f.name}" for f in [*code, *tests])
        (copy / "setup.cfg").write_text(f"[mutmut]\npaths_to_mutate={''.join(f'{chr(10)}  {f.name}' for f in targets)}\ntests_dir=.\nalso_copy={names}\n")
        tool = ("uvx", "--with", "pytest==9.2.0", "mutmut@3.10.0")
        clean = (sys.executable, "-B", "-m", "unittest")
        before = run("", *clean, cwd=copy)
        _, done, said = run("", *tool, "run", cwd=copy)
        _, listed, left = run("", *tool, "results", cwd=copy)
        after = run("", *clean, cwd=copy)
        # A full disk once made every test fail, which looked like "every bug was caught". So nothing counts unless
        # the tests pass on the clean code before and after, and every planted bug is caught, missed or timed out.
        count = re.findall(r"(\d+)/(\d+)\D+(\d+)", said)
        tried, total, caught = map(int, count[-1]) if count else (0, 0, 0)
        others = re.findall(r"(\S+__mutmut_\d+): (.+)", left)
        names = [name for name, how in others if how.strip() in ("survived", "no tests")]
        slow = [name for name, how in others if how.strip() == "timeout"]
        if not (done and listed and before[1] and after[1] and 0 < tried == total == caught + len(names) + len(slow)):
            sys.exit(f"FAIL planting bugs did not work, so this says nothing about the tests.\n{(before[2] + said + left + after[2])[-1500:]}")
        missed = []
        with ThreadPoolExecutor(8) as pool:
            for name, diff in pool.map(lambda n: (n, run("", *tool, "show", n, cwd=copy)[2]), names):
                old = [x[1:] for x in diff.splitlines() if x.startswith("-") and not x.startswith("---")]
                new = [x[1:] for x in diff.splitlines() if x.startswith("+") and not x.startswith("+++")]
                if not (len(old) == len(new) and all(map(same_words, old, new))):
                    missed.append((name.split("__mutmut")[0].replace(".x_", "."), " ".join(map(str.strip, old)), " ".join(map(str.strip, new))))
        print(f"\nPlanted {total} bugs. The tests caught {caught}, and {len(slow)} made them too slow to finish.",
              f"{len(names) - len(missed)} only changed the words of a message. {len(missed)} to look at, because no test noticed them:")
        for where, old in dict.fromkeys((m[0], m[1]) for m in missed):
            print(f"\n{where}\n  was: {old}", *(f"\n  bug: {m[2]}" for m in missed if m[:2] == (where, old)), sep="")


def tests_in(body):
    return [n.name for n in body if isinstance(n, ast.FunctionDef) and n.name.startswith("test")]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    folder = Path(sys.argv[1]).expanduser().resolve()
    files = sorted(folder.glob("*.py"))
    tests = [f for f in files if f.name.startswith("test_")]
    code = [f for f in files if f not in tests]
    if not code or not tests:
        sys.exit(f"{folder} needs Python files, and tests in files named test_something.py.")
    for file in tests:  # unittest would skip these without a word
        body = ast.parse(file.read_text()).body
        classes = [n for n in body if isinstance(n, ast.ClassDef)]
        shared = {base.id for n in classes for base in n.bases if isinstance(base, ast.Name)}
        loose = tests_in(body) + [n.name for n in classes if not n.bases and n.name not in shared and tests_in(n.body)]
        if loose:
            sys.exit(f"FAIL {file.name}: {', '.join(loose)} would never run. Use a class made from unittest.TestCase.")
    checks = [
        ("mistakes", "uvx", "ruff@0.17.8", "check", "--isolated", "--no-cache", "--select", LINT, "--ignore", SKIP, "--output-format", "concise", str(folder)),
        ("types", "uvx", "pyright@1.1.414", *map(str, code)),
        ("tests", sys.executable, "-B", "-m", "unittest"),
        ("passwords and keys", "gitleaks", "dir", str(folder), "--no-banner", "--redact"),
    ]
    with ThreadPoolExecutor() as pool:
        results = list(pool.map(lambda c: run(*c, cwd=folder), checks))
    for name, good, said in results:
        print(f"{'ok  ' if good else 'FAIL'} {name}")
        if not good:
            print(said[-3000:])
    if "--bugs" in sys.argv:
        named = sys.argv[sys.argv.index("--bugs") + 1:]
        if not named or not set(named) <= {f.name for f in code}:
            sys.exit(f"Name one or more of these after --bugs: {', '.join(f.name for f in code)}")
        plant(code, tests, [f for f in code if f.name in named])
    sys.exit(not all(good for _, good, _ in results))


if __name__ == "__main__":
    main()
