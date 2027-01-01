// node --test. Tries setup.mjs and the scripts in kit/ in an empty pretend home folder.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { list, onTheMap, pictures } from './map.mjs';
import { askPreferences, hasPreferences } from './preferences.mjs';

const team = import.meta.dirname;
const newHome = () => realpathSync(mkdtempSync(join(tmpdir(), 'my-team-')));
// GIT_DIR (git sets it for its hooks) and CLAUDE_CONFIG_DIR would make a test change the real folder or the real account.
const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(GIT|CLAUDE)_/.test(name)));
const run = (HOME, ...command) => spawnSync(command[0], command.slice(1), { env: { ...clean, HOME }, encoding: 'utf8' });
// What someone else gets: only the files git gives them.
function download(home, place = 'code/any-name') {
  const copy = join(home, place);
  for (const file of run(home, 'git', '-C', team, 'ls-files', '--cached', '--others', '--exclude-standard').stdout.trim().split('\n'))
    if (existsSync(join(team, file))) cpSync(join(team, file), join(copy, file), { recursive: true, verbatimSymlinks: true });
  run(home, 'git', 'init', '-q', copy);
  return copy;
}
const copyOfOurs = download(newHome()); // setup changes the git settings of the folder it is in, so never run it in the real one
const writeIn = (folder, files) => {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(folder, name, '..'), { recursive: true });
    writeFileSync(join(folder, name), text, { mode: name.startsWith('bin/') ? 0o755 : 0o644 });
  }
};
function commit(home, folder) {
  for (const command of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=a', '-c', 'user.email=a@example.com', '-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'saved']]) run(home, 'git', '-C', folder, ...command);
}
const setup = (home, folder = copyOfOurs, ...more) => run(home, 'node', join(folder, 'setup.mjs'), ...more);
const goodNote = ['Goal', 'Done', 'Half done', 'Decided', "Failed, don't retry", 'Next', 'Left', 'Needs my yes', 'Talk to me'].map((label) => `${label}: x`).join('\n');
const handOff = (home, project, note, copy = copyOfOurs) => spawnSync('node', [join(copy, 'skills/handoff/save.mjs'), 'Codex', project], { env: { ...clean, HOME: home, XDG_STATE_HOME: '' }, input: note, encoding: 'utf8' });
const textIn = (folder) => readdirSync(folder, { recursive: true, withFileTypes: true }).filter((file) => file.isFile() && /\.(md|mjs|py|sh|json)$/.test(file.name)).map((file) => ({ path: relative(folder, join(file.parentPath, file.name)), text: readFileSync(join(file.parentPath, file.name), 'utf8') }));

test('links everything, and a second run changes nothing', () => {
  const home = newHome();
  assert.equal(setup(home).status, 0);
  assert.equal(realpathSync(join(home, '.claude/CLAUDE.md')), join(copyOfOurs, 'AGENTS.md'));
  assert.equal(realpathSync(join(home, '.agents/skills/how')), join(copyOfOurs, 'skills/how'));
  assert.equal(readdirSync(join(home, '.gemini/config/agents')).length, readdirSync(join(team, 'agents')).length);
  assert.equal(setup(home).stdout, 'These now read my-team: ~/.claude, Gemini.\n');
});

test('works on a computer that is not ours, from any folder', () => {
  const home = newHome();
  const copy = download(home);
  const done = setup(home, copy);
  assert.equal(done.status, 0, done.stderr);
  assert.equal(realpathSync(join(home, '.claude/CLAUDE.md')), join(copy, 'AGENTS.md'));
  assert.deepEqual(readdirSync(join(home, '.claude/agents')).sort(), [...readdirSync(join(team, 'agents')), ...readdirSync(join(team, 'borrowed/impeccable/agents'))].sort());
  assert.deepEqual(readdirSync(home).filter((name) => name.startsWith('.claude')), ['.claude']);
  assert.equal(run(home, 'git', '-C', copy, 'config', 'core.hooksPath').stdout, '.githooks\n');

  assert.ok(!existsSync(join(copy, 'other-skills')), 'git gives away other-skills');
  for (const { path, text } of textIn(copy).filter(({ path }) => !/^(borrowed\/|\.git\/|setup\.test)/.test(path))) {
    assert.doesNotMatch(text, /~\/Notes|Workspace\/personal|\/home\/[a-z]/, `${path} has a path that is only right on one computer`);
    for (const [, named] of text.matchAll(/~\/\.my-team\/([\w./-]*\w)/g)) assert.ok(named.startsWith('other-skills') || existsSync(join(home, '.my-team', named)), `${path} names ${named}, which is missing`);
  }

  for (const file of Object.keys(pictures)) writeFileSync(join(copy, file), 'old');
  writeFileSync(join(copy, 'README.md'), readFileSync(join(copy, 'README.md'), 'utf8').replace('| Plan |', '| Old |'));
  run(home, 'node', join(home, '.my-team/map.mjs'));
  for (const [file, picture] of Object.entries(pictures)) assert.equal(readFileSync(join(copy, file), 'utf8'), picture, 'map.mjs did nothing when started through ~/.my-team');
  assert.ok(readFileSync(join(copy, 'README.md'), 'utf8').includes(list), 'map.mjs did not write the list in the README');
});

