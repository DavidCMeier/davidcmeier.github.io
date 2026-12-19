// Demostración de la portada: al pasar de canción en el iPad del líder cambian todos los dispositivos.
{
  const stage = document.querySelector('.stage');
  const t = JSON.parse(stage.dataset.t);
  // Acordes reales y, al lado, las formas con cejilla del guitarrista. Cada número es el ancho del trozo de línea.
  const songs = [
    { title: 'La Bamba', key: 'C', capo: 5, rows: [[['C', 'G', 30], ['F', 'C', 20], ['G', 'D', 34]], [['C', 'G', 38], ['F', 'C', 18], ['G', 'D', 24]], [['C', 'G', 26], ['F', 'C', 24], ['G', 'D', 40]], [['C', 'G', 34], ['F', 'C', 20], ['G', 'D', 22]]] },
    { title: 'Amazing Grace', key: 'G', capo: 5, rows: [[['G', 'D', 26], ['G7', 'D7', 26], ['C', 'G', 20], ['G', 'D', 20]], [['G', 'D', 48], ['D', 'A', 26]], [['G', 'D', 24], ['G7', 'D7', 28], ['C', 'G', 18], ['G', 'D', 22]], [['Em', 'Bm', 26], ['D', 'A', 22], ['G', 'D', 24]]] },
    { title: 'House of the Rising Sun', key: 'Am', capo: 5, rows: [[['Am', 'Em', 22], ['C', 'G', 20], ['D', 'A', 22], ['F', 'C', 20]], [['Am', 'Em', 28], ['C', 'G', 22], ['E', 'B', 26]], [['Am', 'Em', 22], ['C', 'G', 22], ['D', 'A', 18], ['F', 'C', 24]], [['Am', 'Em', 24], ['E', 'B', 24], ['Am', 'Em', 20]]] },
    { title: 'Oh! Susanna', key: 'D', capo: 2, rows: [[['D', 'C', 58], ['A7', 'G7', 28]], [['D', 'C', 34], ['A7', 'G7', 24], ['D', 'C', 20]], [['G', 'F', 40], ['D', 'C', 22], ['A7', 'G7', 24]], [['D', 'C', 34], ['A7', 'G7', 22], ['D', 'C', 26]]] },
  ];
  const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
  const bodies = [...stage.querySelectorAll('[data-who]')];
  const status = document.querySelector('#now');
  let at = 0;

  const show = (announce) => {
    const song = songs[at];
    for (const body of bodies) {
      const who = body.dataset.who, capo = who === 'guitar';
      const box = el('div');
      box.className = 'song';
      box.append(el('strong', song.title), el('em', who === 'voice' ? t.lyrics : capo ? `${t.capo} ${song.capo}` : `${t.key} ${song.key}`));
      for (const row of song.rows) {
        const line = el('div');
        line.className = 'row';
        line.setAttribute('aria-hidden', 'true');
        for (const [chord, shape, width] of row) {
          const part = el('i', capo ? shape : chord);
          part.style.width = width + '%';
          line.append(part);
        }
        box.append(line);
      }
      body.replaceChildren(box);
    }
    stage.querySelector('#pos').textContent = `${at + 1} ${t.of} ${songs.length}`;
    if (announce) status.textContent = `${song.title}. ${t.all}`;
  };
  const move = (step, announce) => { at = (at + step + songs.length) % songs.length; show(announce); };

  // Al entrar cambia sola una vez, para que se entienda; en cuanto alguien toca, manda quien toca.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hint = still ? 0 : setTimeout(() => move(1), 2600);
  stage.querySelector('.next').addEventListener('click', () => { clearTimeout(hint); move(1, true); });
  stage.querySelector('.prev').addEventListener('click', () => { clearTimeout(hint); move(-1, true); });
  show();
}
