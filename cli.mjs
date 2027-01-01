#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const defaultRepo = 'https://github.com/shainsethi/my-team.git';
const args = process.argv.slice(2);
let command = 'setup';
let dir = join(homedir(), 'my-team');
let repo = defaultRepo;
let personal = '';

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === 'undo') command = 'undo';
  else if (arg === '--dir' || arg === '--repo' || arg === '--personal') {
    const value = args[++i];
    if (!value || value.startsWith('-')) {
      console.error(`Missing value for ${arg}`);
      process.exit(1);
    }
    if (arg === '--dir') dir = resolve(value);
    else if (arg === '--repo') repo = value;
    else personal = value;
  } else if (arg === '-h' || arg === '--help') {
    console.log('Usage: npx @shainsethi/my-team [undo] [--dir ~/my-team] [--personal <git-url>]');
    process.exit(0);
  } else {
    console.error(`Unknown option: ${arg}`);
    process.exit(1);
  }
}

const run = (bin, binArgs) => {
  const done = spawnSync(bin, binArgs, { stdio: 'inherit' });
  if (done.error) {
    console.error(done.error.message);
    process.exit(1);
  }
  if (done.status !== 0) process.exit(done.status ?? 1);
};

if (command === 'undo') {
  const setupFile = existsSync(join(dir, 'setup.mjs')) ? join(dir, 'setup.mjs') : join(homedir(), '.my-team/setup.mjs');
  if (!existsSync(setupFile)) {
    console.error(`Could not find setup.mjs in ${dir} or ~/.my-team.`);
    process.exit(1);
  }
  run(process.execPath, [realpathSync(setupFile), 'undo']);
  process.exit(0);
}

if (!existsSync(dir)) {
  run('git', ['clone', repo, dir]);
} else if (!existsSync(join(dir, 'setup.mjs'))) {
  console.error(`${dir} already exists and does not look like my-team. Pick another folder with --dir.`);
  process.exit(1);
}

if (personal) {
  const personalDir = join(dir, 'other-skills');
  if (!existsSync(personalDir)) run('git', ['clone', personal, personalDir]);
  else if (!existsSync(join(personalDir, '.git'))) {
    console.error(`${personalDir} already holds something else, like your saved preferences. Move it away, then run this again.`);
    process.exit(1);
  }
}

run(process.execPath, [join(dir, 'setup.mjs')]);
console.log(`Read and adjust your rules in ${join(dir, 'AGENTS.md')}.`);
