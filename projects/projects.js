const board = document.querySelector('.blackboard');

const projects = [
  { id: 'games', name: 'Board Games', cn: '桌游店', cover: '/board-games/assets/blokus.svg',
    href: '/board-games/', description: ['fun around a table'] },
  { id: 'lingo', name: 'Synchrolingo', cover: 'lingo.svg', href: 'https://synchrolingo.vercel.app/', external: true,
    description: [
      '(a) everyday words that sound the same across languages',
      '(b) languages and scripts around the world'
    ] },
  { id: 'show', name: 'Survival Show Simulation Game', cover: 'audition.svg' },
  { id: 'la', name: 'LA避雷', cover: 'los-angeles.svg' }
];

board.querySelector('.pins').innerHTML = projects.map((p, i) => {
  const tag = p.href ? 'a' : 'article';
  const attributes = p.href ? 'href="' + p.href + '"' + (p.external ? ' target="_blank" rel="noopener noreferrer"' : '') : 'tabindex="0"';
  return `<${tag} class="pin ${p.id}" ${attributes} draggable="false" aria-describedby="move-hint">
    <span class="artwork"><img src="${p.cover}" alt="" draggable="false"></span>
    <span class="copy">
      <span class="caption">${p.name}${p.cn ? ` <i lang="zh-CN">${p.cn}</i>` : ''}</span>
      ${p.href ? `<span class="abstract">${p.description.map(line => `<span>${line}</span>`).join('')}</span>` : '<span class="soon">Coming soon</span>'}
    </span>
    <span class="serial" aria-hidden="true">0${i+1}</span>
    ${p.href ? `<span class="open" aria-hidden="true">${p.external ? '↗' : '→'}</span>` : ''}
  </${tag}>`;
}).join('');

// Store offsets only within the current tab. Reflow on resize.
const cards = [...board.querySelectorAll('.pin')];
const storageKey = 'project-board-v3-ascii';
let above = 4;
let drag;
let suppressed;
const clamp = (n, max) => Math.min(Math.max(0, max), Math.max(0, n));
function move(card, dx, dy) {
  const bounds = board.getBoundingClientRect();
  const box = card.getBoundingClientRect();
  const x = box.left - bounds.left;
  const y = box.top - bounds.top;
  // Keep fractional pixels between events, especially for slow trackpad motion.
  const style = getComputedStyle(card);
  const left = clamp(x + dx, bounds.width - box.width) + (box.width - parseFloat(style.width)) / 2;
  const top = clamp(y + dy, bounds.height - box.height) + (box.height - parseFloat(style.height)) / 2;
  card.style.inset = top + 'px auto auto ' + left + 'px';
}
function save() {
  try {
    const positions = cards.map(card => card.style.left ? [card.offsetLeft, card.offsetTop, card.style.zIndex] : null);
    sessionStorage.setItem(storageKey, JSON.stringify([board.clientWidth, board.clientHeight, positions]));
  } catch { /* Dragging also works with browser storage disabled. */ }
}
function restore() {
  for (const card of cards) card.removeAttribute('style');
  try {
    const [width, height, positions] = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (width !== board.clientWidth || height !== board.clientHeight) return;
    positions.forEach((position, i) => {
      if (!position) return;
      const [x, y, z] = position;
      cards[i].style.inset = y + 'px auto auto ' + x + 'px';
      cards[i].style.zIndex = z;
      above = Math.max(above, Number(z));
    });
  } catch { /* Defaults are already in the stylesheet. */ }
}
for (const card of cards) {
  card.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    suppressed = null;
    drag = { id: e.pointerId, card, x: e.clientX, y: e.clientY, active: false };
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId || drag.card !== card) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      card.style.zIndex = ++above;
      card.classList.add('moving');
    }
    move(card, dx, dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  card.addEventListener('lostpointercapture', e => {
    if (drag?.id !== e.pointerId) return;
    if (drag.active) {
      suppressed = card;
      card.classList.remove('moving');
      save();
    }
    drag = null;
  });
  card.addEventListener('click', e => {
    if (e.detail && (suppressed === card || drag?.active)) e.preventDefault();
    suppressed = null;
  });
  card.addEventListener('keydown', e => {
    const direction = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0] }[e.key];
    if (!direction || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    card.style.zIndex = ++above;
    const step = e.shiftKey ? 40 : 10;
    move(card, direction[0] * step, direction[1] * step);
    save();
  });
}
document.querySelector('#restore').addEventListener('click', () => {
  cards.forEach(card => card.removeAttribute('style'));
  save();
});
new ResizeObserver(restore).observe(board);
