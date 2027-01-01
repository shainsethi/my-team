const card = document.querySelector('.slip--job');
const phases = card.querySelectorAll('.phase');
const status = card.querySelector('.turn p');
const key = card.querySelector('.key');
const turns = [
  { label: 'Approve', now: 0, yours: 'approve the plan' },
  { label: 'It works', now: 1, yours: 'try the piece' },
  { label: 'Go live', now: 3, before: 'Four agents checked it. ', yours: 'put it live?' },
  { label: 'Start again', now: 4, before: 'It’s live, and you said yes three times.' },
];
let current = 0;
let last = -Infinity;
key.addEventListener('click', ({ timeStamp }) => {
  if (timeStamp - last < 300) return;
  last = timeStamp;
  current = (current + 1) % turns.length;
  const { label, now, before = '', yours } = turns[current];
  phases.forEach((phase, at) => {
    phase.classList.toggle('is-done', at < now);
    phase.classList.toggle('is-now', at === now);
  });
  const bold = document.createElement('strong');
  bold.textContent = 'Your turn:';
  status.replaceChildren(before, ...(yours ? [bold, ` ${yours}`] : []));
  key.textContent = label;
});