test('someone else has every skill our rules name, and every skill those lead to', () => {
  const home = newHome();
  const copy = download(home);
  setup(home, copy);
  const have = [...readdirSync(join(home, '.claude/skills')), ...readdirSync(join(copy, 'stack')), ...readdirSync(join(copy, 'agents')).map((name) => name.replace('.md', ''))];
  const otherThings = ['code-review', 'claude-api', 'skill-doctor', 'fast-check', 'file:line'];
  const files = textIn(copy).filter(({ path }) => /^(AGENTS|other-work|(steps|lessons|agents|skills|kit)\/[^/]*(\/SKILL)?)(\.md)?$/.test(path));
  assert.ok(files.length > 30);
  for (const { path, text } of files)
    for (const [, name] of text.matchAll(/`\/?([a-z0-9]+(?:[-:][a-z0-9]+)+)`/g)) assert.ok(have.includes(name.replace(/^superpowers:/, '')) || otherThings.includes(name), `${path} names ${name}, and someone else doesn't have it. Borrow it with kit/borrow.mjs`);
  for (const { path, text } of textIn(join(copy, 'borrowed')).filter(({ path }) => path.endsWith('SKILL.md')))
    for (const [, name] of text.matchAll(/superpowers:([a-z-]+[a-z])/g)) assert.ok(have.includes(name), `borrowed/${path} leads to ${name}, which is missing`);
  const agents = [...readdirSync(join(home, '.claude/agents')).map((name) => name.replace('.md', '')), 'general-purpose'];
  for (const { path, text } of textIn(join(copy, 'borrowed')))
    for (const [, name] of text.matchAll(/(?:spawn|delegate)[^.]{0,110}?`([a-z]+(?:-[a-z]+)+)`/gi)) assert.ok(agents.includes(name) || have.includes(name), `borrowed/${path} starts the agent ${name}, which is missing`);
  for (const { name, kind } of onTheMap) if (kind === 'borrowed') assert.ok(have.includes(name) || otherThings.includes(name), `${name} is on the map, and someone else doesn't have it`);
});

test('every borrowed skill says where it is from and has its licence', () => {
  const sources = JSON.parse(readFileSync(join(team, 'borrowed/sources.json'), 'utf8'));
  const listed = sources.flatMap((source) => source.skills.map((skill) => ({ ...source, ...skill })));
  for (const [folder, inStack] of [['borrowed', false], ['stack', true]])
    assert.deepEqual(readdirSync(join(team, folder)).filter((name) => !name.includes('.')).sort(), listed.filter(({ stack = false }) => stack === inStack).map((skill) => skill.name).sort());
  for (const { name, repo, commit, licence, stack } of listed) {
    const place = join(team, stack ? 'stack' : 'borrowed', name);
    assert.match(commit, /^[0-9a-f]{40}$/, name);
    assert.match(readFileSync(join(place, 'SKILL.md'), 'utf8'), new RegExp(`^name: ${name}$`, 'm'));
    assert.ok(readdirSync(place).some((file) => /^licen[cs]e/i.test(file)), `${place} has no licence file`);
    assert.ok(readFileSync(join(team, 'README.md'), 'utf8').includes(`https://github.com/${repo}`), `README.md doesn't thank ${repo} (${licence})`);
  }
});

test('a skill they already have is not added a second time', () => {
  const home = newHome();
  mkdirSync(join(home, '.claude/skills/humanizer'), { recursive: true });
  writeFileSync(join(home, '.claude/settings.json'), '{"enabledPlugins":{"superpowers@some-shop":true,"impeccable@some-shop":false}}');
  assert.equal(setup(home).status, 0);
  assert.ok(!lstatSync(join(home, '.claude/skills/humanizer')).isSymbolicLink());
  assert.ok(!existsSync(join(home, '.claude/skills/brainstorming')), 'they have the add-on superpowers');
  assert.ok(existsSync(join(home, '.claude/skills/impeccable')), 'their add-on impeccable is off');
  assert.ok(existsSync(join(home, '.agents/skills/brainstorming')), 'Gemini has no Claude add-ons');

  writeFileSync(join(home, '.claude/settings.json'), '{"enabledPlugins":{"impeccable@some-shop":true}}');
  setup(home);
  assert.ok(!existsSync(join(home, '.claude/skills/impeccable')), 'their add-on impeccable is on now');
  assert.ok(!existsSync(join(home, '.claude/agents/impeccable-documenter.md')), 'the add-on brings its own agents');
  assert.ok(existsSync(join(home, '.claude/skills/brainstorming')), 'their add-on superpowers is gone now');

  writeFileSync(join(home, '.claude/settings.json'), '{oops');
  assert.match(setup(home).stderr, /settings\.json is broken/);
});

test('their own skills work too, and git leaves them out', () => {
  const home = newHome();
  const copy = download(home);
  mkdirSync(join(copy, 'other-skills/mine'), { recursive: true });
  writeFileSync(join(copy, 'other-skills/mine/SKILL.md'), '');
  writeFileSync(join(copy, 'other-skills/about-me.md'), '');
  assert.equal(setup(home, copy).status, 0);
  assert.equal(realpathSync(join(home, '.claude/skills/mine')), join(copy, 'other-skills/mine'));
  assert.ok(!existsSync(join(home, '.claude/skills/about-me.md')));
  assert.equal(run(home, 'git', '-C', copy, 'status', '--porcelain', 'other-skills').stdout, '');
});

