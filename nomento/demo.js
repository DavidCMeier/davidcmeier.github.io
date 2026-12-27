// Los atajos y la descarga principal, según el equipo del que mira.
const windows = /Win/.test(navigator.userAgentData?.platform || navigator.platform);
if (windows) {
  for (const key of document.querySelectorAll('[data-win]')) key.textContent = key.dataset.win;
  for (const both of document.querySelectorAll('.gets')) {
    const [mac, win] = both.children;
    if (!win) continue;
    mac.classList.add('line');
    win.classList.remove('line');
    both.prepend(win);
  }
}

// Demostración de la portada: escribes, cierras sin guardar y, al abrir, todo sigue ahí.
// El texto solo vive en esta página: no se guarda ni se envía.
{
  const stage = document.querySelector('.stage');
  const t = JSON.parse(stage.dataset.t);
  const $ = (name) => stage.querySelector(name);
  const list = $('.tabs ul'), area = $('textarea'), state = $('.state'), win = $('.win'), gone = $('.gone');
  const quit = $('.quit'), hint = $('.hint'), status = document.querySelector('#now');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const notes = [{ text: t.first, at: t.first.length }, { text: '', at: 0 }];
  let on = 1, saving, typing, typed = false;

  // Como en la app: la pestaña enseña la primera línea que tenga algo.
  const title = (note) => note.text.split('\n').map((line) => line.trim()).find(Boolean) || t.untitled;
  const tabs = () => {
    while (list.children.length < notes.length) {
      const item = document.createElement('li'), button = document.createElement('button');
      const index = list.children.length;
      button.type = 'button';
      button.addEventListener('click', () => { keep(); show(index); area.focus({ preventScroll: true }); });
      item.append(button);
      list.append(item);
    }
    notes.forEach((note, i) => {
      const button = list.children[i].firstChild;
      button.textContent = title(note);
      button.setAttribute('aria-pressed', String(i === on));
    });
    $('.new').disabled = notes.length > 3;
  };
  const keep = () => { notes[on].at = area.selectionStart; notes[on].scroll = area.scrollTop; };
  const show = (index) => {
    on = index;
    const note = notes[on];
    area.value = note.text;
    area.setSelectionRange(note.at, note.at);
    area.scrollTop = note.scroll || 0;
    tabs();
  };
  const changed = () => {
    notes[on].text = area.value;
    tabs();
    state.textContent = t.saving;
    clearTimeout(saving);
    saving = setTimeout(() => { state.textContent = t.saved; }, 300);
  };

  area.addEventListener('input', () => { typed = true; changed(); });
  $('.new').addEventListener('click', () => { keep(); notes.push({ text: '', at: 0 }); show(notes.length - 1); area.focus({ preventScroll: true }); });

  quit.addEventListener('click', () => {
    typed = true;
    stop();
    keep();
    win.classList.add('shut');
    quit.disabled = true;
    setTimeout(() => {
      win.hidden = true;
      gone.hidden = false;
      gone.querySelector('button').focus({ preventScroll: true });
      status.textContent = t.closed;
    }, still ? 0 : 200);
  });
  gone.querySelector('button').addEventListener('click', () => {
    gone.hidden = true;
    win.hidden = false;
    void win.offsetWidth;
    win.classList.remove('shut');
    quit.disabled = false;
    show(on);
    // En un móvil saldría el teclado y taparía la nota.
    if (matchMedia('(pointer: fine)').matches) area.focus({ preventScroll: true }); else quit.focus({ preventScroll: true });
    hint.textContent = t.back;
    status.textContent = t.back;
  });

  // Si nadie toca nada, se escribe sola una nota para que se vea la pestaña coger su nombre.
  const stop = () => { clearInterval(typing); typing = null; };
  for (const event of ['pointerdown', 'keydown', 'focusin']) stage.addEventListener(event, stop);
  const write = () => {
    if (typed || document.activeElement === area) return;
    let count = 0;
    typing = setInterval(() => {
      area.value = t.demo.slice(0, ++count);
      changed();
      notes[on].at = count;
      if (count >= t.demo.length) stop();
    }, 55);
  };
  if (still) notes[1] = { text: t.demo, at: t.demo.length };
  show(1);
  if (!still) new IntersectionObserver((seen, watch) => {
    if (!seen.some((one) => one.isIntersecting)) return;
    watch.disconnect();
    setTimeout(write, 900);
  }, { threshold: .4 }).observe(stage);
}
