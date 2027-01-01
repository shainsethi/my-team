const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const setTheme = (theme) => {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#141618' : '#f1f9f4';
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

const copyStatus = document.querySelector('#copy-status');
let statusTimer;
const say = (text) => {
  clearTimeout(statusTimer);
  copyStatus.textContent = text;
  statusTimer = setTimeout(() => { copyStatus.textContent = ''; }, 2000);
};
for (const copy of document.querySelectorAll('.copy')) {
  const command = copy.previousElementSibling;
  const word = copy.querySelector('.copy__word');
  let timer;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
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
    timer = setTimeout(() => {
      copy.classList.remove('is-copied', 'is-selected');
      word.textContent = 'Copy';
    }, 2000);
  });
}
