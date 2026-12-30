import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const step = (name, says) => ({ kind: 'step', name, says });
const skill = (name, says) => ({ kind: 'skill', name, says });
const borrowed = (name, says) => ({ kind: 'borrowed', name, says });
const rule = (name, says) => ({ kind: 'rule', name, says });
const agent = (name, says) => ({ kind: 'agent', name, says });

const sections = [
  ['Plan', [
    skill('in-your-own-words', 'say it back first'),
    skill('reframe', 'find the right words'),
    borrowed('brainstorming', 'no clear plan yet'),
    borrowed('to-tickets', 'I type it: cuts up a big plan'),
    borrowed('grill-me', 'questions my plan'),
    skill('how', 'teach me how and why'),
    borrowed('teach', 'I type it: a course over weeks'),
  ]],
  ['Design', [
    step('new-app', 'tools and first version'),
    rule('two shapes', 'sketch both, pick one'),
    skill('follow-along', 'the plan as a drawing'),
    borrowed('frontend-design', 'draw a new screen'),
    borrowed('impeccable', 'improve a screen'),
  ]],
  ['Build', [
    step('feature', 'add or change, test first'),
    step('fix-bug', 'find the real cause'),
    step('change-code', 'tidy, same result'),
    skill('follow-along', 'show me each piece'),
  ]],
  ['Test', [
    step('prove-it', 'use the app like a user'),
    skill('bug-hunt', 'find bugs before users'),
    skill('app-check', 'can users see others\u2019 data?'),
    borrowed('code-review', 'comes with Claude Code'),
    rule('gemini', 'another AI tries to break it'),
  ]],
  ['Release', [
    step('release', 'follow this list'),
    skill('bug-hunt', 'the full round'),
    agent('aso-seo-specialist', 'store text and keywords'),
    rule('the way back', 'how to undo it'),
    rule('my part', 'sign in, pay, forms, OK'),
    rule('look again', 'now and after 10 minutes'),
  ]],
  ['Maintain', [
    rule('lessons/', 'first time: one line'),
    skill('correct', 'second time: a check'),
    rule('kit/', 'checks that run alone'),
    borrowed('ponytail-audit', 'find slop in a whole app'),
    borrowed('ponytail-review', 'find slop in one change'),
  ]],
  ['Any time', [
    rule('AGENTS.md', 'picks the step file'),
    skill('follow-along', 'I am lost: smaller, with a drawing'),
    skill('reframe', 'I am lost: teach me the word'),
    rule('one job per chat', 'handover note, new chat'),
    skill('handoff', 'go on in another AI'),
    rule('Read when', 'open 1 or 2 lessons'),
    rule('smallest change', 'nothing extra'),
    rule('no comments', 'the code says it'),
    borrowed('humanizer', 'before any text for people'),
  ]],
  ['Agents, for a big job', [
    agent('product-manager', 'what to build first'),
    agent('tech-lead', 'how to build it'),
    agent('market-researcher', 'will people pay'),
    agent('ui-designer', 'draws the screens'),
    agent('developer', 'writes the code'),
    agent('qa-tester', 'tries to break it'),
    agent('code-reviewer', 'reads the code'),
    agent('ux-reviewer', 'judges the design'),
    agent('beginner-tester', 'acts like a new user'),
    agent('aso-seo-specialist', 'be found in stores'),
    agent('content-creator', 'posts and scripts'),
  ]],
];
export const onTheMap = sections.flatMap(([, items]) => items);

const team = import.meta.dirname;
const places = { step: (name) => `steps/${name}.md`, skill: (name) => `skills/${name}`, borrowed: (name) => `borrowed/${name}`, agent: (name) => `agents/${name}.md` };
function row([title, items]) {
  return items.map(({ kind, name, says }, i) => {
    const place = places[kind]?.(name);
    return `| ${i ? '' : title} | ${place && existsSync(join(team, place)) ? `[${name}](${place})` : name} | ${says} | ${kind} |`;
  }).join('\n');
}
export const list = `<details>
<summary>Every skill, step, agent and rule</summary>

| Stage | Name | What it does | Kind |
|---|---|---|---|
${sections.map(row).join('\n')}

Not set up yet: a tool that reports crashes from live apps.

</details>`;

const center = { x: 360, y: 425 };
const radius = 175;
const labels = [
  { name: 'Plan', x: 360, y: 215, anchor: 'middle' },
  { name: 'Design', says: 'sketch it', x: 552, y: 335, anchor: 'start' },
  { name: 'Build', says: 'piece by piece', x: 552, y: 515, anchor: 'start' },
  { name: 'Test', says: 'try to break it', x: 360, y: 655, anchor: 'middle' },
  { name: 'Release', says: 'put it live', x: 168, y: 515, anchor: 'end' },
  { name: 'Maintain', says: 'learn from it', x: 168, y: 335, anchor: 'end' },
];

function onCircle(degrees) {
  const angle = (degrees * Math.PI) / 180;
  return `${(center.x + radius * Math.sin(angle)).toFixed(1)} ${(center.y - radius * Math.cos(angle)).toFixed(1)}`;
}
const words = (x, y, text, size, color, weight = 400, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${text}</text>`;

function draw({ ink, soft, accent }) {
  const stroke = (color, width) => `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;
  const loop = labels.map(({ name, says, x, y, anchor }, i) => {
    const turn = i * (360 / labels.length);
    const arrow = i === labels.length - 1 ? accent : ink;
    const [dotX, dotY] = onCircle(turn).split(' ');
    return [
      `<circle cx="${dotX}" cy="${dotY}" r="10" fill="${i ? ink : accent}"/>`,
      `<path d="M${onCircle(turn + 9)}A${radius} ${radius} 0 0 1 ${onCircle(turn + 49)}" ${stroke(arrow, 5)}/>`,
      `<path d="M-11 -10L3 0L-11 10" transform="translate(${onCircle(turn + 49)}) rotate(${turn + 49})" ${stroke(arrow, 5)}/>`,
      words(x, y, name, 36, i ? ink : accent, 700, anchor),
      says ? words(x, y + 34, says, 25, soft, 400, anchor) : '',
    ].join('');
  });
  const start = words(center.x, 95, '“I want an app that…”', 28, accent, 600) + `<path d="M${center.x} 118v48m-10 -10l10 10l10 -10" ${stroke(accent, 4)}/>`;
  const middle = ['What I correct', 'makes the next', 'round better'].map((line, i) => words(center.x, center.y - 26 + i * 35, line, 26, ink));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 55 720 650" width="720" height="650" font-family="'Avenir Next', 'Segoe UI', 'Noto Sans', Helvetica, sans-serif" role="img" aria-label="${labels.map((label) => label.name).join(', ')}, and back to Plan">${[start, ...loop, ...middle].join('\n')}</svg>\n`;
}

export const pictures = {
  'map.svg': draw({ ink: '#1f2328', soft: '#59636e', accent: '#bc3a12' }),
  'map-dark.svg': draw({ ink: '#f0f6fc', soft: '#9198a1', accent: '#ff8a5c' }),
};

if (realpathSync(process.argv[1]) === import.meta.filename) {
  for (const [file, picture] of Object.entries(pictures)) writeFileSync(join(team, file), picture);
  const readme = join(team, 'README.md');
  writeFileSync(readme, readFileSync(readme, 'utf8').replace(/<details>\n<summary>Every skill[\s\S]*?<\/details>/, () => list));
}
