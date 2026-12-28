import re
import sys
from pathlib import Path

VERDICTS = {"same", "adopted", "ours differs", "not needed"}
NEEDS_BOTH_QUOTES = {"same", "adopted"}


def plain(text: str) -> str:
    return re.sub(r"[\s*`]+", " ", text.replace("\\|", "|")).strip().lower()


def rows_in(ledger: str) -> list[list[str]]:
    lines = [line for line in ledger.splitlines() if line.startswith("| ") and ".md |" in line]
    return [[cell.strip() for cell in re.split(r"(?<!\\)\|", line)[1:-1]] for line in lines]


def quote_problem(quote: str, file: Path, whose: str) -> str:
    if len(plain(quote).split()) < 3:
        return f"no {whose} line quoted"
    if not file.is_file():
        return f"{whose} file is missing: {file}"
    return "" if plain(quote) in plain(file.read_text()) else f"{whose} line is not in {file.name}"


def row_problems(row: list[str], pack: Path, ours: Path) -> list[str]:
    if len(row) != 6:
        return ["needs 6 cells: their file, their line, our file, our line, verdict, reason"]
    their_file, their_line, our_file, our_line, verdict, reason = row
    found = [quote_problem(their_line, pack / their_file, "their")]
    if verdict not in VERDICTS:
        found.append(f"verdict must be one of: {', '.join(sorted(VERDICTS))}")
    if verdict in NEEDS_BOTH_QUOTES:
        found.append(quote_problem(our_line, ours / Path(our_file).expanduser(), "our"))
    if len(reason.split()) < 3:
        found.append("say in the reason what their line forbids or asks, and whether ours does too")
    return [problem for problem in found if problem]


def problems_in(pack: Path, ledger: str, ours: Path) -> list[str]:
    rows = rows_in(ledger)
    judged = {row[0] for row in rows}
    rule_files = [f for f in pack.rglob("*.md") if f.name == "SKILL.md" or f.parent.name in {"agents", "playbooks"}]
    never_read = sorted(str(f.relative_to(pack)) for f in rule_files if str(f.relative_to(pack)) not in judged)
    return [f"{row[0]}: {problem}" for row in rows for problem in row_problems(row, pack, ours)] + [
        f"{name}: not judged at all" for name in never_read
    ]


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Usage: covered.py <folder of the outside pack> <our review note.md>")
    problems = problems_in(Path(sys.argv[1]), Path(sys.argv[2]).expanduser().read_text(), Path(__file__).parents[1])
    print("\n".join(problems) or "Every file is judged, and every quote is real.")
    sys.exit(bool(problems))
