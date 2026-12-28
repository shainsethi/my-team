import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [folder = '.', base = 'HEAD'] = process.argv.slice(2);
const project = resolve(folder);

const stop = (why) => {
  console.error(why);
  process.exit(1);
};
const run = (command, args) => spawnSync(command, args, { cwd: project, encoding: 'utf8', maxBuffer: 50_000_000 });

if (run('git', ['config', '--local', 'my-team.gemini']).stdout?.trim() !== 'yes')
  stop(`The code of ${project} would go to Google. Ask the user first, and never do it with work or client code. After a yes: git -C ${project} config my-team.gemini yes`);

const diff = run('git', ['diff', '-W', base, '--', '.', ':!*.lock', ':!package-lock.json', ':!*.svg']);
if (diff.status !== 0) stop(diff.stderr);
if (!diff.stdout.trim()) stop(`Nothing changed since ${base}. New files count only after "git add -N <file>".`);
if (diff.stdout.length > 100_000) stop('The change is too big for one look. Give an older or newer commit, or split it.');

const leaks = spawnSync('gitleaks', ['stdin', '--no-banner', '--redact'], { input: diff.stdout, encoding: 'utf8' });
if (leaks.status !== 0) stop(`Not sent. ${leaks.error ? 'gitleaks is missing.' : 'There may be a password or key in this change.'}`);

const brief = `Use no tools. Review this code change. It shows the whole functions around it.
List only what goes wrong for a user or their data: the file and function, the exact input, the wrong result. No style, no plan, no greeting. "No problems found" is a good answer.

${diff.stdout}`;
const answer = spawnSync('agy', ['--mode', 'plan', '--print-timeout', '170s', '-p', brief], { cwd: mkdtempSync(join(tmpdir(), 'gemini-')), encoding: 'utf8', timeout: 180_000 });
if (answer.status !== 0 || !answer.stdout.trim()) stop(`Gemini gave no answer, so nothing was checked. ${answer.stderr ?? ''}`);
console.log(`${answer.stdout.trim()}\n\nThese are doubts, not bugs. Make each one happen before you fix or report it.`);
