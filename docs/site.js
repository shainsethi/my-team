const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const setTheme = (theme) => {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#0c120e' : '#f5f3ee';
};
setTheme(root.dataset.theme ?? 'light');
themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

const menu = document.querySelector('.menu');
const side = document.querySelector('.side');
const setMenu = (open) => {
  side.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
};
menu.addEventListener('click', () => setMenu(!side.classList.contains('is-open')));
side.addEventListener('click', (event) => event.target.closest('a') && setMenu(false));
document.addEventListener('click', (event) => event.target.closest('.side, .menu') || setMenu(false));
side.addEventListener('focusout', ({ relatedTarget }) => {
  if (relatedTarget && relatedTarget !== menu && !side.contains(relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !side.classList.contains('is-open')) return;
  setMenu(false);
  menu.focus();
});

let statusTimer;
const say = (text) => {
  clearTimeout(statusTimer);
  document.querySelector('#copy-status').textContent = text;
  statusTimer = setTimeout(() => { document.querySelector('#copy-status').textContent = ''; }, 2000);
};
const copyTimers = new WeakMap();
const copyCommand = async (copy) => {
  const command = copy.previousElementSibling;
  const word = copy.querySelector('.copy__word');
  clearTimeout(copyTimers.get(copy));
  try {
    await navigator.clipboard.writeText(command.textContent);
    copy.classList.add('is-copied');
    word.textContent = 'Copied';
    say('Copied');
  } catch {
    getSelection().selectAllChildren(command);
    copy.classList.add('is-selected');
    word.textContent = 'Selected';
    say('The text is selected, so you can copy it');
  }
  copyTimers.set(copy, setTimeout(() => {
    copy.classList.remove('is-copied', 'is-selected');
    word.textContent = 'Copy';
  }, 2000));
};

const still = matchMedia('(prefers-reduced-motion: reduce)');
const showAgent = (tile) => {
  for (const other of document.querySelectorAll('.tile')) {
    other.setAttribute('aria-pressed', String(other === tile));
    document.getElementById(other.getAttribute('aria-controls')).classList.toggle('is-open', other === tile);
  }
  const card = document.querySelector('.slip--agent');
  requestAnimationFrame(() => requestAnimationFrame(() => card.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' })));
};

const turns = [
  { label: 'Approve', now: 0, yours: 'approve the plan' },
  { label: 'It works', now: 1, yours: 'try the piece' },
  { label: 'Go live', now: 3, before: 'Four agents checked it. ', yours: 'put it live?' },
  { label: 'Start again', now: 4, before: 'It’s live, and you said yes three times.' },
];
let lastYes = -Infinity;
const sayYes = (key, time) => {
  if (time - lastYes < 300) return;
  lastYes = time;
  const { label, now, before = '', yours } = turns[(turns.findIndex((turn) => turn.label === key.textContent) + 1) % turns.length];
  document.querySelectorAll('.phase').forEach((phase, at) => {
    phase.classList.toggle('is-done', at < now);
    phase.classList.toggle('is-now', at === now);
  });
  const bold = document.createElement('strong');
  bold.textContent = 'Your turn:';
  key.previousElementSibling.replaceChildren(before, ...(yours ? [bold, ` ${yours}`] : []));
  key.textContent = label;
};

document.addEventListener('click', ({ target, timeStamp }) => {
  const button = target.closest('.copy, .tile, .key');
  if (button?.matches('.copy')) copyCommand(button);
  if (button?.matches('.tile')) showAgent(button);
  if (button?.matches('.key')) sayYes(button, timeStamp);
});
