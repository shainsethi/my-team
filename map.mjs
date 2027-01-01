import { existsSync, realpathSync, writeFileSync } from 'node:fs';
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
const W = 680;
const edge = 36;
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const widthOf = (text, size) => [...text].reduce((sum, c) => sum + (/[ijlI.,' ]/.test(c) ? 0.3 : /[rtf]/.test(c) ? 0.44 : /[mwMW]/.test(c) ? 0.9 : /[A-Z]/.test(c) ? 0.68 : 0.6), 0) * size;
const words = (x, y, text, size, color, weight = 400, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escape(text)}</text>`;
const box = (x, y, w, h, fill, stroke, r, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${more}/>`;
const path = (d, stroke, w) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" />`;

const icons = [
  '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  '<rect x="8" y="8" width="8" height="12" rx="4"/><path d="M9 8a3 3 0 0 1 6 0M8 13H4M16 13h4M8 17l-3 2M16 17l3 2M8.5 10L5 7.5M15.5 10L19 7.5"/>',
  '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 14l2 2 4-4"/>',
];
const agentIcon = (c, icon, cx, cy) => `<circle cx="${cx}" cy="${cy}" r="24" fill="${c.ink}" stroke="${c.sheet}" stroke-width="3"/><g transform="translate(${cx - 14.4} ${cy - 14.4}) scale(1.2)" fill="none" stroke="${c.sheet}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icon}</g>`;

function draw(c) {
  const art = [];
  const size = 25;
  const gap = 18;
  const pad = Math.min(24, (W - 2 * edge - tools.reduce((sum, name) => sum + widthOf(name, size), 0)) / tools.length / 2);
  let x = 16;
  tools.forEach((name, i) => {
    const w = widthOf(name, size) + 2 * pad;
    if (!i) art.push(`<path d="M${x - 8} 66L${x} 20q1 -8 9 -8h${w - 18}q8 0 9 8L${x + w + 8} 66z" fill="${c.folder}"/>`);
    art.push(words(x + w / 2, 48, name, size, i ? c.soft : c.onFolder, i ? 400 : 700, 'middle'));
    x += w;
  });

  let y = 98;
  const you = (text) => {
    const w = widthOf(text, 26) + 44;
    art.push(box(W - edge - w, y, w, 58, c.slip, 'none', 14), words(W - edge - w / 2, y + 38, text, 26, c.slipInk, 600, 'middle'));
    y += 58 + gap;
  };
  const yes = () => {
    const at = W - edge - 210;
    art.push(box(at, y + 8, 210, 82, c.depth, c.depth, 12), box(at, y, 210, 82, c.slip, c.depth, 12), words(at + 105, y + 59, 'Yes', 50, c.slipInk, 700, 'middle'));
    y += 90 + gap;
  };
  const plan = (text, built) => {
    art.push(box(edge, y, 540, 122, c.page, c.rule, 14), words(edge + 22, y + 40, text, 26, c.ink, 600));
    ['Sign up', 'Sign in', 'Sign out'].forEach((piece, i) => {
      const at = edge + 22 + i * 168;
      const done = i < built;
      art.push(done ? box(at, y + 62, 32, 32, c.ink, c.ink, 7) + path(`M${at + 8} ${y + 78}l5.5 5.5 10.5 -11.5`, c.page, 3.4) : box(at, y + 62, 32, 32, 'none', c.soft, 7, 'stroke-dasharray="5 4"'));
      art.push(words(at + 44, y + 87, piece, size, done ? c.ink : c.soft, done ? 700 : 400));
    });
    y += 122 + gap;
  };
  const checkers = () => {
    icons.forEach((icon, i) => art.push(agentIcon(c, icon, edge + 24 + i * 36, y + 24)));
    art.push(words(edge + 136, y + 33, 'At the end, separate agents check it', size, c.ink));
    y += 48 + gap;
  };

  you('I want people to sign in');
  plan('Here is the plan. Is it OK?', 0);
  yes();
  plan('First piece is ready. Try it.', 1);
  checkers();
  you('You forgot dark mode');
  art.push(box(edge, y, 438, 58, c.page, c.rule, 14), words(edge + 22, y + 38, 'Fixed, and noted for next time', 26, c.ink, 600));

  const foot = y + 84;
  const h = foot + 46;
  const right = W - 16;
  const fold = 54;
  const folder = [
    `<rect y="64" width="${W}" height="${h - 64}" fill="${c.folder}"/>`,
    `<path d="M16 78H${right + 4}V${foot}H16z" fill="${c.under}" stroke="${c.folderEdge}" stroke-width="1.5"/>`,
    `<path d="M16 76H${right}V${foot}H16z" fill="${c.sheet}"/>`,
  ];
  const front = [
    `<path d="M${right - fold} ${foot}L${right} ${foot - fold}V${foot}z" fill="${c.under}"/>`,
    `<path d="M${right - fold} ${foot}V${foot - fold + 12}q0 -12 12 -12H${right}z" fill="url(#curl)" stroke="${c.folderEdge}" stroke-opacity=".5"/>`,
    `<rect y="${foot}" width="${W}" height="${h - foot}" fill="${c.pocket}"/>`,
    path(`M0 ${foot}H${W}`, c.folderEdge, 2),
  ];
  const curl = `<linearGradient id="curl" x1="0" y1="0" x2=".5" y2=".5"><stop stop-color="${c.sheet}"/><stop offset=".6" stop-color="${c.sheet}"/><stop offset="1" stop-color="${c.curl}"/></linearGradient>`;
  const label = `A chat. You: I want people to sign in. AI: Here is the plan, in three pieces. Is it OK? You: Yes. AI: First piece is ready. Try it. At the end, separate agents check it. You: You forgot dark mode. AI: Fixed, and noted for next time. It works in ${tools.join(', ')}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif" role="img" aria-label="${escape(label)}"><clipPath id="edge"><rect width="${W}" height="${h}" rx="10"/></clipPath>${curl}<g clip-path="url(#edge)"><rect width="${W}" height="${h}" fill="${c.ground}"/>${[...folder, ...art, ...front].join('')}</g><rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="9" fill="none" stroke="${c.rule}" stroke-width="2"/></svg>\n`;
}

export const generated = {
  'map.md': list,
  'map.svg': draw({ page: '#ffffff', ground: '#f5f3ee', ink: '#1a2b20', soft: '#45544a', rule: '#d1dad3', slip: '#f0e7d2', slipInk: '#1b281e', folder: '#b8cebe', folderEdge: '#7c9785', pocket: '#c1d5c7', onFolder: '#1a2b20', sheet: '#fdfcf9', under: '#f2f0e9', curl: '#c5d1c9', depth: '#1a2b20' }),
  'map-dark.svg': draw({ page: '#1a201c', ground: '#0c120e', ink: '#edebe5', soft: '#b8c0ba', rule: '#323b34', slip: '#cfc7b0', slipInk: '#141d16', folder: '#293c2f', folderEdge: '#465f4e', pocket: '#2f4236', onFolder: '#f0eee9', sheet: '#151b17', under: '#262d28', curl: '#3f4b43', depth: '#968c71' }),
};

if (realpathSync(process.argv[1]) === import.meta.filename) {
  for (const [file, content] of Object.entries(generated)) writeFileSync(join(team, file), content);
}