test('a private word never gets into a commit, also when it is only gone from the disk', () => {
  const home = newHome();
  const copy = download(home);
  const bin = join(home, 'bin');
  mkdirSync(bin);
  for (const name of ['gitleaks', 'node']) writeFileSync(join(bin, name), '#!/bin/sh\n', { mode: 0o755 });
  const git = (...args) => spawnSync('git', ['-C', copy, '-c', 'user.name=a', '-c', 'user.email=a@example.com', '-c', 'core.hooksPath=.githooks', ...args], { env: { ...clean, HOME: home, PATH: `${bin}:${process.env.PATH}` }, encoding: 'utf8' });
  mkdirSync(join(copy, 'other-skills'));
  const word = ['zebra', 'fish'].join(''); // written out, this file would have the word in it too
  writeFileSync(join(copy, 'other-skills/private-words.txt'), `${word}\n`);
  git('add', '-A');
  assert.equal(git('commit', '-qm', 'clean').status, 0);
  const file = join(copy, 'tools/uitest/uitest');
  const before = readFileSync(file, 'utf8');
  writeFileSync(file, `${before}# for the ${word.toUpperCase()} client\n`);
  git('add', '-A');
  writeFileSync(file, before);
  const { status, stdout, stderr } = git('commit', '-qm', 'oops');
  assert.notEqual(status, 0, 'the word is in the commit');
  assert.match(stdout + stderr, /tools\/uitest\/uitest/, 'it must say where the word is');
});

test('every Claude account gets the rules, and a folder that is not an account is left alone', () => {
  const home = newHome();
  for (const folder of ['.claude-work', '.claude-something']) mkdirSync(join(home, folder));
  writeFileSync(join(home, '.claude-work/.claude.json'), '{}');
  assert.match(setup(home).stdout, /~\/\.claude, ~\/\.claude-work, Gemini/);
  assert.equal(realpathSync(join(home, '.claude-work/CLAUDE.md')), join(copyOfOurs, 'AGENTS.md'));
  assert.deepEqual(readdirSync(join(home, '.claude-something')), []);
});

test('Codex and Kiro get the rules and skills when they are installed, and undo takes them out', () => {
  const home = newHome();
  for (const folder of ['.codex', '.kiro']) mkdirSync(join(home, folder));
  assert.match(setup(home).stdout, /~\/\.claude, Gemini, Codex, Kiro\./);
  const rules = ['.codex/AGENTS.md', '.kiro/steering/AGENTS.md'].map((place) => join(home, place));
  assert.equal(realpathSync(join(home, '.kiro/skills/handoff')), join(copyOfOurs, 'skills/handoff'));
  for (const place of rules) assert.equal(realpathSync(place), join(copyOfOurs, 'AGENTS.md'));
  assert.equal(setup(home, copyOfOurs, 'undo').status, 0);
  for (const place of [...rules, join(home, '.kiro/skills/handoff')]) assert.ok(!existsSync(place));
});

