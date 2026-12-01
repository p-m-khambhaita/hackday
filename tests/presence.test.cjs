'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const SAVE = 'stillhere.presence.v1', PREFS = 'stillhere.presence.access.v1';

// The DOM double exercises the real controller and authored data through UI
// events. Browser layout and assistive-technology testing remain separate.
function makeDocument(html) {
  let document;

  class EventTarget {
    constructor() { this.listeners = new Map(); }
    addEventListener(type, callback) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(callback);
    }
    removeEventListener(type, callback) { this.listeners.set(type, (this.listeners.get(type) || []).filter(fn => fn !== callback)); if (!this.listeners.get(type).length) this.listeners.delete(type); }
    dispatch(type, properties = {}) {
      const event = { type, target: this, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.propagationStopped = true; }, ...properties };
      for (const callback of this.listeners.get(type) || []) callback(event);
      return event;
    }
  }

  class Text {
    constructor(text) { this.textContent = text; this.parentElement = null; }
    cloneNode() { return new Text(this.textContent); }
  }

  function matches(element, selector) {
    if (!(element instanceof Element)) return false;
    const attribute = selector.match(/\[([\w-]+)(?:="([^"]*)")?\]$/);
    if (attribute) {
      if (attribute[1] === 'open' ? !element.open : element.getAttribute(attribute[1]) === null) return false;
      if (attribute[2] !== undefined && element.getAttribute(attribute[1]) !== attribute[2]) return false;
      selector = selector.slice(0, attribute.index);
    }
    if (!selector) return true;
    if (selector.startsWith('#')) return element.id === selector.slice(1);
    if (selector.startsWith('.')) return element.className.split(/\s+/).includes(selector.slice(1));
    return element.tagName.toLowerCase() === selector.toLowerCase();
  }

  function select(scope, selector) {
    const parts = selector.trim().split(/\s+/);
    let parents = [scope];
    for (const part of parts) {
      const found = [];
      function walk(node) {
        for (const child of node.children || []) {
          if (matches(child, part)) found.push(child);
          walk(child);
        }
      }
      parents.forEach(walk);
      parents = [...new Set(found)];
    }
    return parents;
  }

  class Element extends EventTarget {
    constructor(tagName) {
      super();
      this.tagName = tagName.toUpperCase();
      this.attributes = {};
      this.dataset = {};
      this.children = [];
      this.parentElement = null;
      this.hidden = false;
      this.disabled = false;
      this.checked = false;
      this.open = false;
      this.value = '';
      this.type = '';
      this.name = '';
      this.id = '';
      this.className = '';
      this.style = {};
      this.classList = { toggle: (name, force) => {
        const classes = new Set(this.className.split(/\s+/).filter(Boolean));
        const enabled = force === undefined ? !classes.has(name) : force;
        if (enabled) classes.add(name); else classes.delete(name);
        this.className = [...classes].join(' ');
      } };
      this.classList.add = (...names) => names.forEach(name => this.classList.toggle(name, true));
      this.classList.remove = (...names) => names.forEach(name => this.classList.toggle(name, false));
    }
    get textContent() { return this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this.replaceChildren(new Text(String(value))); }
    get isConnected() {
      let parent = this;
      while (parent) { if (parent === document) return true; parent = parent.parentElement; }
      return false;
    }
    setAttribute(key, value) {
      this.attributes[key] = String(value);
      if (['id', 'name', 'type', 'value'].includes(key)) this[key] = String(value);
      if (key === 'class') this.className = String(value);
      if (key === 'hidden') this.hidden = true;
      if (key === 'disabled') this.disabled = true;
      if (key.startsWith('data-')) this.dataset[key.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = String(value);
    }
    getAttribute(key) {
      if (key.startsWith('data-')) return this.dataset[key.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] ?? null;
      return this.attributes[key] ?? null;
    }
    removeAttribute(key) { delete this.attributes[key]; }
    append(...children) {
      for (let child of children) {
        if (typeof child === 'string') child = new Text(child);
        child.parentElement = this;
        this.children.push(child);
      }
    }
    replaceChildren(...children) {
      this.children.forEach(child => { child.parentElement = null; });
      this.children = [];
      this.append(...children);
    }
    querySelectorAll(selector) { return select(this, selector); }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    closest(selector) {
      let candidate = this;
      while (candidate) { if (matches(candidate, selector)) return candidate; candidate = candidate.parentElement; }
      return null;
    }
    focus() { document.activeElement = this; this.dispatch('focus'); }
    click() {
      if (this.disabled) return;
      this.focus();
      this.dispatch('click', { detail: 0 });
    }
    showModal() { this.open = true; document.modalStack.push(this); }
    close() {
      if (this.open) {
        this.open = false;
        document.modalStack = document.modalStack.filter(dialog => dialog !== this);
        this.dispatch('close');
      }
    }
    setPointerCapture() {}
    remove() {
      if (!this.parentElement) return;
      this.parentElement.children = this.parentElement.children.filter(child => child !== this);
      this.parentElement = null;
    }
    cloneNode(deep) {
      const copy = new Element(this.tagName);
      for (const [key, value] of Object.entries(this.attributes)) copy.setAttribute(key, value);
      if (deep) this.children.forEach(child => copy.append(child.cloneNode(true)));
      return copy;
    }
  }

  document = new Element('document');
  document.createElement = tag => new Element(tag);
  document.createTextNode = text => new Text(text);
  document.getElementById = id => document.querySelector('#' + id);
  document.hidden = false;
  document.modalStack = [];
  const stack = [document];
  const voidTags = new Set(['meta', 'link', 'input', 'br', 'hr', 'img']);
  for (const token of html.match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-z][^>]*>|[^<]+/gi) || []) {
    if (token.startsWith('<!')) continue;
    if (token.startsWith('</')) { stack.pop(); continue; }
    if (!token.startsWith('<')) { stack.at(-1).append(token); continue; }
    const tag = token.match(/^<([\w-]+)/)[1].toLowerCase();
    const element = new Element(tag);
    const attributes = token.slice(tag.length + 1, -1);
    for (const match of attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) element.setAttribute(match[1], match[2] || '');
    stack.at(-1).append(element);
    if (!voidTags.has(tag)) stack.push(element);
  }
  document.documentElement = document.querySelector('html');
  document.body = document.querySelector('body');
  document.activeElement = document.body;
  for (const form of document.querySelectorAll('form')) {
    const controls = Object.fromEntries(form.querySelectorAll('[name]').map(control => [control.name, control]));
    form.elements = { ...controls, namedItem: name => controls[name] || null };
  }
  return { document, EventTarget };
}

