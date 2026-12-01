/* Still Here: fullscreen story director. Authored scenes live in presence-story.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), data = window.SHPresenceStory;
  if (!data?.tales?.length) return;
  const tales = data.tales, SAVE = 'stillhere.presence.v1', PREFS = 'stillhere.presence.access.v1';
  const app = $('experience'), panel = $('panel'), canvas = $('presence-canvas');
  const defaults = { motion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full', text:'normal', contrast:false, audio:'off', mono:false, objects:false };
  function read(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; } }
  const rawPrefs = read(PREFS) || {}, prefs = {...defaults};
  for (const key of ['contrast','mono','objects']) if (typeof rawPrefs[key] === 'boolean') prefs[key] = rawPrefs[key];
  for (const [key, values] of Object.entries({motion:['full','reduced'],text:['normal','large'],audio:['off','calm','immersive']})) if (values.includes(rawPrefs[key])) prefs[key] = rawPrefs[key];
  const raw = read(SAVE), saved = {version:1,current:'first',tales:{}};
  if (raw?.version === 1) {
    if (tales.some(t => t.id === raw.current)) saved.current = raw.current;
    for (const tale of tales) {
      const entry = raw.tales?.[tale.id]; if (!entry || typeof entry !== 'object') continue;
      const known = new Map(); tale.steps.forEach(s => s.actions.forEach(a => Object.entries(a.effects || {}).forEach(([k,v]) => { if (!known.has(k)) known.set(k,new Set()); known.get(k).add(v); })));
      const flags = {}; for (const [key,values] of known) if (values.has(entry.flags?.[key])) flags[key] = entry.flags[key];
      const stepIndex = Number.isInteger(entry.step) ? Math.max(0,Math.min(tale.steps.length,entry.step)) : 0;
      const restored = {step:stepIndex,flags,complete:stepIndex === tale.steps.length,seen:entry.seen === true};
      if (entry.pending?.step === stepIndex && Number.isInteger(entry.pending.action) && tale.steps[stepIndex]?.actions[entry.pending.action]) restored.pending = {step:stepIndex,action:entry.pending.action};
      saved.tales[tale.id] = restored;
    }
  }
  let tale = tales.find(t => t.id === saved.current) || tales[0], screen = 'title', interaction = false, target = null, started = false, griefConsent = false;
  let cinema = null, captionPages = [], captionPage = 0, panelState = null, panelStack = [], panelLauncher = null, journalPage = 0;
  let demo = null, demoSession = null, demoPerforming = false, interactionView = null, demoHighlight = null, demoExplanation = true, windowBlurred = false;
  const sound = window.SHSound?.create();
  const world = window.SHPresenceWorld?.create({canvas,onTarget:value => { target = value; renderTarget(); },onInteract:interact,onEmptyClick:lockMouse,onError:message => { prefs.objects = true; announce(message); }}) || null;
  if (!world) prefs.objects = true;
  const removers = [];
  function listen(el,type,fn,opts) { el.addEventListener(type,fn,opts); removers.push(() => el.removeEventListener(type,fn,opts)); }
  function el(tag, text, cls) { const node = document.createElement(tag); if (text != null) node.textContent = text; if (cls) node.className = cls; return node; }
  function button(label, fn, cls) { const b = el('button',label,cls); b.type = 'button'; b.addEventListener('click',fn); return b; }
  function announce(text) { $('live').textContent = text; }
  function entry(t = tale) { return saved.tales[t.id] ||= {step:0,flags:{},complete:false,seen:false}; }
  function step() { return tale.steps[Math.min(entry().step,tale.steps.length - 1)]; }
  function write() { if(demoSession){$('save-status').textContent='Demo · your progress is unchanged';return;} try { localStorage.setItem(SAVE,JSON.stringify(saved)); $('save-status').textContent = 'Saved on this device'; } catch (_) { $('save-status').textContent = 'Saving unavailable'; $('save-status').classList.add('storage-warning'); announce('Your browser cannot save progress. You can still play and choose any tale from the map.'); } }
  function savePrefs() { try { localStorage.setItem(PREFS,JSON.stringify(prefs)); } catch (_) { /* The current session remains usable. */ } }
  function applyPrefs() { document.documentElement.dataset.motion = prefs.motion; document.documentElement.dataset.text = prefs.text; document.documentElement.dataset.contrast = String(prefs.contrast); world?.setReducedMotion(prefs.motion === 'reduced'); sound?.setMono(prefs.mono); savePrefs(); }
  function releaseMouse() { if(document.pointerLockElement===canvas)document.exitPointerLock?.(); }
  async function lockMouse() { if(demoSession||screen!=='play'||interaction||panel.open||document.pointerLockElement===canvas)return; try{ if(canvas.requestPointerLock)await canvas.requestPointerLock(); else mouseUnavailable(); }catch(_){ mouseUnavailable(); } }
  function mouseUnavailable() { const text='Mouse capture unavailable here · drag the scene or use Q / E to look';$('look-help').textContent=text;announce(text); }
  function syncPause() { const blocked=panel.open || document.hidden || windowBlurred;const paused = screen !== 'play' || blocked || interaction || demo?.isPaused(); if(paused)releaseMouse();world?.setPaused(!!paused); sound?.setPaused(!!paused); document.body.classList.toggle('paused',blocked || !!demo?.isPaused());demo?.setBlocked(blocked); }
  function showScreen(name) { screen = name; app.dataset.screen = name; canvas.tabIndex = name === 'play' ? 0 : -1; canvas.setAttribute('aria-hidden',String(name !== 'play')); for (const id of ['title','map','cinema','play']) $(id + '-screen').hidden = id !== name; interaction = false; interactionView=null; app.dataset.interacting = 'false'; $('interaction').hidden = true; syncPause(); }
  function chapterAct(t) { const act = data.acts.find(a => a.id === t.act || a.number === t.act) || data.acts[t.act - 1]; return typeof act === 'string' ? act : act?.title || ('Act ' + t.act); }
  function actLabel(t) { return 'Act ' + ['I','II','III'][t.act-1] + ' · ' + chapterAct(t); }
  function artPath(art) { return 'assets/cinematic/' + (['garden','book','kitchen','cafe','greenhouse'].includes(art) ? art : 'book') + '.png'; }
  function chunks(text, limit = 35) { const words = String(text || '').split(/\s+/).filter(Boolean), pages = []; for (let i=0;i<words.length;i+=limit) pages.push(words.slice(i,i+limit).join(' ')); return pages.length ? pages : ['']; }
  function setCaption(text) { captionPages = chunks(text,32); captionPage = 0; renderCaption(); }
  function renderCaption() { $('thought').textContent = captionPages[captionPage]; $('line-more').hidden = captionPage >= captionPages.length - 1; }
  function resolvedProps() { const flags = entry().flags; return tale.props.filter(p => (!p.visibleWhen || Object.entries(p.visibleWhen).every(([k,v]) => flags[k] === v)) && (!p.hideWhen || !Object.entries(p.hideWhen).every(([k,v]) => flags[k] === v))).map(p => ({...p,...(p.states?.[flags[p.id]] || {})})); }
  function renderTarget() { const active = screen === 'play' && target && !interaction; $('target-prompt').hidden = !active; if (active) $('target-label').textContent = target.label + (target.reachable === false ? ' · move closer' : ''); $('interact').disabled = !target || target.reachable === false; $('touch-a').disabled = !target || target.reachable === false; }
  function refreshWorld() { world?.setState({...entry().flags,target:entry().complete ? null : step().target}); }
  function loadWorld() { world?.setScene({room:tale.room,props:tale.props}); refreshWorld(); sound?.setRoom(tale.room); }
  function renderStep() {
    const s = step(); $('tale-label').textContent = actLabel(tale) + ' · Tale ' + tale.number; $('scene-heading').textContent = tale.title;
    $('playing-as').textContent = 'You are ' + tale.person + ' · ' + tale.place; $('voice-label').textContent = tale.person + ' · inner voice';
    $('objective').textContent = entry().complete ? 'Stay a moment, or choose another tale from the map.' : s.goal;
    $('step-count').textContent = entry().complete ? '✓' : (entry().step + 1) + ' / ' + tale.steps.length;
    const destination = resolvedProps().find(p=>p.id===s.target);$('guide').textContent=entry().complete?'Choose another tale':'Go to '+(destination?.label || 'the next object');
    setCaption(entry().complete ? tale.ending.reflection : s.thought); refreshWorld(); renderTarget();
  }
  function enterPlay() { showScreen('play'); started = true; loadWorld(); renderStep(); $('scene-heading').focus(); announce('You are ' + tale.person + '. ' + tale.title + '. ' + $('objective').textContent); if (entry().pending) showPendingChoice(); else if (prefs.objects) openObjects(); }
  function chooseTale(id, restart = false) {
    const next = tales.find(t => t.id === id); if (!next) return;
    const begin = () => {
      closePanel(true); tale = next; saved.current = id;
      if (restart) saved.tales[id] = {step:0,flags:{},complete:false,seen:false};
      write(); started = true; if (next.warning) griefConsent = true;
      if (entry().seen && !restart) enterPlay(); else playCinema(tale.opening,enterPlay,'opening');
    };
    if (next.warning) {
      openPanel('warning',{tale:next,begin}); return;
    }
    begin();
  }
  function playCinema(frames, after, kind) { cinema = {frames,index:0,page:0,after,kind}; showScreen('cinema'); renderCinema(); }
  function renderCinema() {
    const frame = cinema.frames[cinema.index], pages = chunks(frame.text,46);
    $('cinema-act').textContent = actLabel(tale) + ' · Tale ' + tale.number;
    $('cinema-place').textContent = (frame.place || tale.time + ' · ' + tale.place) + ' · You are ' + tale.person;
    $('cinema-heading').textContent = frame.title; $('cinema-text').textContent = pages[cinema.page];
    const art = document.querySelector('.cinema-art'); art.style.backgroundImage = 'url("' + artPath(frame.art) + '")';
    art.style.animationName = 'none'; void art.offsetWidth; art.style.animationName = '';
    $('cinema-count').textContent = (cinema.index+1) + ' / ' + cinema.frames.length;
    $('cinema-previous').disabled = !!demoSession || cinema.index === 0 && cinema.page === 0;
    $('cinema-continue').disabled=!!demoSession;$('cinema-skip').disabled=!!demoSession;
    $('cinema-continue').textContent = cinema.page < pages.length-1 ? 'Read on' : cinema.index === cinema.frames.length-1 ? (cinema.kind === 'ending' ? 'Return to the map' : 'Enter the scene') : 'Continue';
    $('cinema-skip').textContent = cinema.kind === 'opening' ? 'Skip opening' : 'Continue to the scene';
    $('cinema-heading').focus(); announce(frame.title + '. ' + pages[cinema.page]);
  }
  function finishCinema() { const after = cinema?.after; if (cinema?.kind === 'opening') { entry().seen = true; write(); } cinema = null; if (after) after(); }
  function advanceCinema() { const pages = chunks(cinema.frames[cinema.index].text,46); if (cinema.page < pages.length-1) cinema.page++; else if (cinema.index < cinema.frames.length-1) { cinema.index++;cinema.page=0; } else { finishCinema(); return; } renderCinema(); }
  function showMap() { if(demoSession&&!demoPerforming)demo?.stop(); closePanel(true); showScreen('map'); renderMap(); $('map-heading').focus(); announce('Story map. Six tales across three acts.'); }
  function renderMap() {
    const container = $('map-tales'); container.replaceChildren();
    for (let n=1;n<=3;n++) {
      const group = el('section',null,'map-act'), current = tales.filter(t => t.act === n); group.append(el('h2',actLabel(current[0])));
      current.forEach(t => {
        const item = button('',() => previewTale(t),'map-tale'); item.dataset.complete = String(saved.tales[t.id]?.complete === true);
        const symbol = el('span',['⌂','◷','♫','✿','◇','☀'][tales.indexOf(t)],'map-symbol'); symbol.setAttribute('aria-hidden','true');
        const copy = el('span'); copy.append(el('span','Tale ' + t.number + ' · ' + t.person,'map-person'),el('strong',t.title),el('small',t.warning ? 'Optional · death and grief' : (saved.tales[t.id]?.complete ? 'Visited · replay available' : t.place)));
        item.append(symbol,copy); group.append(item);
      }); container.append(group);
    }
    $('map-return').hidden = !started;
  }
  function previewTale(t) { openPanel('preview',{tale:t}); }
  function showPendingChoice() {
    const pending = entry().pending, s = pending && tale.steps[pending.step], action = s?.actions[pending.action];
    if (!action) return;
    const prop = resolvedProps().find(p => p.id === s.target) || tale.props.find(p => p.id === s.target);
    showInteraction(prop?.label || s.goal,action.response,[{label:action.continueLabel || 'Continue',run:() => advanceStep(action,s)}]);
  }
  function interact(id) {
    if(demoSession&&!demoPerforming)return;
    if (screen !== 'play' || interaction || panel.open || document.hidden) return;
    if (entry().pending) { showPendingChoice(); return; }
    const prop = resolvedProps().find(p => p.id === id); if (!prop) return;
    if (entry().complete || id !== step().target) {
      showInteraction(prop.label,prop.description || 'Something familiar, still here.',[{label:'Return to the room',run:finishInteraction}]); return;
    }
    const s = step();
    showInteraction(prop.label,[s.thought,s.caption && 'Full player caption — ' + s.caption].filter(Boolean).join('\n\n'),s.actions.map((action,index) => ({label:action.label,run:() => {
      if (entry().pending) return;
      Object.assign(entry().flags,action.effects || {}); entry().pending = {step:entry().step,action:index}; refreshWorld(); sound?.chime(); write();
      showPendingChoice();
    }})));
  }
  function showInteraction(title,text,actions,page = 0) {
    const pages = chunks(text,prefs.text === 'large' ? 26 : 38);page=Math.max(0,Math.min(page,pages.length-1));
    interactionView={title,text,actions,page};
    interaction = true; app.dataset.interacting = 'true'; $('interaction').hidden = false; syncPause(); renderTarget();
    $('interaction-title').textContent = title; $('interaction-text').textContent = pages[page];
    const holder = $('interaction-actions'); holder.replaceChildren();
    if (page < pages.length-1) holder.append(button('Read on',() => showInteraction(title,text,actions,page+1),'primary'));
    else actions.forEach((a,i) => {const b=button(a.label,a.run,i === 0 ? 'primary' : '');b.disabled=!!demoSession;if(i<9){b.dataset.key=String(i+1);b.setAttribute('aria-keyshortcuts',String(i+1));}holder.append(b);});
    $('interaction-keys').textContent = page < pages.length-1 || actions.length < 2 || demoSession ? '' : 'Press 1–' + Math.min(actions.length,9) + ', or use ↑ ↓ then Enter.';
    $('interaction-title').focus(); announce(title + '. ' + pages[page]);
  }
  function finishInteraction() { interaction = false; interactionView=null; app.dataset.interacting = 'false'; $('interaction').hidden = true; syncPause(); renderTarget(); $('scene-heading').focus(); }
  function advanceStep(action,previous) {
    if (!entry().pending || entry().pending.step !== entry().step) return;
    const next = action.next ? tale.steps.findIndex(s => s.id === action.next) : entry().step + 1;
    entry().step = next >= 0 ? next : entry().step + 1; delete entry().pending; write(); finishInteraction();
    if (entry().step >= tale.steps.length) { finishTale(); return; }
    renderStep(); announce(step().goal + '. ' + step().thought);
    const beat = previous.cinematic;
    if (beat) playCinema([beat],() => { showScreen('play'); renderStep(); $('scene-heading').focus(); },'beat');
    else if (prefs.objects) openObjects();
  }
  function finishTale() {
    entry().complete = true; entry().step = tale.steps.length; write();
    playCinema([{title:tale.ending.title,text:tale.ending.text,art:tale.ending.art || tale.opening.at(-1).art},{title:'What stays with you?',text:tale.ending.reflection,art:'book'}],showMap,'ending');
  }
  function openObjects() { openPanel('objects'); }
  function hasProgress() { return Object.values(saved.tales).some(t => t.seen || t.step > 0 || t.complete || t.pending); }
  function syncTitle() { $('start').textContent = saved.tales[saved.current]?.seen ? 'Continue your story ↗' : 'Begin Nell’s story ↗'; $('title-reset').hidden = !hasProgress(); }
  function resetProgress() {
    if(demoSession)demo?.stop();
    saved.current = tales[0].id; saved.tales = {}; tale = tales[0]; started = false; griefConsent = false; cinema = null; interaction = false; interactionView = null;
    try { localStorage.removeItem(SAVE); } catch (_) { /* nothing was saved */ }
    releaseMouse(); closePanel(true); showScreen('title'); syncTitle(); $('save-status').textContent = 'Progress cleared';
    announce('Progress cleared. You are back at the start.'); $('title-heading').focus();
  }
  function leaveToTitle() { if(demoSession)demo?.stop();write(); started = false; griefConsent = false; closePanel(true); showScreen('title'); syncTitle(); $('title-heading').focus(); }
  function guide() { if(demoSession){demo?.pause();return;}if (entry().complete) { showMap(); return; } if (!world) { openObjects();return; } world.focusTarget(step().target); canvas.focus(); announce(step().goal + ' You are beside the next object. Use Space or A to interact.'); }
  function openPanel(type,payload = {},nested = false) {
    if (panel.open && nested && panelState) panelStack.push(panelState);
    else if (!panel.open) { panelLauncher = document.activeElement; panelStack = []; }
    else if (!nested) panelStack = [];
    panelState = {type,payload}; renderPanel(); if (!panel.open) panel.showModal(); syncPause(); $('panel-title').focus();
  }
  function closePanel(all = false) {
    if (!all && panelStack.length) { panelState = panelStack.pop();renderPanel();$('panel-title').focus();return; }
    panelStack = []; panelState = null; if (panel.open) panel.close(); syncPause();
    if (!all && panelLauncher?.isConnected && !panelLauncher.closest('dialog')) panelLauncher.focus();
  }
  function renderPanel() {
    const {type,payload} = panelState, body = $('panel-body'), actions = $('panel-actions'); body.replaceChildren();actions.replaceChildren();
    $('panel-kicker').textContent = 'Still Here';
    const title = value => { $('panel-title').textContent = value; };
    const para = value => body.append(el('p',value));
    const action = (label,fn,primary = false) => actions.append(button(label,fn,primary?'primary':''));
    if (type === 'demo') {
      title('A guided product tour');$('panel-kicker').textContent='Demo mode · eight highlights';
      para('Watch selected scenes with automatic walking, story choices and explanatory callouts. The tour skips ahead to show key moments and leaves out death and grief.');
      para('Pause to read, skip to the next highlight, hide the explanations, or exit at any time. Reduced motion uses immediate camera cuts. Your saved story is kept separate and restored when you exit.');
      action('Start the demo tour',()=>{closePanel(true);demo?.start();},true);action('Return',()=>closePanel());
    } else if (type === 'preview') {
      const t = payload.tale; title(t.title); $('panel-kicker').textContent = actLabel(t) + ' · Tale ' + t.number;
      para(t.role); para(t.summary); para(t.time + ' · ' + t.place);
      if (saved.tales[t.id]?.complete) action('Play this tale again',() => chooseTale(t.id,true),true);
      else action(saved.tales[t.id]?.seen ? 'Continue this tale' : 'Enter this tale',() => chooseTale(t.id),true);
      action('Back to the map',() => closePanel());
    } else if (type === 'warning') {
      title('Before this tale'); $('panel-kicker').textContent = 'Optional · death and grief';
      para(typeof payload.tale.warning === 'string' ? payload.tale.warning : 'This later story takes place after Nell’s death. It includes absence, familiar possessions and grief.');
      para('You play Nell’s adult child. You can leave at any point. No ritual, response or conversation is required.');
      action('Enter this tale',payload.begin,true); action('Choose another tale',showMap); action('Go to support',() => openPanel('plan'));
    } else if (type === 'objects') {
      title('Look around'); $('panel-kicker').textContent = tale.person + ' · ' + tale.place;
      para('The same room and choices, without steering. ' + (entry().complete ? 'This tale is complete.' : 'Next: ' + step().goal));
      const grid = el('div',null,'object-grid'); resolvedProps().forEach(p => { const b = button(p.label,() => { closePanel(true); interact(p.id); }); b.dataset.next = String(!entry().complete && p.id === step().target); if (b.dataset.next === 'true') b.append(el('small','◇ Next useful object'));grid.append(b); });body.append(grid);
      action('Return to walking',() => closePanel());
    } else if (type === 'settings') {
      title('Your way to play'); para('These settings change your controls and comfort. They never change the character’s abilities.');
      const grid = el('div',null,'settings-grid');
      function select(label,key,options) { const l = el('label',label,'select-label'), input = el('select'); input.name = key; options.forEach(([v,t]) => {const o = el('option',t);o.value=v;input.append(o);});input.value=prefs[key];input.addEventListener('change',() => {prefs[key]=input.value;applyPrefs();if(key==='audio') {sound?.setMode(prefs.audio);syncPause();}});l.append(input);grid.append(l); }
      function check(label,key) { const l=el('label'),input=el('input');input.type='checkbox';input.checked=prefs[key];input.name=key;input.addEventListener('change',()=>{prefs[key]=input.checked;applyPrefs();});l.append(input,el('span',label));grid.append(l); }
      select('Text size','text',[['normal','Standard'],['large','Large']]);select('Motion','motion',[['full','Gentle movement'],['reduced','Reduced motion']]);
      select('Sound','audio',[['off','Off'],['calm','Calm'],['immersive','Detailed ambience']]);check('High contrast','contrast');check('Mono sound','mono');check('Use object controls after each step','objects');body.append(grid);
      para('Sound is optional and contains no spoken dialogue. All story information is captioned. Progress saves only in this browser.');
      para('Your progress stays in this browser. You can clear it and return to the start.');action('Start again…',() => openPanel('reset',{},true));
      action('Return to the experience',() => closePanel(),true);
    } else if (type === 'help') {
      title('Make yourself at home'); para('You are ' + tale.person + '. ' + (started ? $('objective').textContent : 'Choose a tale on the map to begin.'));
      const dl=el('dl',null,'control-help');[['Move','Focus the scene, then W A S D or arrow keys.'],['Look','Q and E turn. On phone use the curved arrows.'],['Interact','Space, A, or click a nearby marked object.'],['Find your way','Guide me places you beside the next object. Objects opens the equivalent button route.'],['Leave / pause','Escape pauses. Map lets you leave any tale, including grief.']].forEach(([a,b])=>dl.append(el('dt',a),el('dd',b)));body.append(dl);
      const link=el('a','Read the full story & player guide');link.href='product.html#player-guide';body.append(link);action('Carry on',()=>closePanel(),true);
    } else if (type === 'note') {
      title('Before you play'); para('Fictional stories of memory difficulties, dementia, hearing loss, blindness and older people’s loneliness. The later grief tale has a separate warning before entry.');
      para('You play particular people with their own skills, preferences and relationships. No short game can reproduce a whole life or condition. There are no timed tests, sensory-distortion filters or scores.');
      para('Pause or choose another tale whenever you need. Room controls, captions and support remain available.'); action('Return',()=>closePanel(),true);action('Choose a different tale',showMap);
    } else if (type === 'reset') {
      title('Start again from the beginning?'); para('This clears your progress in every tale on this device, then returns you to the title screen. Your comfort and sound settings stay as they are. It cannot be undone.');
      action('Keep my progress',() => closePanel(),true);action('Clear progress and start again',resetProgress);
    } else if (type === 'pause') {
      title('Take your time.');para('The world and sound are paused. Your progress is saved at each choice.');action('Carry on',()=>closePanel(),true);action('Choose a tale',showMap);action('Open notebook',()=>openPanel('journal',{},true));action('Controls & help',()=>openPanel('help',{},true));action('Save and leave',leaveToTitle);action('Start again…',() => openPanel('reset',{},true));
    } else if (type === 'journal') {
      title('The notebook'); const visited = tales.filter(t => saved.tales[t.id]?.complete);
      if (!visited.length) {para('A place for what you notice. Finishing a tale adds its reflection here. Nothing is scored, and you do not need to disclose anything personal.');}
      else {journalPage=Math.max(0,Math.min(journalPage,visited.length-1));const t=visited[journalPage];$('panel-kicker').textContent='Page '+(journalPage+1)+' of '+visited.length;const page=el('article',null,'notebook-page');page.append(el('h3',t.title),el('p',t.ending.reflection));body.append(page);if(journalPage>0)action('Previous page',()=>{journalPage--;renderPanel();});if(journalPage<visited.length-1)action('Next page',()=>{journalPage++;renderPanel();});}
      action('Open the plan & support',()=>openPanel('plan',{},true),true);action('Return',()=>closePanel());
    } else if (type === 'plan') {
      title('Something to carry with you');para('You do not have to feel grateful, fix someone’s loneliness or make a promise. One small possibility: ask what would help, agree a specific time to reconnect, or make space for a person’s own way of doing things.');
      para('If these stories touch your own experience, these organisations offer information and support. This game is reflection, not treatment or professional advice.');
      const links=el('div',null,'support-links');const sources=[['Age UK · loneliness and connection','https://www.ageuk.org.uk/'],['Alzheimer’s Society · dementia information','https://www.alzheimers.org.uk/'],['RNID · hearing information','https://rnid.org.uk/'],['RNIB · sight loss information','https://www.rnib.org.uk/'],['Cruse · grief support','https://www.cruse.org.uk/']];sources.forEach(([label,url])=>{const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener';links.append(a);});body.append(links);
      action('Print this plan',()=>{const printable=$('print-plan');printable.replaceChildren(el('h1','Still Here — a small plan'),...Array.from(body.children).map(n=>n.cloneNode(true)));window.print();});action('Return',()=>closePanel(),true);
    }
  }
  listen($('start'),'click',() => chooseTale(saved.current));listen($('title-map'),'click',showMap);listen($('map-open'),'click',showMap);
  listen($('map-return'),'click',() => { if (!started) return; if (tale.warning && !griefConsent) chooseTale(tale.id); else enterPlay(); });
  listen($('home'),'click',leaveToTitle);
  listen($('settings-open'),'click',()=>openPanel('settings'));listen($('title-settings'),'click',()=>openPanel('settings'));listen($('title-reset'),'click',()=>openPanel('reset'));
  listen($('pause-open'),'click',()=>openPanel('pause'));listen($('help-open'),'click',()=>openPanel('help'));
  listen($('journal-open'),'click',()=>openPanel('journal'));listen($('note-open'),'click',()=>openPanel('note'));listen($('plan-open'),'click',()=>openPanel('plan'));
  listen($('panel-note'),'click',()=>{if(panelState?.type !== 'note')openPanel('note',{},true);});listen($('panel-plan'),'click',()=>{if(panelState?.type !== 'plan')openPanel('plan',{},true);});
  listen($('panel-close'),'click',()=>closePanel());listen(panel,'cancel',event=>{event.preventDefault();closePanel();});listen(panel,'close',syncPause);
  listen($('cinema-continue'),'click',advanceCinema);listen($('cinema-skip'),'click',finishCinema);listen($('cinema-previous'),'click',()=>{if(cinema.page>0)cinema.page--;else if(cinema.index>0){cinema.index--;cinema.page=0;}renderCinema();});
  listen($('objects-open'),'click',openObjects);listen($('guide'),'click',guide);listen($('focus-walk'),'click',async()=>{canvas.focus();if(demoSession)return;if(document.pointerLockElement===canvas){releaseMouse();return;}lockMouse();});
  listen($('interact'),'click',()=>world?.interact());listen($('touch-a'),'click',()=>world?.interact());listen($('touch-b'),'click',showMap);
  listen($('line-more'),'click',()=>{captionPage++;renderCaption();$('thought').focus();});
  const keys = {w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right',q:'turnLeft',e:'turnRight'};
  listen(canvas,'keydown',event=>{if(screen!=='play'||interaction||panel.open||demoSession)return;const key=event.key.length===1?event.key.toLowerCase():event.key;if(keys[key]){event.preventDefault();world?.input(keys[key],true);}else if(event.code==='Space'){event.preventDefault();if(!event.repeat)world?.interact();}});
  listen(canvas,'keyup',event=>{const key=event.key.length===1?event.key.toLowerCase():event.key;if(keys[key]){event.preventDefault();world?.input(keys[key],false);}});
  const release = () => Object.values(keys).forEach(k=>world?.input(k,false));listen(canvas,'blur',release);listen(window,'blur',()=>{release();windowBlurred=true;syncPause();});listen(window,'focus',()=>{windowBlurred=false;syncPause();});
  listen(document,'mousemove',event=>{if(document.pointerLockElement===canvas&&screen==='play'&&!interaction&&!panel.open&&!demoSession)world?.look({x:(event.movementX||0)*.0025,y:(event.movementY||0)*.0025});});
  const lookHelpDefault=$('look-help').innerHTML;
  listen(document,'pointerlockchange',()=>{if(document.pointerLockElement!==canvas)$('look-help').innerHTML=lookHelpDefault;$('focus-walk').textContent=document.pointerLockElement===canvas?'Release mouse · Esc':'Mouse look';if(document.pointerLockElement===canvas){$('look-help').textContent='W A S D / arrows move · mouse looks · click or Space interacts · Esc releases mouse';announce('Mouse captured. Move the mouse to look. Escape releases it.');}});
  listen(canvas,'mousedown',event=>{if(event.button===0&&document.pointerLockElement===canvas&&screen==='play'&&!interaction&&!panel.open&&!demoSession){event.preventDefault();world?.interact();}});
  listen(document,'pointerlockerror',mouseUnavailable);
  // Choices: 1-9 pick, arrows move between options, Enter/Space activate the focused option.
  function choiceRoot() { if(interaction)return $('interaction-actions'); if(panel.open)return panel; if(screen==='map')return $('map-screen'); if(screen==='cinema')return $('cinema-screen'); return null; }
  listen(document,'keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.defaultPrevented||demoSession&&!panel.open)return;
    const root=choiceRoot(); if(!root)return;
    const field=document.activeElement&&/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName); if(field)return;
    const options=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&!b.hidden); if(!options.length)return;
    const at=options.indexOf(document.activeElement), key=event.key;
    if(/^[1-9]$/.test(key)&&root===$('interaction-actions')){const pick=options[Number(key)-1];if(pick){event.preventDefault();pick.focus();pick.click();}}
    else if(key==='ArrowDown'||key==='ArrowRight'||key==='ArrowUp'||key==='ArrowLeft'){event.preventDefault();const step=key==='ArrowDown'||key==='ArrowRight'?1:-1;options[(at<0?(step>0?0:options.length-1):(at+step+options.length)%options.length)].focus();}
  });
  listen(document,'keydown',event=>{if(event.key==='Escape'&&!panel.open){event.preventDefault();openPanel('pause');}});
  document.querySelectorAll('[data-move]').forEach(control=>{
    const action=control.dataset.move;let held=false;
    listen(control,'pointerdown',event=>{if(screen!=='play'||interaction||panel.open||demoSession)return;event.preventDefault();held=true;control.setPointerCapture?.(event.pointerId);world?.step(action);world?.input(action,true);});
    const stop=()=>{held=false;world?.input(action,false);};listen(control,'pointerup',stop);listen(control,'pointercancel',stop);listen(control,'lostpointercapture',stop);
    listen(control,'click',event=>{if(event.detail===0&&!held&&!demoSession)world?.step(action);});
  });
  listen($('fullscreen'),'click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(app.requestFullscreen)await app.requestFullscreen();else announce('Your browser does not offer full screen. The game already fills this viewport.');}catch(_){announce('Full screen is unavailable here. The game still fills the viewport.');}});
  listen(document,'fullscreenchange',()=>{$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Enter full screen');});
  listen(document,'visibilitychange',syncPause);
  listen(window,'pagehide',event=>{release();releaseMouse();if(event.persisted){demo?.setBlocked(true);world?.setPaused(true);sound?.setPaused(true);document.body.classList.add('paused');return;}demo?.destroy();world?.destroy();sound?.destroy();removers.splice(0).forEach(remove=>remove());});
  listen(window,'pageshow',event=>{if(event.persisted)syncPause();});
  function renderDemo(state) {
    $('demo-tour').hidden=!state.active;document.body.classList.toggle('demo-active',state.active);$('demo-open').setAttribute('aria-pressed',String(state.active));$('demo-open').textContent=state.active?'Demo on':'Demo';
    if(demoHighlight){demoHighlight.classList.remove('demo-highlight');demoHighlight.removeAttribute('aria-describedby');demoHighlight=null;}
    if(!state.active)return;
    const item=state.highlight;$('demo-count').textContent='Product demo · '+(state.index+1)+' / '+state.total;
    $('demo-title').textContent=state.phase==='complete'?'Your progress is still yours.':item.title;
    $('demo-description').textContent=state.phase==='complete'?'The tour is complete. Replay it, or exit to return to the scene you left. None of these demonstration choices have been saved.':item.text;
    $('demo-status').textContent=state.phase==='complete'?'Tour complete':state.blocked?'Tour waiting':state.paused?'Tour paused':state.phase==='arriving'?'Moving to the next moment':'Demo playing';
    $('demo-pause').textContent=state.phase==='complete'?'Replay tour':state.paused?'Resume tour':'Pause tour';$('demo-next').disabled=state.phase==='complete';
    $('demo-description').hidden=!demoExplanation;$('demo-callouts').textContent=demoExplanation?'Hide explanation':'Show explanation';$('demo-callouts').setAttribute('aria-expanded',String(demoExplanation));
    if(demoExplanation&&item.anchor){demoHighlight=document.querySelector(item.anchor);if(demoHighlight){demoHighlight.classList.add('demo-highlight');demoHighlight.setAttribute('aria-describedby','demo-description');}}
  }
  demo = window.SHPresenceDemo?.create({
    start(){
      releaseMouse();demoSession={saved:JSON.parse(JSON.stringify(saved)),taleId:tale.id,screen,cinema:cinema?{...cinema}:null,started,griefConsent,pose:world?.getPose?.(),captionPage,interaction:interaction?interactionView:null,status:$('save-status').textContent};
      saved.tales={};saved.current='first';griefConsent=false;$('save-status').textContent='Demo · your progress is unchanged';
    },
    prepare(item){
      closePanel(true);demoPerforming=true;
      if(item.kind==='map'){showMap();demoPerforming=false;return;}
      tale=tales.find(t=>t.id===item.tale);saved.current=tale.id;started=true;
      if(item.kind==='opening'){playCinema([tale.opening[0]],()=>{},'demo');demoPerforming=false;return;}
      const index=tale.steps.findIndex(s=>s.id===item.step),flags={};
      for(const s of tale.steps.slice(0,index))Object.assign(flags,s.actions[0].effects || {});
      saved.tales[tale.id]={step:index,flags,complete:false,seen:true};showScreen('play');loadWorld();renderStep();
      if(demo?.isPaused())world?.focusTarget(step().target);
      demoPerforming=false;
    },
    arrive(item,done){
      if(item.kind!=='task'){done();return;}
      const arrived=()=>{demoPerforming=true;interact(step().target);demoPerforming=false;done();};
      if(!world){arrived();return;}
      if(prefs.motion==='reduced'||!world.walkTo){world.focusTarget(step().target);arrived();}
      else if(!world.walkTo(step().target,arrived)){world.focusTarget(step().target);arrived();}
    },
    choose(item){const s=step(),action=s.actions[item.action || 0];Object.assign(entry().flags,action.effects || {});entry().pending={step:entry().step,action:item.action || 0};refreshWorld();showPendingChoice();},
    advanceReading(){if(!interactionView)return false;const pages=chunks(interactionView.text,prefs.text==='large'?26:38);if(interactionView.page>=pages.length-1)return false;const v=interactionView;showInteraction(v.title,v.text,v.actions,v.page+1);return true;},
    cancelMove(){world?.cancelWalk?.();},
    onPause:syncPause,onState:renderDemo,
    restore(){
      const before=demoSession;if(!before)return;closePanel(true);saved.current=before.saved.current;saved.tales=before.saved.tales;tale=tales.find(t=>t.id===before.taleId);started=before.started;griefConsent=before.griefConsent;cinema=before.cinema;demoSession=null;
      showScreen(before.screen);
      if(before.screen==='play'){world?.setScene({room:tale.room,props:tale.props,spawn:before.pose});sound?.setRoom(tale.room);renderStep();captionPage=Math.min(before.captionPage,captionPages.length-1);renderCaption();if(before.interaction){const v=before.interaction;showInteraction(v.title,v.text,v.actions,v.page);}else $('scene-heading').focus();}
      else if(before.screen==='cinema'&&cinema)renderCinema();else if(before.screen==='map')renderMap();
      $('save-status').textContent=before.status;syncPause();$('demo-open').focus();
    }
  }) || null;
  listen($('demo-open'),'click',()=>{if(demo?.isActive())demo.stop();else openPanel('demo');});
  listen($('demo-pause'),'click',()=>{if(demo?.isPaused())demo.resume();else demo?.pause();});
  listen($('demo-next'),'click',()=>demo?.next());listen($('demo-exit'),'click',()=>demo?.stop());
  listen($('demo-callouts'),'click',()=>{demoExplanation=!demoExplanation;if(demo)renderDemo(demo.getState());});
  applyPrefs(); if (prefs.audio!=='off') {
    // Either input can resume saved sound, once; both listeners share cleanup.
    let resumed = false; const resume=()=>{if(resumed)return;resumed=true;document.removeEventListener('pointerdown',resume);document.removeEventListener('keydown',resume);sound?.setMode(prefs.audio);syncPause();};
    listen(document,'pointerdown',resume);listen(document,'keydown',resume);
  }
  syncTitle();
  syncPause();$('title-heading').focus();
  if(location.hash==='#plan')openPanel('plan');
  else if(demo&&new URLSearchParams(location.search || '').get('demo')==='1')openPanel('demo');
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
