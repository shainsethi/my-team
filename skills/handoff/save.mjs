import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const LABELS = ['Goal', 'Done', 'Half done', 'Decided', "Failed, don't retry", 'Next', 'Left', 'Needs my yes', 'Talk to me'];
const MOST_WORDS = 600;
const SECRETS = {
  'an email address': /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  'a key or token': /\b(sk|pk|rk)[-_][\w-]{16,}|\bgh[a-z]_\w{20,}|\bgithub_pat_\w{20,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[\w-]{30,}|\bxox[a-z]-[\w-]{10,}|\beyJ[\w-]{10,}\.[\w-]{10,}|PRIVATE KEY-----/,
  'a password in a link': /\w+:\/\/[^\s/:@]+:[^\s/@]+@/,
};

const stop = (...problems) => {
  console.error(`Not saved.\n${problems.map((problem) => `- ${problem}`).join('\n')}`);
  process.exit(1);
};

const [from, place] = process.argv.slice(2);
if (!from || !place) stop('Use: node save.mjs "your name" "/path/to/project" < note');
if (!statSync(place, { throwIfNoEntry: false })?.isDirectory()) stop(`${place} is not a folder.`);

const git = (...args) => spawnSync('git', ['-C', place, ...args], { encoding: 'utf8' }).stdout?.trim() ?? '';
const folder = git('rev-parse', '--show-toplevel') || resolve(place);
const note = readFileSync(0, 'utf8').trim();
const says = (label) => note.split('\n').some((line) => line.startsWith(`${label}:`) && line.slice(label.length + 1).trim());

const changed = git('status', '--short').split('\n').filter(Boolean);
const files = changed.slice(0, 15).join(', ') + (changed.length > 15 ? ` and ${changed.length - 15} more` : '');
const facts = git('rev-parse', '--git-dir')
  ? `branch ${git('branch', '--show-current') || 'none'}, last commit ${git('log', '-1', '--format=%h "%s"') || 'none'}. Changed, not committed: ${files || 'nothing'}`
  : 'this folder does not use git';
const text = `Continue this work, moved from ${from} at ${new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}.
Folder: ${folder}
Git: ${facts}
${note}
Start: read CLAUDE.md or AGENTS.md if there is one, run git status, say the goal, then do the one step under Next. Show me the result and stop: the steps under Left wait for my go. Ask before that only if the files and this note disagree.
`;

const neverFile = join(import.meta.dirname, '../../other-skills/never-hand-off.txt');
const never = existsSync(neverFile) ? readFileSync(neverFile, 'utf8').split('\n').map((word) => word.trim().toLowerCase()).filter(Boolean) : [];
const words = note.split(/\s+/).length;
const problems = [
  ...LABELS.filter((label) => !says(label)).map((label) => `"${label}:" is missing or empty. Nothing to say: write "none".`),
  ...Object.entries(SECRETS).filter(([, pattern]) => pattern.test(text)).map(([what]) => `It holds ${what}. Take it out.`),
  ...(never.some((word) => text.toLowerCase().includes(word)) ? ['It names something the user never shares with another AI. If this project is that thing, stop and tell the user.'] : []),
  ...(words > MOST_WORDS ? [`It has ${words} words. The most is ${MOST_WORDS}.`] : []),
];
if (problems.length) stop(...problems);

const notes = join(process.env.XDG_STATE_HOME || join(homedir(), '.local/state'), 'handoff');
const file = join(notes, `${folder.slice(1).replaceAll('/', '-') || 'root'}.md`);
mkdirSync(notes, { recursive: true, mode: 0o700 });
writeFileSync(`${file}.new`, text, { mode: 0o600 });
renameSync(`${file}.new`, file);

const quote = (path) => `'${path.replaceAll("'", `'\\''`)}'`;
console.log(`Saved: ${file}

To carry on in Codex, paste this in a terminal:
cd ${quote(folder)} && codex "$(cat ${quote(file)})"

For another AI, use this in place of codex: claude, agy -i, or kiro-cli chat`);
