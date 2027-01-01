const tiles = document.querySelectorAll('.tile');
const card = document.querySelector('.slip--agent');
const still = matchMedia('(prefers-reduced-motion: reduce)');
for (const tile of tiles) {
  tile.addEventListener('click', () => {
    for (const other of tiles) {
      other.setAttribute('aria-pressed', String(other === tile));
      document.getElementById(other.getAttribute('aria-controls')).classList.toggle('is-open', other === tile);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => card.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' })));
  });
}