function fixture({storage=new Map(), canvasUnavailable=false, storageUnavailable=false, hash='', search='', demo=false, mutateData}={}) {
  const {document,EventTarget}=makeDocument(read('index.html'));
  const window=new EventTarget();window.matchMedia=()=>({matches:false});window.print=()=>{window.printed=true;};
  let callbacks,now=0,timerId=0;const timers=new Map();
  const world={paused:true,scene:null,state:{},inputCalls:[],steps:[],destroyed:false,
    setScene(scene){this.scene=scene;},
    setState(state){this.state=state;},
    setPaused(value){this.paused=value;if(value)this.held={};},
    setReducedMotion(value){this.reduced=value;},
    input(action,value){this.inputCalls.push([action,value]);this.held||={};this.held[action]=!this.paused&&value;},
    step(action){if(!this.paused)this.steps.push(action);},
    focusTarget(id){const p=this.scene.props.find(p=>p.id===id);if(!p)return false;callbacks.onTarget({...p,...(p.states?.[this.state[id]]||{}),reachable:true,distance:1.5});this.focused=id;return true;},
    interact(){if(!this.paused&&this.focused)callbacks.onInteract(this.focused);},
    walkTo(id,done){this.walked=id;this.focusTarget(id);done();return true;},cancelWalk(){this.cancelled=true;},getPose(){return{x:0,z:3,yaw:0};},look(value){this.looked=value;},
    destroy(){this.destroyed=true;}
  };
  const sound={paused:true,mode:'off',modes:[],destroyed:false,setMode(value){this.mode=value;this.modes.push(value);},setPaused(value){this.paused=value;},setRoom(value){this.room=value;},setMono(value){this.mono=value;},chime(){},destroy(){this.destroyed=true;}};
  window.SHPresenceWorld={create(options){callbacks=options;if(canvasUnavailable){options.onError('Visual world unavailable.');return null;}return world;}};
  window.SHSound={create:()=>sound};
  const localStorage={getItem(key){if(storageUnavailable)throw Error('Storage unavailable');return storage.get(key)||null;},setItem(key,value){if(storageUnavailable)throw Error('Storage unavailable');storage.set(key,value);},removeItem(key){if(storageUnavailable)throw Error('Storage unavailable');storage.delete(key);}};
  const context=vm.createContext({document,window,localStorage,navigator:{},location:{hash,search},console,URLSearchParams,Date:class extends Date{static now(){return now;}},setTimeout(fn,ms){const id=++timerId;timers.set(id,{fn,at:now+ms});return id;},clearTimeout(id){timers.delete(id);}});
  vm.runInContext(read('js/presence-story.js'),context);
  if(demo)vm.runInContext(read('js/presence-demo.js'),context);
  if(mutateData)mutateData(window.SHPresenceStory);
  vm.runInContext(read('js/presence.js'),context);
  const element=id=>{const node=document.getElementById(id);assert.ok(node,'Expected #'+id);return node;};
  const buttons=(scope)=>scope.querySelectorAll('button');
  function click(target){(typeof target==='string'?element(target):target).click();}
  function clickLabel(label,scope=element('panel')){const found=buttons(scope).find(b=>b.textContent===label);assert.ok(found,'Expected '+label+'; found '+buttons(scope).map(b=>b.textContent).join(' | '));click(found);}
  function finishCinema(){for(let i=0;element('experience').dataset.screen==='cinema'&&i<20;i++)click('cinema-continue');assert.notEqual(element('experience').dataset.screen,'cinema');}
  function begin(){click('start');if(element('panel').open&&element('panel-title').textContent==='Before this tale')clickLabel('Enter this tale');finishCinema();}
  function choose(id,consent=true){click('map-open');const tale=window.SHPresenceStory.tales.find(t=>t.id===id);const item=buttons(element('map-tales')).find(b=>b.textContent.includes(tale.title));click(item);const enter=buttons(element('panel-actions')).find(b=>/^(Enter|Continue|Play this)/.test(b.textContent));click(enter);if(element('panel-title').textContent==='Before this tale'&&consent)clickLabel('Enter this tale');if(consent)finishCinema();}
  function readInteraction(){let text='';for(let i=0;i<12;i++){text+=' '+element('interaction-text').textContent;const more=buttons(element('interaction-actions')).find(b=>b.textContent==='Read on');if(!more)break;click(more);}return text;}
  function interactObject(id,viaWorld=false){if(viaWorld){world.focusTarget(id);world.interact();}else{click('objects-open');const tale=window.SHPresenceStory.tales.find(t=>t.id===JSON.parse(storage.get(SAVE)).current),p=tale.props.find(p=>p.id===id),flags=JSON.parse(storage.get(SAVE)).tales[tale.id]?.flags||{},label=p.states?.[flags[id]]?.label||p.label;const target=buttons(element('panel-body')).find(b=>b.textContent.startsWith(label));assert.ok(target,'Object button '+id);click(target);}return readInteraction();}
  function chooseAction(index=0){const choices=buttons(element('interaction-actions'));assert.ok(choices[index]);click(choices[index]);return readInteraction();}
  function continueResponse(){const choices=buttons(element('interaction-actions'));assert.equal(choices.length,1);click(choices[0]);finishCinema();}
  function advance(ms){const end=now+ms;for(let n=0;n<1000;n++){const first=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!first||first[1].at>end)break;now=first[1].at;timers.delete(first[0]);first[1].fn();}now=end;}
  return {emptyClick:()=>callbacks.onEmptyClick(),document,window,world,sound,storage,timers,advance,element,click,clickLabel,begin,choose,finishCinema,readInteraction,interactObject,chooseAction,continueResponse,data:window.SHPresenceStory,saved:()=>JSON.parse(storage.get(SAVE)),screen:()=>element('experience').dataset.screen};
}

