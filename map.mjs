import { realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const step = (name, says) => ({ kind: 'step', name, says });
const skill = (name, says) => ({ kind: 'skill', name, says });
const borrowed = (name, says) => ({ kind: 'borrowed', name, says });
const rule = (name, says) => ({ kind: 'rule', name, says });
const agent = (name, says) => ({ kind: 'agent', name, says });

const stages = [
  { title: 'Plan', color: '#f5c542', groups: [
    { title: 'Understand the wish', chain: [skill('in-your-own-words', 'say it back first'), skill('reframe', 'find the right words'), borrowed('brainstorming', 'no clear plan yet'), borrowed('to-tickets', 'I type it: cuts up a big plan')] },
    { title: 'Learn the code', chain: [skill('how', 'teach me how and why'), borrowed('teach', 'I type it: a course over weeks')] },
  ] },
  { title: 'Design', color: '#b197fc', groups: [
    { title: 'Start something new', chain: [step('new-app', 'tools and first version')] },
    { title: 'Settle the shape', chain: [rule('two shapes', 'sketch both, pick one'), skill('follow-along', 'the plan as a drawing')] },
    { title: 'Make the screens', chain: [borrowed('frontend-design', 'draw a new screen'), borrowed('impeccable', 'improve a screen')] },
  ] },
  { title: 'Build', color: '#6ea8fe', groups: [
    { title: 'Pick one job', chain: [step('feature', 'add or change, test first'), step('fix-bug', 'find the real cause'), step('change-code', 'tidy, same result')], or: true },
    { title: 'Keep me in the picture', chain: [skill('follow-along', 'show me each piece')] },
  ] },
  { title: 'Test', color: '#4ade80', groups: [
    { title: 'Prove it', chain: [step('prove-it', 'use the app like a user')] },
    { title: 'Attack it', chain: [skill('bug-hunt', 'find bugs before users'), skill('app-check', 'can users see others\u2019 data?'), borrowed('code-review', 'comes with Claude Code'), rule('gemini', 'another AI tries to break it')] },
  ] },
  { title: 'Release', color: '#ff9f5a', groups: [
    { title: 'Get it ready', chain: [step('release', 'follow this list'), skill('bug-hunt', 'the full round'), agent('aso-seo-specialist', 'store text and keywords')] },
    { title: 'Put it live', chain: [rule('the way back', 'how to undo it'), rule('my part', 'sign in, pay, forms, OK'), rule('look again', 'now and after 10 minutes')] },
  ] },
  { title: 'Maintain', color: '#3fd5e8', groups: [
    { title: 'Never twice', chain: [rule('lessons/', 'first time: one line'), skill('correct', 'second time: a check'), rule('kit/', 'checks that run alone')] },
    { title: 'Tidy up', chain: [borrowed('ponytail-audit', 'find slop in a whole app')] },
  ], missing: 'Not set up yet: a tool that reports crashes from live apps.' },
];

const anytime = [
  { title: 'Router', items: [rule('AGENTS.md', 'picks the step file')] },
  { title: 'I am lost', items: [skill('follow-along', 'smaller, with a drawing'), skill('reframe', 'teach me the word')] },
  { title: 'Save tokens', items: [rule('one job per chat', 'handover note, new chat'), rule('Read when', 'open 1 or 2 lessons')] },
  { title: 'Always on', items: [rule('smallest change', 'nothing extra'), rule('no comments', 'the code says it'), borrowed('humanizer', 'before any text for people')] },
];

const agents = [
  { title: 'Decide', items: [agent('product-manager', 'what to build first'), agent('tech-lead', 'how to build it'), agent('market-researcher', 'will people pay')] },
  { title: 'Make', items: [agent('ui-designer', 'draws the screens'), agent('developer', 'writes the code')] },
  { title: 'Check', items: [agent('qa-tester', 'tries to break it'), agent('code-reviewer', 'reads the code'), agent('ux-reviewer', 'judges the design'), agent('beginner-tester', 'acts like a new user')] },
  { title: 'Get users', items: [agent('aso-seo-specialist', 'be found in stores'), agent('content-creator', 'posts and scripts')] },
];

export const onTheMap = [...stages.flatMap((stage) => stage.groups.flatMap((group) => group.chain)), ...[...anytime, ...agents].flatMap((group) => group.items)];

const width = 1240;
const edge = 28;
const boxWidth = 176;
const boxHeight = 74;
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function wrap(text, longest, breaks) {
  const lines = [''];
  for (const part of text.split(breaks)) {
    if ((lines.at(-1) + part).trimEnd().length > longest && lines.at(-1)) lines.push('');
    lines[lines.length - 1] += part;
  }
  return lines.map((line) => line.trim());
}

const words = (x, y, text, { size = 14, color = '#9aa7b5', weight = 400, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escape(text)}</text>`;

const marks = { step: '#f8fafc', skill: '#8bd5ff', borrowed: '#c4b5fd', agent: '#86efac', rule: '#fcd34d' };

function box(x, y, { kind, name, says }, color, first) {
  const names = wrap(name, 19, /(?<=-)/);
  const lines = wrap(says, 23, /(?<= )/);
  const top = y + (boxHeight - names.length * 18 - lines.length * 16) / 2 + 13;
  return [
    `<rect x="${x}" y="${y}" width="${boxWidth}" height="${boxHeight}" rx="8" fill="#0c1218" stroke="${color}" stroke-width="1.5"/>`,
    `<circle cx="${x + boxWidth - 12}" cy="${y + boxHeight - 12}" r="4.5" fill="${marks[kind]}"/>`,
    ...names.map((line, i) => words(x + 11, top + i * 18, line, { size: 15.5, color: '#f1f5f9', weight: 700 })),
    ...lines.map((line, i) => words(x + 11, top + names.length * 18 + i * 16 - 1, line, { size: 13.5 })),
    first ? `<rect x="${x + boxWidth - 58}" y="${y - 9}" width="50" height="18" rx="9" fill="${color}"/>${words(x + boxWidth - 33, y + 4.5, 'START', { size: 11.5, color: '#0c1218', weight: 700, anchor: 'middle' })}` : '',
  ].join('');
}

const arrow = (x, y) => `<path d="M${x} ${y}v14m-4 -5l4 5l4 -5" fill="none" stroke="#7b8a99" stroke-width="1.5"/>`;

function draw() {
  const out = [];
  const column = (width - edge * 2) / stages.length;
  out.push(words(edge, 48, 'My team: from an idea to a live app', { size: 25, color: '#f8fafc', weight: 700 }));
  Object.entries({ step: 'step file', skill: 'my skill', borrowed: 'borrowed', agent: 'agent', rule: 'rule' }).forEach(([kind, label], i) => {
    const x = width - edge - 480 + i * 100;
    out.push(`<circle cx="${x}" cy="41" r="5" fill="${marks[kind]}"/>`, words(x + 11, 46, label, { color: '#cbd5e1' }));
  });

  const top = 84;
  let lowest = 0;
  stages.forEach((stage, i) => {
    const x = edge + i * column;
    out.push(words(x + 4, top + 16, `${i + 1}. ${stage.title}`, { size: 19, color: stage.color, weight: 700 }));
    let y = top + 60;
    stage.groups.forEach((group) => {
      out.push(words(x + 4, y, group.title, { size: 14.5, color: stage.color, weight: 600 }));
      y += 20;
      group.chain.forEach((item, at) => {
        if (at) {
          out.push(group.or ? words(x + 4 + boxWidth / 2, y + 14, 'or', { size: 13, anchor: 'middle' }) : arrow(x + 4 + boxWidth / 2, y + 2));
          y += 20;
        }
        out.push(box(x + 4, y, item, stage.color, at === 0 && !group.or));
        y += boxHeight;
      });
      y += 36;
    });
    if (stage.missing) wrap(stage.missing, 25, /(?<= )/).forEach((line, at) => out.push(words(x + 4, y + at * 17, line, { size: 13.5 })));
    lowest = Math.max(lowest, y);
  });
  out.push(`<path d="M${edge} ${top + 30}H${width - edge}m-7 -4l7 4l-7 4" fill="none" stroke="#4b5a68" stroke-width="1.5"/>`);
  for (let i = 1; i < stages.length; i++) out.push(`<path d="M${edge + i * column - 5} ${top}V${lowest - 14}" stroke="#2b3743"/>`);

  let y = lowest + 26;
  for (const [title, says, groups] of [['Any time', 'works at every stage', anytime], ['Agents', 'extra eyes and hands, only for a big job', agents]]) {
    out.push(`<path d="M${edge} ${y - 28}H${width - edge}" stroke="#2b3743"/>`, words(edge + 4, y, title, { size: 19, color: '#f1f5f9', weight: 700 }), words(edge + 12 + title.length * 10.5, y, says, { size: 14 }));
    y += 32;
    const rows = Math.max(...groups.map((group) => group.items.length));
    const space = (width - edge * 2) / groups.length;
    const compact = 48;
    groups.forEach((group, i) => {
      const x = edge + i * space + 4;
      out.push(words(x, y, group.title, { size: 14.5, color: '#cbd5e1', weight: 600 }));
      group.items.forEach((item, at) => {
        const rowY = y + 14 + at * (compact + 8);
        out.push(
          `<rect x="${x}" y="${rowY}" width="${space - 18}" height="${compact}" rx="8" fill="#0c1218" stroke="#5b6b7a" stroke-width="1.2"/><circle cx="${x + space - 31}" cy="${rowY + compact / 2}" r="4.5" fill="${marks[item.kind]}"/>`,
          words(x + 11, rowY + 20, item.name, { size: 15.5, color: '#f1f5f9', weight: 700 }),
          words(x + 11, rowY + 38, item.says, { size: 13.5 }),
        );
      });
    });
    y += 14 + rows * (compact + 8) + 54;
  }
  const height = y - 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="'Noto Sans', 'Segoe UI', system-ui, Arial, sans-serif" role="img" aria-label="Map of my team: plan, design, build, test, release, maintain"><rect width="${width}" height="${height}" rx="14" fill="#141c24"/>${out.join('\n')}</svg>\n`;
}

export const map = draw();
if (realpathSync(process.argv[1]) === import.meta.filename) writeFileSync(join(import.meta.dirname, 'map.svg'), map);
