# Lessons about tests

Read when: you write a test, trust a test result, or build something that checks other things.

- **A slow, careful test missed what a real thumb finds.** Test double taps, all boxes at once, and the browser's bar hiding.
- **A new test failed only in Safari's engine.** The test tool had scrolled the page before measuring. Run `kit/safari.sh` before pushing.
- **See each new test fail once** before trusting it.
- **A checker said "no bugs missed" because the disk was full.** Every test failed, and that looked like success. A checker must first prove it works on clean code.
- **Test the setup with random choices first.** 128 trading rules lost, and later it turned out that even random picks lost 10% a year in that setup, so no rule had a chance.
- **The live bot and the tested bot played by different rules.** Run both on the same made-up data and compare the final number. Put real life into that data: without share splits in it, it missed that a split share could never be sold.
- **The setup said every AI reads these rules, and one account had none.** Its test looked for our own account names, so it could only say yes. Test a copy in another folder, as a person who has nothing of ours.
- **Said "it works" twice after testing only the way I had pictured it.** The user found the next problem within a minute each time. Before saying it works, list every way a person can reach the thing, try each one on their own setup, and name the ones you didn't try.
