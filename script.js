(() => {
  'use strict';

  /* =====================================================
     EDIT THIS PART: names and messages
     Use {her} for her name and {you} for your name.
     Every string is one "page" of dialogue.
     ===================================================== */
  const CONFIG = {
    herName: 'SHEIMA',      // short names look best (max ~8 letters)
    yourName: 'ZAYD',

    // Background music: leave '' to use the built-in chiptune lullaby,
    // or put your own file next to index.html, e.g. 'music.mp3'
    musicFile: '',

    intro: [
      '* ...',
      '* You made it, {her}.',
      '* {you} was waiting for you.',
      '* Your heart fills with determination.'
    ],

    // Random lines shown when it's her turn to pick
    flavor: [
      '* {you} is blushing.',
      '* Suddenly forgot what to say.',
      '* Something feels different in the air.',
      '* {you} can\'t help but smile.',
    ],

    // Shown in ACT > Remember. Replace with your real memories!
    memories: [
      '* The day you two met was his first day in Pano.',
      '* You were the first girl he ever talked to after coming here.',
      '* Your first real conversation was about your countries, sharing stories and admiring the view while everyone else was busy getting drunk.',
      '* Some of his favorite memories are the quiet ones.',
      '* Sitting by the river, listening to music, with nowhere else to be.',
      '* He wouldn\'t mind having a few more days like that.'
    ],

    // If she picks Spare before trying FIGHT, ACT and ITEM
    notYet: [
      '* You want to end it already?',
      '* But {you} has more to show you first.',
      '* (Try FIGHT, ACT and ITEM!)'
    ],

    // The final letter, shown after MERCY > Spare. Write your real message here!
   letter: [
     '* {her}...',
     '* Thank you for being the person you are.',
     '* You have one of the kindest hearts I know.',
     '* You work so hard, yet you always find time to care about the people around you.',
     '* Somehow, even the most ordinary moments feel special with you.',
     '* Holding you in my arms makes the world feel a little quieter.',
     '* I feel incredibly lucky to have you in my life.',
     '* I know things haven\'t always been easy for you.',
     '* And I know there are things you\'ve had to go through on your own.',
     '* But you don\'t have to face everything alone anymore.',
     '* I want to be there for the good days, the bad days, and all the ordinary ones in between.',
     '* If there were a thousand different timelines...',
     '* I\'d still find my way to you.',
     '* You fill me with determination.',
     '* ♥ I love youuuuuuuuuuuuuu. ♥'
]
  };

  const DATA = {
    FIGHT: [
      { label: '{you}', lines: [
        '* You raise your fists...',
        '* ...but they turn into a hug.',
        '* {you} took 0 damage.',
        '* You just can\'t fight someone who adores you.'
      ]}
    ],
    ACT: [
      { label: 'Check', lines: [
       '* {you} - ATK 0 DEF 0',
       '* Has absolutely no chance of resisting {her}.'
      ]},
      { label: 'Smile', lines: [
       '* You smile at {her}.',
       '* {you} suddenly forgets how to act normal.',
       '* It\'s super effective.'
      ]},
      { label: 'Remember', lines: [
       '* You think back on your favorite moments...',
       ...CONFIG.memories.map(m => '* ' + m)
      ]},
      { label: 'Say "I love you"', lines: [
       '* You take a deep breath.',
       '* You say the words.',
       '* {you}\'s HP was fully restored.',
       '* Somehow, hearing it back feels even better.'
      ]}
    ],
    ITEM: [
      { label: 'Hug Coupon', lines: [
        '* You used the Hug Coupon.',
        '* You recovered 99 HP.',
        '* (Valid forever. No expiration date.)'
      ]},
      { label: 'Butterscotch Pie', lines: [
        '* You ate the Butterscotch-Cinnamon Pie.',
        '* Toriel would be proud.',
        '* Your HP was maxed out.'
      ]},
      { label: 'Our Song', lines: [
        '* You played Our Song.',
        '* You and {you} are lost in the moment.',
        '* ...',
        '* You feel safe.'
      ]}
    ],
    MERCY: [
      { label: 'Spare', spare: true, yellow: true },
      { label: 'Flee', lines: [
        '* You try to run away.',
        '* But your heart is in the way.',
        '* You can\'t escape {you}\'s love.'
      ]}
    ]
  };

  const CATS = ['FIGHT', 'ACT', 'ITEM', 'MERCY'];

  /* =====================================================
     Engine (you shouldn't need to touch anything below)
     ===================================================== */
  const $ = s => document.querySelector(s);
  const fmt = s => s.replaceAll('{her}', CONFIG.herName).replaceAll('{you}', CONFIG.yourName);

  const els = {
    title: $('#title'), game: $('#game'), box: $('#box'), text: $('#text'),
    sub: $('#sub'), menu: $('#menu'), btns: [...document.querySelectorAll('.menuBtn')],
    end: $('#end'), endText: $('#endText'), saveBtn: $('#saveBtn'), replayBtn: $('#replayBtn')
  };

  const st = {
    mode: 'title',      // title | dialogue | menu | sub | end
    main: 0, subIdx: 0, subCat: null, subItems: [],
    dlg: null, typing: false, timer: null, visited: {}
  };

  /* ----- typing sound ----- */
  let audioCtx = null;
  let silentTag = null;
  function initAudio() {
    try {
      // iPhone: play through the media channel so the silent switch doesn't mute the game
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      if (!silentTag) {
        silentTag = new Audio('data:audio/wav;base64,UklGRsQPAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
        silentTag.loop = true;
        silentTag.play().catch(() => {});
      }
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { /* no sound, no problem */ }
  }
  function blip() {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = 360 + Math.random() * 70;
    g.gain.value = 0.03;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.04);
  }

  /* ----- background music ----- */
  const music = { started: false, muted: false, timer: null, gain: null, audio: null };
  const MUSIC_VOL = 0.9;                   // music loudness (0 to 1)
  const STEP = 0.32;                       // seconds per eighth note
  const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]; // C, Am, F, G
  const ARP = [0, 1, 2, 1, 0, 1, 2, 1];
  const LEAD = [[79, 76], [76, 72], [77, 72], [74, 79]];
  const freq = m => 440 * Math.pow(2, (m - 69) / 12);

  function tone(f, t, dur, type, vol) {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(music.gain);
    o.start(t); o.stop(t + dur + 0.02);
  }

  let nextTime = 0, step = 0;
  function playStep(n, t) {
    const bar = Math.floor(n / 8) % CHORDS.length;
    const s = n % 8;
    const chord = CHORDS[bar];
    tone(freq(chord[ARP[s]]), t, STEP * 0.9, 'square', 0.08);
    if (s === 0 || s === 4) {
      tone(freq(chord[0] - 12), t, STEP * 3.6, 'triangle', 0.16);
      tone(freq(LEAD[bar][s / 4]), t, STEP * 3.6, 'triangle', 0.12);
    }
  }
  function schedule() {
    while (nextTime < audioCtx.currentTime + 0.4) {
      playStep(step, nextTime);
      nextTime += STEP;
      step = (step + 1) % (8 * CHORDS.length);
    }
  }

  function startMusic() {
    if (music.started) return;
    music.started = true;
    if (CONFIG.musicFile) {
      music.audio = new Audio(CONFIG.musicFile);
      music.audio.loop = true;
      music.audio.volume = 0.4;
      music.audio.muted = music.muted;
      music.audio.play().catch(() => {});
    } else if (audioCtx) {
      music.gain = audioCtx.createGain();
      music.gain.gain.value = music.muted ? 0 : MUSIC_VOL;
      music.gain.connect(audioCtx.destination);
      nextTime = audioCtx.currentTime + 0.1;
      step = 0;
      music.timer = setInterval(schedule, 100);
    }
  }
  function toggleMusic() {
    music.muted = !music.muted;
    if (music.audio) music.audio.muted = music.muted;
    if (music.gain) music.gain.gain.value = music.muted ? 0 : MUSIC_VOL;
    $('#muteBtn').textContent = music.muted ? 'MUSIC: OFF' : 'MUSIC: ON';
  }
  // Pause everything when she switches tabs
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (music.audio) music.audio.pause();
      if (audioCtx) audioCtx.suspend();
    } else {
      if (music.audio && music.started) music.audio.play().catch(() => {});
      if (audioCtx) audioCtx.resume();
    }
  });

  // Phones can suspend audio again: wake it up on any touch
  document.addEventListener('pointerdown', () => {
    if (audioCtx && audioCtx.state !== 'running') audioCtx.resume();
  });

  /* ----- typewriter dialogue ----- */
  function typePage(str) {
    clearInterval(st.timer);
    els.text.hidden = false;
    els.text.textContent = '';
    els.box.dataset.ready = '0';
    st.typing = true;
    let i = 0;
    st.timer = setInterval(() => {
      i++;
      els.text.textContent = str.slice(0, i);
      if (str[i - 1] !== ' ' && i % 2 === 0) blip();
      if (i >= str.length) finishTyping();
    }, 38);
  }
  function finishTyping() {
    clearInterval(st.timer);
    st.typing = false;
    els.text.textContent = st.dlg.pages[st.dlg.p];
    els.box.dataset.ready = '1';
  }
  function dialogue(pages, done) {
    st.mode = 'dialogue';
    st.dlg = { pages: pages.map(fmt), p: 0, done };
    els.sub.hidden = true;
    els.menu.classList.add('locked');
    renderMenu();
    typePage(st.dlg.pages[0]);
  }
  function advance() {
    if (st.typing) { finishTyping(); return; }
    st.dlg.p++;
    if (st.dlg.p < st.dlg.pages.length) {
      typePage(st.dlg.pages[st.dlg.p]);
    } else {
      const done = st.dlg.done;
      st.dlg = null;
      els.box.dataset.ready = '0';
      if (done) done();
    }
  }

  /* ----- menus ----- */
  function renderMenu() {
    els.btns.forEach((b, i) => b.classList.toggle('sel', st.mode !== 'dialogue' && i === st.main));
  }
  function toMenu() {
    st.mode = 'menu';
    els.menu.classList.remove('locked');
    els.sub.hidden = true;
    els.text.hidden = false;
    els.text.textContent = fmt(CONFIG.flavor[Math.floor(Math.random() * CONFIG.flavor.length)]);
    els.box.dataset.ready = '0';
    renderMenu();
  }
  function openSub(cat) {
    st.mode = 'sub';
    st.subCat = cat;
    st.subItems = DATA[cat].concat({ label: 'Back', back: true });
    st.subIdx = 0;
    els.text.hidden = true;
    els.sub.hidden = false;
    renderSub();
    renderMenu();
  }
  function renderSub() {
    els.sub.innerHTML = '';
    st.subItems.forEach((it, i) => {
      const b = document.createElement('button');
      b.className = 'opt' + (i === st.subIdx ? ' sel' : '') + (it.yellow ? ' yellow' : '');
      b.textContent = '* ' + fmt(it.label);
      b.addEventListener('click', e => { e.stopPropagation(); st.subIdx = i; choose(); });
      els.sub.appendChild(b);
    });
  }
  function choose() {
    const it = st.subItems[st.subIdx];
    if (it.back) { toMenu(); return; }
    if (it.spare) {
      const ready = ['FIGHT', 'ACT', 'ITEM'].every(c => st.visited[c]);
      dialogue(ready ? CONFIG.letter : CONFIG.notYet, ready ? showEnd : toMenu);
      return;
    }
    st.visited[st.subCat] = true;
    dialogue(it.lines, startDodge);
  }

  /* ----- save screen ----- */
  function showEnd() {
    st.mode = 'end';
    $('#endName').textContent = CONFIG.herName;
    setHP(MAX_HP);
    els.endText.textContent = 'Your HP was fully restored. Your heart is filled with determination.';
    els.endText.classList.remove('saved');
    els.saveBtn.disabled = false;
    els.saveBtn.classList.add('sel');
    els.replayBtn.classList.remove('sel');
    els.end.hidden = false;
  }
  function save() {
    els.endText.textContent = 'File saved.';
    els.endText.classList.add('saved');
    els.saveBtn.disabled = true;
    els.saveBtn.classList.remove('sel');
    els.replayBtn.classList.add('sel');
  }
  function replay() {
    els.end.hidden = true;
    st.visited = {};
    st.main = 0;
    round = 0;
    dialogue(CONFIG.intro, toMenu);
  }

  /* ----- dodge round: attacks that really hurt (never below 1 HP) ----- */
  const arena = $('#arena'), ax = arena.getContext('2d');
  const MOVE = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r',
                 ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  const held = {};
  const HEART = new Path2D('M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const MAX_HP = 99;
  const ROUND_FRAMES = 330;          // length of one dodge round (60 frames = 1 second)
  let hp = MAX_HP, round = 0;
  const dg = { x: 120, y: 60, t: 0, inv: 0, bullets: [], raf: null };

  function setHP(v) {
    hp = v;
    document.querySelector('.hp i').style.width = (v / MAX_HP * 100) + '%';
    $('#hpNum').textContent = v + ' / ' + MAX_HP;
  }
  function hurtSound() {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = 110;
    g.gain.value = 0.06;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.12);
  }

  function startDodge() {
    st.mode = 'dodge';
    round++;
    els.menu.classList.add('locked');
    els.text.hidden = true;
    els.sub.hidden = true;
    arena.hidden = false;
    Object.assign(dg, { x: 120, y: 60, t: 0, inv: 0, bullets: [] });
    if (!dg.raf) dgLoop();
  }
  function endDodge() {
    cancelAnimationFrame(dg.raf);
    dg.raf = null;
    arena.hidden = true;
    for (const k in held) held[k] = false;
    toMenu();
  }

  function dgLoop() {
    dg.raf = requestAnimationFrame(dgLoop);
    dg.t++;
    // move the heart
    const dx = (held.r ? 1 : 0) - (held.l ? 1 : 0), dy = (held.d ? 1 : 0) - (held.u ? 1 : 0);
    const n = Math.max(1, Math.hypot(dx, dy));
    dg.x = clamp(dg.x + dx / n * 2.2, 8, 232);
    dg.y = clamp(dg.y + dy / n * 2.2, 8, 112);
    // spawn attacks (they get faster every round)
    if (Math.random() < Math.min(0.16, 0.05 + 0.012 * round)) {
      if (Math.random() < 0.7) {
        dg.bullets.push({ x: 8 + Math.random() * 224, y: -4, vx: (Math.random() - 0.5) * 0.6,
                          vy: 1.1 + Math.min(round, 6) * 0.15 + Math.random() * 0.5 });
      } else {
        const left = Math.random() < 0.5;
        dg.bullets.push({ x: left ? -4 : 244, y: 10 + Math.random() * 100,
                          vx: (left ? 1 : -1) * (1.2 + Math.min(round, 6) * 0.1), vy: 0 });
      }
    }
    // move attacks + collisions
    if (dg.inv > 0) dg.inv--;
    dg.bullets = dg.bullets.filter(b => {
      b.x += b.vx; b.y += b.vy;
      if (b.x < -10 || b.x > 250 || b.y > 130) return false;
      if (dg.inv === 0 && Math.hypot(b.x - dg.x, b.y - dg.y) < 7) {
        setHP(Math.max(1, hp - (5 + Math.floor(Math.random() * 5))));   // damage: 5 to 9
        dg.inv = 50;
        hurtSound();
        return false;
      }
      return true;
    });
    // draw
    ax.clearRect(0, 0, 240, 120);
    ax.fillStyle = '#fff';
    dg.bullets.forEach(b => { ax.fillRect(b.x - 1, b.y - 4, 2, 8); ax.fillRect(b.x - 4, b.y - 1, 8, 2); });
    if (dg.inv === 0 || Math.floor(dg.inv / 5) % 2 === 0) {
      ax.save(); ax.translate(dg.x - 7, dg.y - 6); ax.scale(1.5, 1.5);
      ax.fillStyle = '#f00'; ax.fill(HEART); ax.restore();
    }
    if (dg.t < 70) {
      ax.fillStyle = '#ffe600'; ax.font = '10px "Press Start 2P", monospace'; ax.textAlign = 'center';
      ax.fillText('DODGE!', 120, 16);
    }
    if (dg.t >= ROUND_FRAMES) endDodge();
  }
  function aim(e) {
    if (st.mode !== 'dodge') return;
    const r = arena.getBoundingClientRect();
    dg.x = clamp((e.clientX - r.left) * 240 / r.width, 8, 232);
    dg.y = clamp((e.clientY - r.top) * 120 / r.height, 8, 112);
  }
  arena.addEventListener('pointerdown', aim);
  arena.addEventListener('pointermove', aim);
  document.addEventListener('keyup', e => { if (MOVE[e.key]) held[MOVE[e.key]] = false; });

  /* ----- start ----- */
  function start() {
    initAudio();
    startMusic();
    $('#muteBtn').hidden = false;
    els.title.hidden = true;
    els.game.hidden = false;
    dialogue(CONFIG.intro, toMenu);
  }

  /* ----- input ----- */
  $('#muteBtn').addEventListener('click', e => {
    e.stopPropagation();
    toggleMusic();
    e.currentTarget.blur();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'm' || e.key === 'M') { toggleMusic(); return; }
    if (st.mode === 'dodge') {
      if (MOVE[e.key]) { held[MOVE[e.key]] = true; e.preventDefault(); }
      return;
    }
    const confirm = ['Enter', ' ', 'z', 'Z'].includes(e.key);
    const back = ['Escape', 'x', 'X', 'Backspace'].includes(e.key);
    const prev = ['ArrowLeft', 'ArrowUp'].includes(e.key);
    const next = ['ArrowRight', 'ArrowDown'].includes(e.key);
    if (confirm || back || prev || next) e.preventDefault();

    if (st.mode === 'title') { if (confirm) start(); return; }
    if (st.mode === 'dialogue') { if (confirm) advance(); return; }
    if (st.mode === 'menu') {
      if (prev) st.main = (st.main + 3) % 4;
      if (next) st.main = (st.main + 1) % 4;
      if (confirm) openSub(CATS[st.main]);
      renderMenu();
      return;
    }
    if (st.mode === 'sub') {
      const n = st.subItems.length;
      if (prev) st.subIdx = (st.subIdx + n - 1) % n;
      if (next) st.subIdx = (st.subIdx + 1) % n;
      if (confirm) choose();
      if (back) toMenu();
      if (prev || next) renderSub();
      return;
    }
    if (st.mode === 'end') {
      if (confirm) { els.saveBtn.disabled ? replay() : save(); }
    }
  });

  els.title.addEventListener('click', start);
  els.box.addEventListener('click', () => { if (st.mode === 'dialogue') advance(); });
  els.btns.forEach((b, i) => b.addEventListener('click', e => {
    e.stopPropagation();
    if (st.mode === 'menu' || st.mode === 'sub') { st.main = i; openSub(CATS[i]); }
  }));
  els.saveBtn.addEventListener('click', save);
  els.replayBtn.addEventListener('click', replay);

  /* ----- init ----- */
  $('#titleName').textContent = 'For ' + CONFIG.herName + ' ♥';
  $('#herName').textContent = CONFIG.herName;
  document.title = 'For ' + CONFIG.herName + ' ♥';
})();