test('a handoff note is saved with the git facts, for its owner only', () => {
  const home = newHome();
  const project = join(home, "it's mine");
  writeIn(project, { 'a.txt': '1' });
  commit(home, project);
  writeIn(project, { 'b.txt': '2' });
  const { status, stdout, stderr } = handOff(home, project, goodNote);
  assert.equal(status, 0, stderr);
  const file = stdout.match(/^Saved: (.+)$/m)[1];
  const saved = readFileSync(file, 'utf8');
  assert.match(saved, /^Continue this work, moved from Codex at .+\nFolder: .+it's mine\nGit: branch \w+, last commit \w+ "saved"\. Changed, not committed: \?\? b\.txt\nGoal: /);
  assert.match(saved, /do the one step under Next\. Show me the result and stop/, 'without it, Kiro went on and did every step that was left');
  assert.equal(statSync(file).mode & 0o777, 0o600);
  writeIn(home, { 'bin/codex': '#!/bin/sh\npwd; printf %s "$1"' });
  const shown = spawnSync('sh', ['-c', stdout.match(/^cd .+$/m)[0]], { env: { ...clean, HOME: home, PATH: `${home}/bin:${process.env.PATH}` }, encoding: 'utf8' });
  assert.equal(shown.stdout, `${project}\n${saved.trimEnd()}`, 'the command must open the project and give the whole note');
});

test('a handoff note with something missing or private is not saved', () => {
  const home = newHome();
  const copy = download(home);
  const secretWord = ['zebra', 'fish'].join('');
  writeIn(copy, { 'other-skills/never-hand-off.txt': `${secretWord}\n` });
  const project = join(home, 'project');
  const secretProject = join(home, secretWord);
  for (const folder of [project, secretProject]) mkdirSync(folder);
  const refused = (note, why, place = project) => {
    const { status, stderr } = handOff(home, place, note, copy);
    assert.equal(status, 1, `saved: ${why}`);
    assert.match(stderr, why);
  };
  refused('', /"Goal:" is missing/);
  refused(goodNote.replace('Decided: x', 'Decided:'), /"Decided:" is missing or empty/);
  refused(goodNote.replace('Done: x', 'Done: ask someone@example.com'), /email address/);
  refused(goodNote.replace('Done: x', `Done: ${['ghp', 'a'.repeat(36)].join('_')}`), /key or token/);
  refused(goodNote.replace('Done: x', 'Done: postgres://me:secret@host/db'), /password in a link/);
  refused(goodNote.replace('Done: x', `Done: like ${secretWord.toUpperCase()}`), /never shares/);
  refused(goodNote, /never shares/, secretProject);
  refused(goodNote.replace('Done: x', `Done: ${'word '.repeat(700)}`), /most is 600/);
  refused(goodNote, /not a folder/, join(home, 'gone'));
  assert.ok(!existsSync(join(home, '.local/state/handoff')), 'nothing may be left behind');
});

test('never replaces their own rules, and the line it suggests makes both work', () => {
  const home = newHome();
  const rules = join(home, '.claude/CLAUDE.md');
  mkdirSync(join(home, '.claude'));
  writeFileSync(rules, 'mine');
  const { status, stderr } = setup(home);
  assert.equal(status, 1);
  assert.equal(readFileSync(rules, 'utf8'), 'mine');
  const [line, path] = stderr.match(/@~\/(\S+)/);
  assert.equal(realpathSync(join(home, path)), join(copyOfOurs, 'AGENTS.md'));
  writeFileSync(rules, `mine\n${line}\n`);
  assert.equal(setup(home).status, 0);
  assert.equal(readFileSync(rules, 'utf8'), `mine\n${line}\n`);
  assert.ok(setup(home, copyOfOurs, 'undo').stderr.includes(line), 'undo must say which line is left in their file');
});

test('stops before it connects anything when ~/.my-team is something else', () => {
  const home = newHome();
  mkdirSync(join(home, '.my-team'));
  assert.match(setup(home).stderr, /~\/\.my-team already holds something else/);
  assert.deepEqual(readdirSync(home), ['.my-team']);
});

test('finds an account that Claude was told to keep somewhere else', () => {
  const home = newHome();
  const { stdout } = spawnSync('node', [join(copyOfOurs, 'setup.mjs')], { env: { ...clean, HOME: home, CLAUDE_CONFIG_DIR: join(home, 'work/claude') }, encoding: 'utf8' });
  assert.match(stdout, /~\/\.claude, ~\/work\/claude, Gemini/);
  assert.equal(realpathSync(join(home, 'work/claude/CLAUDE.md')), join(copyOfOurs, 'AGENTS.md'));
});

test('leaves their own git hooks in place', () => {
  const home = newHome();
  const copy = download(home);
  const hooks = (...value) => run(home, 'git', '-C', copy, 'config', 'core.hooksPath', ...value).stdout.trim();
  hooks('theirs');
  setup(home, copy);
  assert.equal(hooks(), 'theirs');
  setup(home, copy, 'undo');
  assert.equal(hooks(), 'theirs');
});

test('undo takes out what setup put in, and nothing else', () => {
  const home = newHome();
  const copy = download(home);
  mkdirSync(join(home, '.claude/skills/their-skill'), { recursive: true });
  mkdirSync(join(home, '.claude-old'));
  writeFileSync(join(home, '.claude-old/.claude.json'), '{}');
  symlinkSync(join(copy, 'agents'), join(home, '.claude-old/agents'));
  mkdirSync(join(home, '.gemini/config/agents'), { recursive: true });
  writeFileSync(join(home, '.gemini/config/agents/theirs.md'), 'theirs');
  const before = readdirSync(copy, { recursive: true }).length;
  assert.equal(setup(home, copy).status, 0);
  assert.equal(readdirSync(copy, { recursive: true }).length, before, 'setup put files into the team itself');
  assert.ok(existsSync(join(home, '.claude-old/agents/developer.md')));

  assert.equal(setup(home, copy, 'undo').status, 0);
  const left = readdirSync(home, { recursive: true }).filter((path) => !path.startsWith('code'));
  assert.deepEqual(left.filter((path) => /\.my-team|CLAUDE|AGENTS|correct|developer|impeccable/.test(path)), []);
  assert.deepEqual(readdirSync(join(home, '.claude-old/agents')), []);
  assert.ok(existsSync(join(home, '.claude/skills/their-skill')));
  assert.equal(readFileSync(join(home, '.gemini/config/agents/theirs.md'), 'utf8'), 'theirs');
  assert.equal(readdirSync(copy, { recursive: true }).length, before, 'undo deleted files of the team itself');
});

test('after an update or a move of the folder, nothing old stays behind', () => {
  const home = newHome();
  const copy = download(home);
  const outside = () => readdirSync(home, { recursive: true }).filter((path) => !path.startsWith('code'));
  setup(home, copy);
  rmSync(join(copy, 'skills/how'), { recursive: true });
  rmSync(join(copy, 'agents/qa-tester.md'));
  setup(home, copy);
  assert.deepEqual(outside().filter((path) => /\/how$|qa-tester/.test(path) && !path.startsWith('.my-team/lessons/')), []);

  const moved = join(home, 'code/moved');
  renameSync(copy, moved);
  const done = setup(home, moved);
  assert.equal(done.status, 0, done.stderr);
  assert.equal(realpathSync(join(home, '.claude/skills/correct')), join(moved, 'skills/correct'));
  assert.equal(realpathSync(join(home, '.claude/CLAUDE.md')), join(moved, 'AGENTS.md'));

  const again = join(home, 'code/again');
  renameSync(moved, again);
  setup(home, again, 'undo');
  assert.deepEqual(outside().filter((path) => lstatSync(join(home, path)).isSymbolicLink() || path.endsWith('.md')), []);
});

test('repairs its own shortcut after a skill moved, and leaves a broken one that is not ours', () => {
  const home = newHome();
  mkdirSync(join(home, '.claude/skills'), { recursive: true });
  symlinkSync(join(copyOfOurs, 'old-place/how'), join(home, '.claude/skills/how'));
  assert.equal(setup(home).status, 0);
  assert.equal(realpathSync(join(home, '.claude/skills/how')), join(copyOfOurs, 'skills/how'));

  const other = newHome();
  mkdirSync(join(other, '.claude/skills'), { recursive: true });
  symlinkSync('/not/ours', join(other, '.claude/skills/how'));
  assert.equal(setup(other).status, 1);
  assert.equal(readlinkSync(join(other, '.claude/skills/how')), '/not/ours');
});

test('the pretend phone gets its one package the first time, and says how to get a browser', () => {
  const home = newHome();
  const copy = download(home);
  const bin = join(home, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'npm'), '#!/bin/sh\necho asked >> "$HOME/npm"\nmkdir -p node_modules/playwright-core && echo "export const chromium = {}" > node_modules/playwright-core/index.mjs && echo \'{"exports":"./index.mjs"}\' > node_modules/playwright-core/package.json\n', { mode: 0o755 });
  const phone = (...args) => spawnSync(join(copy, 'tools/uitest/uitest'), args, { env: { ...clean, HOME: home, TMPDIR: home, PATH: `${bin}:${process.env.PATH}` }, encoding: 'utf8' });
  assert.match(phone().stdout, /uitest <tester> <command>/);
  assert.match(phone('anna', 'open', 'http://localhost:1').stdout, /No test browser found. Run: npx playwright install chromium/);
  assert.equal(readFileSync(join(home, 'npm'), 'utf8'), 'asked\n');
});

