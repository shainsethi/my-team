// Copies other people's skills into borrowed/, or into stack/ if they are for one tool, at the versions written in borrowed/sources.json.
// "node kit/borrow.mjs newest" moves them to the authors' newest version. Read "git add -N borrowed stack && git diff borrowed stack" before you commit it: an AI will follow that text.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const borrowed = join(import.meta.dirname, '../borrowed');
const list = join(borrowed, 'sources.json');
const sources = JSON.parse(readFileSync(list, 'utf8'));
const newest = process.argv[2] === 'newest';
const legal = (folder) => readdirSync(folder).filter((file) => /^(licen[cs]e|notice)/i.test(file));
const copies = mkdtempSync(join(tmpdir(), 'borrow-'));
process.on('exit', () => rmSync(copies, { recursive: true, force: true }));

for (const source of sources) {
  if (source.changed) {
    console.log(`${source.repo}: left alone, because ours is changed. ${source.changed}`);
    continue;
  }
  const copy = mkdtempSync(join(copies, 'repo-'));
  const git = (...args) => {
    const done = spawnSync('git', ['-C', copy, ...args], { encoding: 'utf8' });
    if (done.status !== 0) throw new Error(`${source.repo}: ${done.stderr}`);
    return done.stdout.trim();
  };
  git('init', '-q');
  git('remote', 'add', 'origin', `https://github.com/${source.repo}.git`);
  git('sparse-checkout', 'set', '--no-cone', '/LICEN*', '/NOTICE*', ...[...source.skills.map((skill) => skill.path), source.agents].filter(Boolean).map((path) => `/${path}/`));
  git('fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', newest ? 'HEAD' : source.commit);
  git('checkout', '-q', 'FETCH_HEAD');
  const wrong = source.skills.find(({ name, path }) => !/^[a-z0-9-]+$/.test(name) || !existsSync(join(copy, path, 'SKILL.md')));
  if (wrong) {
    console.error(`${source.repo}: left alone. There is no ${wrong.path}/SKILL.md, or "${wrong.name}" is not a plain name. Correct it in borrowed/sources.json.`);
    process.exitCode = 1;
    continue;
  }
  source.commit = git('rev-parse', 'HEAD');

  for (const { name, path, stack } of source.skills) {
    const place = join(borrowed, stack ? '../stack' : '.', name);
    rmSync(place, { recursive: true, force: true });
    cpSync(join(copy, path), place, { recursive: true });
    if (!legal(place).length) for (const file of legal(copy)) cpSync(join(copy, file), join(place, file));
    if (!legal(place).length)
      writeFileSync(join(place, 'LICENSE-NOTE.md'), `The author gives this out under ${source.licence}. That is written in the skill's header or in the README of https://github.com/${source.repo}, which had no licence file at commit ${source.commit}.\n`);
  }
  if (source.agents) cpSync(join(copy, source.agents), join(borrowed, source.skills[0].name, 'agents'), { recursive: true });
  writeFileSync(list, `${JSON.stringify(sources, null, 2)}\n`);
  console.log(`${source.repo}: ${source.skills.map((skill) => skill.name).join(', ')}`);
}