test('the six authored tales complete through object controls without a timed action',()=>{
  const f=fixture();f.begin();
  for(const tale of f.data.tales){
    if(tale.id!=='first')f.choose(tale.id);
    for(let i=0;i<tale.steps.length;i++){
      const current=f.saved().tales[tale.id]?.step||0;
      assert.equal(current,i);f.interactObject(tale.steps[i].target);f.chooseAction(i%2);f.continueResponse();
    }
    assert.equal(f.saved().tales[tale.id].complete,true);assert.equal(f.screen(),'map');
  }
  assert.equal(Object.values(f.saved().tales).filter(t=>t.complete).length,6);
});

test('a selected choice and response survive reload and advance exactly once',()=>{
  const storage=new Map();let f=fixture({storage});f.begin();const s=f.data.tales[0].steps[0];
  f.interactObject(s.target,true);const oldChoice=f.element('interaction-actions').children[1];f.click(oldChoice);f.readInteraction();
  assert.deepEqual(f.saved().tales.first.pending,{step:0,action:1});assert.equal(f.saved().tales.first.flags.recipe,s.actions[1].effects.recipe);
  f.click(oldChoice);assert.deepEqual(f.saved().tales.first.pending,{step:0,action:1},'A detached duplicate click cannot replace the choice');
  f=fixture({storage});f.begin();assert.equal(f.element('interaction').hidden,false);assert.match(f.readInteraction(),/clip|reminder/i);
  const continueButton=f.element('interaction-actions').children[0];f.click(continueButton);assert.equal(f.saved().tales.first.step,1);assert.equal(f.saved().tales.first.pending,undefined);
  f.click(continueButton);assert.equal(f.saved().tales.first.step,1,'A duplicate continuation cannot skip another step');
});

