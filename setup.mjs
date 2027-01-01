// Connects this folder to every AI on this computer: node setup.mjs. Takes it out again: node setup.mjs undo
// Run it again after adding an agent or a skill, or after changing an agent. It never replaces a real file.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { askPreferences, hasPreferences } from './preferences.mjs';

const team = import.meta.dirname;
const home = homedir();
const undo = process.argv[2] === 'undo';
const preferences = join(team, 'other-skills/about-me.md');
const canAsk = process.stdin.isTTY && process.stdout.isTTY;
if (process.argv[2] === 'ask') {
  if (canAsk) await askPreferences(preferences);
  else console.error('Run this in a terminal, so you can answer.');
  process.exit(canAsk ? 0 : 1);
}
const problems = [];
const stopOnProblems = () => {
  if (!problems.length) return;
  console.error(problems.join('\n'));
  process.exit(1);
};
const isThere = (path) => lstatSync(path, { throwIfNoEntry: false }) !== undefined; // also true for a broken link

// Makes "place" show the file or folder in this team.
function link(from, place, takeOut = undo) {
  const real = join(team, from);
  const at = join(home, place);
  const to = lstatSync(at, { throwIfNoEntry: false })?.isSymbolicLink() && readlinkSync(at);
  // This folder was moved: its old links are dead, but they still end the same way.
  const fromOldPlace = to && !existsSync(at) && (place === '.my-team' || to.endsWith(`/${from}`));
  if (fromOldPlace || (takeOut && to === real)) unlinkSync(at);
  if (takeOut || (existsSync(at) && realpathSync(at) === realpathSync(real))) return;
  if (isThere(at)) return problems.push(`~/${place} already holds something else. Look at it, move it away, then run this again.`);
  mkdirSync(dirname(at), { recursive: true });
  symlinkSync(real, at);
  console.log(`linked ~/${place}`);
}

