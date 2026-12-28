// Adds these checks to an Expo app, or updates them: node add.mjs ~/path/to/app
// "always" files belong to this kit and are replaced each time. "once" files belong to the app and are never overwritten.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const kit = import.meta.dirname;
const app = resolve(process.argv[2] ?? '');
const packageFile = join(app, 'package.json');
const stop = (why) => {
  console.error(why);
  process.exit(1);
};
const run = (command, ...args) => execFileSync(command, args, { cwd: app, stdio: 'inherit' });

if (!process.argv[2]) stop('Which app? Example: node add.mjs ~/path/to/app');
if (!existsSync(packageFile)) stop(`${app} has no package.json.`);
if (!existsSync(join(app, 'src/app'))) stop('The pages must be in src/app, where Expo puts them in a new app.');
if (!existsSync(join(app, '.git'))) stop('Run "git init" in the app first.');
if (execFileSync('git', ['status', '--porcelain'], { cwd: app, encoding: 'utf8' })) {
  stop('Commit your work first, so you can see (and undo) what this changes.');
}

cpSync(join(kit, 'always'), app, { recursive: true });
cpSync(join(kit, 'once'), app, { recursive: true, force: false });

const parts = JSON.parse(readFileSync(join(kit, 'package-parts.json'), 'utf8'));
const own = JSON.parse(readFileSync(packageFile, 'utf8'));
Object.assign((own.scripts ??= {}), parts.scripts);
Object.assign((own.devDependencies ??= {}), parts.devDependencies);
writeFileSync(packageFile, `${JSON.stringify(own, null, 2)}\n`);

// The app's own type check leaves the tests out, because they run on a computer and not on a phone.
const typesFile = join(app, 'tsconfig.json');
const types = JSON.parse(readFileSync(typesFile, 'utf8'));
types.exclude = [...new Set([...(types.exclude ?? ['node_modules']), 'tests', 'playwright.config.ts', 'dist'])];
writeFileSync(typesFile, `${JSON.stringify(types, null, 2)}\n`);

const ignoreFile = join(app, '.gitignore');
const ignored = existsSync(ignoreFile) ? readFileSync(ignoreFile, 'utf8') : '';
const missing = ['/test-results/', '/playwright-report/', '/.stryker-tmp/'].filter((line) => !ignored.includes(line));
if (missing.length) writeFileSync(ignoreFile, `${ignored.trimEnd()}\n\n# test results\n${missing.join('\n')}\n`);

run('npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund');
run('npx', 'expo', 'customize', 'tsconfig.json'); // writes expo-env.d.ts, which Expo otherwise makes at the first start
run('git', 'config', 'core.hooksPath', '.githooks');
run('npx', 'biome', 'check', '--write', '--reporter=summary', 'package.json', 'tsconfig.json', 'tests', 'playwright.config.ts');
console.log('\nAdded. Now run "npm run check" and "npm run e2e" in the app, and fix what they find.');
