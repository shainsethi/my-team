import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const messages = {
  comment:
    'new comment. Fix the code it explains or excuses, or use a clearer name. Only a trap the code cannot show may stay, with its https:// link. The reason for a change goes in the commit message',
  cast: 'a cast hides a wrong value from the type check. Use satisfies, a typed list, or check the value first',
  parse: 'saved or outside data can be anything. Put it in a const typed unknown, and check it before use',
  catch: 'an error disappears here. Return or show what went wrong',
  dash: 'an em dash in text people read. Use a comma, a full stop or brackets',
};
const allowedComment = /https:\/\/|@license|SPDX|^\/\/\/ *<|prettier-ignore|biome-ignore(-\w+)? (format|lint\/style)/;
const harmlessCast = /^(const|unknown|object)$/;

const isUncheckedParse = (node, file) =>
  ts.isCallExpression(node) &&
  node.expression.getText(file) === 'JSON.parse' &&
  !(ts.isVariableDeclaration(node.parent) && node.parent.type?.kind === ts.SyntaxKind.UnknownKeyword);

function mistakeIn(node, file) {
  if (ts.isAsExpression(node) && !harmlessCast.test(node.type.getText(file))) return 'cast';
  if (ts.isCatchClause(node) && !node.block.statements.length) return 'catch';
  return isUncheckedParse(node, file) && 'parse';
}

const isText = (node) => ts.isJsxText(node) || ts.isStringLiteral(node) || ts.isTemplateLiteralToken(node);

function commentsBeside(token, text) {
  if (ts.isJsxText(token)) return [];
  const closes = [ts.SyntaxKind.CloseBraceToken, ts.SyntaxKind.GreaterThanToken].includes(token.kind);
  const inScreenWords = closes && (ts.isJsxExpression(token.parent) || ts.isJsxOpeningLikeElement(token.parent));
  const after = inScreenWords ? [] : ts.getTrailingCommentRanges(text, token.end);
  return [...(ts.getLeadingCommentRanges(text, token.pos) ?? []), ...(after ?? [])];
}

function findIn(name, text) {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
  const found = new Map();
  const add = (kind, start, end) => {
    const line = (at) => file.getLineAndCharacterOfPosition(at).line + 1;
    found.set(`${kind}:${start}`, { kind, from: line(start), to: line(end) });
  };
  const visit = (node) => {
    const mistake = mistakeIn(node, file);
    if (mistake) add(mistake, node.getStart(file), node.end);
    const parts = node.getChildren(file);
    for (const part of parts) visit(part);
    if (parts.length) return;
    if (isText(node) && node.getText(file).includes('\u2014')) add('dash', node.getStart(file), node.end);
    for (const { pos, end } of commentsBeside(node, text)) {
      if (!allowedComment.test(text.slice(pos, end))) add('comment', pos, end);
    }
  };
  visit(file);
  return [...found.values()];
}

function newLines() {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
  const base = git('status', '--porcelain', '--', 'src') ? 'HEAD' : 'HEAD~1';
  const files = new Map();
  let name = '';
  for (const row of git('diff', '-U0', '--no-color', '--no-ext-diff', '--diff-filter=d', base, '--', 'src').split(
    '\n',
  )) {
    if (row.startsWith('+++ b/')) name = row.slice(6);
    const [, start, count = '1'] = row.match(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/) ?? [];
    if (start) files.set(name, [...(files.get(name) ?? []), [Number(start), Number(start) + Number(count) - 1]]);
  }
  for (const created of git('ls-files', '--others', '--exclude-standard', '--', 'src').split('\n')) {
    files.set(created, [[1, Number.POSITIVE_INFINITY]]);
  }
  return [...files].filter(([file]) => /\.tsx?$/.test(file));
}

test('the finder sees each mistake, and leaves good code alone', () => {
  const kinds = (text) => findIn('a.tsx', text).map(({ kind }) => kind);
  for (const [text, expected] of [
    ['// shortcut: safe for now\nrun();', ['comment']],
    ['run(); // twice', ['comment']],
    ['const b = <p>{/* why */}</p>;', ['comment']],
    ['// @ts-expect-error wrong types\nrun();', ['comment']],
    ['// biome-ignore lint/correctness/noUnusedVariables: later\nrun();', ['comment']],
    ['const a = b as User;', ['cast']],
    ['const a = b as unknown as User;', ['cast']],
    ['const a: User = JSON.parse(b);', ['parse']],
    ['try { run(); } catch {}', ['catch']],
    ['const a: unknown = JSON.parse(b);', []],
    ["const a = ['x'] as const;", []],
    ['const a = <p>{b}{/* why */}</p>;', ['comment']],
    ['const a = <p>{b}// on the screen</p>;', []],
    ["const a = 'http://x.y'; const b = <p>a // b /* c */</p>;", []],
    ['// Safari jumps here: https://bugs.webkit.org/1\nrun();', []],
    ['try { run(); } catch { return false; }', []],
    ['const a = <p>Saved \u2014 thanks</p>;', ['dash']],
    ['const a = `b \u2014 c`;', ['dash']],
    ['const a = /\u2014/;', []],
    ["const a = 'well-made, 3-5 days';", []],
  ]) {
    assert.deepEqual(kinds(text), expected, text);
  }
});

test('new lines bring in none of these mistakes', () => {
  const problems = newLines().flatMap(([name, lines]) =>
    findIn(name, readFileSync(name, 'utf8'))
      .filter(({ from, to }) => lines.some(([first, last]) => first <= to && last >= from))
      .map(({ kind, from }) => `${name}:${from} ${messages[kind]}.`),
  );
  assert.ok(!problems.length, `\n${problems.join('\n')}`);
});