test('a chosen branch is preserved while leaving for the map and on reload',()=>{
  const mutateData=data=>{data.tales[0].steps[0].actions[1].next=data.tales[0].steps[2].id;};
  const storage=new Map();let f=fixture({storage,mutateData});f.begin();f.interactObject('recipe');f.chooseAction(1);f.click('map-open');f.click('map-return');
  assert.equal(f.element('interaction').hidden,false);f=fixture({storage,mutateData});f.begin();f.continueResponse();assert.equal(f.saved().tales.first.step,2);
});

test('a beat plays only after its own action, once, and skipping returns to the next task',()=>{
  const f=fixture();f.begin();const tale=f.data.tales[0],index=tale.steps.findIndex(s=>s.cinematic);
  for(let i=0;i<index;i++){f.interactObject(tale.steps[i].target);f.chooseAction();f.continueResponse();assert.equal(f.screen(),'play');}
  f.interactObject(tale.steps[index].target);f.chooseAction();f.click(f.element('interaction-actions').children[0]);
  assert.equal(f.screen(),'cinema');assert.equal(f.element('cinema-heading').textContent,tale.steps[index].cinematic.title);
  f.click('cinema-skip');assert.equal(f.screen(),'play');assert.equal(f.saved().tales.first.step,index+1);
  f.interactObject(tale.steps[index+1].target);f.chooseAction();f.continueResponse();assert.equal(f.screen(),'play','The previous beat does not repeat');
});

test('grief requires renewed consent after reload and title exits cannot bypass it',()=>{
  const storage=new Map();let f=fixture({storage});f.choose('grief',false);assert.equal(f.element('panel-title').textContent,'Before this tale');assert.equal(f.world.scene,null);
  f.clickLabel('Enter this tale');f.finishCinema();assert.equal(f.screen(),'play');
  f.click('home');f.click('title-map');assert.equal(f.element('map-return').hidden,true);f.click('map-return');assert.equal(f.screen(),'map');
  f=fixture({storage});f.click('start');assert.equal(f.element('panel-title').textContent,'Before this tale');assert.equal(f.world.scene,null);
  f.click('panel-plan');assert.equal(f.element('panel-title').textContent,'Something to carry with you');f.click('panel-close');assert.equal(f.element('panel-title').textContent,'Before this tale');
  f.click('panel-close');assert.equal(f.screen(),'title');assert.equal(f.world.scene,null);
});

test('Save and leave clears the scene return route and choosing another tale never completes grief',()=>{
  const f=fixture();f.choose('grief');f.click('pause-open');f.clickLabel('Save and leave');f.click('title-map');assert.equal(f.element('map-return').hidden,true);
  f.choose('first');assert.equal(f.saved().tales.grief.complete,false);assert.equal(f.saved().current,'first');
});

test('world and semantic interactions use the same choice flags, with captions complete',()=>{
  const a=fixture(),b=fixture();a.begin();b.begin();a.interactObject('recipe',true);b.interactObject('recipe');a.chooseAction(1);b.chooseAction(1);a.continueResponse();b.continueResponse();assert.deepEqual(a.saved(),b.saved());
  a.choose('hearing');const tale=a.data.tales.find(t=>t.id==='hearing');
  for(let i=0;i<tale.steps.findIndex(s=>s.caption);i++){a.interactObject(tale.steps[i].target);a.chooseAction();a.continueResponse();}
  const text=a.interactObject('menu');assert.match(text,/Full player caption/);assert.match(text,/group finished ten minutes ago/);
});

