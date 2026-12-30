import os
import tempfile
import unittest

from pr_words import problem

LONG = "word " * 81
SHORT = "word " * 50


class PrWords(unittest.TestCase):
    def test_stops_long_descriptions(self):
        for command in (f'gh pr create --body "{LONG}"', f'cd x && gh pr edit 4 --body="{LONG}"', f'gh pr create -b "$(cat <<\'E\'\nit\'s "{LONG}\nE\n)"'):
            self.assertIn("limit is 80", problem(command, "."))

    def test_reads_the_file(self):
        with tempfile.TemporaryDirectory() as folder:
            for name, text in (("long.md", LONG), ("short.md", SHORT)):
                with open(os.path.join(folder, name), "w") as file:
                    file.write(text)
            self.assertIn("81 words", problem("gh pr create --body-file long.md", folder))
            self.assertIsNone(problem("gh pr create -F short.md", folder))
            self.assertIn("can't read", problem("gh pr create --body-file ../body-$r.md", folder))

    def test_leaves_the_rest_alone(self):
        for command in (f'gh pr create --body "{SHORT}"', "gh pr edit 4 --title x", "gh pr view 4", f'git commit -m "{LONG}"', f'PR_LONG_OK=1 gh pr create --body "{LONG}"'):
            self.assertIsNone(problem(command, "."))


if __name__ == "__main__":
    unittest.main()
