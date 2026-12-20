// Demostración de la portada: el punto del mapa de ánimo decide los acordes, el color de la página y cómo suena.
// Los acordes, los diagramas y las explicaciones son los que da el motor de Moodal (HarmonyKit) en cada punto del mapa,
// para un verso, con la tensión por defecto. Si cambia el motor, hay que volver a sacarlos.
{
  const stage = document.querySelector('.stage');
  const t = JSON.parse(stage.dataset.t);
  const lang = document.documentElement.lang;
  // El mapa, de arriba (intenso) abajo (calmado) y de izquierda (triste) a derecha (alegre): qué propuesta toca en cada casilla.
  const columns = 9, rows = 5;
  const map = [
    0, 0, 1, 1, 2, 3, 3, 4, 4,
    5, 1, 1, 1, 2, 3, 3, 4, 4,
    6, 6, 7, 7, 8, 9, 10, 10, 4,
    6, 6, 11, 7, 8, 12, 12, 13, 14,
    6, 6, 6, 11, 15, 15, 15, 13, 14,
  ];
  const emotions = {
    es: ["rabia", "desafío", "triunfo", "euforia", "añoranza", "esperanza", "tristeza", "soledad", "melancolía", "agridulce", "nostalgia", "alegría", "ensueño", "ternura", "serenidad"],
    en: ["anger", "defiance", "triumph", "euphoria", "longing", "hope", "sadness", "loneliness", "melancholy", "bittersweet", "nostalgia", "joy", "dreaminess", "tenderness", "serenity"],
  };
  const moods = [
    [0, 1], [1, 0], [1, 0], [1, 2], [1, 2], [2, 3], [3, 2], [3, 2], [3, 2],
    [0, 1], [1, 4], [1, 4], [1, 4], [1, 2], [2, 5], [2, 3], [2, 3], [2, 3],
    [6, 7], [6, 7], [4, 8], [4, 9], [9, 10], [5, 9], [5, 11], [5, 11], [11, 5],
    [6, 7], [6, 7], [7, 8], [8, 10], [10, 9], [12, 10], [12, 13], [13, 12], [13, 14],
    [6, 7], [6, 7], [7, 6], [7, 8], [12, 10], [12, 14], [12, 14], [14, 12], [14, 13],
  ];
  const tempo = [150, 128, 105, 83, 60];
  const ideas = [
    { ids: ["Em", "F", "G", "F"], roman: ["i", "♭II", "♭III", "♭II"], beats: [4, 4, 4, 4],
      es: { key: "Mi frigio", name: "Frigio por grados", chords: ["Mim", "Fa", "Sol", "Fa"], why: "Sube por grados hasta el ♭III y vuelve al ♭II: energía oscura." },
      en: { key: "E Phrygian", name: "Stepwise Phrygian", chords: ["Em", "F", "G", "F"], why: "Climbs by step to the ♭III and turns back to the ♭II: dark energy." } },
    { ids: ["Am7", "D7"], roman: ["i7", "IV7"], beats: [4, 4],
      es: { key: "La dórico", name: "Dórico funky", chords: ["Lam7", "Re7"], why: "i7–IV7: groove menor con esperanza." },
      en: { key: "A Dorian", name: "Funky Dorian", chords: ["Am7", "D7"], why: "i7–IV7: a minor groove with hope." } },
    { ids: ["G7", "C7", "G7", "D7", "C7", "G7"], roman: ["I7", "IV7", "I7", "V7", "IV7", "I7"], beats: [16, 8, 8, 4, 4, 8],
      es: { key: "Sol mixolidio", name: "Blues de 12 compases", chords: ["Sol7", "Do7", "Sol7", "Re7", "Do7", "Sol7"], why: "La forma de 12 compases: I7 cuatro compases, IV7 dos, I7 dos, V7, IV7 y I7 dos. Los tres acordes son de séptima de dominante, pero la séptima es color: no se comportan como dominantes clásicas." },
      en: { key: "G Mixolydian", name: "12-bar blues", chords: ["G7", "C7", "G7", "D7", "C7", "G7"], why: "The 12-bar form: I7 for four bars, IV7 for two, I7 for two, V7 for one, IV7 for one and I7 for two. All three are dominant seventh chords, but the seventh is color: they don’t behave like classical dominants." } },
    { ids: ["G", "F", "Cadd9", "G"], roman: ["I", "♭VII", "IVadd9", "I"], beats: [4, 4, 4, 4],
      es: { key: "Sol mixolidio", name: "Mixolidio rock", chords: ["Sol", "Fa", "Doadd9", "Sol"], why: "El ♭VII ocupa el sitio de la dominante: rock luminoso que no tiene prisa por resolver." },
      en: { key: "G Mixolydian", name: "Mixolydian rock", chords: ["G", "F", "Cadd9", "G"], why: "The ♭VII takes the place of the dominant: bright rock in no hurry to resolve." } },
    { ids: ["G", "D", "Em", "Cadd9"], roman: ["I", "V", "vi", "IVadd9"], beats: [4, 4, 4, 4],
      es: { key: "Sol mayor", name: "Pop I–V–vi–IV", chords: ["Sol", "Re", "Mim", "Doadd9"], why: "I–V–vi–IV, una de las progresiones más usadas del pop (en inglés, «Axis progression»): luminosa y abierta." },
      en: { key: "G major", name: "Pop I–V–vi–IV", chords: ["G", "D", "Em", "Cadd9"], why: "I–V–vi–IV, one of the most used progressions in pop (the “Axis progression”): bright and open." } },
    { ids: ["Am", "G", "F", "Em"], roman: ["iv", "♭III", "♭II", "i"], beats: [4, 4, 4, 4],
      es: { key: "Mi frigio", name: "Descenso frigio", chords: ["Lam", "Sol", "Fa", "Mim"], why: "iv–♭III–♭II–i: baja por grados hasta la tónica menor y cierra con el semitono frigio ♭II–i." },
      en: { key: "E Phrygian", name: "Phrygian descent", chords: ["Am", "G", "F", "Em"], why: "iv–♭III–♭II–i: steps down to the minor tonic and closes with the Phrygian half step ♭II–i." } },
    { ids: ["Am", "Dm", "Em", "Am"], roman: ["i", "iv", "v", "i"], beats: [4, 4, 4, 4],
      es: { key: "La menor", name: "Cadencia menor natural", chords: ["Lam", "Rem", "Mim", "Lam"], why: "Con el v menor no hay sensible: tristeza antigua, de canción popular." },
      en: { key: "A minor", name: "Natural minor cadence", chords: ["Am", "Dm", "Em", "Am"], why: "With the minor v there is no leading tone: an old sadness, like a folk song." } },
    { ids: ["Am", "C", "G", "D"], roman: ["i", "♭III", "♭VII", "IV"], beats: [4, 4, 4, 4],
      es: { key: "La dórico", name: "Bucle dórico", chords: ["Lam", "Do", "Sol", "Re"], why: "i–♭III–♭VII–IV, el bucle de «Mad World» (Tears for Fears): el IV mayor final trae la 6.ª dórica." },
      en: { key: "A Dorian", name: "Dorian loop", chords: ["Am", "C", "G", "D"], why: "i–♭III–♭VII–IV, the loop of “Mad World” (Tears for Fears): the major IV at the end brings the Dorian 6th." } },
    { ids: ["Am", "D", "Am"], roman: ["i", "IV", "i"], beats: [4, 4, 8],
      es: { key: "La dórico", name: "Vamp dórico", chords: ["Lam", "Re", "Lam"], why: "El IV mayor lleva la 6.ª mayor del dórico: una ventana de luz en el menor." },
      en: { key: "A Dorian", name: "Dorian vamp", chords: ["Am", "D", "Am"], why: "The major IV carries the major 6th of Dorian: a window of light in a minor key." } },
    { ids: ["Am", "C", "D", "Am"], roman: ["i", "♭III", "IV", "i"], beats: [4, 4, 4, 4],
      es: { key: "La dórico", name: "Dórico épico", chords: ["Lam", "Do", "Re", "Lam"], why: "♭III y IV mayores sobre la tónica menor: nostalgia con fuerza." },
      en: { key: "A Dorian", name: "Epic Dorian", chords: ["Am", "C", "D", "Am"], why: "Major ♭III and IV around the minor tonic: nostalgia with drive." } },
    { ids: ["G", "Cadd9", "Em", "D7"], roman: ["I", "IVadd9", "vi", "V7"], beats: [4, 4, 4, 4],
      es: { key: "Sol mayor", name: "Pop con V final", chords: ["Sol", "Doadd9", "Mim", "Re7"], why: "Termina en la dominante: el bucle siempre pide volver a I." },
      en: { key: "G major", name: "Pop ending on V", chords: ["G", "Cadd9", "Em", "D7"], why: "Ends on the dominant: the loop always wants to go back to I." } },
    { ids: ["Am", "Em"], roman: ["i", "v"], beats: [4, 4],
      es: { key: "La menor", name: "Vaivén menor", chords: ["Lam", "Mim"], why: "Dos acordes menores: introspección sin prisa." },
      en: { key: "A minor", name: "Minor sway", chords: ["Am", "Em"], why: "Two minor chords: unhurried introspection." } },
    { ids: ["C", "Em", "D", "C"], roman: ["I", "iii", "II", "I"], beats: [4, 4, 4, 4],
      es: { key: "Do lidio", name: "Lidio que vuelve", chords: ["Do", "Mim", "Re", "Do"], why: "Del iii baja al II y a casa: el ♯4 aparece justo antes de volver a la tónica." },
      en: { key: "C Lydian", name: "Lydian return", chords: ["C", "Em", "D", "C"], why: "From iii down to II and home: the ♯4 appears right before the return to the tonic." } },
    { ids: ["Gmaj7", "Cmaj7"], roman: ["Imaj7", "IVmaj7"], beats: [4, 4],
      es: { key: "Sol mayor", name: "Vaivén maj7", chords: ["Solmaj7", "Domaj7"], why: "Dos cuatriadas mayores que se balancean: suave, flotante, nocturno." },
      en: { key: "G major", name: "Maj7 sway", chords: ["Gmaj7", "Cmaj7"], why: "Two major seventh chords that sway back and forth: soft, floating, nocturnal." } },
    { ids: ["Am7", "D7", "Gmaj7"], roman: ["ii7", "V7", "Imaj7"], beats: [4, 4, 8],
      es: { key: "Sol mayor", name: "ii–V–I", chords: ["Lam7", "Re7", "Solmaj7"], why: "La cadencia más usada del jazz: el ii prepara, el V tensa y el I resuelve." },
      en: { key: "G major", name: "ii–V–I", chords: ["Am7", "D7", "Gmaj7"], why: "The most used cadence in jazz: ii prepares, V adds tension and I resolves." } },
    { ids: ["C", "D/C", "C"], roman: ["I", "II", "I"], beats: [4, 4, 8],
      es: { key: "Do lidio", name: "Lidio sobre pedal", chords: ["Do", "Re/Do", "Do"], why: "El II mayor sobre el bajo de la tónica: una forma muy directa de oír el ♯4 del lidio." },
      en: { key: "C Lydian", name: "Lydian over a pedal", chords: ["C", "D/C", "C"], why: "The major II over the tonic in the bass: a very direct way to hear the Lydian ♯4." } },
  ];
  // Cada acorde: trastes de la 6.ª a la 1.ª cuerda, dedo de cada cuerda y qué nota es la fundamental (0 = Do).
  const shapes = {
    Am: ['x02210', '002310', 9],
    Am7: ['x02010', '002010', 9],
    C: ['x32010', '032010', 0],
    C7: ['x32310', '032410', 0],
    Cadd9: ['x32033', '021034', 0],
    Cmaj7: ['x32000', '032000', 0],
    D: ['xx0232', '000132', 2],
    "D/C": ['x30232', '030142', 2],
    D7: ['xx0212', '000213', 2],
    Dm: ['xx0231', '000231', 2],
    Em: ['022000', '023000', 4],
    F: ['133211', '134211', 5],
    G: ['320003', '210003', 7],
    G7: ['320001', '320001', 7],
    Gmaj7: ['320002', '320001', 7],
  };
  const tuning = [40, 45, 50, 55, 59, 64];

  // Los colores del mapa de la app: arriba lo intenso, a la izquierda lo triste.
  const field = [[0xFF5F73, 0xF07AB0, 0xFF8C4F], [0xA99BFF, 0xC4AFC0, 0xF4B154], [0x8C9DFF, 0x93AECD, 0x5FD0B5]]
    .map((row) => row.map((hex) => [hex >> 16, (hex >> 8) & 255, hex & 255]));
  const tint = (valence, arousal) => {
    const gx = valence + 1, gy = (1 - arousal) * 2;
    const c = Math.min(1, Math.floor(gx)), r = Math.min(1, Math.floor(gy)), fx = gx - c, fy = gy - r;
    const mix = (a, b, f) => a.map((value, i) => value + (b[i] - value) * f);
    return mix(mix(field[r][c], field[r][c + 1], fx), mix(field[r + 1][c], field[r + 1][c + 1], fx), fy).map(Math.round);
  };

  const $ = (selector) => stage.querySelector(selector);
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const pad = $('.pad'), dot = $('.dot'), play = $('.play'), list = $('.chords');
  const [moodInput, powerInput] = pad.querySelectorAll('input');
  const status = document.querySelector('#now'), theme = document.querySelector('meta[name="theme-color"]');
  const at = { valence: .14, arousal: .88 };
  let shown = -1, row = 0;

  // «Doadd9» se escribe como en la app: Do y, pequeño y arriba, add9.
  const symbol = (text) => {
    const [, root, rest] = text.match(/^((?:Sol|Do|Re|Mi|Fa|La|Si|[A-G])m?(?!aj))(.*)$/);
    const b = el('b', root);
    if (rest) b.append(rest.startsWith('/') ? rest : el('sup', rest));
    return b;
  };

  const diagram = ([frets, fingers, root]) => {
    const x = (string) => 8 + string * 10, y = (fret) => 15 + fret * 13;
    let out = '';
    for (let s = 0; s < 6; s++) out += `<path d="M${x(s)} 15V67" stroke="#ffffff80"/>`;
    for (let f = 1; f < 5; f++) out += `<path d="M8 ${y(f)}H58" stroke="#ffffff80"/>`;
    out += '<path d="M7 15H59" stroke="#fff" stroke-width="3"/>';
    const held = [...fingers].map((finger, s) => finger === '1' ? s : -1).filter((s) => s >= 0);
    if (held.length > 1) out += `<path d="M${x(held[0])} ${y(frets[held[0]] - .5)}H${x(held.at(-1))}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
    [...frets].forEach((fret, s) => {
      const color = fret !== 'x' && (tuning[s] + +fret) % 12 === root ? '#ff8a4f' : '#fff';
      if (fret === 'x') out += `<path d="m${x(s) - 2.5} 5 5 5m0-5-5 5" stroke="#ffffffb0"/>`;
      else if (fret === '0') out += `<circle cx="${x(s)}" cy="7.5" r="2.8" fill="none" stroke="${color}"/>`;
      else out += `<circle cx="${x(s)}" cy="${y(fret - .5)}" r="4" fill="${color}"/>`;
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 66 70');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', [...frets].join(' '));
    svg.innerHTML = out;
    return svg;
  };

  const word = (value, limits, words) => words[limits.filter((limit) => value >= limit).length];
  const paint = (announce) => {
    const c = Math.round((at.valence + 1) / 2 * (columns - 1)), r = Math.round((1 - at.arousal) * (rows - 1));
    const color = `rgb(${tint(at.valence, at.arousal)})`;
    document.documentElement.style.setProperty('--mood', color);
    theme.content = color;
    dot.style.left = `${(at.valence + 1) * 50}%`;
    dot.style.top = `${(1 - at.arousal) * 100}%`;
    const mood = word(at.valence, [-.55, -.2, .2, .55], t.mood), power = word(at.arousal, [.2, .4, .6, .8], t.power);
    moodInput.value = at.valence; moodInput.setAttribute('aria-valuetext', mood);
    powerInput.value = at.arousal; powerInput.setAttribute('aria-valuetext', power);
    const names = moods[r * columns + c].map((i) => emotions[lang][i]).join(' · ');
    $('.words').textContent = names[0].toUpperCase() + names.slice(1);

    const next = map[r * columns + c], idea = ideas[next], text = idea[lang];
    const changed = next !== shown || r !== row;
    row = r;
    if (next !== shown) {
      shown = next;
      $('.key').textContent = text.key;
      $('.name').textContent = text.name;
      list.classList.toggle('many', idea.beats.length > 4);
      list.replaceChildren(...text.chords.map((chord, i) => {
        const item = el('li', '', 'swap');
        item.style.animationDelay = `${i * 45}ms`;
        item.append(symbol(chord), el('span', idea.roman[i]));
        return item;
      }));
      $('.shapes').replaceChildren(...[...new Set(idea.ids)].map((id) => {
        const box = el('div', text.chords[idea.ids.indexOf(id)]);
        box.append(diagram(shapes[id]));
        return box;
      }));
      $('.why').textContent = text.why;
    }
    if (announce) status.textContent = `${names}. ${text.key}: ${text.chords.join(', ')}.`;
    return changed;
  };

  // Una guitarra hecha en el navegador: cada cuerda es un poco de ruido que se va apagando (Karplus-Strong).
  let audio, output, strings = {}, timers = [], voices = [], rest = 0;
  const string = (midi) => strings[midi] ??= (() => {
    const frequency = 440 * 2 ** ((midi - 69) / 12), size = Math.round(audio.sampleRate / frequency + .5);
    const ring = new Float32Array(size), buffer = audio.createBuffer(1, audio.sampleRate * 2.4, audio.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0, last = 0; i < size; i++) ring[i] = last = last * .45 + (Math.random() * 2 - 1) * .55;
    for (let i = 0, k = 0; i < data.length; i++) {
      const after = (k + 1) % size;
      data[i] = ring[k];
      ring[k] = (ring[k] + ring[after]) * .4985;
      k = after;
    }
    return { buffer, rate: frequency * (size - .5) / audio.sampleRate };
  })();
  const stop = () => {
    timers.forEach(clearTimeout);
    timers = [];
    if (output) {
      output.gain.setTargetAtTime(0, audio.currentTime, .03);
      output = null;
      for (const voice of voices) voice.stop(audio.currentTime + .2);
      voices = [];
      rest = setTimeout(() => audio.suspend(), 600);
    }
    play.classList.remove('on');
    play.textContent = t.play;
    list.querySelectorAll('.on').forEach((item) => item.classList.remove('on'));
  };
  const start = () => {
    stop();
    clearTimeout(rest);
    // Sin esto, un iPhone en silencio no deja oír la demostración.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
    audio.resume();
    const playing = shown, idea = ideas[playing], beat = 60 / tempo[row], begin = audio.currentTime + .08;
    const bus = output = audio.createGain(), filter = audio.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 2200 + (rows - row) * 500;
    bus.gain.value = .34;
    bus.connect(filter).connect(audio.destination);
    let beats = 0;
    idea.ids.forEach((id, index) => {
      const notes = [...shapes[id][0]].flatMap((fret, s) => fret === 'x' ? [] : tuning[s] + +fret);
      const from = begin + beats * beat, length = idea.beats[index] * beat, hand = audio.createGain();
      hand.connect(bus);
      hand.gain.setValueAtTime(1, from + length - .03);
      hand.gain.linearRampToValueAtTime(0, from + length + .12);
      const pluck = (midi, when, volume) => {
        const source = audio.createBufferSource(), level = audio.createGain(), { buffer, rate } = string(midi);
        source.buffer = buffer; source.playbackRate.value = rate; level.gain.value = volume;
        source.connect(level).connect(hand);
        source.start(when);
        voices.push(source);
      };
      // Lo intenso se rasguea; lo calmado se toca en arpegio.
      for (let b = 0; b < idea.beats[index]; b += row < 2 ? 1 : row === 2 ? 2 : .5) {
        const when = from + b * beat;
        if (row > 2) {
          const turn = [0, 2, 3, 4, 3, 2, 1, 2][(b * 2) % 8];
          pluck(notes[Math.min(turn, notes.length - 1)], when, b % 4 === 0 ? .95 : .7);
        } else notes.forEach((midi, i) => pluck(midi, when + i * .016, b % 4 === 0 ? .62 : .42));
      }
      timers.push(setTimeout(() => {
        list.querySelectorAll('.on').forEach((item) => item.classList.remove('on'));
        // Mientras se arrastra el punto puede haber ya otros acordes en pantalla.
        if (shown === playing) list.children[index].classList.add('on');
      }, (from - audio.currentTime) * 1000));
      beats += idea.beats[index];
    });
    timers.push(setTimeout(stop, (begin - audio.currentTime + beats * beat + .4) * 1000));
    play.classList.add('on');
    play.textContent = t.stop;
  };

  // El mapa, pintado con los mismos colores que la app.
  const canvas = pad.querySelector('canvas'), pen = canvas.getContext('2d'), image = pen.createImageData(canvas.width, canvas.height);
  for (let y = 0, i = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++, i += 4)
    image.data.set([...tint(x / (canvas.width - 1) * 2 - 1, 1 - y / (canvas.height - 1)), 255], i);
  pen.putImageData(image, 0, 0);

  let hint = 0;
  const settle = () => { const changed = paint(true); if (changed && output) start(); };
  const place = (event) => {
    const box = pad.getBoundingClientRect(), clamp = (value) => Math.min(1, Math.max(0, value));
    at.valence = clamp((event.clientX - box.left) / box.width) * 2 - 1;
    at.arousal = 1 - clamp((event.clientY - box.top) / box.height);
  };
  // Con el dedo se arrastra el punto, como en la app: el resto del mapa deja desplazar la página. Con el ratón, todo el mapa.
  let dragging = null, before = '';
  pad.addEventListener('pointerdown', (event) => {
    if (event.button || event.ctrlKey || dragging !== null || (event.pointerType !== 'mouse' && !dot.contains(event.target))) return;
    clearTimeout(hint);
    event.preventDefault();
    dragging = event.pointerId;
    before = `${shown} ${row}`;
    pad.setPointerCapture(event.pointerId);
    pad.classList.add('drag');
    place(event); paint();
  });
  pad.addEventListener('pointermove', (event) => {
    if (event.pointerId !== dragging) return;
    if (!event.buttons) return drop(event);
    place(event); paint();
  });
  const drop = (event) => {
    if (event.pointerId !== dragging) return;
    dragging = null;
    pad.classList.remove('drag');
    paint(true);
    if (output && before !== `${shown} ${row}`) start();
  };
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(end, drop);
  pad.addEventListener('click', (event) => {
    if (event.pointerType === 'mouse' || dot.contains(event.target) || event.target.matches('input')) return;
    clearTimeout(hint); place(event); settle();
  });
  // Con el teclado, el mapa son dos deslizadores: ánimo e intensidad.
  moodInput.addEventListener('input', () => { clearTimeout(hint); at.valence = +moodInput.value; settle(); });
  powerInput.addEventListener('input', () => { clearTimeout(hint); at.arousal = +powerInput.value; settle(); });
  play.addEventListener('click', () => { clearTimeout(hint); if (output) stop(); else start(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  paint();
  // Al entrar se mueve solo una vez, para que se entienda; en cuanto alguien toca, manda quien toca.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hint = setTimeout(() => { at.valence = -.5; at.arousal = .5; paint(); }, 2600);
}