test('keeps what they changed in a Gemini agent, and still updates and takes out its own', () => {
  const home = newHome();
  const copy = download(home);
  const at = (name) => join(home, '.gemini/config/agents', name);
  mkdirSync(at(''), { recursive: true });
  writeFileSync(at('developer.md'), '');
  symlinkSync(join(home, 'their-notes'), at('ui-designer.md'));
  assert.match(setup(home, copy).stderr, /developer\.md/);
  assert.equal(readFileSync(at('developer.md'), 'utf8'), '');
  assert.ok(!existsSync(join(home, 'their-notes')), 'it wrote through their link');
  unlinkSync(at('ui-designer.md'));

  writeFileSync(at('tech-lead.md'), `${readFileSync(at('tech-lead.md'), 'utf8')}my own rule\n`);
  writeFileSync(join(copy, 'agents/qa-tester.md'), `${readFileSync(join(copy, 'agents/qa-tester.md'), 'utf8')}a new team rule\n`);
  assert.match(setup(home, copy).stderr, /tech-lead\.md/);
  assert.match(readFileSync(at('tech-lead.md'), 'utf8'), /my own rule/);
  assert.match(readFileSync(at('qa-tester.md'), 'utf8'), /a new team rule/);

  assert.match(setup(home, copy, 'undo').stderr, /tech-lead\.md/);
  assert.deepEqual(readdirSync(at('')).sort(), ['developer.md', 'tech-lead.md']);
  assert.notEqual(run(home, 'git', '-C', copy, 'config', 'core.hooksPath').stdout, '.githooks\n', 'undo left the commit check on');
});

test('the pretend phone never cleans up in the temp folder that everyone shares', () => {
  const home = newHome();
  const copy = download(home);
  writeIn(copy, { 'tools/uitest/node_modules/playwright-core/index.mjs': 'export const chromium = {}', 'tools/uitest/node_modules/playwright-core/package.json': '{"exports":"./index.mjs"}' });
  writeIn(home, { 'work/anna/note': '' });
  symlinkSync(join(home, 'work'), join(home, `uitest-${process.getuid()}`));
  spawnSync(join(copy, 'tools/uitest/uitest'), ['anna', 'stop'], { env: { ...clean, HOME: home, TMPDIR: home } });
  assert.ok(existsSync(join(home, 'work/anna/note')));
});

test('Gemini only gets the code of a project that said yes itself', () => {
  const home = newHome();
  const project = join(home, 'project');
  writeIn(project, { 'a.txt': 'a' });
  commit(home, project);
  const send = () => run(home, 'node', join(copyOfOurs, 'kit/gemini.mjs'), project).stderr;
  run(home, 'git', 'config', '--global', 'my-team.gemini', 'yes');
  assert.match(send(), /would go to Google/);
  run(home, 'git', '-C', project, 'config', 'my-team.gemini', 'yes');
  assert.match(send(), /Nothing changed/);
});

