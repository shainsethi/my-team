---
name: reframe
description: "Use when the user describes something in rough words and wants the expert ones: teach me the right words, what is this called, what do experts call this, make my prompt better, translate my mumbo jumbo, or /reframe. Teaches the words that would change what gets built, then rewrites the request with them."
metadata:
  credits:
    source: pstack
    author: Lauren Tan
    url: "https://github.com/cursor/plugins/tree/main/pstack"
---

# Reframe

Turn the user's rough words into the exact ones, and teach them those words. Start from their own files, code and description. Build nothing unless they also asked for that.

If the words could name more than one problem, first list the two or three it could be, each with its term and the sign that tells it apart. Go on with the likeliest and say why.

Answer in this order, in under 500 words:

1. **The request, rewritten** with the right words, ready to paste. Keep its goal and taste, and add no features. A small request stays small.
2. **5 to 8 words**, the one that changes the result most first. For each: the user's words, the expert word, its meaning in one plain sentence, and a link to a real project or guide that uses it that way.
3. **One other field** that solved the same kind of problem: what carries over and where it stops fitting. Skip it if nothing useful comes back.
4. **What they didn't mention** but should care about. Three lines at most, and keep them out of the rewritten request unless they agree.

Open every link and confirm it uses the word that way. Drop any you can't confirm.
