"""Checks the checker, on a tiny project with one hidden bug: python3 -m unittest (from this folder)"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import python

CODE = """def price(count):
    if count > 10:
        return count * 2
    return count * 3
"""
TEST = """import unittest
import shop


class Shop(unittest.TestCase):
    def test_price(self):
        self.assertEqual(shop.price(20), 40)
        self.assertEqual(shop.price(1), 3)
"""


class Checker(unittest.TestCase):
    def check(self, code, test, *more):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "shop.py").write_text(code)
            Path(folder, "test_shop.py").write_text(test)
            done = subprocess.run([sys.executable, Path(__file__).with_name("python.py"), folder, *more], capture_output=True, text=True, check=False)
            return done.returncode, done.stdout + done.stderr

    def test_good_code_passes_and_the_untested_edge_is_listed(self):
        code, said = self.check(CODE, TEST, "--bugs", "shop.py")
        self.assertEqual(code, 0, said)
        self.assertIn("bug: if count >= 10:", said)  # nobody tests exactly ten
        self.assertNotIn("bug: return count / 2", said)  # this one is tested

    def test_each_kind_of_mistake_fails(self):
        for kind, code, test in (
            ("mistakes", "import os\n" + CODE, TEST),
            ("types", CODE + "\n\nprice(1).nothing()\n", TEST),
            ("tests", CODE, TEST.replace("40", "41")),
        ):
            with self.subTest(kind):
                result, said = self.check(code, test)
                self.assertEqual(result, 1)
                self.assertIn(f"FAIL {kind}", said)

    def test_broken_tests_never_look_like_every_bug_was_caught(self):
        result, said = self.check(CODE, TEST.replace("40", "41"), "--bugs", "shop.py")
        self.assertEqual(result, 1)
        self.assertIn("says nothing about the tests", said)

    def test_tests_that_would_never_run_are_refused(self):
        for name, more in (("test_loose", "def test_loose():\n    assert False\n"), ("TestShop", "class TestShop:\n    def test_price(self):\n        assert False\n")):
            with self.subTest(name):
                result, said = self.check(CODE, f"{TEST}\n\n{more}")
                self.assertEqual(result, 1)
                self.assertIn(name, said)

    def test_shared_tests_that_another_class_uses_are_fine(self):
        shared = TEST.replace("class Shop(unittest.TestCase):", "class Prices:") + "\n\nclass Shop(Prices, unittest.TestCase):\n    pass\n"
        self.assertNotIn("never", self.check(CODE, shared)[1])

    def test_a_bug_that_crashes_python_is_not_counted_as_caught(self):
        crash = "import os\n\n\ndef price(count):\n    if count == 100:\n        os.kill(os.getpid(), 11)\n    return count * 2 if count > 10 else count * 3\n"
        result, said = self.check(crash, TEST, "--bugs", "shop.py")
        self.assertEqual(result, 1, said)
        self.assertIn("says nothing about the tests", said)

    def test_only_the_words_of_messages_are_left_out(self):
        for old, new, same in (
            ('print("not found")', 'print("XXnot foundXX")', True),
            ('raise ValueError(f"no {x} here")', 'raise ValueError(f"XXno {x} hereXX")', True),
            ('raise ValueError(f"no {x} here")', 'raise ValueError(f"no {y} here")', False),
            ('if city == "New York":', 'if city == "XXNew YorkXX":', False),
            ('"stop": stop, "goal": goal}', '"XXstopXX": stop, "goal": goal}', False),
            ('"stop": stop, "goal": goal}', '"STOP": stop, "goal": goal}', False),
        ):
            with self.subTest(new):
                self.assertEqual(python.same_words(old, new), same)


if __name__ == "__main__":
    unittest.main()