test('a borrowed skill stays when its author moved it, and nothing outside borrowed/ is touched', () => {
  const home = newHome();
  const copy = download(home);
  const author = join(home, 'author');
  writeIn(author, { 'skills/new-place/SKILL.md': 'newer', LICENSE: 'free' });
  commit(home, author);
  run(home, 'git', 'config', '--global', `url.file://${author}.insteadOf`, 'https://github.com/a/b.git');
  const borrow = (skill) => {
    writeIn(copy, { 'borrowed/sources.json': JSON.stringify([{ repo: 'a/b', commit: 'old', licence: 'MIT', skills: [skill] }]) });
    return run(home, 'node', join(copy, 'kit/borrow.mjs'), 'newest');
  };
  const skill = join(copy, 'borrowed/humanizer/SKILL.md');
  const before = readFileSync(skill, 'utf8');
  const moved = borrow({ name: 'humanizer', path: 'skills/old-place' });
  assert.equal(moved.status, 1);
  assert.match(moved.stderr, /a\/b.*skills\/old-place/);
  assert.equal(readFileSync(skill, 'utf8'), before);
  assert.equal(JSON.parse(readFileSync(join(copy, 'borrowed/sources.json'), 'utf8'))[0].commit, 'old');
  assert.equal(borrow({ name: '../skills', path: 'skills/new-place' }).status, 1);
  assert.ok(existsSync(join(copy, 'skills/how/SKILL.md')));
  assert.equal(borrow({ name: 'humanizer', path: 'skills/new-place' }).status, 0);
  assert.equal(readFileSync(skill, 'utf8'), 'newer');
  assert.equal(borrow({ name: 'one-tool', path: 'skills/new-place', stack: true }).status, 0);
  assert.ok(existsSync(join(copy, 'stack/one-tool/SKILL.md')) && !existsSync(join(copy, 'borrowed/one-tool')));
});

test('the Expo kit changes nothing when it can not finish, and says which commands it replaced', () => {
  const home = newHome();
  const app = join(home, 'app');
  writeIn(home, { 'bin/npm': '#!/bin/sh\n', 'bin/npx': '#!/bin/sh\n' });
  const add = (files) => {
    writeIn(app, files);
    commit(home, app);
    return spawnSync('node', [join(copyOfOurs, 'kit/add.mjs'), app], { env: { ...clean, HOME: home, PATH: `${join(home, 'bin')}:${process.env.PATH}` }, encoding: 'utf8' });
  };
  const changed = () => run(home, 'git', '-C', app, 'status', '--porcelain').stdout;
  const hidden = add({ 'src/app/index.tsx': '', 'package.json': '{"scripts":{"test":"jest"}}', 'tsconfig.json': '{ "compilerOptions": {}, }', 'playwright.config.ts': 'mine', '.gitignore': '/playwright.config.ts\n' });
  assert.match(hidden.stderr, /playwright\.config\.ts/);
  assert.equal(readFileSync(join(app, 'playwright.config.ts'), 'utf8'), 'mine');
  assert.match(add({ '.gitignore': '' }).stderr, /tsconfig\.json/);
  assert.equal(changed(), '');
  const done = add({ 'tsconfig.json': '{}' });
  assert.equal(done.status, 0, done.stderr);
  assert.match(done.stdout, /"test".*jest/);
  assert.match(changed(), /package\.json/);
});

test('an agent that may not edit in Claude may not edit in Gemini', () => {
  const home = newHome();
  setup(home);
  const tools = readFileSync(join(home, '.gemini/config/agents/code-reviewer.md'), 'utf8').match(/^tools: (.*)$/m)[1];
  assert.deepEqual(JSON.parse(tools), ['read_file', 'run_command']);
});

const filesIn = (folder) => readdirSync(join(team, folder), { withFileTypes: true }).filter((file) => file.isFile()).map(({ name }) => ({ name, text: readFileSync(join(team, folder, name), 'utf8') }));

test('every step file is short, listed, and every step says how to check it', () => {
  const rules = readFileSync(join(team, 'AGENTS.md'), 'utf8');
  const steps = filesIn('steps');
  for (const { name, text } of steps) {
    const words = text.split(/\s+/).length;
    assert.ok(words < 250, `steps/${name} has ${words} words, keep it under 250`);
    assert.match(text, /^Use when: /m, `steps/${name} doesn't say when to use it`);
    assert.ok(`${rules}${steps.filter((step) => step.name !== name).map((step) => step.text)}`.includes(`\`steps/${name}\``), `nothing leads to steps/${name}`);
    for (const step of text.match(/^\d+\. .*$/gm)) assert.ok(/\*Check: .+\*$/.test(step) || step.includes(`"Before you say it's done"`), `no check in steps/${name}: ${step}`);
  }
});

test('everything is in the list, and the README and the pictures are the newest ones', () => {
  const names = onTheMap.map((item) => item.name);
  for (const folder of ['steps', 'skills', 'agents'])
    for (const name of readdirSync(join(team, folder))) assert.ok(names.includes(name.replace('.md', '')), `${folder}/${name} is not on the map. Add it to map.mjs`);
  for (const [file, picture] of Object.entries(pictures)) assert.equal(readFileSync(join(team, file), 'utf8'), picture, `${file} is old. Run: node map.mjs`);
  assert.ok(readFileSync(join(team, 'README.md'), 'utf8').includes(list), 'the list in README.md is old. Run: node map.mjs');
});

