/* Still Here — scene engine and story logic. See AGENTS.md before editing. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement;
  const body = document.body;
  const sim = () => FX.simLevel();

  /* ================= Settings ================= */
  const SKEY = 'stillhere.settings';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEFAULTS = { motion: prefersReduced ? 'reduced' : 'full', sim: 'full', text: '1', contrast: 'normal', spacing: 'normal', sound: 'off' };
  let settings = { ...DEFAULTS };
  try { settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SKEY) || '{}') }; } catch (e) { /* storage blocked */ }

  function applySettings() {
    Object.entries(settings).forEach(([k, v]) => (html.dataset[k] = v));
    $$('#settings input[type=radio]').forEach(r => (r.checked = settings[r.name] === r.value));
    const sb = $('#btn-sound');
    sb.textContent = settings.sound === 'on' ? 'Sound on' : 'Sound off';
    sb.setAttribute('aria-pressed', String(settings.sound === 'on'));
  }
  function saveSettings() { try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch (e) { /* ignore */ } }
  function setSetting(k, v) {
    const prev = settings[k];
    settings[k] = v; applySettings(); saveSettings();
    if (k === 'motion') FX.mood(body.dataset.act);
    if (k === 'sound') SND.setOn(v === 'on');
    if (k === 'sim' && prev !== v && SCENES[current] && SCENES[current].onSim) SCENES[current].onSim();
  }

  /* ================= Timers (cleared on scene change, paused with settings) ================= */
  let timers = [], paused = false;
  function later(fn, ms) {
    const id = setTimeout(() => { if (paused) return later(fn, 400); fn(); }, ms);
    timers.push(id); return id;
  }
  function every(fn, ms) { const id = setInterval(() => { if (!paused) fn(); }, ms); timers.push(id); return id; }
  function clearTimers() { timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers = []; }

  function announce(msg) { const l = $('#live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 60); }
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 3200);
  }

  /* ================= Scene engine ================= */
  let current = null;
  const SCENES = {};

  function go(id, params = {}) {
    const def = SCENES[id]; if (!def) return;
    if (current && SCENES[current].leave) SCENES[current].leave();
    clearTimers(); FX.wind(null);
    if (id !== 'act2') FX.healAll();
    $$('.scene').forEach(s => s.classList.remove('is-active'));
    const el = $(`.scene[data-scene="${id}"]`);
    el.classList.add('is-active');
    const act = typeof def.act === 'function' ? def.act(params) : def.act;
    body.dataset.act = act;
    FX.mood(act); SND.mood(act);
    current = id;
    window.scrollTo(0, 0);
    try { history.replaceState(null, '', id === 'plan' ? '#plan' : location.pathname + location.search); } catch (e) { /* ignore */ }
    if (FX.motionOK()) anime({ targets: el, opacity: [0, 1], duration: 900, easing: 'easeOutQuad' });
    if (def.enter) def.enter(params, el);
    const h = el.querySelector('[tabindex="-1"]');
    if (h) h.focus({ preventScroll: true });
    if (def.label) announce(def.label);
  }

  /* ================= Prologue ================= */
  SCENES.note = {
    act: 'note', label: 'Still Here. Content note.',
    enter() { if (!SCENES.note.shown) { SCENES.note.shown = true; FX.inkTitle($('#note-h'), 'Still Here', 200); } }
  };

  /* ================= Tale cards ================= */
  const TALES = {
    1: { kicker: 'Act I', title: 'The Tale of the Fading Rooms', line: 'Nell has lived in this house for forty years. Lately, it has started to rearrange itself.', next: 'act1' },
    2: { kicker: 'Act II', title: 'The Tale of the Steady Hand', line: 'Two years on. Nell still knows the house is hers. She isn’t always sure who you are.', next: 'act2' },
    3: { kicker: 'Act III', title: 'The Tale of the Locked Doors', line: 'Eighteen months later, Nell has died. Her life is still out there, behind doors nobody can open.', next: 'act3' },
    4: { kicker: 'Epilogue', title: 'Before the Lights Go Out', line: 'You can’t stop the forgetting. You can leave the doors unlocked.', next: 'plan' }
  };
  SCENES.tale = {
    act: 'tale',
    enter({ n = 1 }) {
      const t = TALES[n];
      const kick = $('#tale-kicker'), line = $('#tale-line'), btn = $('#tale-go'), path = $('.tale-brush path');
      kick.textContent = t.kicker; line.textContent = t.line;
      btn.dataset.next = t.next;
      btn.textContent = n === 4 ? 'See the plan' : 'Begin';
      announce(`${t.kicker}. ${t.title}. ${t.line}`);
      SND.gong();
      if (FX.motionOK()) {
        [kick, line, btn].forEach(e => (e.style.opacity = 0));
        path.style.strokeDashoffset = 420;
        FX.fadeIn(kick, 200, 0);
        FX.inkTitle($('#tale-title'), t.title, 700);
        FX.brush(path, 1500);
        FX.fadeIn(line, 2300);
        FX.fadeIn(btn, 3200).then(() => FX.wind(btn));
      } else {
        FX.inkTitle($('#tale-title'), t.title);
        [kick, line, btn].forEach(e => (e.style.opacity = 1));
        path.style.strokeDashoffset = 0;
      }
    }
  };
  $('#tale-go').addEventListener('click', e => go(e.currentTarget.dataset.next));

  /* ================= Act I: the fading rooms ================= */
  const A1 = {};
  const nell = $('#nell');
  const LETTER_SWAPS = { love: 'live', loves: 'lives', moon: 'spoon', back: 'black', birthday: 'Sunday', darling: 'dear', ruby: 'Rosie', grandma: 'Mum', happy: 'hungry', you: 'Tom', cake: 'cage', big: 'bag', always: 'alright', miss: 'mess', school: 'shoes', presents: 'parents', party: 'pantry', see: 'sea', soon: 'spoon', proud: 'loud', girl: 'curl', play: 'pray' };
  const FILLERS = ['the', 'and', 'Tom', 'when', 'kitchen', 'there'];

  function a1Room(name) {
    $$('.room', nell).forEach(r => (r.hidden = r.dataset.room !== name));
    $$('[data-room-link]').forEach(b => b.setAttribute('aria-current', b.dataset.roomLink === name ? 'page' : 'false'));
    A1.room = name;
    if (name !== 'doorway') A1.fog = { kitchen: 1, garden: 2, letters: 3 }[name];
    $('.room[data-room="garden"]').classList.toggle('fogged', A1.fog >= 2);
    if (name === 'letters' && !A1.kitchenFaded && sim() !== 'off') {
      A1.kitchenFaded = true;
      later(() => { const k = $('[data-room-link="kitchen"]'); FX.swap(k, 'K…').then(() => later(() => FX.fall(k), 2500)); }, 7000);
    }
  }
  function a1Task(text, windTarget) {
    $('#taskbar').textContent = text;
    FX.wind(windTarget || null);
  }
  function a1Unlock(room, text) {
    const b = $(`[data-room-link="${room}"]`);
    b.hidden = false; FX.fadeIn(b, 0, 0);
    a1Task(text, b);
  }
  function a1KitchenDone(msg) {
    if (A1.kitchenDone) return;
    A1.kitchenDone = true;
    a1Unlock('garden', msg || 'Lovely. Now, the garden.');
  }
  function a1Tick() {
    const level = sim(); if (level === 'off') return;
    const p = ({ 1: 0.5, 2: 0.65, 3: 0.8 }[A1.fog] || 0.5) * (level === 'gentle' ? 0.6 : 1);
    const room = $(`.room[data-room="${A1.room}"]`); if (!room) return;
    const ws = $$('w', room);
    if (ws.length && Math.random() < p) {
      const w = ws[Math.floor(Math.random() * ws.length)];
      if (!w.dataset.orig) w.dataset.orig = w.textContent;
      FX.swap(w, w.textContent === w.dataset.orig ? w.dataset.alt : w.dataset.orig);
    }
    if (A1.room === 'kitchen' && Math.random() < 0.45) {
      const ticked = $$('.ingredients input:checked');
      if (ticked.length) { const box = ticked[Math.floor(Math.random() * ticked.length)]; box.checked = false; FX.shake(box.parentElement); }
    }
    if (A1.room === 'garden' && Math.random() < 0.6) a1Shuffle();
  }
  function a1Shuffle() {
    const caps = $$('#photos .cap');
    const i = Math.floor(Math.random() * caps.length);
    let j = Math.floor(Math.random() * caps.length); if (j === i) j = (j + 1) % caps.length;
    const a = caps[i].textContent, b = caps[j].textContent;
    FX.swap(caps[i], b); FX.swap(caps[j], a);
  }

  SCENES.act1 = {
    act: 'dusk', label: 'Act one. Nell’s website.',
    enter() {
      Object.assign(A1, { room: 'kitchen', fog: 1, kitchenDone: false, gardenDone: false, misdirected: {}, clicks: 0, ending: false, kitchenFaded: false });
      FX.restore([nell, ...$$('.fall', nell), ...$$('[data-room-link]'), ...$$('.room', nell)]);
      nell.hidden = false; $('#act1-end').hidden = true;
      $$('w', nell).forEach(w => { if (w.dataset.orig) w.textContent = w.dataset.orig; w.style.cssText = ''; });
      $$('.ingredients input').forEach(i => (i.checked = false));
      const caps = ['Ruby planting sweet peas, May', 'Tom and me, Whitby, 1979', 'The allotment gang', 'Ruby’s first birthday'];
      $$('#photos .photo').forEach((p, i) => { p.classList.remove('is-wrong', 'is-found'); $('.cap', p).textContent = caps[i]; });
      $('#garden-task').textContent = 'Find the photo of you and Tom.';
      $('#card').value = 'Happy 8th birthday, Ruby, my darling. Grandma loves you to the moon and ';
      $('#btn-send').disabled = false;
      $$('[data-room-link]').forEach(b => (b.hidden = b.dataset.roomLink !== 'kitchen'));
      $('.doorway-line').textContent = 'You came in here for something.';
      $('.doorway-sub').textContent = 'What was it?';
      a1Room('kitchen');
      a1Task('You’re Nell. It’s Sunday. Gather what you need for the cake.');
      SCENES.act1.onSim();
      later(() => a1KitchenDone('They keep unticking. Never mind. Let’s go to the garden.'), 30000);
    },
    onSim() {
      if (A1.loop) { clearInterval(A1.loop); A1.loop = null; }
      const level = sim();
      if (level !== 'off') A1.loop = every(a1Tick, level === 'gentle' ? 4800 : 2300);
    }
  };

  nell.addEventListener('click', e => {
    const link = e.target.closest('[data-room-link]');
    if (link && !A1.ending) {
      const target = link.dataset.roomLink;
      if (target === A1.room) return;
      if (sim() !== 'off' && target !== 'kitchen' && !A1.misdirected[target]) {
        A1.misdirected[target] = true;
        a1Room('doorway'); $('#taskbar').textContent = ''; FX.wind(null);
        later(() => {
          a1Room(target);
          if (target === 'garden') a1Task('Oh. The garden. Find the photo of you and Tom.');
          if (target === 'letters') a1Task('Oh, the card. Ruby’s card.', $('#card'));
        }, 3400);
      } else {
        a1Room(target);
        if (target === 'garden' && !A1.gardenDone) a1Task('Find the photo of you and Tom.');
        if (target === 'letters') a1Task('Finish Ruby’s card, then send it.', $('#card'));
      }
      return;
    }
    const photo = e.target.closest('.photo');
    if (photo && !A1.gardenDone) {
      A1.clicks++;
      const found = sim() === 'off' || A1.clicks >= 3 || (photo.dataset.photo === 'tom' && A1.clicks >= 2);
      if (found) {
        A1.gardenDone = true;
        $$('#photos .photo').forEach(p => p.classList.remove('is-wrong'));
        photo.classList.add('is-found');
        FX.swap($('.cap', photo), 'Tom. Of course it’s Tom.');
        $('#garden-task').textContent = 'There he is.';
        a1Unlock('letters', 'Ruby’s birthday is next week. Write her card.');
      } else {
        photo.classList.add('is-wrong'); FX.shake(photo);
        later(() => photo.classList.remove('is-wrong'), 900);
        $('#garden-task').textContent = ['Is this him? No…', 'He was here a minute ago.'][Math.min(A1.clicks - 1, 1)];
        a1Shuffle();
      }
    }
  });

  $('.ingredients').addEventListener('change', () => {
    if ($$('.ingredients input').every(i => i.checked)) a1KitchenDone();
  });

  $('#card').addEventListener('input', e => {
    if (sim() === 'off' || A1.room !== 'letters' || e.data !== ' ') return;
    if (Math.random() > (sim() === 'gentle' ? 0.15 : 0.32)) return;
    const ta = e.target, pos = ta.selectionStart, before = ta.value.slice(0, pos), after = ta.value.slice(pos);
    const m = before.match(/(\S+)(\s)$/); if (!m) return;
    const word = m[1], clean = word.replace(/[^\w']/g, '').toLowerCase();
    const punct = word.match(/[^\w']+$/);
    let repl = LETTER_SWAPS[clean];
    if (!repl) repl = Math.random() < 0.5 ? `${word} ${word}` : FILLERS[Math.floor(Math.random() * FILLERS.length)];
    else if (punct) repl += punct[0];
    const next = before.slice(0, before.length - m[0].length) + repl + m[2];
    ta.value = next + after; ta.selectionStart = ta.selectionEnd = next.length;
  });

  $('#btn-send').addEventListener('click', () => {
    if (A1.ending) return;
    A1.ending = true; $('#btn-send').disabled = true;
    if (A1.loop) { clearInterval(A1.loop); A1.loop = null; }
    a1Task('Sent.');
    later(() => {
      $('.doorway-line').textContent = 'Sent? Did I send it?';
      $('.doorway-sub').textContent = 'Where was I?';
      a1Room('doorway');
      $('#taskbar').textContent = '';
    }, 1400);
    later(() => {
      const pieces = [...$$('.fall', nell), ...$$('.room:not([hidden])', nell)];
      Promise.all(pieces.map((p, i) => FX.fall(p, i * 220))).then(() => {
        nell.hidden = true;
        const end = $('#act1-end');
        FX.fadeIn(end).then(() => FX.wind($('button', end)));
        $('button', end).focus({ preventScroll: true });
        announce($('.act-end-line').textContent);
      });
    }, 4800);
  });

  SCENES.learn1 = { act: 'dusk', label: 'What Nell is living with.' };

  /* ================= Act II: the steady hand ================= */
  const CONVOS = [
    {
      stage: 'Half past six. Nell keeps looking at the front door.',
      says: 'Is Tom back from work yet? His tea’s going cold.',
      choices: [
        { text: '“Mum, Dad died four years ago.”', v: -1, reply: '…What? No. No, he was here this morning. Why would you say that?', why: 'It’s true, but she hears it as new. Each time you tell her, she loses him again.' },
        { text: '“You’re thinking about Dad. What were you making him?”', v: 1, reply: 'Shepherd’s pie. He says it’s the best in Yorkshire. He’s a terrible liar.', why: 'You answered the feeling, not the fact. She gets to be with Tom for a moment, and she’s calm.' },
        { text: '“Don’t you remember? We went to the funeral.”', v: -1, reply: 'Why are you testing me? Stop it. I’m not stupid.', why: 'Quizzing turns a gap into a test she can fail. It brings shame, not memory.' }
      ]
    },
    {
      stage: 'Nell is standing in the hall with her coat on, upset.',
      says: 'Someone’s been in the house. My purse has gone. It’s that woman from next door.',
      choices: [
        { text: '“Nobody took it, Mum. You’ve lost it again.”', v: -1, reply: 'So now I’m a liar as well. You always take their side.', why: 'Blame makes the fear bigger. She can’t remember losing it, so to her, it was taken.' },
        { text: '“That sounds frightening. Let’s look for it together.”', v: 1, reply: 'Oh… it’s in the bread bin. Well. Who put it there?', why: 'You took the fear seriously, then helped. The purse turns up, and nobody is wrong.' },
        { text: '“I’m sure it’s fine. Let’s put the telly on.”', v: 0, reply: 'You never listen to me.', why: 'Distraction can help, but only after the worry has been heard. Here, she feels brushed off.' }
      ]
    },
    {
      stage: 'Nell is in her own armchair, in the house she has lived in for forty years.',
      says: 'I want to go home now, love. Will you take me home?',
      choices: [
        { text: '“You are home! Look, this is your kitchen.”', v: -1, reply: 'This isn’t my kitchen. Why won’t anyone help me?', why: 'Arguing with what she feels makes her feel more lost, not less.' },
        { text: '“It’s late. We can’t go anywhere tonight.”', v: 0, reply: 'Tomorrow, then. Promise me.', why: 'It avoids an argument, but the feeling underneath is still there.' },
        { text: '“Tell me about home. What’s it like?”', v: 1, reply: 'There’s a red door. Mum’s baking. You can hear the sea from my room… Whitby.', why: '“Home” is often a feeling of safety, not a place. Talking about it can bring that feeling back.' }
      ]
    },
    {
      stage: 'The phone rings. Nell answers, then holds it out to you, worried.',
      says: 'He says he’s from the bank. Someone’s taking my money, and he needs my card number and the code to keep it safe.',
      choices: [
        { text: '“Only if he can prove he’s from the bank.”', v: -1, reply: 'He knows my name, and the last four numbers on my card. So he must be.', why: 'Scammers often know personal details. Nothing said on a call can prove it’s the bank.' },
        { text: '“Let me speak to him, Mum.”', v: 1, reply: 'You hang up and call the number on the back of her card. There’s nothing wrong. “Oh, thank goodness. He sounded so nice.”', why: 'Banks never ask for a PIN or full card details over the phone. Hang up and call the number on the card. A lasting power of attorney lets someone she trusts help with her money safely.' },
        { text: '“Don’t be silly, that’s obviously a scam.”', v: 0, reply: 'Don’t call me silly. I’m not a child.', why: 'You stopped the call, but she’s embarrassed, and less likely to tell you next time. Shame keeps people quiet.' }
      ]
    }
  ];
  const LANTERN = ['The lantern has almost gone out.', 'The lantern is burning low.', 'The lantern is steady.', 'The lantern is burning warmly.', 'The lantern is bright.'];
  const A2 = { i: 0, steady: 2, kind: 0, hurt: 0, flicker: null };

  function a2Lantern(animate = true) {
    const s = 0.5 + A2.steady * 0.16;
    A2.base = s;
    $('#lantern').style.setProperty('--glow', (0.15 + A2.steady * 0.18).toFixed(2));
    if (animate && FX.motionOK()) anime({ targets: '#flame', scale: s, duration: 1200, easing: 'easeOutElastic(1, .6)' });
    else $('#flame').style.transform = `scale(${s})`;
    $('#lantern-state').textContent = LANTERN[A2.steady];
  }
  function a2Render() {
    const c = CONVOS[A2.i];
    $('#steps').innerHTML = CONVOS.map((_, i) => `<li class="${i < A2.i ? 'is-done' : i === A2.i ? 'is-now' : ''}"><span class="sr-only">Conversation ${i + 1} of ${CONVOS.length}${i < A2.i ? ', done' : i === A2.i ? ', now' : ''}</span></li>`).join('');
    $('#stage').textContent = c.stage;
    $('#nell-says').textContent = c.says;
    $('#outcome').hidden = true;
    const box = $('#choices'); box.innerHTML = '';
    c.choices.forEach((ch, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'choice'; b.textContent = ch.text; b.dataset.idx = idx; b.setAttribute('aria-pressed', 'false');
      box.appendChild(b);
    });
    if (FX.motionOK()) {
      anime({ targets: ['#stage', '#nell-says'], opacity: [0, 1], translateY: [14, 0], delay: anime.stagger(350), duration: 900, easing: 'easeOutCubic' });
      anime({ targets: '#choices .choice', opacity: [0, 1], translateX: [-12, 0], delay: anime.stagger(140, { start: 900 }), duration: 700, easing: 'easeOutCubic' });
    }
    announce(`${c.stage} Nell says: ${c.says}`);
  }
  $('#choices').addEventListener('click', e => {
    const b = e.target.closest('.choice'); if (!b || b.disabled) return;
    const ch = CONVOS[A2.i].choices[+b.dataset.idx];
    $$('#choices .choice').forEach(x => { x.disabled = true; });
    b.setAttribute('aria-pressed', 'true');
    A2.steady = Math.max(0, Math.min(4, A2.steady + ch.v));
    if (ch.v > 0) { A2.kind++; SND.chime(); FX.healOne(); }
    if (ch.v < 0) { A2.hurt++; SND.thud(); FX.crack(); FX.shake($('#parlour')); }
    a2Lantern();
    $('#nell-reply').textContent = ch.reply;
    const why = $('#why');
    why.innerHTML = `<strong>${ch.v > 0 ? 'Why this helps' : ch.v < 0 ? 'Why this hurts' : 'Why this only half works'}</strong>${ch.why}`;
    why.classList.toggle('is-hurt', ch.v < 0);
    const out = $('#outcome');
    FX.fadeIn(out).then(() => FX.wind($('#btn-next-convo')));
    $('#btn-next-convo').textContent = A2.i === CONVOS.length - 1 ? 'Finish' : 'Next conversation';
    announce(`Nell: ${ch.reply}. ${LANTERN[A2.steady]}`);
    setTimeout(() => $('#btn-next-convo').focus({ preventScroll: false }), 50);
  });
  $('#btn-next-convo').addEventListener('click', () => {
    FX.wind(null);
    A2.i++;
    if (A2.i >= CONVOS.length) return go('learn2');
    a2Render();
    $('#act2-h').focus({ preventScroll: true });
  });

  SCENES.act2 = {
    act: 'night', label: 'Act two. You are Nell’s child.',
    enter() {
      Object.assign(A2, { i: 0, steady: 2, kind: 0, hurt: 0 });
      FX.healAll(); FX.restore([$('#parlour')]);
      a2Lantern(false); a2Render();
      if (FX.motionOK()) every(() => {
        const f = A2.base * (1 + FX.rand(-0.04, 0.04));
        $('#flame').style.transform = `scale(${f.toFixed(3)}) translateY(${FX.rand(-1, 1).toFixed(1)}px)`;
      }, 140);
    }
  };
  SCENES.learn2 = {
    act: 'night', label: 'What helps.',
    enter() {
      $('#kind-count').textContent = A2.i >= CONVOS.length
        ? `You chose the kindest reply ${A2.kind} of ${CONVOS.length} times. Most people get some of these wrong. Carers learn them by getting them wrong too.`
        : 'Five things that help when someone you love is confused.';
      FX.healAll();
    }
  };

  /* ================= Act III: the locked doors ================= */
  const DOORS = [
    { title: 'Her photos', desc: 'Eleven years of Ruby, on Nell’s phone.', locked: 'Her phone needs a passcode that nobody knows.', opened: 'A legacy contact on her phone and photo account, or her passcode in a safe place.' },
    { title: 'Her email', desc: 'Bills, letters, every friend’s address.', locked: 'Nobody knows her password. The provider needs paperwork, and time.', opened: 'A password manager with emergency access for someone she trusts.' },
    { title: 'Her bank account', desc: 'Money for the funeral.', locked: 'Frozen while her estate is sorted out. There’s no will, so the law decides who inherits, and it takes longer.', opened: 'A will, and a note of which banks she used.' },
    { title: 'Her subscriptions', desc: 'Still taking money every month.', locked: 'Nobody knows what she signed up to, so nobody can cancel it.', opened: 'A “where everything is” list, including regular payments.' },
    { title: 'Her social media', desc: 'Friends still wish her happy birthday.', locked: 'Her profile can’t be memorialised or closed without proof and paperwork.', opened: 'A legacy contact on her accounts.' },
    { title: 'Her wishes', desc: 'Which songs she wanted at her funeral.', locked: 'She never said. Everyone guesses, and nobody is sure.', opened: 'Telling someone, or writing it down.' }
  ];
  const A3 = {};
  function a3Clock() {
    const m = Math.floor(A3.t / 60), s = String(A3.t % 60).padStart(2, '0');
    $('#clock-time').textContent = `${m}:${s}`;
    $('#clock').classList.toggle('is-urgent', A3.t <= 20);
  }
  function a3Collapse() {
    if (A3.collapsed) return;
    A3.collapsed = true;
    if (A3.loop) { clearInterval(A3.loop); A3.loop = null; }
    SND.thud();
    $('#ruin-skip').hidden = true;
    const pieces = [...$$('.ruin .fall'), ...$$('#doors .door')].filter(p => p.style.visibility !== 'hidden');
    Promise.all(pieces.map((p, i) => FX.fall(p, i * 140))).then(() => {
      $('#doors').hidden = true;
      const end = $('#ruin-end'); end.hidden = false;
      FX.fadeIn($('#ruin-end-line'));
      announce($('#ruin-end-line').textContent);
      later(() => {
        FX.fadeIn($('#ruin-end-2'));
        later(() => {
          const book = $('#recipe-book');
          FX.fadeIn(book).then(() => FX.wind(book));
          book.focus({ preventScroll: true });
          announce('But one thing is still here. Open Nell’s recipe book.');
        }, 1800);
      }, 2400);
    });
  }
  SCENES.act3 = {
    act: 'ash', label: 'Act three. Nell has died.',
    enter() {
      Object.assign(A3, { tried: 0, collapsed: false, fell: 0 });
      const doors = $('#doors'); doors.hidden = false;
      doors.innerHTML = DOORS.map((d, i) => `
        <button type="button" class="door" data-door="${i}">
          <span class="door-title">${d.title}</span>
          <span class="door-desc">${d.desc}</span>
          <span class="door-lock" hidden><b>Locked.</b> ${d.locked}<span class="opened-by"><strong>What would have opened it:</strong> ${d.opened}</span></span>
        </button>`).join('');
      FX.restore($$('.ruin .fall'));
      ['#ruin-end', '#ruin-end-2', '#recipe-book'].forEach(s => ($(s).hidden = true));
      $('#ruin-end-line').style.cssText = '';
      const level = sim();
      $('#ruin-skip').hidden = level !== 'off';
      A3.t = level === 'gentle' ? 150 : 90; a3Clock();
      if (level !== 'off') {
        const falls = { 70: '.ruin-sub', 52: '.ruin-task', 30: '.ruin-head' };
        A3.loop = every(() => {
          A3.t = Math.max(0, A3.t - 1); a3Clock();
          if (A3.t <= 20 && A3.t > 0) SND.tick();
          if (falls[A3.t]) FX.fall($(falls[A3.t]));
          if (A3.t === 60 || A3.t === 30 || A3.t === 10) announce(`${A3.t} seconds left.`);
          if (A3.t === 0) a3Collapse();
        }, 1000);
      }
      if (FX.motionOK()) anime({ targets: '#doors .door', opacity: [0, 1], translateY: [16, 0], delay: anime.stagger(90), duration: 700, easing: 'easeOutCubic' });
    }
  };
  $('#doors').addEventListener('click', e => {
    const d = e.target.closest('.door'); if (!d || d.classList.contains('is-tried') || A3.collapsed) return;
    d.classList.add('is-tried');
    SND.thud(); FX.shake(d);
    const lock = $('.door-lock', d); FX.fadeIn(lock, 0, 6);
    announce(`Locked. ${DOORS[+d.dataset.door].locked} What would have opened it: ${DOORS[+d.dataset.door].opened}`);
    A3.tried++;
    if (A3.tried === DOORS.length) {
      if (sim() === 'off') later(a3Collapse, 1500);
      else A3.t = Math.min(A3.t, 8);
    }
  });
  $('#ruin-skip').addEventListener('click', a3Collapse);
  $('#recipe-book').addEventListener('click', () => go('letter'));

  /* ================= Nell's letter ================= */
  SCENES.letter = {
    act: 'letter', label: 'A note tucked into the recipe book.',
    enter(_, el) {
      const lines = $$('.letter-line', el), btn = $('.letter-go', el);
      if (FX.motionOK()) {
        [...lines, btn].forEach(l => (l.style.opacity = 0));
        anime({ targets: '#letter-paper', opacity: [0, 1], translateY: [30, 0], rotate: [-2, -0.6], duration: 1400, easing: 'easeOutCubic' });
        lines.forEach((l, i) => FX.fadeIn(l, 900 + i * 1500, 8));
        FX.fadeIn(btn, 900 + lines.length * 1500).then(() => FX.wind(btn));
      } else { [...lines, btn].forEach(l => (l.style.opacity = 1)); }
      SND.chime();
    }
  };

  /* ================= Epilogue: the plan ================= */
  const PKEY = 'stillhere.plan';
  function loadPlan() {
    let ticks = {};
    try { ticks = JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch (e) { /* ignore */ }
    $$('.checks input').forEach(i => (i.checked = !!ticks[i.dataset.id]));
  }
  $('.plan-grid').addEventListener('change', () => {
    const ticks = {}; $$('.checks input').forEach(i => { if (i.checked) ticks[i.dataset.id] = true; });
    try { localStorage.setItem(PKEY, JSON.stringify(ticks)); } catch (e) { /* ignore */ }
  });
  SCENES.plan = {
    act: 'dawn', label: 'Before the lights go out. Your plan.',
    enter(_, el) {
      loadPlan();
      if (FX.motionOK()) anime({ targets: $$('.plan-part', el), opacity: [0, 1], translateY: [20, 0], delay: anime.stagger(160, { start: 300 }), duration: 900, easing: 'easeOutCubic' });
    }
  };
  $('#btn-print').addEventListener('click', () => window.print());
  $('#btn-share').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + '#plan';
    const data = { title: 'Still Here', text: 'A short story about Nell, and a plan for the things she never got round to.', url };
    if (navigator.share) { try { await navigator.share(data); } catch (e) { /* cancelled */ } return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it wherever you like.'); }
    catch (e) { toast(`Copy this link: ${url}`); }
  });
  $('#btn-restart').addEventListener('click', () => go('note'));

  /* ================= Global controls ================= */
  const dlg = $('#settings');
  function openSettings() {
    if (dlg.open) return;
    paused = true; applySettings();
    dlg.showModal();
  }
  dlg.addEventListener('close', () => { paused = false; });
  dlg.addEventListener('change', e => { if (e.target.name) setSetting(e.target.name, e.target.value); });
  $('#btn-settings').addEventListener('click', openSettings);
  $('#btn-sound').addEventListener('click', () => setSetting('sound', settings.sound === 'on' ? 'off' : 'on'));
  $('#btn-skip').addEventListener('click', () => go('plan'));
  $('#btn-begin').addEventListener('click', () => { if (settings.sound === 'on') SND.setOn(true); go('tale', { n: 1 }); });

  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { if (g.hasAttribute('data-close')) dlg.close(); go(g.dataset.go); return; }
    const t = e.target.closest('[data-tale]');
    if (t) { go('tale', { n: +t.dataset.tale }); return; }
    if (e.target.closest('[data-open-settings]')) openSettings();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open) { e.preventDefault(); openSettings(); } });

  /* ================= PWA ================= */
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('#btn-install').hidden = false; });
  $('#btn-install').addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('#btn-install').hidden = true;
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* ================= Start ================= */
  applySettings();
  if (settings.sound === 'on') {
    // browsers need a gesture before sound can start
    const kick = () => { SND.setOn(true); window.removeEventListener('pointerdown', kick); window.removeEventListener('keydown', kick); };
    window.addEventListener('pointerdown', kick); window.addEventListener('keydown', kick);
  }
  go(location.hash === '#plan' ? 'plan' : 'note');
})();
