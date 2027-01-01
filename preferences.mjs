import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createInterface } from 'node:readline/promises';

const heading = '## How to explain things to me';
const start = `${heading}
I picked these during setup. When I pick something else, change the line.

- **Always:** plain words, a real example, one small part at a time, and one question at a time.
`;

const questions = [
  {
    ask: 'How should I show you a plan?',
    name: 'A plan',
    options: [
      { show: ['What we build', '  1. Make the likes table', '  2. Make the API that saves a like', '  3. Add the heart button'], save: 'short numbered steps of what we build.' },
      { show: ['What you can see after each step', '  1. You tap the heart, and it turns red', '  2. You close the app and open it again, and it is still red'], save: 'short numbered steps of what I can see after each one.' },
    ],
  },
  {
    ask: 'How should I explain how something works, like saving a like?',
    name: 'How something works',
    options: [
      { show: ['A small table with real data, then the code', '  userId | photoId', '  7      | 5        <- you', '  9      | 5        <- your friend'], save: 'a small table with real data first, then the code.' },
      { show: ['In words, then the code', '  "Each like is one line: who liked it, and which photo."'], save: 'in words first, then the code.' },
      { show: ['The code first', '  likes.filter(row => row.photoId === 5)', '  "Keeps only the likes for photo 5."'], save: 'the code first, then one line on what it means.' },
    ],
  },
  {
    ask: 'How should I show you a choice?',
    name: 'A choice',
    options: [
      { show: ['My pick first, with the reason', '  "I would save each like on its own line, because then we know who liked it."'], save: 'your pick first, with the reason.' },
      { show: ['Side by side', '                     | own line | one number', '  Know who liked it  | yes      | no', '  Simple to build    | less     | more'], save: 'a small table with the options side by side, then your pick.' },
    ],
  },
  {
    ask: 'How should I show you a new screen before I build it?',
    name: 'A new screen',
    options: [
      { show: ['A quick sketch in the chat', '  +----------------+', '  |    [photo]     |', '  |  <3 2 likes    |', '  +----------------+'], save: 'a quick text sketch first.' },
      { show: ['A real picture in the browser', '  It shows the real look, but takes longer and uses more tokens.'], save: 'a real picture in the browser first.' },
    ],
  },
];

const letters = 'ABC';
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
export const hasPreferences = (file) => read(file).includes(heading);

function withPicks(text, picks) {
  const before = text.includes(heading) ? text : `${text.trimEnd()}\n\n${start}`.trimStart();
  const [top, rest] = before.split(heading);
  const next = rest.search(/\n## /);
  const section = next === -1 ? rest : rest.slice(0, next);
  const lines = section.trimEnd().split('\n');
  for (const { name, save } of picks) {
    const line = `- **${name}:** ${save}`;
    const at = lines.findIndex((old) => old.startsWith(`- **${name}:**`));
    if (at === -1) lines.push(line);
    else lines[at] = line;
  }
  return `${top}${heading}${lines.join('\n')}\n${next === -1 ? '' : rest.slice(next)}`;
}

export async function askPreferences(file, input = process.stdin, output = process.stdout) {
  const say = (text) => output.write(`${text}\n`);
  const terminal = createInterface({ input, output });
  const answers = terminal[Symbol.asyncIterator]();
  const picks = [];
  say(`\n${questions.length} quick questions, so the AI explains things your way. Press Enter to skip one.`);
  for (const [at, { ask, name, options }] of questions.entries()) {
    const choices = letters.slice(0, options.length).split('');
    say(`\nQuestion ${at + 1} of ${questions.length}: ${ask}\n`);
    for (const [index, { show }] of options.entries()) say(`  ${choices[index]}. ${show.join('\n     ')}\n`);
    for (;;) {
      terminal.setPrompt(`Your pick (${choices.join(' or ')}): `);
      terminal.prompt();
      const { value, done } = await answers.next();
      if (done) {
        say('\nStopped, and nothing was saved. To answer later: node ~/.my-team/setup.mjs ask');
        return;
      }
      const answer = value.trim().toUpperCase();
      const picked = options[choices.indexOf(answer)];
      if (picked) picks.push({ name, save: picked.save });
      if (picked || !answer) break;
      say(`Type ${choices.join(' or ')}, or press Enter to skip.`);
    }
  }
  terminal.close();
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, withPicks(read(file), picks));
  say(`\nSaved in ${file}. Only you have this file. To change your answers: node ~/.my-team/setup.mjs ask`);
}
