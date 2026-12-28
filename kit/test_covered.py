import tempfile
import unittest
from pathlib import Path

from covered import problems_in

THEIRS = "Delete every comment."
OURS = "A comment that repeats the code."


def row(their_line: str = THEIRS, our_line: str = OURS, verdict: str = "same", reason: str = "Both ban it all") -> str:
    return f"| no-comments/SKILL.md | {their_line} | REVIEW.md | {our_line} | {verdict} | {reason} |"


class Covered(unittest.TestCase):
    def setUp(self) -> None:
        room = tempfile.TemporaryDirectory()
        self.addCleanup(room.cleanup)
        self.pack, self.ours = Path(room.name, "pack"), Path(room.name, "ours")
        (self.pack / "no-comments").mkdir(parents=True)
        self.ours.mkdir()
        (self.pack / "no-comments/SKILL.md").write_text(f"# Rule\n{THEIRS}\n")
        (self.ours / "REVIEW.md").write_text(f"- {OURS}\n")

    def test_two_real_quotes_pass(self) -> None:
        self.assertEqual(problems_in(self.pack, row(), self.ours), [])

    def test_a_lazy_row_is_refused(self) -> None:
        for ledger, expected in [
            (row(our_line=""), "no our line quoted"),
            (row(our_line="We ban every comment."), "our line is not in"),
            (row(their_line="Be nice to people."), "their line is not in"),
            (row(verdict="covered"), "verdict must be"),
            (row(verdict="not needed", reason="Covered"), "say in the reason"),
            ("", "not judged at all"),
            ("| no-comments/SKILL.md | Removes comments | REVIEW.md | skip | Covered |", "needs 6"),
        ]:
            with self.subTest(expected):
                self.assertTrue(any(expected in found for found in problems_in(self.pack, ledger, self.ours)))

    def test_playbooks_and_agents_count_too(self) -> None:
        for folder in ("playbooks", "agents", "docs"):
            (self.pack / folder).mkdir()
            (self.pack / folder / "ship.md").write_text("Ship it.")
        found = problems_in(self.pack, row(), self.ours)
        self.assertEqual(found, ["agents/ship.md: not judged at all", "playbooks/ship.md: not judged at all"])