test('pause, panels and hidden pages stop movement and sound; back-forward cache restores safely',()=>{
  const f=fixture();f.begin();assert.equal(f.world.paused,false);assert.equal(f.sound.paused,false);
  f.click('pause-open');assert.equal(f.world.paused,true);assert.equal(f.sound.paused,true);f.click('panel-close');assert.equal(f.world.paused,false);
  f.document.hidden=true;f.document.dispatch('visibilitychange');assert.equal(f.world.paused,true);f.document.hidden=false;f.document.dispatch('visibilitychange');assert.equal(f.world.paused,false);
  f.window.dispatch('pagehide',{persisted:true});assert.equal(f.world.paused,true);assert.equal(f.world.destroyed,false);f.window.dispatch('pageshow',{persisted:true});assert.equal(f.world.paused,false);
  f.window.dispatch('pagehide',{persisted:false});assert.equal(f.world.destroyed,true);assert.equal(f.sound.destroyed,true);assert.equal(f.window.listeners.size,0);
});

test('movement keys apply only to the focused scene, and blur releases held inputs',()=>{
  const f=fixture();const canvas=f.element('presence-canvas');canvas.dispatch('keydown',{key:'w',code:'KeyW'});assert.equal(f.world.inputCalls.length,0);
  f.begin();canvas.focus();const event=canvas.dispatch('keydown',{key:'w',code:'KeyW'});assert.equal(event.defaultPrevented,true);assert.equal(f.world.held.forward,true);
  canvas.dispatch('blur');assert.equal(f.world.held.forward,false);
  f.document.dispatch('keydown',{key:'w',code:'KeyW'});assert.equal(f.world.held.forward,false,'Ordinary page typing is not a movement key');
  f.click('objects-open');canvas.dispatch('keydown',{key:'w',code:'KeyW'});assert.equal(!!f.world.held.forward,false);
});

test('touch controls step once, release on cancellation, and do not alter the story',()=>{
  const f=fixture();f.begin();const control=f.document.querySelector('[data-move="forward"]'),before=f.saved();control.dispatch('pointerdown',{pointerId:1});assert.deepEqual(f.world.steps,['forward']);assert.equal(f.world.held.forward,true);
  control.dispatch('pointercancel');assert.equal(f.world.held.forward,false);control.dispatch('click',{detail:1});assert.deepEqual(f.world.steps,['forward']);assert.deepEqual(f.saved(),before);
});

test('saved audio resumes once from a user gesture and lifecycle cleanup removes the listeners',()=>{
  const storage=new Map([[PREFS,JSON.stringify({audio:'calm'})]]),f=fixture({storage});assert.deepEqual(f.sound.modes,[]);
  f.document.dispatch('pointerdown');f.document.dispatch('keydown',{key:'Tab'});assert.deepEqual(f.sound.modes,['calm']);
  f.window.dispatch('pagehide',{persisted:false});assert.equal(f.document.listeners.size,0);
});

test('canvas and storage failures keep a complete object route available',()=>{
  const f=fixture({canvasUnavailable:true,storageUnavailable:true});f.click('start');f.finishCinema();assert.equal(f.element('panel-title').textContent,'Look around');assert.match(f.element('save-status').textContent,/unavailable/);
  assert.ok(f.element('panel-body').querySelectorAll('button').length>=7);assert.equal(f.screen(),'play');
});

test('support can be opened directly without starting or saving a story',()=>{
  const f=fixture({hash:'#plan'});assert.equal(f.element('panel-title').textContent,'Something to carry with you');assert.equal(f.storage.has(SAVE),false);
  f.clickLabel('Print this plan');assert.equal(f.window.printed,true);assert.match(f.element('print-plan').textContent,/not treatment/);
});

