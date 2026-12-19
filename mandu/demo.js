// Demostración de la portada: el mando del iPhone maneja la tele de al lado.
{
  const stage = document.querySelector('.stage');
  const t = JSON.parse(stage.dataset.t);
  const screen = stage.querySelector('.screen');
  const status = document.querySelector('#now');
  const grads = [
    'linear-gradient(135deg, #ff7a59, #c2185b)',
    'linear-gradient(135deg, #43c6ac, #1e5f74)',
    'linear-gradient(135deg, #f7b733, #e0642b)',
    'linear-gradient(135deg, #8e7cf6, #3b2a9a)',
    'linear-gradient(135deg, #4facfe, #1d4cc4)',
  ];
  const state = { on: true, at: 0, view: 'home', vol: 12, muted: false };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Pantalla de inicio de la tele
  const ui = el('div', 'ui');
  const top = el('div', 'ui-top');
  top.append(el('b', '', t.home), el('span', '', '21:30'));
  const feature = el('div', 'feature');
  const fTitle = el('strong'); const fSub = el('span');
  feature.append(fTitle, fSub);
  const tiles = el('div', 'tiles');
  const tileEls = t.tiles.map((tile, i) => { const d = el('div', 'tile', tile.name); d.style.setProperty('--g', grads[i]); tiles.append(d); return d; });
  ui.append(top, feature, tiles);

  const osd = el('div', 'osd');
  const osdText = el('span'); const bar = el('div', 'bar'); const fill = el('i');
  bar.append(fill); osd.append(osdText, bar);
  screen.append(ui, osd);

  let layer = null, osdTimer = 0, typeTimer = 0;
  const say = (text) => { status.textContent = text; };
  const clearLayer = () => { clearInterval(typeTimer); layer?.remove(); layer = null; };

  const paint = () => {
    tileEls.forEach((d, i) => d.classList.toggle('on', i === state.at));
    const tile = t.tiles[state.at];
    feature.style.setProperty('--g', grads[state.at]);
    fTitle.textContent = tile.name; fSub.textContent = tile.sub;
    screen.classList.toggle('off', !state.on);
  };
  const showOsd = () => {
    osdText.textContent = state.muted ? t.muted : `${t.volume} ${state.vol}`;
    fill.style.width = state.muted ? '0%' : `${(state.vol / 40) * 100}%`;
    osd.classList.add('show');
    clearTimeout(osdTimer); osdTimer = setTimeout(() => osd.classList.remove('show'), 1400);
  };

  const actions = {
    power() {
      state.on = !state.on;
      if (!state.on) { clearLayer(); state.view = 'home'; }
      paint(); say(state.on ? t.turnedOn : t.turnedOff);
    },
    left() { if (state.view !== 'home') return; state.at = Math.max(0, state.at - 1); paint(); say(t.tiles[state.at].name); },
    right() { if (state.view !== 'home') return; state.at = Math.min(t.tiles.length - 1, state.at + 1); paint(); say(t.tiles[state.at].name); },
    up() { actions.left(); },
    down() { actions.right(); },
    ok() {
      if (state.view !== 'home') return;
      const tile = t.tiles[state.at];
      clearLayer();
      layer = el('div', 'playing');
      layer.style.setProperty('--g', grads[state.at]);
      const p = el('div', 'progress'); p.append(el('i'));
      layer.append(el('span', '', t.playing), el('strong', '', tile.name), p);
      screen.insertBefore(layer, osd);
      state.view = 'play'; say(`${t.playing}: ${tile.name}`);
    },
    back() { if (state.view === 'home') return; clearLayer(); state.view = 'home'; say(t.home); },
    home() { clearLayer(); state.view = 'home'; say(t.home); },
    volUp() { state.muted = false; state.vol = Math.min(40, state.vol + 1); showOsd(); say(`${t.volume} ${state.vol}`); },
    volDown() { state.muted = false; state.vol = Math.max(0, state.vol - 1); showOsd(); say(`${t.volume} ${state.vol}`); },
    mute() { state.muted = !state.muted; showOsd(); say(state.muted ? t.muted : `${t.volume} ${state.vol}`); },
    mic() {
      clearLayer();
      layer = el('div', 'search');
      const field = el('div', 'field');
      const hint = el('span', '', t.listening);
      layer.append(field, hint);
      screen.insertBefore(layer, osd);
      state.view = 'search';
      let i = 0;
      typeTimer = setInterval(() => {
        field.textContent = t.query.slice(0, ++i);
        if (i >= t.query.length) { clearInterval(typeTimer); hint.textContent = t.sent; say(`${t.sent}: ${t.query}`); }
      }, 90);
    },
  };

  const run = (name) => {
    if (!state.on && name !== 'power') { say(t.isOff); return; }
    actions[name]();
  };

  // Como en un mando de verdad: volumen y flechas se repiten si los mantienes pulsados.
  const repeats = new Set(['volUp', 'volDown', 'left', 'right', 'up', 'down']);
  let hold = 0, every = 0;
  const stop = () => { clearTimeout(hold); clearInterval(every); };
  let hint = 0;
  for (const button of stage.querySelectorAll('[data-do]')) {
    const name = button.dataset.do;
    button.addEventListener('click', (e) => {
      clearTimeout(hint);
      if (repeats.has(name) && e.detail !== 0) return; // con ratón o dedo ya actuó en pointerdown
      run(name);
    });
    if (repeats.has(name)) {
      button.addEventListener('pointerdown', () => {
        clearTimeout(hint); stop(); run(name);
        hold = setTimeout(() => { every = setInterval(() => run(name), 110); }, 420);
      });
      for (const end of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(end, stop);
    }
  }

  paint();
  // Al entrar se mueve sola una vez, para que se entienda; en cuanto alguien toca, manda quien toca.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hint = setTimeout(() => { state.at = 1; paint(); }, 2600);
}
