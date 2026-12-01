/* Still Here: one shared story state for walking, touch and semantic room view. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const SAVE = 'stillhere.sunday.v1', PREFS = 'stillhere.access.v1';
  const keys = ['keyUp', 'keyLeft', 'keyDown', 'keyRight', 'keyInteract'];
  const defaults = { text: 'normal', contrast: false, spacing: false,
    motion: matchMedia('(prefers-reduced-motion: reduce)').matches, audio: 'off',
    music: 35, ambience: 40, effects: 30, mono: false, view: 'world', hand: 'right',
    touchSize: 'normal', showTouch: false, touchMode: 'hold',
    keyUp: 'w', keyLeft: 'a', keyDown: 's', keyRight: 'd', keyInteract: 'e' };
  const choices = ['Ask someone what would help them feel included.',
    'Make a little time for someone I care about.', 'Let myself have company or quiet, without judging it.',
    'Nothing to choose today.'];
  const flagNames = new Set(Object.values(SHStory.nodes).flatMap(n => n.choices.flatMap(c => c.effects || [])));
  let storageOK = true, inGrief = false, returnLocation = null, manualPaused = false, nearby = null;
  let currentNode = null, lastTrigger = null;
  const timers = new Set();
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { storageOK = false; return null; } }
  const raw = read(SAVE), savedSettings = read(PREFS);
  const state = { version: 1, started: !!(raw && raw.version === 1 && raw.started), room: 'kitchen', player: null, flags: {}, takeaway: 3 };
  if (raw && raw.version === 1) {
    if (Object.hasOwn(SHWorld.rooms, raw.room)) state.room = raw.room;
    if (raw.player && Number.isFinite(raw.player.x) && Number.isFinite(raw.player.y)) state.player = raw.player;
    for (const key of flagNames) if (raw.flags && raw.flags[key] === true) state.flags[key] = true;
    if (Number.isInteger(raw.takeaway) && raw.takeaway >= 0 && raw.takeaway < choices.length) state.takeaway = raw.takeaway;
  }
  const settings = { ...defaults };
  const options = { text: ['normal', 'large', 'larger'], audio: ['off', 'calm', 'immersive', 'custom'],
    view: ['world', 'room'], hand: ['left', 'right'], touchSize: ['normal', 'large'], touchMode: ['hold', 'step'] };
  if (savedSettings && typeof savedSettings === 'object') {
    for (const [key, value] of Object.entries(defaults)) {
      const candidate = savedSettings[key];
      if (options[key] && options[key].includes(candidate)) settings[key] = candidate;
      else if (typeof value === 'boolean' && typeof candidate === 'boolean') settings[key] = candidate;
      else if (typeof value === 'number' && Number.isFinite(candidate)) settings[key] = Math.max(0, Math.min(100, candidate));
    }
    if (keys.every(k => typeof savedSettings[k] === 'string' && /^[a-z0-9]$/i.test(savedSettings[k])) && new Set(keys.map(k => savedSettings[k].toLowerCase())).size === 5)
      for (const k of keys) settings[k] = savedSettings[k].toLowerCase();
  }
  const sound = SHSound.create();
  let world;
  try { world = SHWorld.create($('world-canvas'), { onInteract: interact, onTarget: target => {
    nearby = target;
    $('nearby-button').textContent = target ? target.label : 'Walk closer to explore';
    $('nearby-button').disabled = !target;
    $('world-prompt').querySelector('span').textContent = target ? target.label : 'Walk up to someone or something';
  } }); } catch (_) {
    // The story remains usable when canvas is unavailable (including privacy settings).
    const noop = () => {};
    world = { setInput: noop, setPaused: noop, setReducedMotion: noop, setRoom: noop,
      setFlags: noop, step: noop, interact: noop, destroy: noop, getPlayer: () => null };
    settings.view = 'room'; $('world-view-button').disabled = true;
    $('settings-form').elements.view.querySelector('option[value="world"]').disabled = true;
    announce('Walking view is unavailable. All story choices are available in room view.');
  }
  function announce(message) { $('live').textContent = message; }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); storageOK = true; }
    catch (_) { storageOK = false; }
    $('save-status').textContent = storageOK ? 'Saved on this device only' : 'Saving unavailable — keep this tab open to keep your progress';
  }
  function save() {
    if (!inGrief) state.player = world.getPlayer();
    write(SAVE, inGrief && returnLocation ? { ...state, room: returnLocation.room, player: returnLocation.player } : state);
  }
  function stopInput() { for (const d of ['up', 'left', 'down', 'right']) world.setInput(d, false); }
  function syncPause() {
    const modal = !!document.querySelector('dialog[open]');
    world.setPaused(manualPaused || modal || document.hidden);
    sound.setPaused(manualPaused || modal || document.hidden);
    document.body.classList.toggle('has-dialog', modal);
    $('pause-cover').hidden = !manualPaused;
    $('pause-button').setAttribute('aria-pressed', String(manualPaused));
    $('pause-button').textContent = manualPaused ? 'Resume' : 'Pause';
    if (modal || manualPaused) stopInput();
  }
  function open(id) { const dialog = $(id); if (!dialog.open) dialog.showModal(); syncPause(); }
  function close(id) { $(id).close(); syncPause(); }
  for (const dialog of all('dialog')) {
    dialog.addEventListener('close', syncPause);
    dialog.addEventListener('cancel', () => later(syncPause, 0));
  }
  for (const button of all('[data-close-dialog]')) button.addEventListener('click', () => close(button.closest('dialog').id));
  function fillSettings() {
    const form = $('settings-form');
    for (const [key, value] of Object.entries(settings)) {
      const control = form.elements.namedItem(key);
      if (control.type === 'checkbox') control.checked = value; else control.value = value;
    }
  }
  function applySettings() {
    const html = document.documentElement;
    for (const key of ['text', 'contrast', 'spacing', 'view', 'hand', 'touchSize', 'showTouch']) html.dataset[key] = settings[key];
    html.dataset.motion = settings.motion ? 'reduced' : 'full';
    // No disability-distortion effects are used in this chapter, at any setting.
    html.dataset.sim = 'off';
    $('world-surface').hidden = settings.view === 'room';
    $('room-view').hidden = settings.view !== 'room';
    $('nearby-box').hidden = settings.view === 'room';
    $('world-view-button').setAttribute('aria-pressed', String(settings.view === 'world'));
    $('room-view-button').setAttribute('aria-pressed', String(settings.view === 'room'));
    $('interact-key-hint').textContent = settings.keyInteract.toUpperCase();
    $('world-prompt').querySelector('kbd').textContent = settings.keyInteract.toUpperCase();
    $('movement-help').querySelector('.key-hint kbd').textContent = keys.slice(0, 4).map(k => settings[k].toUpperCase()).join(' ');
    world.setReducedMotion(settings.motion); sound.setMono(settings.mono);
    sound.setLevels({ music: settings.music / 100, ambience: settings.ambience / 100, effects: settings.effects / 100 });
    fillSettings();
  }
  async function activateSound() {
    try {
      await sound.setMode(settings.audio);
      syncPause();
      const status = sound.getStatus();
      $('sound-label').textContent = status.available && settings.audio !== 'off' ? 'Sound on' : 'Sound off';
      $('audio-status').textContent = !status.available ? 'Sound is unavailable in this browser. Everything remains playable in text.' : settings.audio === 'off' ? 'Sound is off.' : 'Your soundscape will play when you close this panel.';
    } catch (_) { $('audio-status').textContent = 'Sound could not start. Try choosing it again, or carry on silently.'; }
  }
  $('settings-form').addEventListener('submit', e => e.preventDefault());
  $('settings-form').addEventListener('input', e => {
    const field = e.target, key = field.name;
    if (!Object.hasOwn(defaults, key)) return;
    if (keys.includes(key)) {
      const proposed = keys.map(k => $('settings-form').elements.namedItem(k).value.toLowerCase());
      if (!proposed.every(v => /^[a-z0-9]$/.test(v)) || new Set(proposed).size !== 5) {
        $('binding-status').textContent = 'Use five different letters or numbers. Your previous keys still work.'; return;
      }
      keys.forEach((k, i) => { settings[k] = proposed[i]; });
      $('binding-status').textContent = 'New keys saved. Arrow keys still work.';
    } else settings[key] = field.type === 'checkbox' ? field.checked : field.type === 'range' ? Number(field.value) : field.value;
    if (['music', 'ambience', 'effects'].includes(key)) settings.audio = 'custom';
    applySettings(); write(PREFS, settings);
    if (['audio', 'music', 'ambience', 'effects'].includes(key)) activateSound();
  });
  function setView(view) { settings.view = view; stopInput(); applySettings(); write(PREFS, settings); $('room-title').focus(); announce(view === 'room' ? 'Room view. All people and objects are available as buttons.' : 'Walking view. Use Enter walking controls to move.'); }
  $('world-view-button').addEventListener('click', () => setView('world'));
  $('room-view-button').addEventListener('click', () => setView('room'));
  function renderRoom() {
    const room = SHWorld.rooms[state.room];
    $('room-title').textContent = room.name;
    $('room-description').textContent = inGrief ? 'A later Sunday, after Nell has died. The familiar rooms are here to explore. Choose an object, quiet or company, or return to the first Sunday at any time.' : room.description;
    $('chapter-label').textContent = inGrief ? 'A later Sunday · optional preview' : 'The first Sunday';
    $('scene-caption').textContent = inGrief ? 'A familiar place. No right way to feel.' : 'An ordinary Sunday. A little room for everyone.';
    $('room-items').replaceChildren();
    for (const object of room.objects) {
      if (inGrief && object.id === 'nell') continue;
      const button = document.createElement('button'); button.type = 'button'; button.textContent = inGrief ? ({ cake: 'The kitchen island', mugs: 'Nell’s blue mug', table: 'A moment at the table', flowers: 'The fresh stems' })[object.id] || object.label : object.label;
      button.dataset.object = object.id; button.addEventListener('click', () => interact(object.id));
      $('room-items').append(button);
    }
    for (const button of all('[data-room]')) {
      if (button.dataset.room === state.room) button.setAttribute('aria-current', 'location'); else button.removeAttribute('aria-current');
    }
  }
  function go(room, focus = true, player = null) {
    if (!Object.hasOwn(SHWorld.rooms, room)) return;
    stopInput(); state.room = room; world.setRoom(room, player || undefined); sound.setRoom(room); renderRoom();
    if (!inGrief) save();
    if (focus) { sound.chime(); $('room-title').focus(); announce(SHWorld.rooms[room].name + '. ' + (inGrief ? 'Later Sunday.' : SHWorld.rooms[room].description)); }
  }
  for (const button of all('[data-room]')) button.addEventListener('click', () => go(button.dataset.room));
  const tasks = [['cake', 'Finish the cake with Nell'], ['mugs', 'Set out everyone’s mugs'], ['flowers', 'Choose stems with Imani'], ['samIncluded', 'Make room for Sam’s conversation']];
  function ready() { return tasks.every(([flag]) => state.flags[flag]); }
  function refresh() {
    world.setFlags({ ...state.flags, grief: inGrief }); sound.setQuiet(!!state.flags.quiet || inGrief);
    $('task-list').replaceChildren();
    for (const [flag, label] of tasks) {
      const item = document.createElement('li'); item.className = state.flags[flag] ? 'is-done' : '';
      const mark = document.createElement('span'); mark.className = 'task-mark'; mark.setAttribute('aria-hidden', 'true'); mark.textContent = state.flags[flag] ? '✓' : '';
      item.append(mark, document.createTextNode(label + (state.flags[flag] ? ' — ready' : ''))); $('task-list').append(item);
    }
    $('task-hint').textContent = state.flags.transferDone ? 'An invitation for next Sunday. Stay a little, or take your journal with you.' : state.flags.teaReady ? 'Before you go: Sam has a question about next Sunday. Find him in the sitting room.' : ready() ? 'Everything’s ready. Visit the tea table in the sitting room.' : 'There’s no hurry. Explore in any order.';
    $('preparations').hidden = inGrief;
    $('ending-card').hidden = !state.flags.teaReady || inGrief;
    $('return-sunday').hidden = !inGrief;
    $('invitation-kicker').textContent = inGrief ? 'Take what you need' : 'You’re invited';
    $('invitation-title').textContent = inGrief ? 'The things that stay.' : 'A place at the table.';
    $('invitation-body').textContent = inGrief ? 'A familiar mug. A little company. Or some time on your own. You can leave this glimpse whenever you need.' : 'Nell’s putting the kettle on. There’s cake to finish, flowers to pick, and a few people worth getting to know.';
    const count = Object.keys(SHStory.journal).filter(k => state.flags[k]).length;
    $('journal-count').textContent = String(count);
    $('begin-button').textContent = state.started ? 'Carry on with Sunday' : 'Come in';
  }
  function applyEffects(effects = []) {
    for (const flag of effects) {
      if (!flagNames.has(flag)) continue;
      const opposites = { griefMugOut: 'griefMugAway', griefMugAway: 'griefMugOut', griefCompany: 'griefQuiet', griefQuiet: 'griefCompany' };
      if (opposites[flag]) delete state.flags[opposites[flag]];
      state.flags[flag] = true;
    }
    refresh(); save();
    if (effects.length) announce('Your journal and Sunday preparations have been updated.');
  }
  function showNode(id) {
    const node = SHStory.nodes[id]; if (!node) return;
    currentNode = id; $('story-speaker').textContent = node.speaker; $('story-title').textContent = node.title;
    $('speaker-avatar').textContent = node.speaker.charAt(0);
    $('story-body').replaceChildren(...node.body.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }));
    $('story-choices').replaceChildren(...node.choices.map(choice => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = choice.text;
      button.addEventListener('click', () => {
        applyEffects(choice.effects);
        if (choice.next) showNode(choice.next);
        else { close('story-dialog'); if (choice.effects?.includes('griefComplete')) leaveGrief(); }
      }); return button;
    }));
    open('story-dialog'); $('story-title').focus(); $('story-dialog').scrollTop = 0;
  }
  function interact(id) {
    if (manualPaused || document.querySelector('dialog[open]')) return;
    lastTrigger = document.activeElement;
    if (id.startsWith('exit:')) { go(id.slice(5)); return; }
    if (inGrief) { showNode(({ mugs: 'grief_mug', bench: 'grief_bench', sam: 'grief_sam', table: 'grief_end' })[id] || 'grief_intro'); return; }
    const f = state.flags;
    const entries = { nell: f.metNell ? 'nell_again' : 'nell_intro', cake: f.cake ? 'cake_again' : 'cake_intro',
      mugs: f.mugs ? 'mugs_again' : 'mugs_intro', radio: f.quiet ? 'radio_again' : 'radio_intro',
      imani: f.metImani ? 'imani_again' : 'imani_intro', flowers: f.flowers ? 'flowers_again' : 'flowers_intro',
      bench: 'bench', photo: 'photo', record: 'record',
      sam: f.teaReady ? f.transferDone ? 'transfer_again' : 'transfer_intro' : f.samIncluded ? 'sam_again' : 'sam_intro',
      table: ready() ? 'table_ready' : 'table_not_ready' };
    if (entries[id]) showNode(entries[id]);
  }
  $('story-close').addEventListener('click', () => close('story-dialog'));
  $('story-dialog').addEventListener('close', () => { currentNode = null; if (lastTrigger?.isConnected && !lastTrigger.hidden) lastTrigger.focus(); });
  $('nearby-button').addEventListener('click', () => { if (nearby) interact(nearby.id); });
  $('touch-interact').addEventListener('click', () => world.interact());
  $('focus-world').addEventListener('click', () => $('world-surface').focus());
  const arrows = { ArrowUp: 'up', ArrowLeft: 'left', ArrowDown: 'down', ArrowRight: 'right' };
  function direction(key) { return arrows[key] || ({ [settings.keyUp]: 'up', [settings.keyLeft]: 'left', [settings.keyDown]: 'down', [settings.keyRight]: 'right' })[key.toLowerCase()]; }
  $('world-surface').addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target !== $('world-surface')) return;
    const dir = direction(e.key);
    if (dir) { e.preventDefault(); world.setInput(dir, true); }
    else if (e.key.toLowerCase() === settings.keyInteract && !e.repeat) { e.preventDefault(); world.interact(); }
  });
  window.addEventListener('keyup', e => { const dir = direction(e.key); if (dir) world.setInput(dir, false); });
  $('world-surface').addEventListener('blur', stopInput);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { e.preventDefault(); togglePause(); } });
  for (const button of all('[data-direction]')) {
    let pressedAt = 0;
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0) return; e.preventDefault(); button.setPointerCapture(e.pointerId); pressedAt = performance.now();
      if (settings.touchMode === 'step') world.step(button.dataset.direction); else world.setInput(button.dataset.direction, true);
    });
    const release = e => {
      world.setInput(button.dataset.direction, false);
      if (pressedAt && e.type === 'pointerup' && settings.touchMode === 'hold' && performance.now() - pressedAt < 120) world.step(button.dataset.direction);
      pressedAt = 0; save();
    };
    button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', e => { if (e.detail === 0) { world.step(button.dataset.direction); save(); } });
  }
  function togglePause() { manualPaused = !manualPaused; syncPause(); save(); announce(manualPaused ? 'Paused. Take your time.' : 'Ready when you are.'); }
  $('pause-button').addEventListener('click', togglePause); $('resume-pause').addEventListener('click', () => { togglePause(); $('world-surface').focus(); });
  function journal(support = false) {
    $('journal-entries').replaceChildren();
    const found = Object.entries(SHStory.journal).filter(([flag]) => state.flags[flag]);
    if (!found.length) {
      const p = document.createElement('p'); p.textContent = 'Your discoveries will appear here. You can use the plan and support links without playing any of the story.'; $('journal-entries').append(p);
    }
    for (const [, entry] of found) {
      const article = document.createElement('article'), h = document.createElement('h3'), p = document.createElement('p'); article.className = 'journal-entry';
      h.textContent = entry.title; p.textContent = entry.text; article.append(h, p); $('journal-entries').append(article);
    }
    $('takeaway-options').replaceChildren(...choices.map((text, i) => {
      const label = document.createElement('label'), input = document.createElement('input'); input.type = 'radio'; input.name = 'takeaway'; input.value = i; input.checked = state.takeaway === i;
      input.addEventListener('change', () => { state.takeaway = i; save(); makePrint(); }); label.append(input, document.createTextNode(text)); return label;
    }));
    $('journal-grief').hidden = inGrief;
    makePrint(); open('journal-dialog'); (support ? $('support-section') : $('journal-title')).focus();
  }
  for (const id of ['journal-button', 'touch-journal', 'ending-journal', 'plan-button']) $(id).addEventListener('click', () => journal());
  $('support-button').addEventListener('click', () => journal(true));
  $('content-button').addEventListener('click', () => open('note-dialog'));
  for (const id of ['settings-button', 'sound-button', 'welcome-settings']) $(id).addEventListener('click', () => { fillSettings(); open('settings-dialog'); if (id === 'sound-button') $('settings-form').elements.audio.focus(); });
  // Keep the content note and direct plan reachable while a conversation is modal.
  for (const [label, action] of [['Content note', () => open('note-dialog')], ['Skip to the plan', () => journal()]]) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'text-button'; button.textContent = label;
    button.addEventListener('click', action); $('story-dialog').querySelector('.story-foot').append(' ', button);
  }
  function begin(roomView) {
    state.started = true; manualPaused = false;
    if (roomView) { settings.view = 'room'; applySettings(); write(PREFS, settings); }
    close('welcome-dialog'); activateSound(); refresh(); save();
    (settings.view === 'world' ? $('world-surface') : $('room-title')).focus();
  }
  $('begin-button').addEventListener('click', () => begin(false)); $('begin-room-button').addEventListener('click', () => begin(true));
  $('welcome-plan').addEventListener('click', () => { close('welcome-dialog'); journal(); });
  $('exit-button').addEventListener('click', () => { if (inGrief) leaveGrief(); save(); open('welcome-dialog'); });
  for (const id of ['grief-preview-button', 'journal-grief']) $(id).addEventListener('click', () => open('grief-dialog'));
  $('grief-enter').addEventListener('click', () => {
    returnLocation = { room: state.room, player: world.getPlayer() }; inGrief = true; manualPaused = false;
    for (const dialog of all('dialog[open]')) dialog.close();
    refresh(); go('kitchen'); showNode('grief_intro');
  });
  function leaveGrief() {
    if (!inGrief) return; inGrief = false;
    const location = returnLocation || { room: 'kitchen', player: null }; returnLocation = null;
    refresh(); go(location.room, true, location.player); save();
  }
  $('return-sunday').addEventListener('click', leaveGrief);
  $('reset-button').addEventListener('click', () => open('reset-dialog'));
  $('reset-confirm').addEventListener('click', () => {
    for (const dialog of all('dialog[open]')) dialog.close();
    state.flags = {}; state.started = false; state.takeaway = 3; state.player = null;
    inGrief = false; returnLocation = null; manualPaused = false;
    go('kitchen', false); refresh(); save(); open('welcome-dialog');
  });
  function makePrint() {
    const section = $('print-plan'); section.replaceChildren();
    const title = document.createElement('h1'); title.textContent = 'Still Here — a little Sunday to take with you'; section.append(title);
    const intro = document.createElement('p'); intro.textContent = 'Ask what helps. Make space for people to contribute. Leave room for company or quiet. A reflection, not medical, legal or financial advice.'; section.append(intro);
    if (state.takeaway !== 3) { const p = document.createElement('p'); p.textContent = 'One small thing: ' + choices[state.takeaway]; section.append(p); }
    for (const [flag, entry] of Object.entries(SHStory.journal)) if (state.flags[flag]) {
      const article = document.createElement('article'), h = document.createElement('h2'), p = document.createElement('p'); h.textContent = entry.title; p.textContent = entry.text; article.append(h, p); section.append(article);
    }
    const support = $('support-section').cloneNode(true); support.removeAttribute('id'); support.removeAttribute('tabindex'); section.append(support);
  }
  $('print-button').addEventListener('click', () => { makePrint(); window.print(); }); window.addEventListener('beforeprint', makePrint);
  $('share-button').addEventListener('click', async () => {
    const url = new URL('./', location.href).href;
    try {
      if (navigator.share) await navigator.share({ title: 'Still Here', text: 'A little time, together. An interactive Sunday.', url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); $('share-button').textContent = 'Link copied'; }
      else { $('share-button').textContent = 'Copy this page’s address to share'; }
    } catch (error) { if (error.name !== 'AbortError') $('share-button').textContent = 'Copy this page’s address to share'; }
  });
  document.addEventListener('visibilitychange', () => { stopInput(); syncPause(); if (document.hidden) save(); });
  window.addEventListener('blur', stopInput); window.addEventListener('pagehide', () => { save(); stopInput(); });
  // A small periodic checkpoint preserves walking position without recording any telemetry.
  const checkpoint = setInterval(() => { if (state.started && !inGrief && !document.hidden && !document.querySelector('dialog[open]')) save(); }, 5000);
  window.addEventListener('unload', () => { clearInterval(checkpoint); for (const timer of timers) clearTimeout(timer); world.destroy(); sound.destroy(); });
  applySettings(); world.setRoom(state.room, state.player || undefined); sound.setRoom(state.room); renderRoom(); refresh();
  $('save-status').textContent = storageOK ? 'Progress stays on this device' : 'Saving unavailable — keep this tab open to keep your progress';
  if (location.hash === '#plan') journal(); else open('welcome-dialog');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* Online play remains available. */ });
}());