test('invalid save content cannot restore an unknown branch, prop state or finished stage as unfinished',()=>{
  const storage=new Map([[SAVE,JSON.stringify({version:1,current:'first',tales:{first:{step:999,flags:{recipe:'invented',secret:'hidden'},seen:true,complete:false,pending:{step:999,action:90}},other:{step:0}}})]]);
  const f=fixture({storage});f.begin();const entry=f.saved().tales.first;assert.equal(entry.step,f.data.tales[0].steps.length);assert.equal(entry.complete,true);assert.equal(entry.pending,undefined);assert.deepEqual(entry.flags,{});
});
test('a demo link asks before autoplay and does not create story progress',()=>{
  const f=fixture({demo:true,search:'?demo=1'});assert.equal(f.element('panel-title').textContent,'A guided product tour');assert.equal(f.timers.size,0);assert.equal(f.storage.has(SAVE),false);
  f.clickLabel('Start the demo tour');assert.equal(f.element('demo-tour').hidden,false);f.advance(7000);assert.equal(f.world.walked,'recipe');f.advance(7000);assert.equal(f.world.state.recipe,'marked');assert.equal(f.storage.has(SAVE),false);f.click('demo-exit');assert.equal(f.screen(),'title');assert.equal(f.element('demo-tour').hidden,true);assert.equal(f.timers.size,0);
});
test('demo choices cannot overwrite a real pending choice and exit restores its response',()=>{
  const f=fixture({demo:true});f.begin();f.interactObject('recipe');f.chooseAction(1);const before=f.storage.get(SAVE),response=f.element('interaction-text').textContent;
  f.click('demo-open');f.clickLabel('Start the demo tour');f.advance(300000);assert.equal(f.element('demo-status').textContent,'Tour complete');assert.equal(f.storage.get(SAVE),before);assert.doesNotMatch(f.element('tale-label').textContent,/Tale V$/);
  f.click('demo-exit');assert.equal(f.storage.get(SAVE),before);assert.equal(f.element('interaction-text').textContent,response);assert.equal(f.element('interaction-actions').querySelector('button').disabled,false);f.continueResponse();assert.equal(f.saved().tales.first.step,1);
});
test('demo pauses while menus or the page are hidden, and explanation controls are reversible',()=>{
  const f=fixture({demo:true});f.click('demo-open');f.clickLabel('Start the demo tour');f.advance(7000);f.click('settings-open');const title=f.element('demo-title').textContent;f.advance(60000);assert.equal(f.element('demo-title').textContent,title);f.click('panel-close');f.document.hidden=true;f.document.dispatch('visibilitychange');f.advance(60000);assert.equal(f.world.state.recipe,undefined);f.document.hidden=false;f.document.dispatch('visibilitychange');f.advance(7000);assert.equal(f.world.state.recipe,'marked');
  f.click('demo-callouts');assert.equal(f.element('demo-description').hidden,true);f.click('demo-callouts');assert.equal(f.element('demo-description').hidden,false);f.click('demo-open');assert.equal(f.element('demo-tour').hidden,true);
});
test('mouse capture is requested by a player gesture and releases for panels',()=>{
  const f=fixture();f.begin();const canvas=f.element('presence-canvas');let requested=0,released=0;canvas.requestPointerLock=()=>{requested++;f.document.pointerLockElement=canvas;f.document.dispatch('pointerlockchange');};f.document.exitPointerLock=()=>{released++;f.document.pointerLockElement=null;f.document.dispatch('pointerlockchange');};
  assert.equal(requested,0);f.click('focus-walk');assert.equal(requested,1);f.document.dispatch('mousemove',{movementX:10,movementY:-4});assert.equal(f.world.looked.x,.025);assert.equal(f.world.looked.y,-.01);f.click('settings-open');assert.equal(released,1);assert.equal(f.element('focus-walk').textContent,'Mouse look');
});
test('window focus loss blocks the demo clock and resumes its remaining reading time',()=>{
  const f=fixture({demo:true});f.click('demo-open');f.clickLabel('Start the demo tour');f.advance(7000);f.advance(2000);
  f.window.dispatch('blur');assert.equal(f.world.paused,true);assert.equal(f.sound.paused,true);assert.equal(f.element('demo-status').textContent,'Tour waiting');f.advance(60000);assert.equal(f.world.state.recipe,undefined);
  f.window.dispatch('focus');f.advance(4999);assert.equal(f.world.state.recipe,undefined);f.advance(1);assert.equal(f.world.state.recipe,'marked');f.click('demo-exit');assert.equal(f.timers.size,0);
});
test('mouse capture failure exposes a visible alternative as well as a live announcement',()=>{
  const f=fixture();f.begin();f.click('focus-walk');assert.match(f.element('look-help').textContent,/drag the scene or use Q \/ E/);assert.equal(f.element('live').textContent,f.element('look-help').textContent);
});
test('exiting a demo after changing text size restores a valid readable story page',()=>{
  const text=Array.from({length:30},(_,i)=>'word'+i).join(' '),storage=new Map([[PREFS,JSON.stringify({text:'large'})]]);
  const f=fixture({demo:true,storage,mutateData:data=>{data.tales[0].steps[0].thought=text;}});f.begin();f.interactObject('recipe');assert.equal(f.element('interaction-text').textContent,'word26 word27 word28 word29');
  f.click('demo-open');f.clickLabel('Start the demo tour');f.click('settings-open');const select=f.element('panel-body').querySelectorAll('select').find(el=>el.name==='text');select.value='normal';select.dispatch('change');f.click('panel-close');f.click('demo-exit');
  assert.equal(f.element('interaction-text').textContent,text);assert.equal(f.element('interaction-actions').querySelectorAll('button').length,2);assert.equal(JSON.parse(storage.get(PREFS)).text,'normal');
});

