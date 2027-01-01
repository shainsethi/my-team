const root = document.documentElement;
const links = [...document.querySelectorAll('.side a:not(.side__github)')];
const indexOf = (url) => links.findIndex((link) => link.href === url.replace(/(index\.html)?(\?.*)?(#.*)?$/, ''));
let here = indexOf(location.href);

const addCorner = (page, at) => {
  const next = links[at + 1];
  if (!next) return;
  const corner = document.createElement('a');
  Object.assign(corner, { className: 'corner', href: next.href, title: `Next: ${next.textContent}`, tabIndex: -1, ariaHidden: 'true' });
  page.querySelector('.doc').append(corner);
};
addCorner(document, here);

const pages = [];
const load = async (at) => {
  try {
    const answer = await fetch(links[at].href);
    if (!answer.ok) return;
    const loaded = new DOMParser().parseFromString(await answer.text(), 'text/html');
    addCorner(loaded, at);
    pages[at] = { title: loaded.title, page: loaded.querySelector('.page') };
  } catch {}
};

const angle = 38 * Math.PI / 180;
const cos = Math.cos(angle);
const sin = Math.sin(angle);
const box = (className, ...inside) => {
  const element = document.createElement('div');
  element.className = className;
  element.append(...inside);
  return element;
};
const size = (element, width, height) => Object.assign(element.style, { width: `${width}px`, height: `${height}px` });
const mark = (at) => links.forEach((link, i) => { link.ariaCurrent = i === at ? 'page' : null; });

let turn = null;
const place = () => {
  const { back, wide, high, far, full, parts, pocketFrom, pocketTo } = turn;
  const fold = back ? full - turn.at : turn.at;
  const x = wide - fold * cos;
  const y = high - fold * sin;
  const line = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
  const side = back ? -far : far;
  const points = [[-far, 0], [far, 0], [far, side], [-far, side]];
  parts.fresh.style.clipPath = `polygon(${points.map(([along, across]) => `${x - along * sin + across * cos}px ${y + along * cos + across * sin}px`)})`;
  parts.shadow.style.transform = `${line} translate(0, ${-far / 2}px)`;
  parts.shadow.style.opacity = Math.min((full - fold) / 240, 1);
  parts.half.style.transform = `${line} translate(${-far}px, ${-far / 2}px)`;
  parts.back.style.transform = `translate(${far}px, ${far / 2}px) scaleX(-1) rotate(${-angle}rad) translate(${-x}px, ${-y}px)`;
  parts.shade.style.transform = `${line} scaleX(-1) translate(-200px, ${-far / 2}px)`;
  const passed = Math.min(Math.max((fold - wide * cos) / (high * sin), 0), 1);
  parts.pocket.style.transform = `translateY(${pocketFrom + (pocketTo - pocketFrom) * passed}px)`;
};
const clear = () => {
  cancelAnimationFrame(turn.frame);
  turn.layer.remove();
  turn.parts.pocket.remove();
  root.classList.remove('is-leafing');
  turn = null;
};
const arrive = () => {
  const { to, doc, land, next, nextLand } = turn;
  document.querySelector('.doc').replaceWith(doc);
  clear();
  here = to;
  document.title = pages[to].title;
  scrollTo(0, land);
  doc.focus({ preventScroll: true });
  if (next !== undefined && next !== here) go(next, nextLand);
};
const move = (now) => {
  const passed = Math.min(Math.max(now - turn.now, 0) / 1000, 0.032);
  turn.now = now;
  const pace = turn.next !== undefined ? 20 : turn.leaving ? Math.min(3 + (now - turn.began) / 25, 9) : 16;
  turn.speed += (pace * pace * (turn.goal - turn.at) - 2 * pace * turn.speed) * passed;
  turn.at = Math.min(turn.at + turn.speed * passed, turn.full);
  place();
  if (turn.leaving && turn.at === turn.full) { arrive(); return; }
  if (!turn.leaving && turn.goal === turn.rest && Math.abs(turn.at - turn.rest) < 0.5) { clear(); return; }
  turn.frame = requestAnimationFrame(move);
};
const begin = (to, land) => {
  const back = to < here;
  const page = document.importNode(pages[to].page, true);
  const doc = page.querySelector('.doc');
  const parts = { page: box('leaf__page', page), shadow: box('leaf__shadow'), shade: box('leaf__shade'), pocket: box('leaf__pocket') };
  parts.fresh = box('leaf__new', parts.page);
  parts.back = box('leaf__back', parts.shade);
  parts.half = box('leaf__half', parts.back);
  const layer = box('leaf', parts.fresh, parts.shadow, parts.half);
  layer.inert = true;
  document.querySelector('.page').append(layer, parts.pocket);
  const { left, top, width: wide, height } = layer.getBoundingClientRect();
  const far = 2 * Math.hypot(wide, height);
  size(parts.page, document.body.offsetWidth, innerHeight);
  Object.assign(parts.page.style, { left: `${-left}px`, top: `${-top}px` });
  parts.page.scrollTop = land;
  const sheetEnds = [document.querySelector('.doc'), doc].map((sheet) => sheet.getBoundingClientRect().bottom);
  if (back) sheetEnds.reverse();
  const [pocketFrom, pocketTo] = sheetEnds.map((end) => Math.min(end, innerHeight + 16));
  const high = Math.min(sheetEnds[0], innerHeight) - top;
  size(parts.half, far, far);
  size(parts.back, wide, high);
  parts.shade.style.height = `${far}px`;
  parts.shadow.style.height = `${far}px`;
  const rest = back ? 0 : 32;
  turn = { to, back, land, doc, layer, parts, pocketFrom, pocketTo, wide, high, far, full: wide * cos + high * sin, rest, at: rest, goal: rest, speed: 0, began: performance.now(), now: performance.now(), leaving: false };
  root.classList.add('is-leafing');
  place();
  turn.frame = requestAnimationFrame(move);
};
const leave = () => {
  turn.leaving = true;
  turn.goal = turn.full * 1.08;
  mark(turn.to);
};
const go = (to, land) => {
  if (turn?.leaving) {
    turn.next = to;
    turn.nextLand = land;
    mark(to);
    return;
  }
  if (turn && (turn.to !== to || turn.land !== land)) clear();
  if (to === here) return;
  if (!turn) begin(to, land);
  leave();
};
const visit = (to) => {
  if (!turn?.leaving) history.replaceState({ y: scrollY }, '');
  history.pushState(null, '', links[to].href);
};

const end = 1e6;
const turnAt = 360;
let pulled = 0;
let pushes = 0;
let recent = [];
let fastest = 0;
let slowest = Infinity;
let moved = performance.now();
let settledAt = 0;
let rest;
const pull = (distance) => {
  pulled = Math.max(distance, 0);
  turn.goal = turn.rest + pulled / turnAt * 0.45 * turn.full;
};
const letGo = () => {
  pushes = 0;
  pulled = 0;
  if (turn && !turn.leaving) turn.goal = turn.rest;
};
const isNewPush = (time, step, quiet) => {
  recent = [...recent.filter((event) => time - event.time < 100), { time, step }];
  const speed = Math.abs(recent.reduce((sum, event) => sum + event.step, 0));
  const again = quiet > 150 || speed > slowest * 2 + 40;
  fastest = again ? speed : Math.max(fastest, speed);
  if (again) slowest = Infinity;
  else if (speed < fastest / 2) slowest = Math.min(slowest, speed);
  return again;
};
const onWheel = (event) => {
  const { deltaMode, deltaX, deltaY } = event;
  if (event.ctrlKey || Math.abs(deltaY) <= Math.abs(deltaX) || turn?.leaving || event.target.closest('.side')) return;
  const ticks = Math.abs(event.wheelDeltaY ?? 0);
  const isWheel = deltaMode > 0 || (ticks >= 120 && ticks % 120 === 0 && ticks !== 3 * Math.abs(deltaY));
  const step = isWheel ? Math.sign(deltaY) * 120 : Math.max(-120, Math.min(deltaY, 120));
  const quiet = event.timeStamp - (recent.at(-1)?.time ?? moved);
  const push = isNewPush(event.timeStamp, step, quiet);
  clearTimeout(rest);
  if (pushes && turn) {
    if (push) pushes += 1;
    const forward = turn.back ? -step : step;
    const limit = isWheel || pushes > 1 ? turnAt : 0.6 * turnAt;
    pull(forward > 0 ? Math.max(pulled, Math.min(pulled + forward, limit)) : pulled + forward);
    if (!pulled) { letGo(); return; }
  } else {
    const to = here + Math.sign(step);
    const atEdge = step > 0 ? scrollY + innerHeight >= root.scrollHeight - 2 : scrollY <= 0;
    if (!atEdge || scrollY !== settledAt || !pages[to] || quiet < 250 || event.timeStamp - moved < 250) return;
    if (turn && turn.to !== to) clear();
    if (!turn) begin(to, step < 0 ? end : 0);
    pushes = 1;
    pull(Math.abs(step));
  }
  if (pulled < turnAt) { rest = setTimeout(letGo, 800); return; }
  pushes = 0;
  visit(turn.to);
  leave();
};

if (here >= 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  history.scrollRestoration = 'manual';
  if (history.state?.y) scrollTo(0, history.state.y);
  settledAt = scrollY;
  setTimeout(() => links.forEach((_, at) => load(at)), 200);
  addEventListener('popstate', ({ state }) => {
    const to = indexOf(location.href);
    if (pages[to]) go(to, state?.y ?? 0);
    else location.reload();
  });
  addEventListener('resize', () => {
    if (turn?.leaving) arrive();
    else if (turn) clear();
  });
  let saving;
  addEventListener('scroll', () => {
    moved = performance.now();
    settledAt = scrollY;
    clearTimeout(saving);
    saving = setTimeout(() => turn?.leaving || history.replaceState({ y: scrollY }, ''), 150);
  }, { passive: true });
  addEventListener('wheel', onWheel, { passive: true });
  addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const to = indexOf(link.href);
    if (!pages[to] || link.hash) return;
    event.preventDefault();
    if (to !== indexOf(location.href)) visit(to);
    if (to === here && !turn?.leaving) scrollTo(0, 0);
    go(to, 0);
  });
}
