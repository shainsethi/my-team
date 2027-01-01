import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const step = (name, says) => ({ kind: 'step', name, says });
const skill = (name, says) => ({ kind: 'skill', name, says });
const borrowed = (name, says) => ({ kind: 'borrowed', name, says });
const rule = (name, says) => ({ kind: 'rule', name, says });
const agent = (name, says) => ({ kind: 'agent', name, says });

const sections = [
  ['Plan', [
    skill('in-your-own-words', 'say the goal back first'),
    skill('reframe', 'find the exact technical words'),
    borrowed('brainstorming', 'shape an unclear idea'),
    borrowed('to-tickets', 'manual /to-tickets: split a big plan'),
    borrowed('grill-me', 'manual /grill-me: question the plan'),
    skill('how', 'explain how existing code works'),
    borrowed('teach', 'manual /teach: learn a topic over weeks'),
  ]],
  ['Design', [
    step('new-app', 'pick tools and first version'),
    rule('two shapes', 'sketch two layouts, pick one'),
    borrowed('frontend-design', 'make a quick, simple page'),
    borrowed('impeccable', 'design or improve a screen or website'),
  ]],
  ['Build', [
    step('feature', 'add or change behavior, test first'),
    step('fix-bug', 'find and fix the real cause'),
    step('change-code', 'clean up without changing behavior'),
    skill('follow-along', 'show each piece and avoid bloat'),
  ]],
  ['Test', [
    step('prove-it', 'use the app like a real user'),
    skill('bug-hunt', 'find bugs before release'),
    skill('app-check', 'check whether users can see others\u2019 data'),
    borrowed('code-review', 'built into Claude Code'),
    rule('gemini', 'ask Gemini for a second code review'),
  ]],
  ['Release', [
    step('release', 'follow the launch checklist'),
    rule('the way back', 'write how to undo the release'),
    rule('human-only steps', 'sign in, pay, forms and final OK'),
    rule('look again', 'check live app now and 10 min later'),
  ]],
  ['Maintain', [
    rule('lessons/', 'first mistake: add one line'),
    skill('correct', 'second mistake: turn it into a check'),
    rule('kit/', 'automated project checks'),
    borrowed('ponytail-audit', 'find bloat across a whole repo'),
    borrowed('ponytail-review', 'find bloat in one change'),
  ]],
  ['Any time', [
    rule('AGENTS.md', 'picks the right step file'),
    rule('one job per chat', 'write a handover note, start fresh'),
    skill('handoff', 'continue the job in another AI'),
    rule('Read when', 'open only 1 or 2 fitting lessons'),
    rule('smallest change', 'nothing outside the request'),
    rule('no comments', 'only comment traps code cannot show'),
    borrowed('humanizer', 'clean up prose people will read'),
  ]],
];
const agents = [
  agent('product-manager', 'what to build first'),
  agent('tech-lead', 'how to build it'),
  agent('market-researcher', 'will people pay'),
  agent('ui-designer', 'draws the screens'),
  agent('developer', 'writes the code'),
  agent('qa-tester', 'tries to break it'),
  agent('code-reviewer', 'reads the code'),
  agent('ux-reviewer', 'judges the design'),
  agent('beginner-tester', 'acts like a new user'),
  agent('aso-seo-specialist', 'app store and Google search text'),
  agent('content-creator', 'posts and scripts'),
];
export const onTheMap = [...sections.flatMap(([, items]) => items), ...agents];

