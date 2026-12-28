(() => {
  'use strict';
  const games = {
    'seven-wonders': { title: '七大奇迹：对决', src: 'seven-wonders/dist/index.html' },
    blokus: { title: 'Blokus · 格格不入', src: 'games/blokus/index.html?v=square-1' },
    carcassonne: { title: '卡卡颂', src: 'games/carcassonne/index.html?v=keys-3' },
    marrakech: { title: '商业独角兽 · 地毯与金币', src: 'games/marrakech/index.html' }
  };
  const lobby = document.getElementById('lobby');
  const player = document.getElementById('player');
  const frames = new Map();
  let activeGame = null;
  let scrollPosition = 0;
  let navigation = 0;
  async function route() {
    const entry = ++navigation;
    const id = location.hash.startsWith('#play=') ? location.hash.slice(6) : null;
    if (id && Object.hasOwn(games, id)) {
      if (!activeGame) scrollPosition = window.scrollY;
      lobby.hidden = true;
      player.hidden = false;
      document.body.classList.add('player-open');
      for (const frame of frames.values()) frame.hidden = true;
      if ((id === 'blokus' || id === 'carcassonne') && location.protocol !== 'file:') {
        // Recheck on entry only. Keep a running match and its connection intact.
        try {
          const response = await fetch(`assets/${id}-version.txt`, {cache: 'no-store'});
          const version = (await response.text()).trim();
          if (entry !== navigation) return;
          if (response.ok && /^[a-z0-9-]+$/.test(version)) {
            games[id].src = `games/${id}/index.html?v=${version}`;
            const old = frames.get(id);
            if (old && old.getAttribute('src') !== games[id].src &&
                (id === 'blokus' ? old.contentDocument?.getElementById('game')?.hidden :
                  old.contentDocument?.querySelector('.landing') &&
                  !old.contentDocument.querySelector('dialog[open], #new-game-settings:not([hidden]) input:focus') &&
                  !old.contentWindow?.carcassonneBusy?.())) {
              old.remove();
              frames.delete(id);
            }
          }
        } catch { /* Keep the packaged URL when offline. */ }
        if (entry !== navigation) return;
      }
      if (!frames.has(id)) {
        const frame = document.createElement('iframe');
        frame.title = games[id].title;
        frame.src = games[id].src;
        document.getElementById('game-frames').append(frame);
        frames.set(id, frame);
        const card = document.querySelector(`[data-game="${id}"] .play-label`);
        card.textContent = '返回游戏';
      }
      frames.get(id).hidden = false;
      activeGame = id;
      document.getElementById('player-title').textContent = games[id].title;
      document.title = `${games[id].title} — Board Games`;
      document.getElementById('back-to-lobby').focus({ preventScroll: true });
    } else {
      const previous = activeGame;
      activeGame = null;
      player.hidden = true;
      lobby.hidden = false;
      document.body.classList.remove('player-open');
      for (const frame of frames.values()) frame.hidden = true;
      document.title = 'Board Games — Julia’s Portfolio';
      if (previous) {
        window.scrollTo({ top: scrollPosition, behavior: 'instant' });
        document.querySelector(`[data-game="${previous}"]`).focus({ preventScroll: true });
      }
    }
  }
  document.querySelectorAll('[data-players]').forEach(button => {
    button.addEventListener('click', () => {
      const count = button.dataset.players;
      document.querySelectorAll('[data-players]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      let visible = 0;
      document.querySelectorAll('.game-card').forEach(card => {
        const supported = card.dataset.playersSupported.split(',').map(Number);
        card.hidden = count !== 'all' && !(count === '5' ? supported.some(n => n === 5 || n === 6) : supported.includes(Number(count)));
        if (!card.hidden) visible++;
      });
      document.querySelector('.game-grid').classList.toggle('filtered', count !== 'all');
      document.querySelector('.game-count').textContent = `${visible} 款游戏`;
    });
  });
  window.addEventListener('hashchange', route);
  route();
})();