test('clicking empty space locks the mouse, and a click then interacts with the centred target',()=>{
  const f=fixture();f.begin();const canvas=f.element('presence-canvas');let requested=0;canvas.requestPointerLock=()=>{requested++;f.document.pointerLockElement=canvas;f.document.dispatch('pointerlockchange');};
  f.world.interactions=0;f.world.interact=()=>{f.world.interactions++;};
  f.emptyClick();assert.equal(requested,1);f.emptyClick();assert.equal(requested,1,'Already locked');
  canvas.dispatch('mousedown',{button:0});assert.equal(f.world.interactions,1,'A locked left click interacts');
  canvas.dispatch('mousedown',{button:2});assert.equal(f.world.interactions,1,'Other buttons do nothing');
  f.click('settings-open');f.document.pointerLockElement=null;canvas.dispatch('mousedown',{button:0});assert.equal(f.world.interactions,1,'Never interacts behind a panel or without a lock');
});
test('story choices can be picked with number keys and moved between with arrows',()=>{
  const f=fixture();f.begin();const s=f.data.tales[0].steps[0];f.interactObject(s.target,true);
  const choices=f.element('interaction-actions').children;assert.ok(choices.length>=2);assert.equal(choices[0].dataset.key,'1');assert.equal(choices[1].getAttribute('aria-keyshortcuts'),'2');
  assert.match(f.element('interaction-keys').textContent,/Press 1–\d/);
  f.document.activeElement=null;f.document.dispatch('keydown',{key:'ArrowDown'});assert.equal(f.document.activeElement,choices[0],'First arrow press lands on the first choice');
  f.document.dispatch('keydown',{key:'ArrowDown'});assert.equal(f.document.activeElement,choices[1]);
  f.document.dispatch('keydown',{key:'ArrowUp'});f.document.dispatch('keydown',{key:'ArrowUp'});assert.equal(f.document.activeElement,choices[choices.length-1],'Arrows wrap');
  f.document.dispatch('keydown',{key:'2'});assert.equal(f.saved().tales.first.pending.action,1,'Number 2 chooses the second option and saves it');
  assert.equal(f.element('interaction-keys').textContent,'','Continue has no numbered hint');
});
test('Start again asks first, then clears progress but not settings, and returns to the title',()=>{
  const storage=new Map();const f=fixture({storage});f.begin();
  const s=f.data.tales[0].steps[0];f.interactObject(s.target,true);f.chooseAction(0);f.continueResponse();assert.equal(f.saved().tales.first.step,1);
  f.click('settings-open');f.clickLabel('Start again…');assert.match(f.element('panel-title').textContent,/Start again from the beginning/);
  f.clickLabel('Keep my progress');assert.equal(f.saved().tales.first.step,1,'Declining changes nothing');
  f.click('pause-open');f.clickLabel('Start again…');f.clickLabel('Clear progress and start again');
  assert.equal(f.element('experience').dataset.screen,'title');assert.equal(storage.has('stillhere.presence.v1'),false,'Save is removed');
  assert.equal(f.element('start').textContent,'Begin Nell’s story ↗');assert.equal(f.element('title-reset').hidden,true,'Nothing left to reset');
  assert.equal(f.element('panel').open,false);assert.equal(f.element('live').textContent,'Progress cleared. You are back at the start.');
  f.begin();assert.equal(f.saved().tales.first.step,0,'A new run starts from the first step');
});