test('an agent can choose lessons from one line per file, and no file grows too long', () => {
  for (const { name, text } of filesIn('lessons')) {
    assert.equal(text.match(/^Read when: .{10,120}$/gm)?.length, 1, `lessons/${name} needs one short "Read when:" line`);
    const lessons = text.match(/^(- \*\*|\| (?!What went wrong|\||Built|Movement|Ready|Drawings|Design)[A-Z])/gm) ?? [];
    assert.ok(lessons.length <= 20, `lessons/${name} has ${lessons.length} lessons. Turn one into a check, join two, or split the file`);
  }
});

test('the rule file stays short, and every folder, file and own skill it names is there', () => {
  const rules = readFileSync(join(team, 'AGENTS.md'), 'utf8');
  const other = readFileSync(join(team, 'other-work.md'), 'utf8');
  assert.ok(rules.split(/\s+/).length < 1000, `AGENTS.md has ${rules.split(/\s+/).length} words, keep it under 1000`);
  const everything = [rules, other, ...['steps', 'lessons', 'agents'].flatMap(filesIn).map((file) => file.text)].join('\n');
  for (const [, path] of everything.matchAll(/`((?:steps|lessons|kit|skills|borrowed|agents)\/[^`<>]*|other-work\.md)`/g)) assert.ok(existsSync(join(team, path)), `${path} is named but missing`);
  for (const [, path] of readFileSync(join(team, 'README.md'), 'utf8').matchAll(/\]\((?!http|#)([^)]+)\)/g)) assert.ok(existsSync(join(team, path)), `README.md links to ${path}, which is missing`);
  for (const skill of readdirSync(join(team, 'skills'))) assert.ok(rules.includes(`\`${skill}\``), `${skill} is not in AGENTS.md`);
  for (const agent of readdirSync(join(team, 'agents'))) assert.ok(other.includes(`\`${agent.replace('.md', '')}\``), `${agent} is not in other-work.md`);
});

test('every skill list in agents/ is short, dated and true', () => {
  const placeOf = (skill) => ['skills', 'borrowed', 'stack'].find((folder) => existsSync(join(team, folder, skill, 'SKILL.md')));
  for (const { name, text } of filesIn('agents').filter(({ name }) => name !== 'beginner-tester.md')) {
    const list = text.split('## Your skills\n')[1]?.split('\n## ')[0];
    assert.ok(list, `agents/${name} has no "Your skills"`);
    const rows = list.split('\n').filter((line) => line.startsWith('| `'));
    assert.ok(rows.length <= 10, `agents/${name} lists ${rows.length} skills, 10 at most`);
    if (rows.length) assert.match(list, /^Last looked at: \d{4}-\d\d-\d\d\./m, `agents/${name} doesn't say when its list was last looked at`);
    const skills = rows.map((row) => row.match(/^\| `([^`]+)`/)[1]);
    assert.equal(new Set(skills).size, skills.length, `agents/${name} lists a skill twice`);
    for (const [at, skill] of skills.entries()) {
      const place = placeOf(skill);
      if (!place && rows[at].includes('in Claude Code')) continue;
      assert.ok(place, `agents/${name} lists ${skill}, which is missing`);
      assert.ok(place !== 'stack' || rows[at].includes('`~/.my-team/stack/`'), `agents/${name} doesn't say that ${skill} is in stack/`);
      const words = readFileSync(join(team, place, skill, 'SKILL.md'), 'utf8').trim().split(/\s+/).length;
      assert.equal(rows[at].includes('` (long) |'), words > 2000, `agents/${name}: ${skill} has ${words} words, and only over 2,000 gets "(long)"`);
    }
    for (const [, skill] of list.matchAll(/`([a-z]+(?:-[a-z]+)+)`/g)) assert.ok(placeOf(skill) || skills.includes(skill), `agents/${name} names ${skill}, which is missing`);
  }
});

test('a skill for one tool stays off until a project needs it, and the list in stack/ says when', () => {
  const home = newHome();
  mkdirSync(join(home, '.kiro'));
  assert.equal(setup(home).status, 0);
  const rows = readFileSync(join(team, 'stack/README.md'), 'utf8').split('**Our rules win')[0].split('\n').filter((line) => /^\| .*\d{4}-\d\d-\d\d \|$/.test(line));
  const skills = readdirSync(join(team, 'stack')).filter((name) => name !== 'README.md');
  for (const name of skills) {
    assert.ok(rows.some((row) => row.includes(`\`${name}\``)), `stack/README.md has no row with a date for ${name}`);
    for (const place of ['.claude', '.agents', '.gemini/config', '.kiro']) {
      assert.ok(existsSync(join(home, place, 'skills/how')), `${place} got no skills at all, so this proves nothing`);
      assert.ok(!existsSync(join(home, place, 'skills', name)), `${name} is on in every project in ${place}`);
    }
  }
});