// Gemini has other names for its tools, and a wrong name can make it hang. So it gets its own copy of each agent.
const MADE = '# Made by my-team/setup.mjs. Change the agent there, not here.';
// The code after it is made from the text, so it no longer fits once someone changed the file.
const stamp = (text) => `${MADE} ${createHash('sha256').update(text).digest('hex').slice(0, 12)}\n`;
const untouched = (file) => {
  const [line] = file.match(/^# Made by .*\n/m) ?? [];
  return line !== undefined && line === stamp(file.replace(line, ''));
};
const geminiTools = {
  Read: ['read_file'],
  Grep: ['run_command'],
  Glob: ['run_command'],
  Bash: ['run_command'],
  Edit: ['edit_file'],
  Write: ['write_file'],
  Skill: ['read_file'],
  WebSearch: ['search_web'],
  WebFetch: ['search_web'],
  'mcp__chrome-devtools': [],
};
function forGemini(file) {
  const place = `.gemini/config/agents/${file}`;
  const at = join(home, place);
  const [, head, body] = readFileSync(join(team, 'agents', file), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const field = (name) => head.match(new RegExp(`^${name}: (.*)$`, 'm'))[1];
  const names = field('tools').split(', ');
  const unknown = names.filter((name) => !geminiTools[name]);
  if (unknown.length) return problems.push(`agents/${file} uses ${unknown}. Add its Gemini name to setup.mjs.`);
  const tools = [...new Set(names.flatMap((name) => geminiTools[name]))];
  const plain = `---\nname: ${field('name')}\ndescription: ${JSON.stringify(field('description'))}\ntools: ${JSON.stringify(tools)}\n---\n${body}`;
  const text = plain.replace('---\n', `---\n${stamp(plain)}`);
  if (isThere(at)) {
    const old = existsSync(at) ? readFileSync(at, 'utf8') : '';
    if (!undo && old === text) return;
    if (!untouched(old)) {
      if (old.includes(MADE)) problems.push(`~/${place} was changed by hand, so it was left alone. Move your change to agents/${file} in this folder, delete that one, and run this again.`);
      else if (!undo) problems.push(`~/${place} was not made by this script, so it was left alone.`);
      return;
    }
    if (undo) unlinkSync(at);
  }
  if (undo) return;
  mkdirSync(dirname(at), { recursive: true });
  writeFileSync(at, text);
  console.log(`wrote ~/${place}`);
}

link('.', '.my-team');
stopOnProblems(); // the rules name files in ~/.my-team, so they are no use without it

// A lesson nobody reads teaches nothing. The beginner-tester is left out on purpose: it must know nothing about our work.
for (const file of readdirSync(join(team, 'agents')))
  if (file !== 'beginner-tester.md' && !readFileSync(join(team, 'agents', file), 'utf8').includes('my-team/lessons/'))
    problems.push(`agents/${file} never reads the lessons. Add the line about my-team/lessons/ that the other agents have.`);

const named = readdirSync(home).filter((name) => name.startsWith('.claude-') && existsSync(join(home, name, '.claude.json')));
const elsewhere = process.env.CLAUDE_CONFIG_DIR;
const accounts = [...new Set(['.claude', ...named, ...(elsewhere ? [relative(home, elsewhere)] : [])])];
const others = [
  { name: 'Codex', folder: '.codex', rules: '.codex/AGENTS.md' },
  { name: 'Kiro', folder: '.kiro', rules: '.kiro/steering/AGENTS.md' },
].filter(({ folder }) => existsSync(join(home, folder)));
// .agents is the folder most AIs share. Kiro 3.14 still starts its old engine, which only looks in .kiro.
const places = [...accounts, '.agents', '.gemini/config', ...others.filter(({ name }) => name === 'Kiro').map(({ folder }) => folder)];

// What this folder no longer has, for example after an update.
const filesAt = (place) => (existsSync(join(home, place)) ? readdirSync(join(home, place)).map((name) => join(home, place, name)) : []);
for (const at of [...places.map((place) => `${place}/skills`), ...accounts.map((account) => `${account}/agents`)].flatMap(filesAt))
  if (!existsSync(at) && readlinkSync(at).startsWith(`${team}/`)) unlinkSync(at);
for (const at of filesAt('.gemini/config/agents'))
  if (at.endsWith('.md') && !existsSync(join(team, 'agents', basename(at))) && untouched(readFileSync(at, 'utf8'))) unlinkSync(at);

const ourRules = '@~/.my-team/AGENTS.md';
for (const account of accounts) {
  const rules = join(home, account, 'CLAUDE.md');
  if (!existsSync(rules) || realpathSync(rules) === join(team, 'AGENTS.md')) link('AGENTS.md', `${account}/CLAUDE.md`);
  else if (readFileSync(rules, 'utf8').includes(ourRules) === undo)
    problems.push(undo ? `Take this line out of ~/${account}/CLAUDE.md: ${ourRules}` : `~/${account}/CLAUDE.md is your own file, so it was left alone. To use both, add this line to it: ${ourRules}`);
  link('agents', `${account}/agents`, true); // an older setup linked the whole folder, and then their own agents would land in this one
}
link('AGENTS.md', '.gemini/config/AGENTS.md');
for (const { rules } of others) link('AGENTS.md', rules);
for (const file of readdirSync(join(team, 'agents'))) {
  forGemini(file);
  for (const account of accounts) link(`agents/${file}`, `${account}/agents/${file}`);
}
for (const folder of ['skills', 'other-skills'].filter((name) => existsSync(join(team, name))))
  for (const skill of readdirSync(join(team, folder)).filter((name) => existsSync(join(team, folder, name, 'SKILL.md'))))
    for (const place of places) link(`${folder}/${skill}`, `${place}/skills/${skill}`);

// Other people's skills. Someone may have one already, by itself or as an add-on, and a second copy only takes up room.
function addOnsOf(place) {
  const file = join(home, place, 'settings.json');
  if (!existsSync(file)) return [];
  try {
    const { enabledPlugins = {} } = JSON.parse(readFileSync(file, 'utf8'));
    return Object.keys(enabledPlugins).filter((name) => enabledPlugins[name]).map((name) => name.split('@')[0]);
  } catch {
    problems.push(`~/${place}/settings.json is broken, so its add-ons could not be read. Fix it, then run this again.`);
    return [];
  }
}
const sources = JSON.parse(readFileSync(join(team, 'borrowed/sources.json'), 'utf8'));
for (const place of places) {
  const addOns = addOnsOf(place);
  for (const { addOn, skills, agents } of sources) {
    const borrow = (from, at) => {
      if (addOns.includes(addOn)) link(from, at, true);
      else if (undo || !existsSync(join(home, at))) link(from, at);
    };
    for (const { name } of skills.filter(({ stack }) => !stack)) borrow(`borrowed/${name}`, `${place}/skills/${name}`);
    const agentsIn = `borrowed/${skills[0].name}/agents`;
    if (agents && accounts.includes(place)) for (const file of readdirSync(join(team, agentsIn))) borrow(`${agentsIn}/${file}`, `${place}/agents/${file}`);
  }
}

if (existsSync(join(team, '.git'))) {
  const config = (...args) => spawnSync('git', ['-C', team, 'config', '--local', ...args], { encoding: 'utf8' }).stdout;
  if (undo) config('--unset', 'core.hooksPath', '^\\.githooks$');
  else if (!config('core.hooksPath')) config('core.hooksPath', '.githooks');
}

stopOnProblems();
console.log(`${undo ? 'Taken out of' : 'These now read my-team'}: ${[...accounts.map((name) => `~/${name}`), 'Gemini', ...others.map(({ name }) => name)].join(', ')}.`);
if (!undo && canAsk && !hasPreferences(preferences)) await askPreferences(preferences);
