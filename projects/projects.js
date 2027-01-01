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
  { id: 'la', name: 'LA Red Flags / 避雷', cover: 'los-angeles.svg',
    href: 'https://la-red-flags.vercel.app', external: true,
    description: ['real people, real experiences @ la'] }
];

board.querySelector('.pins').innerHTML = projects.map((p, i) => {
  const tag = p.href ? 'a' : 'article';
  const attributes = p.href ? 'href="' + p.href + '"' + (p.external ? ' target="_blank" rel="noopener noreferrer"' : '') : 'tabindex="0"';
  return `<${tag} class="pin ${p.id}" ${attributes} draggable="false">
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
// Keep project cards first so saved layouts from the previous page still work.
const pieces = [...board.querySelectorAll('.pin'), board.querySelector('h1'), ...board.querySelectorAll('.notes button')];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const storageKey = 'project-board-v3-ascii';
let above = 5;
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
  const left = parseFloat(style.left) + clamp(x + dx, bounds.width - box.width) - x;
  const top = parseFloat(style.top) + clamp(y + dy, bounds.height - box.height) - y;
  card.style.inset = top + 'px auto auto ' + left + 'px';
}
function save() {
  try {
    const positions = pieces.map(card => card.style.left ? [card.offsetLeft, card.offsetTop, card.style.zIndex] : null);
    sessionStorage.setItem(storageKey, JSON.stringify([board.clientWidth, board.clientHeight, positions]));
  } catch { /* Dragging also works with browser storage disabled. */ }
}
function restore() {
  for (const card of pieces) card.removeAttribute('style');
  try {
    const [width, height, positions] = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    if (width !== board.clientWidth || height !== board.clientHeight) return;
    positions.forEach((position, i) => {
      if (!position || !pieces[i]) return;
      const [x, y, z] = position;
      pieces[i].style.inset = y + 'px auto auto ' + x + 'px';
      pieces[i].style.zIndex = z;
      above = Math.max(above, Number(z));
    });
  } catch { /* Defaults are already in the stylesheet. */ }
}
// A short click lifts a sticker. A drag only changes its position.
function playPiece(piece) {
  const star = piece.classList.contains('foil');
  if (!piece.matches('h1')) {
    piece.style.zIndex = ++above;
    move(piece, 0, 0);
    save();
  }
  if (!motion.matches) return;
  const target = piece.querySelector('.lettering') || piece;
  target.getAnimations().forEach(animation => animation.cancel());
  if (star) {
    const angle = parseFloat(getComputedStyle(piece).rotate);
    target.animate([{rotate:angle+'deg'}, {rotate:(angle + 360)+'deg'}],
      {duration:530, easing:'cubic-bezier(.25,.85,.3,1)'});
  } else {
    target.animate([{scale:1}, {scale:1.08, rotate:'-4deg'}, {scale:1, rotate:'2deg'}, {scale:1, rotate:'0deg'}],
      {duration:420, easing:'ease-out'});
  }
}

for (const card of pieces) {
  card.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    suppressed = null;
    card.getAnimations().forEach(animation => animation.cancel());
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
    if (e.detail && (suppressed === card || drag?.active)) {
      e.preventDefault();
    } else if (!card.classList.contains('pin')) {
      playPiece(card);
    }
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
  pieces.forEach(card => {
    card.getAnimations({subtree:true}).forEach(animation => animation.cancel());
    card.removeAttribute('style');
  });
  above = 5;
  save();
});
new ResizeObserver(restore).observe(board);

// Parallax stays on the printed layers so draggable hit targets never drift.
const backdrop = board.querySelector('.constellations');
function track(event) {
  if (!motion.matches) return;
  const box = board.getBoundingClientRect();
  const x = event.clientX - box.left, y = event.clientY - box.top;
  backdrop.style.setProperty('--pointer-x', x + 'px');
  backdrop.style.setProperty('--pointer-y', y + 'px');
  backdrop.style.setProperty('--drift-x', (x / box.width - .5) * 24 + 'px');
  backdrop.style.setProperty('--drift-y', (y / box.height - .5) * 18 + 'px');
  board.classList.add('tracking');
}
function settle() {
  board.classList.remove('tracking');
  backdrop.style.removeProperty('--drift-x');
  backdrop.style.removeProperty('--drift-y');
}
board.addEventListener('pointermove', track);
board.addEventListener('pointerdown', track);
board.addEventListener('pointerleave', settle);
board.addEventListener('pointercancel', settle);
motion.addEventListener('change', settle);
board.addEventListener('click', event => {
  if (!motion.matches || event.defaultPrevented || event.target.closest('.pin')) return;
  const box = board.getBoundingClientRect();
  const target = event.target.getBoundingClientRect();
  const x = (event.detail ? event.clientX : target.left + target.width / 2) - box.left;
  const y = (event.detail ? event.clientY : target.top + target.height / 2) - box.top;
  ['#e8edff','#ff9394','#92b7ff','#fff4bf','#92b7ff','#ffe7e8'].forEach((color,i) => {
    const spark = document.createElement('span');
    spark.className = 'twinkle';
    spark.style.cssText = `left:${x-8}px;top:${y-8}px;background:${color}`;
    board.append(spark);
    const a = i * Math.PI / 3 + .3, radius = 35 + i % 2 * 18;
    const animation = spark.animate([
      {transform:'scale(.2)', opacity:0}, {opacity:1, offset:.2},
      {transform:`translate(${radius*Math.cos(a)}px,${radius*Math.sin(a)}px) rotate(90deg) scale(1.1)`, opacity:0}
    ], {duration:510, easing:'ease-out'});
    animation.onfinish = () => spark.remove();
  });
});