test('every agent that reads lessons has its own short list of mistakes', () => {
  const agents = filesIn('agents').filter(({ name }) => name !== 'beginner-tester.md');
  assert.deepEqual(filesIn('lessons/agents').map(({ name }) => name), agents.map(({ name }) => name));
  for (const { name, text } of agents) assert.ok(text.includes(`~/.my-team/lessons/agents/${name}`), `agents/${name} never reads its own mistakes`);
  for (const { name, text } of filesIn('lessons/agents')) assert.ok(text.trim().split('\n').filter(Boolean).length <= 12, `lessons/agents/${name} has more than 10 lines. Turn one into a check or a rule in agents/${name}, and take it out`);
});

test('cli clones the team, optional personal skills, re-runs safely, and undoes links', () => {
  const home = newHome();
  const origin = download(home, 'remote/team');
  commit(home, origin);
  const personal = join(home, 'remote/personal');
  writeIn(personal, { 'mine/SKILL.md': 'name: mine\n' });
  commit(home, personal);

  const pkg = JSON.parse(readFileSync(join(team, 'package.json'), 'utf8'));
  assert.ok(!pkg.files.some((entry) => entry.includes('other-skills') || entry.includes('borrowed')));
  assert.ok((statSync(join(team, pkg.bin['my-team'])).mode & 0o111) !== 0, 'cli.mjs must be executable');

  const dir = join(home, 'custom-team');
  const cli = (...args) => run(home, 'node', join(team, 'cli.mjs'), ...args);
  const first = cli('--repo', `file://${origin}`, '--dir', dir, '--personal', `file://${personal}`);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(realpathSync(join(home, '.claude/CLAUDE.md')), join(dir, 'AGENTS.md'));
  assert.equal(realpathSync(join(home, '.claude/skills/mine')), join(dir, 'other-skills/mine'));

  writeFileSync(join(dir, 'AGENTS.md'), `${readFileSync(join(dir, 'AGENTS.md'), 'utf8')}\nkeep me\n`);
  assert.equal(cli('--repo', `file://${origin}`, '--dir', dir).status, 0);
  assert.match(readFileSync(join(dir, 'AGENTS.md'), 'utf8'), /keep me/);

  const taken = join(home, 'taken');
  writeIn(taken, { 'note.txt': 'mine' });
  assert.equal(cli('--repo', `file://${origin}`, '--dir', taken).status, 1);
  assert.equal(readFileSync(join(taken, 'note.txt'), 'utf8'), 'mine');

  assert.equal(cli('undo').status, 0);
  assert.ok(!existsSync(join(home, '.my-team')));
  assert.ok(!existsSync(join(home, '.claude/CLAUDE.md')));
});

async function answer(file, typed) {
  const input = new PassThrough();
  const output = new PassThrough();
  input.end(typed);
  await askPreferences(file, input, output);
  return output.read().toString();
}

test('a new person picks how things are explained, and the picks are saved once', async () => {
  const file = join(newHome(), 'other-skills/about-me.md');
  const shown = await answer(file, 'a\nx\n B \n\nb\n');
  assert.match(shown, /Question 4 of 4/);
  assert.match(shown, /Type A or B or C, or press Enter to skip\./);
  const saved = readFileSync(file, 'utf8');
  assert.match(saved, /^- \*\*A plan:\*\* short numbered steps of what we build\.$/m);
  assert.match(saved, /^- \*\*How something works:\*\* in words first/m);
  assert.doesNotMatch(saved, /A choice/);
  assert.match(saved, /^- \*\*A new screen:\*\* a real picture/m);
});

test('skipping everything still counts as answered, and stopping halfway saves nothing', async () => {
  const skipped = join(newHome(), 'about-me.md');
  await answer(skipped, '\n\n\n\n');
  assert.ok(hasPreferences(skipped));
  const stopped = join(newHome(), 'about-me.md');
  assert.match(await answer(stopped, 'a\nb\n'), /nothing was saved/);
  assert.ok(!existsSync(stopped));
});

test('answering again changes only those lines, and keeps what they wrote themselves', async () => {
  const file = join(newHome(), 'about-me.md');
  writeFileSync(file, '# About me\n\n- I am Maria.\n\n## How to explain things to me\n\n- **A plan:** my own old line.\n- **Foggy for me:** databases.\n\n## Other\n\n- Stays.\n');
  await answer(file, 'b\n\n\n\n');
  assert.equal(readFileSync(file, 'utf8'), '# About me\n\n- I am Maria.\n\n## How to explain things to me\n\n- **A plan:** short numbered steps of what I can see after each one.\n- **Foggy for me:** databases.\n\n## Other\n\n- Stays.\n');
});

test('without a terminal nobody is asked, and a private repo never lands on top of saved preferences', () => {
  const home = newHome();
  const dir = download(home);
  assert.equal(setup(home, dir).status, 0);
  assert.ok(!existsSync(join(dir, 'other-skills')));
  assert.equal(setup(home, dir, 'ask').status, 1);
  writeIn(dir, { 'other-skills/about-me.md': 'mine' });
  const again = run(home, 'node', join(team, 'cli.mjs'), '--dir', dir, '--personal', 'file:///nowhere');
  assert.equal(again.status, 1);
  assert.match(again.stderr, /already holds something else/);
  assert.equal(readFileSync(join(dir, 'other-skills/about-me.md'), 'utf8'), 'mine');
});
