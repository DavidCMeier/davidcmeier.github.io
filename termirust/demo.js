// Demostración de la portada: cuatro sesiones que avanzan solas y, de vez en cuando, una que te espera.
{
  const stage = document.querySelector('.stage');
  const t = JSON.parse(stage.dataset.t);
  const list = stage.querySelector('.list ul'), panes = stage.querySelector('.panes'), title = stage.querySelector('.bar span');
  const call = stage.querySelector('.call'), split = stage.querySelector('.split-key'), status = document.querySelector('#now');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, name, text) => { const e = document.createElement(tag); if (name) e.className = name; if (text) e.textContent = text; return e; };

  // El color es el del proyecto: las dos sesiones de «api» llevan el mismo.
  const sessions = [
    { ...t.login, run: 'claude', c: '#61afef', st: 'work', ctx: 31, tokens: 62, agents: ['Explore'], step: 1 },
    { ...t.cover, run: 'claude', c: '#98c379', st: 'work', ctx: 68, tokens: 136, step: 1 },
    { ...t.shop, run: 'npm test', c: '#c678dd', st: 'work', step: 1 },
    { ...t.server, run: 'npm run dev', c: '#61afef', step: 99 },
  ];
  const [login, cover, shop] = sessions;
  let shown = [2], on = 0;

  const label = { work: t.work, wait: t.wait, done: t.done };
  const rows = sessions.map((s, i) => {
    const button = el('button');
    button.type = 'button';
    button.style.setProperty('--c', s.c);
    button.addEventListener('click', () => { go(i); say(s); });
    const item = el('li');
    item.append(button);
    list.append(item);
    return button;
  });

  // Cada línea es una lista de trozos [color, texto].
  const line = (parts) => parts.map(([name, text]) => el('span', name, text));
  const paint = () => {
    sessions.forEach((s, i) => {
      const row = rows[i];
      row.setAttribute('aria-pressed', String(shown[on] === i));
      row.classList.toggle('shown', shown.includes(i));
      if (s.st === 'wait' && row.dataset.st !== 'wait') { row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); }
      row.dataset.st = s.st || '';
      const pair = (...both) => { const e = el('span', 'pair'); e.append(...both); return e; };
      const parts = [
        pair(el('span', 'name', s.name), el('span', 'st', String(i + 1))),
        pair(el('span', 'run', s.run), el('span', `st ${s.st || ''}`, s.st ? `● ${label[s.st]}` : '')),
        pair(el('span', '', s.dir), el('span', 'branch', s.branch)),
      ];
      if (s.ctx) {
        const gauge = el('span', 'gauge', `${s.ctx}${t.pct}`);
        gauge.style.setProperty('--p', `${s.ctx}%`);
        gauge.append(el('b', '', `${s.tokens}k tokens`));
        parts.push(gauge);
      }
      for (const agent of s.st === 'work' && s.agents || []) parts.push(el('span', 'agent', agent));
      row.replaceChildren(...parts);
    });
    panes.classList.toggle('two', shown.length > 1);
    panes.replaceChildren(...shown.map((index, place) => {
      const s = sessions[index], pane = el('div', place === on ? 'pane on' : 'pane'), head = el('header'), text = el('div', 'text');
      pane.style.setProperty('--c', s.c);
      head.append(el('b', '', s.name), s.run);
      for (const parts of s.lines.slice(0, s.step)) text.append(...line(parts), '\n');
      if (s.answer) text.append('\n', ...line(s.answer), '\n');
      if (s.st === 'wait') {
        text.append('\n', el('span', 'y', s.ask));
        const ask = el('div', 'ask');
        for (const [reply, words] of [['yes', t.yes], ['no', t.no]]) {
          const button = el('button', '', words);
          button.type = 'button';
          button.addEventListener('click', () => answer(s, index, reply));
          ask.append(button);
        }
        text.append(ask);
      } else {
        if (s === shop && !s.st) text.append(el('span', 'p', 'tienda-web'), el('span', 'd', ' ❯ '));
        text.append(el('span', 'cur'));
      }
      pane.append(head, text);
      return pane;
    }));
    const s = sessions[shown[on]];
    title.textContent = `${s.name} — ${s.run}`;
    const waiting = sessions.some((one) => one.st === 'wait');
    call.disabled = !waiting;
    call.firstChild.textContent = waiting ? t.go : t.nobody;
    split.setAttribute('aria-pressed', String(shown.length > 1));
  };

  const go = (index) => {
    const place = shown.indexOf(index);
    if (place < 0) shown[on] = index; else on = place;
    if (sessions[index].st === 'done') sessions[index].st = null;
    paint();
  };
  const say = (s) => { status.textContent = [s.name, s.run, label[s.st], s.st === 'wait' && s.ask].filter(Boolean).join('. '); };
  // Al acabar, solo avisa si no la tenías delante.
  const finish = (s) => { s.st = shown.includes(sessions.indexOf(s)) ? null : 'done'; paint(); };
  const wait = (s) => { s.st = 'wait'; s.step = 99; s.answer = null; paint(); };

  const answer = (s, index, reply) => {
    s.st = 'work';
    paint();
    rows[index].focus({ preventScroll: true });
    setTimeout(() => {
      s.answer = s[reply];
      s.tokens += 3;
      finish(s);
      status.textContent = s.answer.map((part) => part[1]).join('');
      // Le toca preguntar a la otra.
      const other = s === cover ? login : cover;
      other.st = 'work';
      other.answer = null;
      paint();
      setTimeout(() => wait(other), 5200);
    }, 1500);
  };

  call.addEventListener('click', () => {
    const index = sessions.findIndex((s) => s.st === 'wait');
    if (index >= 0) { go(index); say(sessions[index]); }
  });
  split.addEventListener('click', () => {
    if (shown.length > 1) { shown = [shown[on]]; on = 0; } else {
      const next = sessions.findIndex((s, i) => i !== shown[0] && s.st === 'wait');
      shown.push(next < 0 ? (shown[0] + 1) % sessions.length : next);
      if (sessions[shown[1]].st === 'done') sessions[shown[1]].st = null;
    }
    paint();
  });

  if (still) { shop.step = 99; shop.st = null; login.step = 99; wait(cover); } else {
    paint();
    const tick = setInterval(() => {
      if (++shop.step >= shop.lines.length) { clearInterval(tick); finish(shop); }
      login.step = Math.min(login.step + 1, login.lines.length);
      cover.step = Math.min(cover.step + 1, cover.lines.length);
      paint();
    }, 520);
    setTimeout(() => wait(cover), 3600);
  }
}
