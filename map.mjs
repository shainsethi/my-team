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
const list = `# Steps, skills and rules by stage

| Stage | Name | What it does | Kind |
|---|---|---|---|
${sections.map(row).join('\n')}

The agents are in the [README](README.md), and everything made by other people is under [Thanks](README.md#thanks).
`;

const tools = ['Claude', 'Codex', 'Gemini', 'Kiro'];
const rules = ['Plan first', 'You decide', 'Show proof', 'Small steps'];
const checklists = ['New app', 'New feature', 'Fix a bug', 'Clean up', 'Go live'];
const bigJob = ['It plans', 'You say yes', 'It builds', 'Others check'];
const label = `${tools.slice(0, -1).join(', ')} and ${tools.at(-1)} all read one folder on your computer, called my-team. Inside are rules, ${checklists.length} checklists and ${agents.length} agents. Every big job goes the same way: it plans, you say yes, it builds, others check.`;

const W = 640;
const H = 684;
const edge = 20;
const inner = W - 2 * edge;
const widthOf = (text, size) => [...text].reduce((sum, c) => sum + (/[ijlI.,' ]/.test(c) ? 0.3 : /[rtf]/.test(c) ? 0.44 : /[mwMW]/.test(c) ? 0.9 : /[A-Z]/.test(c) ? 0.68 : 0.6), 0) * size;
const words = (x, y, text, size, color, weight = 400, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${text}</text>`;
const box = (x, y, w, h, fill, stroke, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const path = (d, stroke, w) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const site = (file) => readFileSync(join(team, 'docs', file), 'utf8');
const faces = [...site('agents.html').matchAll(/aria-controls="[a-z-]+"><svg[^>]*>(.*?)<\/svg>/g)].map(([, face]) => face);
const logo = (name, x, y, size, ink) => site(`icons/${name.toLowerCase()}.svg`).trim()
  .replace(/<svg[^>]*?(viewBox="[^"]*")[^>]*>/, `<svg $1 x="${x}" y="${y}" width="${size}" height="${size}">`).replace('#111111', ink);

function draw(c) {
  const art = [];

  const card = (inner - (tools.length - 1) * 12) / tools.length;
  tools.forEach((name, i) => {
    const x = edge + i * (card + 12);
    const start = x + (card - 36 - widthOf(name, 22)) / 2;
    const middle = x + card / 2;
    const into = W / 2 + (i - (tools.length - 1) / 2) * 44;
    art.push(path(`M${middle} 74C${middle} 112 ${into} 96 ${into} 134`, c.folderEdge, 3), box(x, 20, card, 54, c.page, c.rule, 12));
    if (name === 'Kiro') art.push(box(start, 33, 28, 28, '#9046ff', 'none', 6), logo(name, start + 4, 37, 20, c.ink));
    else art.push(logo(name, start, 33, 28, c.ink));
    art.push(words(start + 36, 55, name, 22, c.ink, 600));
  });

  art.push(`<path d="M${edge} 176L${edge + 8} 142q2 -8 10 -8h${inner - 36}q8 0 10 8l8 34z" fill="${c.folder}"/>`, box(edge, 166, inner, 316, c.folder, 'none', 10));
  const sheet = (inner - 48) / 3;
  const sheetAt = (i) => edge + 14 + i * (sheet + 10);
  ['Rules', `${checklists.length} checklists`, `${agents.length} agents`].forEach((title, i) => art.push(box(sheetAt(i), 158, sheet, 290, c.sheet, c.folderEdge, 6), words(sheetAt(i) + 16, 197, title, 25, c.ink, 700)));
  rules.forEach((rule, i) => art.push(path(`M${sheetAt(0) + 17} ${235 + i * 41}l5 5.5 10 -12`, c.ink, 3), words(sheetAt(0) + 42, 242 + i * 41, rule, 22, c.ink)));
  checklists.forEach((name, i) => art.push(box(sheetAt(1) + 17, 226 + i * 33, 18, 18, 'none', c.ink, 5), words(sheetAt(1) + 46, 242 + i * 33, name, 22, c.ink)));
  faces.forEach((face, i) => {
    const row = Math.floor(i / 3);
    const inRow = Math.min(3, faces.length - row * 3);
    const cx = sheetAt(2) + sheet / 2 + (i % 3 - (inRow - 1) / 2) * 50;
    const cy = 234 + row * 43;
    art.push(`<circle cx="${cx}" cy="${cy}" r="18" fill="${c.ink}"/><g transform="translate(${cx - 10.8} ${cy - 10.8}) scale(.9)" fill="none" stroke="${c.sheet}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${face}</g>`);
  });
  art.push(box(edge, 402, inner, 84, c.pocket, 'none', 10), path(`M${edge} 402H${W - edge}`, c.folderEdge, 2), words(W / 2, 454, 'my-team: one folder on your computer', 28, c.ink, 700, 'middle'));

  art.push(words(W / 2, 542, 'Every big job goes the same way:', 23, c.soft, 400, 'middle'));
  const stepAt = (i) => edge + inner / bigJob.length * (i + 0.5);
  art.push(path(`M${stepAt(0)} 594H${stepAt(bigJob.length - 1)}`, c.folderEdge, 3));
  bigJob.forEach((text, i) => {
    const you = text.startsWith('You');
    art.push(`<circle cx="${stepAt(i)}" cy="594" r="22" fill="${you ? c.ink : c.slip}" stroke="${c.ground}" stroke-width="8"/>`, words(stepAt(i), 601, i + 1, 20, you ? c.page : c.slipInk, 700, 'middle'), words(stepAt(i), 648, text, 21, c.ink, you ? 700 : 400, 'middle'));
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif" role="img" aria-label="${label}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="${c.ground}" stroke="${c.rule}" stroke-width="2"/>${art.join('')}</svg>\n`;
}

export const generated = {
  'map.md': list,
  'map.svg': draw({ page: '#ffffff', ground: '#f5f3ee', ink: '#1a2b20', soft: '#45544a', rule: '#d1dad3', slip: '#f0e7d2', slipInk: '#1b281e', folder: '#b8cebe', folderEdge: '#7c9785', pocket: '#c1d5c7', sheet: '#fdfcf9' }),
  'map-dark.svg': draw({ page: '#1a201c', ground: '#0c120e', ink: '#edebe5', soft: '#b8c0ba', rule: '#323b34', slip: '#cfc7b0', slipInk: '#141d16', folder: '#293c2f', folderEdge: '#465f4e', pocket: '#2f4236', sheet: '#151b17' }),
};

if (realpathSync(process.argv[1]) === import.meta.filename) {
  for (const [file, content] of Object.entries(generated)) writeFileSync(join(team, file), content);
}