const team = import.meta.dirname;
const places = { step: (name) => `steps/${name}.md`, skill: (name) => `skills/${name}`, borrowed: (name) => `borrowed/${name}`, agent: (name) => `agents/${name}.md` };
function row([title, items]) {
  return items.map(({ kind, name, says }, i) => {
    const place = places[kind]?.(name);
    return `| ${i ? '' : title} | ${place && existsSync(join(team, place)) ? `[${name}](${place})` : name} | ${says} | ${kind} |`;
  }).join('\n');
}
export const list = `<details>
<summary>How the main steps, skills and rules fit by stage</summary>

| Stage | Name | What it does | Kind |
|---|---|---|---|
${sections.map(row).join('\n')}

The 11 agents are listed under [The 11 agents](#the-11-agents). All bundled borrowed skills, \`stack/\` skills and extra \`impeccable\` agents are listed under [Thanks](#thanks).

</details>`;

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const text = (x, y, value, size, color, weight = 400, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escape(value)}</text>`;

const tools = ['Claude', 'Codex', 'Gemini', 'Kiro'];
const steps = [
  { num: '1', title: 'You ask', line: 'Plain words; AI says the goal back first' },
  { num: '2', title: 'It routes', line: 'AGENTS.md opens steps/, skills/, lessons/' },
  { num: '3', title: 'It works', line: 'Small job: in chat. Big: 11 in agents/' },
  { num: '4', title: 'It proves', line: 'Runs kit/ checks and tests before "done"' },
];

function draw({ ink, soft, accent, badgeInk, card, border, badgeBorder, pill, accentBorder, line }) {
  const stroke = (color, width = 2.2) => `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;
  const cardX = 14;
  const cardW = 406;
  const cardH = 72;
  const gap = 24;
  const headerY = 14;
  const headerH = 82;
  const firstY = headerY + headerH + gap;
  const arrowX = cardX + cardW / 2;
  const vArrow = (topY, color = line, dashed = false) => dashed
    ? `<path d="M${arrowX} ${topY + 5}v14" ${stroke(color, 2.2)} stroke-dasharray="3 4"/><path d="M${arrowX - 5} ${topY + 14}l5 5l5 -5" ${stroke(color, 2.2)}/>`
    : `<path d="M${arrowX} ${topY + 5}v14m-5 -5l5 5l5 -5" ${stroke(color, 2.2)}/>`;

  const pillW = 88;
  const pillGap = 8;
  const pillsX = cardX + (cardW - (4 * pillW + 3 * pillGap)) / 2;
  const header = [
    `<rect x="${cardX}" y="${headerY}" width="${cardW}" height="${headerH}" rx="12" fill="${card}" stroke="${border}" stroke-width="1.5"/>`,
    text(arrowX, headerY + 28, 'Run node setup.mjs once', 18, ink, 700, 'middle'),
    ...tools.map((name, i) => {
      const px = pillsX + i * (pillW + pillGap);
      return `<rect x="${px}" y="${headerY + 41}" width="${pillW}" height="29" rx="7" fill="${pill}" stroke="${badgeBorder}" stroke-width="1.2"/>${text(px + pillW / 2, headerY + 61, name, 16, ink, 600, 'middle')}`;
    }),
    vArrow(headerY + headerH),
  ];

  const rows = steps.map(({ num, title, line: desc }, i) => {
    const y = firstY + i * (cardH + gap);
    const isFirst = i === 0;
    return [
      `<rect x="${cardX}" y="${y}" width="${cardW}" height="${cardH}" rx="12" fill="${card}" stroke="${isFirst ? accentBorder : border}" stroke-width="1.5"/>`,
      `<circle cx="${cardX + 27}" cy="${y + cardH / 2}" r="14" fill="${isFirst ? accent : pill}" stroke="${isFirst ? accent : badgeBorder}" stroke-width="1.5"/>`,
      text(cardX + 27, y + cardH / 2 + 5.5, num, 17, isFirst ? badgeInk : ink, 700, 'middle'),
      text(cardX + 52, y + 30, title, 19.5, isFirst ? accent : ink, 700),
      text(cardX + 52, y + 54, desc, 17, soft, 400),
      vArrow(y + cardH, i === steps.length - 1 ? accent : line, i === steps.length - 1),
    ].join('');
  });

  const loopY = firstY + steps.length * (cardH + gap);
  const loopH = 96;
  const routeY = firstY + (cardH + gap) + cardH / 2;
  const loopMidY = loopY + loopH / 2;
  const railX = 442;
  const r = 12;
  const loop = [
    `<rect x="${cardX}" y="${loopY}" width="${cardW}" height="${loopH}" rx="12" fill="${card}" stroke="${accentBorder}" stroke-width="1.5"/>`,
    `<circle cx="${cardX + 27}" cy="${loopMidY}" r="14" fill="${accent}" stroke="${accent}" stroke-width="1.5"/>`,
    `<path d="M${cardX + 33} ${loopMidY}a6 6 0 1 1 -6 -6m-2.5 -2.5l3 2.5l-3 2.5" ${stroke(badgeInk, 2)}/>`,
    text(cardX + 52, loopY + 30, 'If you correct it', 19.5, accent, 700),
    text(cardX + 52, loopY + 55, '1st time: add to lessons/', 17, soft, 400),
    text(cardX + 52, loopY + 78, 'Repeat: add a kit/ check', 17, soft, 400),
    `<path d="M${cardX + cardW + 5} ${loopMidY}H${railX - r}Q${railX} ${loopMidY} ${railX} ${loopMidY - r}V${routeY + r}Q${railX} ${routeY} ${railX - r} ${routeY}H${cardX + cardW + 6}m5 -5l-5 5l5 5" ${stroke(accent, 2.2)}/>`,
  ];

  const totalH = loopY + loopH + 16;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 ${totalH}" width="460" height="${totalH}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif" role="img" aria-label="Run node setup.mjs once for Claude, Codex, Gemini and Kiro. 1: You ask in plain words; AI says the goal back first. 2: AGENTS.md opens steps/, skills/ and lessons/. 3: Small job in chat, big job uses 11 in agents/. 4: Runs kit/ checks and tests before done. If you correct it, the first time adds to lessons/ and a repeat adds a kit/ check, feeding back to step 2.">${[...header, ...rows, ...loop].join('\n')}</svg>\n`;
}

export const pictures = {
  'map.svg': draw({
    ink: '#1f2328',
    soft: '#57606a',
    accent: '#b4320c',
    badgeInk: '#ffffff',
    card: '#f6f8fa',
    border: '#d0d7de',
    badgeBorder: '#8c959f',
    pill: '#ffffff',
    accentBorder: '#d98a6c',
    line: '#57606a',
  }),
  'map-dark.svg': draw({
    ink: '#f0f6fc',
    soft: '#a5b0bc',
    accent: '#ff936a',
    badgeInk: '#0d1117',
    card: '#161b22',
    border: '#30363d',
    badgeBorder: '#6e7681',
    pill: '#0d1117',
    accentBorder: '#9e5339',
    line: '#8b949e',
  }),
};

if (realpathSync(process.argv[1]) === import.meta.filename) {
  for (const [file, picture] of Object.entries(pictures)) writeFileSync(join(team, file), picture);
  const readme = join(team, 'README.md');
  writeFileSync(readme, readFileSync(readme, 'utf8').replace(/<details>\n<summary>(?:Every skill|How the main steps)[\s\S]*?<\/details>/, () => list));
}
