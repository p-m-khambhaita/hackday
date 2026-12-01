/* Still Here: one shared story state for walking, touch and semantic room view. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const SAVE = 'stillhere.sunday.v1', PREFS = 'stillhere.access.v1';
  const campaign = SHCampaign;
  const story = { nodes: { ...SHStory.nodes, ...campaign.nodes }, journal: { ...SHStory.journal, ...campaign.journal } };
  const chapterIds = new Set(campaign.chapters.map(item => item.id));
  const keys = ['keyUp', 'keyLeft', 'keyDown', 'keyRight', 'keyInteract'];
  const defaults = { text: 'normal', contrast: false, spacing: false,
    motion: matchMedia('(prefers-reduced-motion: reduce)').matches, audio: 'off',
    music: 35, ambience: 40, effects: 30, mono: false, view: 'world', hand: 'right',
    touchSize: 'normal', showTouch: false, touchMode: 'hold', markers: true,
    keyUp: 'w', keyLeft: 'a', keyDown: 's', keyRight: 'd', keyInteract: 'e' };
  const choices = ['Ask someone what would help them feel included.',
    'Make a little time for someone I care about.', 'Let myself have company or quiet, without judging it.',
    'Nothing to choose today.'];
  const flagNames = new Set(Object.values(story.nodes).flatMap(n => n.choices.flatMap(c => c.effects || [])));
  let storageOK = true, inGrief = false, manualPaused = false, nearby = null;
  let cinematicFrame = 0, cinemaPaused = false, bridgeAction = null, resumeGrief = false, griefAccepted = false, replayAfterConsent = false;
  let currentNode = null, lastTrigger = null;
  const timers = new Set();
  const modalOrder = [];
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { storageOK = false; return null; } }
  const raw = read(SAVE), savedSettings = read(PREFS);
  const state = { version: 2, started: !!(raw && [1, 2].includes(raw.version) && raw.started), chapter: 'first', room: 'kitchen', player: null, flags: {}, takeaway: 3, completed: [], skipped: [], seen: [], moments: [], momentsSeen: [], route: 'full' };
  if (raw && [1, 2].includes(raw.version)) {
    if (Object.hasOwn(SHWorld.rooms, raw.room)) state.room = raw.room;
    if (raw.player && Number.isFinite(raw.player.x) && Number.isFinite(raw.player.y)) state.player = raw.player;
    for (const key of flagNames) if (raw.flags && raw.flags[key] === true) state.flags[key] = true;
    if (Number.isInteger(raw.takeaway) && raw.takeaway >= 0 && raw.takeaway < choices.length) state.takeaway = raw.takeaway;
    if (raw.version === 2) {
      if (chapterIds.has(raw.chapter)) state.chapter = raw.chapter;
      for (const key of ['completed', 'skipped', 'seen', 'moments', 'momentsSeen']) if (Array.isArray(raw[key])) state[key] = [...new Set(raw[key].filter(id => chapterIds.has(id)))];
      if (raw.route === 'short') state.route = 'short';
    }
  }
  const chapter = () => campaign.chapters.find(item => item.id === state.chapter);
  if (!chapter().rooms.includes(state.room)) { state.room = chapter().room; state.player = null; }
  inGrief = state.chapter === 'grief';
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
  const perspective = window.SHPerspective ? window.SHPerspective.create({
    onFinish(id) { if (!state.moments.includes(id)) state.moments.push(id); refresh(); save(); },
    onClose() { syncPause(); if (!document.querySelector('dialog[open]')) { $('room-title').focus(); announce('You are back as Nell’s adult child, making the Sunday book for Ruby. ' + chapter().summary); } },
    onPlan() { journal(); }, onContentNote() { open('note-dialog'); }
  }) : null;
  let world;
  try { world = SHWorld.create($('world-canvas'), { onInteract: interact, onTarget: target => {
    nearby = target;
    $('nearby-button').textContent = target ? target.label : 'Walk closer to explore';
    $('nearby-button').disabled = !target;
    $('world-prompt').querySelector('span').textContent = target ? target.label : 'Walk up to someone or something';
    for (const marker of all('[data-marker]')) marker.classList.toggle('is-nearby', !!target && marker.dataset.marker === target.id);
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
    state.player = world.getPlayer();
    write(SAVE, state);
  }
  function stopInput() { for (const d of ['up', 'left', 'down', 'right']) world.setInput(d, false); }
  function syncPause() {
    if (inGrief && !griefAccepted && !document.querySelector('dialog[open]')) {
      $('welcome-dialog').showModal();
      if (!modalOrder.includes('welcome-dialog')) modalOrder.push('welcome-dialog');
    }
    const modal = !!document.querySelector('dialog[open]');
    world.setPaused(manualPaused || modal || document.hidden);
    sound.setPaused(manualPaused || modal || document.hidden);
    document.body.classList.toggle('has-dialog', modal);
    document.body.classList.toggle('is-paused', manualPaused);
    $('pause-cover').hidden = !manualPaused;
    $('pause-button').setAttribute('aria-pressed', String(manualPaused));
    $('pause-button').textContent = manualPaused ? 'Resume' : 'Pause';
    if (modal || manualPaused) stopInput();
  }
  function open(id) {
    const dialog = $(id);
    // A safety route may point to a panel already behind another modal.
    if (dialog.open && modalOrder[modalOrder.length - 1] !== id) dialog.close();
    if (!dialog.open) dialog.showModal();
    const index = modalOrder.indexOf(id); if (index !== -1) modalOrder.splice(index, 1);
    modalOrder.push(id); syncPause();
  }
  function close(id) { $(id).close(); syncPause(); }
  for (const dialog of all('dialog')) {
    dialog.addEventListener('close', () => {
      if (!dialog.open) { const index = modalOrder.indexOf(dialog.id); if (index !== -1) modalOrder.splice(index, 1); }
      syncPause();
    });
    dialog.addEventListener('cancel', () => later(syncPause, 0));
  }
  for (const button of all('[data-close-dialog]')) button.addEventListener('click', () => close(button.closest('dialog').id));
  function fillSettings() {
    const form = $('settings-form');
    for (const [key, value] of Object.entries(settings)) {
      const control = form.elements.namedItem(key);
      if (!control) continue;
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
    $('world-markers').hidden = !settings.markers;
    $('markers-toggle').setAttribute('aria-pressed', String(settings.markers));
    $('markers-toggle').textContent = settings.markers ? 'Interaction markers on' : 'Interaction markers off';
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
    document.documentElement.dataset.room = state.room;
    $('room-title').textContent = room.name;
    $('room-description').textContent = inGrief ? 'A later Sunday, after Nell has died. The familiar rooms are here to explore. Choose an object, quiet or company. Leave this tale at any time; the final reflection remains available.' : room.description;
    $('chapter-label').textContent = chapter().act + ' · ' + chapter().tale;
    $('journey-context').textContent = chapter().subtitle + ' — ' + chapter().summary;
    $('scene-caption').textContent = chapter().title;
    $('room-items').replaceChildren();
    $('world-markers').replaceChildren();
    const roomObjects = SHWorld.objectsFor ? SHWorld.objectsFor(state.room, { ...state.flags, grief: inGrief }) : room.objects;
    const goal = nextObjective();
    for (const [index, object] of roomObjects.entries()) {
      if (inGrief && object.id === 'nell') continue;
      const button = document.createElement('button'); button.type = 'button'; button.textContent = inGrief ? ({ cake: 'The kitchen island', mugs: 'Nell’s blue mug', table: 'A moment at the table', flowers: 'The fresh stems' })[object.id] || object.label : object.label;
      button.dataset.object = object.id; button.addEventListener('click', () => interact(object.id));
      button.classList.toggle('is-objective', !!goal && goal.room === state.room && goal.object === object.id);
      $('room-items').append(button);
      const marker = document.createElement('button'); marker.type = 'button'; marker.className = 'world-marker'; marker.dataset.marker = object.id;
      marker.dataset.edge = object.x < 250 ? 'left' : object.x > 650 ? 'right' : 'middle';
      marker.setAttribute('style', 'left:' + ((object.x + object.w / 2) / 960 * 100) + '%;top:' + (Math.max(95, object.y - (object.kind === 'person' ? 38 : 12)) / 640 * 100) + '%');
      marker.setAttribute('aria-label', 'Interact: ' + button.textContent);
      const number = document.createElement('span'); number.className = 'marker-number'; number.textContent = String(index + 1); number.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span'); label.className = 'marker-label'; label.textContent = button.textContent; label.setAttribute('aria-hidden', 'true');
      marker.append(number, label); marker.classList.toggle('is-objective', !!goal && goal.room === state.room && goal.object === object.id);
      marker.addEventListener('click', () => interact(object.id)); $('world-markers').append(marker);
    }
    for (const button of all('[data-room]')) {
      button.hidden = !chapter().rooms.includes(button.dataset.room);
      if (button.dataset.room === state.room) button.setAttribute('aria-current', 'location'); else button.removeAttribute('aria-current');
    }
    $('guide-go').textContent = goal ? goal.room === state.room ? 'Focus the next interaction' : 'Go to ' + SHWorld.rooms[goal.room].name : state.chapter === 'still' ? 'Open the plan' : 'Continue the story';
  }
  function go(room, focus = true, player = null) {
    if (!Object.hasOwn(SHWorld.rooms, room) || !chapter().rooms.includes(room)) return;
    stopInput(); state.room = room; world.setRoom(room, player || undefined); sound.setRoom(room); renderRoom();
    save();
    if (focus) { sound.chime(); $('room-title').focus(); announce(SHWorld.rooms[room].name + '. ' + (inGrief ? 'Later Sunday.' : SHWorld.rooms[room].description)); }
  }
  for (const button of all('[data-room]')) button.addEventListener('click', () => go(button.dataset.room));
  const tasks = [['cake', 'Finish the cake with Nell'], ['mugs', 'Set out everyone’s mugs'], ['flowers', 'Choose stems with Imani'], ['samIncluded', 'Make room for Sam’s conversation']];
  function ready() { return tasks.every(([flag]) => state.flags[flag]); }
  function refresh() {
    world.setFlags({ ...state.flags, chapter: state.chapter, availableRooms: chapter().rooms, grief: inGrief }); sound.setQuiet(!!state.flags.quiet || !!state.flags.hearingSpace || inGrief);
    document.documentElement.dataset.chapter = state.chapter;
    const complete = !!state.flags[chapter().completeFlag];
    if (complete && !state.completed.includes(state.chapter)) state.completed.push(state.chapter);
    $('task-list').replaceChildren();
    for (const { flag, label } of chapter().objectives) {
      const item = document.createElement('li'); item.className = state.flags[flag] ? 'is-done' : '';
      const mark = document.createElement('span'); mark.className = 'task-mark'; mark.setAttribute('aria-hidden', 'true'); mark.textContent = state.flags[flag] ? '✓' : '';
      item.append(mark, document.createTextNode(label + (state.flags[flag] ? ' — ready' : ''))); $('task-list').append(item);
    }
    $('task-hint').textContent = complete ? 'This page is ready. Stay a little longer, or continue below.' : inGrief ? 'These are invitations, not tasks. You may leave this tale at any time.' : 'Choose an invitation, or ask for a hint. There is no hurry.';
    $('preparations').hidden = false;
    $('ending-card').hidden = !complete;
    $('return-sunday').hidden = !inGrief;
    $('invitation-kicker').textContent = chapter().tale;
    $('invitation-title').textContent = chapter().title;
    $('invitation-body').textContent = chapter().summary;
    $('ending-title').textContent = state.chapter === 'still' ? 'The book stays open.' : 'A page worth keeping.';
    $('ending-body').textContent = state.chapter === 'still' ? 'This story ends here. Your own small next step is yours to choose—or leave for another day.' : 'Your discoveries stay in the journal. The next tale is ready when you are.';
    $('next-chapter').textContent = state.chapter === 'still' ? 'Take the plan with you' : 'Continue to the next tale';
    const count = Object.keys(story.journal).filter(k => state.flags[k]).length;
    $('journal-count').textContent = String(count);
    $('begin-button').textContent = state.started ? 'Continue your story' : 'Begin the story';
    $('hint-text').hidden = true; $('hint-go').hidden = true;
    const goal = nextObjective();
    $('guide-kicker').textContent = goal ? 'Your next moment · gold marker' : 'This page is ready';
    $('guide-objective').textContent = goal ? goal.label : state.chapter === 'still' ? 'The book stays open.' : 'Stay a little, or turn the page.';
    $('guide-location').textContent = goal ? SHWorld.rooms[goal.room].name + ' · Select a marker, or walk closer and interact.' : 'Your discoveries are saved in the journal.';
    $('guide-go').textContent = goal ? goal.room === state.room ? 'Focus the next interaction' : 'Go to ' + SHWorld.rooms[goal.room].name : state.chapter === 'still' ? 'Open the plan' : 'Continue the story';
    const person = {first:'Nell',memory:'Nell',hearing:'Sam',sight:'Imani'}[state.chapter];
    $('perspective-launch').hidden = !perspective || !perspective.isAvailable(state.chapter);
    $('perspective-launch').textContent = (state.moments.includes(state.chapter) ? 'Replay: ' : '') + 'A moment as ' + (person || 'yourself');
  }
  function applyEffects(effects = []) {
    for (const flag of effects) {
      if (!flagNames.has(flag)) continue;
      const opposites = { griefMugOut: 'griefMugAway', griefMugAway: 'griefMugOut', griefCompany: 'griefQuiet', griefQuiet: 'griefCompany' };
      if (opposites[flag]) delete state.flags[opposites[flag]];
      state.flags[flag] = true;
    }
    refresh(); renderRoom(); save();
    if (effects.length) announce('Your story and journal have been updated.');
  }
  function showNode(id) {
    const node = story.nodes[id]; if (!node) return;
    currentNode = id; $('story-speaker').textContent = node.speaker; $('story-title').textContent = node.title;
    $('speaker-avatar').textContent = node.speaker.charAt(0);
    $('story-body').replaceChildren(...node.body.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }));
    $('story-choices').replaceChildren(...node.choices.map(choice => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = choice.text;
      button.addEventListener('click', () => {
        applyEffects(choice.effects);
        if (choice.next) showNode(choice.next);
        else { close('story-dialog'); if (inGrief && choice.effects?.includes('griefComplete')) requestChapter('still'); }
      }); return button;
    }));
    open('story-dialog'); $('story-title').focus(); $('story-dialog').scrollTop = 0;
  }
  function interact(id) {
    if (manualPaused || document.querySelector('dialog[open]')) return;
    lastTrigger = document.activeElement;
    if (id.startsWith('exit:')) { go(id.slice(5)); return; }
    if (state.chapter !== 'first') {
      const entry = chapter().entries[id];
      if (!entry) { showBridge('This place is part of ' + chapter().title + '. Your next invitation is listed beside the room.', () => {}); return; }
      const unmet = !(entry.flag && state.flags[entry.flag]) && entry.requires && entry.requires.some(flag => !state.flags[flag]);
      showNode(unmet ? entry.blocked : entry.flag && state.flags[entry.flag] && entry.done ? entry.done : entry.start);
      return;
    }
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
  $('story-dialog').addEventListener('close', () => { if ($('story-dialog').open) return; currentNode = null; if (lastTrigger?.isConnected && !lastTrigger.hidden) lastTrigger.focus(); else $('room-title').focus(); });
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
    if (inGrief && !griefAccepted) open('welcome-dialog');
    $('journal-entries').replaceChildren();
    const found = Object.entries(story.journal).filter(([flag]) => state.flags[flag]);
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
  // Safety routes stay reachable inside every supporting modal, without leaving the tale.
  for (const id of ['contents-dialog', 'help-dialog', 'bridge-dialog', 'grief-dialog', 'settings-dialog', 'reset-dialog', 'note-dialog']) {
    const footer = document.createElement('div'); footer.className = 'dialog-safety';
    for (const [label, action] of [['Content note', () => open('note-dialog')], ['Skip to the plan', () => journal()]]) {
      if (id === 'note-dialog' && label === 'Content note') continue;
      const button = document.createElement('button'); button.type = 'button'; button.className = 'text-button'; button.textContent = label;
      button.addEventListener('click', action); footer.append(button);
    }
    $(id).querySelector('.dialog-inner').append(footer);
  }
  function begin(roomView) {
    replayAfterConsent = false;
    state.started = true; manualPaused = false;
    if (roomView) { settings.view = 'room'; applySettings(); write(PREFS, settings); }
    activateSound(); refresh(); save();
    if (inGrief) { resumeGrief = true; open('grief-dialog'); return; }
    close('welcome-dialog');
    if (!state.seen.includes(state.chapter)) startCinema();
    else (settings.view === 'world' ? $('world-surface') : $('room-title')).focus();
  }
  $('begin-button').addEventListener('click', () => begin(false)); $('begin-room-button').addEventListener('click', () => begin(true));
  $('welcome-dialog').addEventListener('cancel', e => e.preventDefault());
  $('welcome-plan').addEventListener('click', () => { close('welcome-dialog'); journal(); });
  $('exit-button').addEventListener('click', () => { save(); if (inGrief) griefAccepted = false; open('welcome-dialog'); });
  for (const id of ['grief-preview-button', 'journal-grief']) $(id).addEventListener('click', () => { resumeGrief = false; open('grief-dialog'); });
  $('grief-enter').addEventListener('click', () => {
    griefAccepted = true;
    if (resumeGrief) { resumeGrief = false; close('grief-dialog'); close('welcome-dialog'); close('contents-dialog'); if (replayAfterConsent || !state.seen.includes('grief')) { replayAfterConsent = false; startCinema(); } else $('room-title').focus(); }
    else enterChapter('grief');
  });
  function leaveGrief() {
    if (!inGrief) return;
    skipChapter();
  }
  $('return-sunday').addEventListener('click', leaveGrief);
  $('reset-button').addEventListener('click', () => open('reset-dialog'));
  $('reset-confirm').addEventListener('click', () => {
    for (const dialog of all('dialog[open]')) dialog.close();
    state.flags = {}; state.started = false; state.takeaway = 3; state.player = null;
    state.chapter = 'first'; state.completed = []; state.skipped = []; state.seen = []; state.moments = []; state.momentsSeen = []; state.route = 'full';
    inGrief = false; manualPaused = false;
    go('kitchen', false); refresh(); save(); open('welcome-dialog');
  });
  function nextChapterId(from = state.chapter) {
    if (state.route === 'short' && from === 'first') return 'still';
    return campaign.chapters[campaign.chapters.findIndex(item => item.id === from) + 1]?.id || null;
  }
  function enterChapter(id) {
    if (!chapterIds.has(id)) return;
    lastTrigger = null; manualPaused = false; resumeGrief = false; replayAfterConsent = false;
    state.chapter = id; state.started = true; inGrief = id === 'grief';
    for (const dialog of all('dialog[open]')) dialog.close();
    go(chapter().room); refresh(); save(); startCinema();
  }
  function requestChapter(id) {
    if (id === 'grief') { resumeGrief = false; open('grief-dialog'); }
    else if (id) enterChapter(id);
    else journal();
  }
  function showBridge(text, action) {
    bridgeAction = action; $('bridge-text').textContent = text;
    open('bridge-dialog'); $('bridge-title').focus();
  }
  function skipChapter(id = state.chapter) {
    const item = campaign.chapters.find(c => c.id === id);
    if (!item) return;
    const bridge = state.route === 'short' && id === 'first' ? 'For this shorter visit, we move to another ordinary gathering and the final page of the Sunday book. All other tales remain available in Contents.' : item.bridge;
    showBridge(bridge, () => {
      if (!state.skipped.includes(id)) state.skipped.push(id);
      save(); requestChapter(nextChapterId(id));
    });
  }
  $('bridge-continue').addEventListener('click', () => { const action = bridgeAction; bridgeAction = null; close('bridge-dialog'); if (action) action(); });
  function contents() {
    $('chapter-list').replaceChildren();
    let previousAct = '';
    campaign.chapters.forEach(item => {
      if (item.act !== previousAct) { const h = document.createElement('h3'); h.textContent = item.act; $('chapter-list').append(h); previousAct = item.act; }
      const button = document.createElement('button'); button.type = 'button'; button.className = 'chapter-link';
      button.dataset.chapter = item.id;
      if (item.id === state.chapter) button.setAttribute('aria-current', 'step');
      const label = document.createElement('span'), title = document.createElement('strong'), detail = document.createElement('span');
      label.className = 'chapter-number'; label.textContent = item.tale;
      title.textContent = item.title;
      const status = item.id === state.chapter ? 'Your place' : state.completed.includes(item.id) ? 'Visited' : state.skipped.includes(item.id) ? 'Skipped — you can return' : 'Not yet visited';
      detail.className = 'chapter-status'; detail.textContent = status + (item.id === 'grief' ? ' · Optional: death and grief' : '');
      button.append(label, title, detail); button.addEventListener('click', () => requestChapter(item.id)); $('chapter-list').append(button);
    });
    $('route-status').textContent = state.route === 'short' ? 'Shorter visit selected: the first tale, then the final reflection. All other tales remain available here.' : 'Full story selected: six tales, at your pace. You can skip any topic.';
    for (const route of ['full', 'short']) $(route + '-route').setAttribute('aria-pressed', String(state.route === route));
    open('contents-dialog'); $('contents-title').focus();
  }
  for (const id of ['contents-button', 'welcome-contents']) $(id).addEventListener('click', contents);
  $('next-chapter').addEventListener('click', () => requestChapter(nextChapterId()));
  $('skip-chapter').addEventListener('click', () => skipChapter());
  $('grief-skip').addEventListener('click', () => skipChapter('grief'));
  for (const route of ['full', 'short']) $(route + '-route').addEventListener('click', () => { state.route = route; save(); contents(); });
  function renderCinema() {
    const frames = chapter().cutscene, frame = frames[cinematicFrame];
    $('cinema-act').textContent = chapter().act + ' · ' + chapter().tale;
    $('cinema-count').textContent = chapter().subtitle + ' · ' + (cinematicFrame + 1) + ' of ' + frames.length;
    $('cinema-title').textContent = frame.title; $('cinema-text').textContent = frame.text;
    const art = cinematicFrame === 1 ? 'book' : ({first:'kitchen',memory:'kitchen',hearing:'cafe',sight:'greenhouse',grief:'book',still:'garden'})[state.chapter];
    const descriptions = { book:'A blue mug and a handmade recipe book on a wooden table beside a rain-streaked window.', garden:'A leafy garden with a stone path, open gate, brick house and greenhouse.', kitchen:'An eye-level view of a warm kitchen worktable: oranges, a recipe card, blue mug, family scrapbook and radio beside a rainy window.', cafe:'A table in a neighbourhood café, with the counter on the left and a quiet window nook on the right.', greenhouse:'A brick route through a greenhouse, with a potting bench, seedlings, watering can and terracotta pots.' };
    $('cinema-description').textContent = 'Background artwork: ' + descriptions[art] + ' Story setting: ' + frame.description;
    $('cinema-back').disabled = cinematicFrame === 0;
    $('cinema-next').textContent = cinematicFrame === frames.length - 1 ? 'Enter the tale' : 'Continue';
    $('cinema-dialog').dataset.art = art;
    $('cinema-dialog').dataset.frame = String(cinematicFrame);
    $('cinema-title').focus();
    announce(chapter().tale + ' opening. ' + frame.title);
  }
  function startCinema() {
    if (inGrief && !griefAccepted) { resumeGrief = true; replayAfterConsent = true; open('grief-dialog'); return; }
    close('contents-dialog'); cinematicFrame = 0; cinemaPaused = false;
    $('cinema-dialog').classList.toggle('cinema-paused', false);
    $('cinema-pause').setAttribute('aria-pressed', 'false'); $('cinema-pause').textContent = 'Pause motion';
    open('cinema-dialog'); renderCinema();
  }
  function finishCinema(offerMoment = true) {
    const firstOpening = !state.seen.includes(state.chapter);
    if (!state.seen.includes(state.chapter)) state.seen.push(state.chapter);
    close('cinema-dialog'); save(); $('room-title').focus();
    announce(chapter().title + '. ' + chapter().summary);
    if (offerMoment && firstOpening) maybePerspective();
  }
  function skipCinema() {
    const firstOpening = !state.seen.includes(state.chapter);
    finishCinema(false); showBridge(chapter().subtitle + '. ' + chapter().summary, () => { $('room-title').focus(); if (firstOpening) maybePerspective(); });
  }
  $('cinema-next').addEventListener('click', () => { if (cinematicFrame < chapter().cutscene.length - 1) { cinematicFrame++; renderCinema(); } else finishCinema(); });
  $('cinema-back').addEventListener('click', () => { if (cinematicFrame > 0) { cinematicFrame--; renderCinema(); } });
  $('cinema-skip').addEventListener('click', skipCinema);
  $('cinema-dialog').addEventListener('cancel', e => { e.preventDefault(); skipCinema(); });
  $('cinema-pause').addEventListener('click', () => { cinemaPaused = !cinemaPaused; $('cinema-dialog').classList.toggle('cinema-paused', cinemaPaused); $('cinema-pause').setAttribute('aria-pressed', String(cinemaPaused)); $('cinema-pause').textContent = cinemaPaused ? 'Resume motion' : 'Pause motion'; });
  $('cinema-note').addEventListener('click', () => open('note-dialog'));
  $('cinema-plan').addEventListener('click', () => journal());
  $('cinema-settings').addEventListener('click', () => { fillSettings(); open('settings-dialog'); });
  $('replay-opening').addEventListener('click', startCinema);
  function nextObjective() { return chapter().objectives.find(task => !state.flags[task.flag]); }
  function launchPerspective() {
    if (!perspective || !perspective.isAvailable(state.chapter)) return;
    if (!state.momentsSeen.includes(state.chapter)) state.momentsSeen.push(state.chapter);
    save(); perspective.open(state.chapter); syncPause();
  }
  function maybePerspective() { if (!state.momentsSeen.includes(state.chapter)) launchPerspective(); }
  $('perspective-launch').addEventListener('click', launchPerspective);
  $('markers-toggle').addEventListener('click', () => { settings.markers = !settings.markers; applySettings(); write(PREFS, settings); });
  $('guide-go').addEventListener('click', () => {
    const goal = nextObjective();
    if (!goal) { requestChapter(nextChapterId()); return; }
    go(goal.room);
    if (settings.view === 'world') {
      settings.markers = true; applySettings(); write(PREFS, settings);
      $('world-markers').querySelector('[data-marker="' + goal.object + '"]')?.focus();
    } else $('room-items').querySelector('[data-object="' + goal.object + '"]')?.focus();
    announce('Next: ' + goal.label + '. The interaction is focused. Press Enter to begin.');
  });
  function hint() {
    const task = nextObjective();
    return task ? { task, text: task.label + '. Find ' + (SHWorld.rooms[task.room]?.objects.find(object => object.id === task.object)?.label || 'the interaction') + ' in ' + SHWorld.rooms[task.room]?.name + '. You can walk there or use the direct room links.' } : { task: null, text: state.chapter === 'still' ? 'The final page is ready. Use Take the plan with you to open your journal, or stay and explore. Contents lets you revisit any tale.' : 'This tale is ready. Use Continue to the next tale, or stay and explore. Contents lets you revisit any page.' };
  }
  function followHint() {
    const next = hint(); close('help-dialog');
    if (next.task) { go(next.task.room); if (settings.view === 'room') $('room-items').querySelector('[data-object="' + next.task.object + '"]')?.focus(); }
    else $('next-chapter').focus();
  }
  $('hint-button').addEventListener('click', () => { const next = hint(); $('hint-text').textContent = next.text; $('hint-text').hidden = false; $('hint-go').hidden = !next.task; });
  $('hint-go').addEventListener('click', followHint);
  function help() {
    $('help-tale').textContent = chapter().tale + ': ' + chapter().title;
    $('help-goal').textContent = chapter().subtitle + '. ' + chapter().summary;
    $('help-next').textContent = hint().text;
    $('help-next-place').textContent = nextObjective() ? 'Take me to the next place' : 'Show the closing choices';
    open('help-dialog'); $('help-title').focus();
  }
  $('help-button').addEventListener('click', help); $('help-next-place').addEventListener('click', followHint);
  for (const button of all('[data-help]')) {
    const tip = $(button.dataset.help);
    const setTip = visible => { tip.hidden = !visible; button.setAttribute('aria-expanded', String(visible)); };
    button.setAttribute('aria-describedby', tip.id);
    button.addEventListener('click', () => setTip(true));
    button.addEventListener('focus', () => setTip(true));
    button.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); setTip(false); } });
    button.addEventListener('blur', () => setTip(false));
  }
  function makePrint() {
    const section = $('print-plan'); section.replaceChildren();
    const title = document.createElement('h1'); title.textContent = 'Still Here — a little Sunday to take with you'; section.append(title);
    const intro = document.createElement('p'); intro.textContent = 'Ask what helps. Make space for people to contribute. Leave room for company or quiet. A reflection, not medical, legal or financial advice.'; section.append(intro);
    if (state.takeaway !== 3) { const p = document.createElement('p'); p.textContent = 'One small thing: ' + choices[state.takeaway]; section.append(p); }
    for (const [flag, entry] of Object.entries(story.journal)) if (state.flags[flag]) {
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
  const checkpoint = setInterval(() => { if (state.started && !document.hidden && !document.querySelector('dialog[open]')) save(); }, 5000);
  window.addEventListener('unload', () => { clearInterval(checkpoint); for (const timer of timers) clearTimeout(timer); world.destroy(); sound.destroy(); if (perspective) perspective.destroy(); });
  applySettings(); refresh(); world.setRoom(state.room, state.player || undefined); sound.setRoom(state.room); renderRoom();
  $('save-status').textContent = storageOK ? 'Progress stays on this device' : 'Saving unavailable — keep this tab open to keep your progress';
  if (location.hash === '#plan') journal(); else open('welcome-dialog');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* Online play remains available. */ });
}());
