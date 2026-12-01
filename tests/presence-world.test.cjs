'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const script = fs.readFileSync(path.join(__dirname, '..', 'js/presence-world.js'), 'utf8');
function events() {
  const handlers = new Map();
  return { handlers,
    addEventListener(type,fn){if(!handlers.has(type))handlers.set(type,new Set());handlers.get(type).add(fn);},
    removeEventListener(type,fn){handlers.get(type)?.delete(fn);if(!handlers.get(type)?.size)handlers.delete(type);},
    dispatch(type,event={}){for(const fn of handlers.get(type)||[])fn(event);}
  };
}
function context(checkGeometry=true,trackStyles=false) {
  const ctx={draws:0,fillStyles:new Set()};
  for(const name of ['setTransform','beginPath','moveTo','lineTo','closePath','fill','stroke','fillRect','arc','fillText'])ctx[name]=(...args)=>{ctx.draws++;if(trackStyles&&(name==='fill'||name==='fillRect'))ctx.fillStyles.add(ctx.fillStyle);if(checkGeometry)for(const value of args)if(typeof value==='number')assert.ok(Number.isFinite(value),name+' must receive finite coordinates');};
  ctx.measureText=text=>({width:String(text).length*7});
  for(const name of ['createLinearGradient','createRadialGradient'])ctx[name]=(...args)=>{assert.ok(args.every(Number.isFinite));return{addColorStop(){}};};
  return ctx;
}
function fixture({noCanvas=false,resizeObserver=true,checkGeometry=true,trackStyles=false}={}) {
  let dimensions={width:1200,height:750,left:0,top:0},next=0;
  const frames=new Map(),ctx=context(checkGeometry,trackStyles),targets=[],moves=[],interactions=[],errors=[],observers=[],empties=[];
  const canvas={...events(),width:0,height:0,getContext:()=>noCanvas?null:ctx,getBoundingClientRect:()=>dimensions,focus(){this.focused=true;}};
  const window={...events(),devicePixelRatio:3},document={...events(),hidden:false};
  const sandbox={window,document,requestAnimationFrame(fn){const id=++next;frames.set(id,fn);return id;},cancelAnimationFrame(id){frames.delete(id);}};
  if(resizeObserver)sandbox.ResizeObserver=class{constructor(callback){this.callback=callback;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}};
  vm.runInNewContext(script,sandbox,{filename:'presence-world.js'});
  const world=window.SHPresenceWorld.create({canvas,onTarget:t=>targets.push(t),onMove:p=>moves.push(p),onInteract:id=>interactions.push(id),onEmptyClick:()=>empties.push(1),onError:e=>errors.push(e)});
  return {world,canvas,ctx,window,document,empties,targets,moves,interactions,errors,frames,observers,
    tick(time){const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(time));},
    resize(w,h){dimensions={...dimensions,width:w,height:h};if(observers.length)observers.forEach(o=>o.callback());else window.dispatch('resize');},
    hidden(value){document.hidden=value;document.dispatch('visibilitychange');}
  };
}
const props=[
  {id:'recipe',label:'The recipe',kind:'recipe',x:-1.4,z:-1.5},
  {id:'phone',label:'The telephone',kind:'phone',x:1.4,z:-1.5},
  {id:'mug',label:'The blue mug',kind:'mug',x:0,z:-3.4},
  {id:'window',label:'The garden window',kind:'window',x:3,z:-2.5}
];
test('the first-person scene renders every room and prop kind with finite geometry',()=>{
  const f=fixture();
  const kinds=['recipe','bowl','radio','phone','chair','door','mug','photo','letter','window','plant','tools','menu','notice','table','kettle','seeds','book'];
  for(const room of ['kitchen','sitting','cafe','greenhouse','garden','street']){
    for(const kind of kinds){
      f.world.setScene({room,props:[{id:kind,kind,label:kind,x:0,z:-1}]});
      f.world.setState({target:kind,[kind]:kind==='mug'?'filled':'marked'});
      f.world.setPaused(false);f.world.look(.1);f.world.look(-.1);
    }
  }
  assert.ok(f.ctx.draws>10000);assert.equal(f.canvas.width,2400,'Pixel density is capped at 2');
});
test('focusTarget reaches each prop and the same ID is used for interaction',()=>{
  const f=fixture();f.world.setScene({room:'kitchen',props});f.world.setPaused(false);
  for(const prop of props){assert.equal(f.world.focusTarget(prop.id),true);assert.equal(f.world.interact(),true);assert.equal(f.interactions.at(-1),prop.id);assert.equal(f.targets.at(-1).reachable,true);}
  assert.equal(f.world.focusTarget('missing'),false);
});
test('movement uses camera-relative directions and stops at furniture and boundaries',()=>{
  const f=fixture();f.world.setScene({room:'garden',props:[{id:'table',kind:'table',x:0,z:0}]});f.world.setPaused(false);
  for(let i=0;i<30;i++)f.world.step('forward');
  assert.ok(f.world.getPose().z>.5,'Cannot walk through the central table');
  for(let i=0;i<40;i++)f.world.step('right');
  assert.ok(f.world.getPose().x<=4.28);
  const before=f.world.getPose();f.world.look(Math.PI/2);f.world.step('back');
  assert.ok(f.world.getPose().x>=before.x,'Backward after turning is camera relative');
});
test('pause, hidden pages and blur cancel held movement without idle animation loops',()=>{
  const f=fixture();f.world.setScene({room:'garden',props:[]});f.world.setPaused(false);
  assert.equal(f.frames.size,0,'A still scene consumes no animation frames');
  f.world.input('forward',true);f.tick(0);f.tick(100);const moved=f.world.getPose();assert.ok(moved.z<3);
  f.world.setPaused(true);assert.equal(f.frames.size,0);f.world.step('forward');assert.equal(f.world.getPose().z,moved.z);
  f.world.setPaused(false);f.world.input('forward',true);f.hidden(true);assert.equal(f.frames.size,0);f.hidden(false);assert.equal(f.frames.size,0);
  f.world.input('forward',true);f.window.dispatch('blur');assert.equal(f.frames.size,0);
});
test('reduced motion still permits navigation and target changes',()=>{
  const f=fixture();f.world.setScene({room:'kitchen',props});f.world.setPaused(false);f.world.setReducedMotion(true);
  f.world.step('left');assert.ok(f.world.getPose().x<0);assert.equal(f.world.focusTarget('recipe'),true);assert.equal(f.world.interact(),true);
  f.world.setState({removed:['recipe'],target:'phone'});assert.equal(f.world.focusTarget('recipe'),false);
});
test('flat prop states update labels and visibility without resetting the camera',()=>{
  const f=fixture();f.world.setScene({room:'garden',props:[
    {id:'recipe',kind:'recipe',label:'An unmarked recipe',x:-1,z:-1,states:{marked:{label:'The marked recipe',description:'A clip keeps your place.'}}},
    {id:'letter',kind:'letter',label:'A letter',x:1,z:-1,visibleWhen:{phone:'message-read'}},
    {id:'phone',kind:'phone',label:'The phone',x:2.5,z:1,hideWhen:'putAway'}
  ]});f.world.setPaused(false);f.world.step('left');const pose=f.world.getPose();
  assert.equal(f.world.focusTarget('letter'),false);
  f.world.setState({recipe:'marked',phone:'message-read',putAway:true});
  assert.equal(f.world.focusTarget('phone'),false);assert.equal(f.world.focusTarget('letter'),true);
  f.world.focusTarget('recipe');assert.equal(f.targets.at(-1).label,'The marked recipe');assert.equal(f.targets.at(-1).description,'A clip keeps your place.');
  const focused=f.world.getPose();f.world.setState({recipe:'marked',phone:'message-read'});assert.deepEqual(f.world.getPose(),focused,'State changes preserve a valid viewpoint');
  assert.ok(Number.isFinite(pose.x));
});
test('scene changes clear held controls and validate restored coordinates',()=>{
  const f=fixture();f.world.setPaused(false);f.world.input('forward',true);f.world.setScene({room:'unknown',props,spawn:{x:Infinity,z:-100,yaw:NaN}});
  assert.equal(f.frames.size,0);const p=f.world.getPose();assert.ok(Object.values(p).every(Number.isFinite));assert.ok(Math.abs(p.z)<=4.28);
});
test('Imani’s moved pots clear a physical route and remain interactable in their new place',()=>{
  const story={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js/presence-story.js'),'utf8'),story);
  const tale=story.window.SHPresenceStory.tales.find(t=>t.id==='sight'),f=fixture();
  f.world.setScene({room:tale.room,props:tale.props,spawn:{x:.5,z:2,yaw:0}});f.world.setPaused(false);
  for(let i=0;i<12;i++)f.world.step('forward');
  assert.ok(f.world.getPose().z>0,'Pots physically interrupt this part of the route');
  f.world.setState({plant:'shelf'});
  for(let i=0;i<7;i++)f.world.step('forward');
  assert.ok(f.world.getPose().z<-1,'Moving the pots opens the same route');
  assert.equal(f.world.focusTarget('plant'),true);assert.equal(f.world.interact(),true);
  assert.equal(f.targets.at(-1).label,'The pots on their shelf');assert.ok(f.world.getPose().x<-2);
});
test('destroy cleans up animation, observers and every owned listener',()=>{
  for(const resizeObserver of [true,false]){
    const f=fixture({resizeObserver});f.world.setPaused(false);f.world.input('forward',true);f.world.destroy();f.world.destroy();
    assert.equal(f.frames.size,0);assert.equal(f.canvas.handlers.size,0);assert.equal(f.window.handlers.size,0);assert.equal(f.document.handlers.size,0);
    assert.ok(f.observers.every(o=>o.disconnected));assert.equal(f.targets.at(-1),null);
  }
});
test('unavailable canvas returns a recoverable error instead of breaking semantic play',()=>{
  const f=fixture({noCanvas:true});assert.equal(f.world,null);assert.equal(f.errors.length,1);assert.match(f.errors[0],/object controls still work/);
});

function finishWalk(f,limit=700) {
  for(let n=0;f.frames.size&&n<limit;n++)f.tick(n*50);
  assert.equal(f.frames.size,0,'The walk must settle without an idle RAF loop');
}
test('walkTo travels around furniture at walking speed, faces the target and arrives once',()=>{
  const f=fixture({checkGeometry:false}),arrivals=[];
  f.world.setScene({room:'garden',props:[{id:'table',kind:'table',x:0,z:0},{id:'phone',kind:'phone',label:'The phone',x:0,z:-3}]});
  f.world.setPaused(false);f.moves.length=0;const start=f.world.getPose();
  assert.equal(f.world.walkTo('phone',value=>arrivals.push(value)),true);
  assert.deepEqual(f.world.getPose(),start,'Normal motion does not teleport at the start');
  finishWalk(f);
  assert.equal(arrivals.length,1);assert.equal(arrivals[0].id,'phone');assert.equal(arrivals[0].reachable,true);
  assert.ok(arrivals[0].distance>=1.8&&arrivals[0].distance<=2.2);
  let previous=start;
  for(const pose of f.moves) {
    assert.ok(Math.hypot(pose.x-previous.x,pose.z-previous.z)<=.081,'Every movement is a paced step');
    assert.ok(!(Math.abs(pose.x)<.83&&Math.abs(pose.z)<.605),'The trajectory cannot pass through the expanded table collider');
    assert.ok(Math.abs(pose.x)<=4.28&&Math.abs(pose.z)<=4.28);
    previous=pose;
  }
  assert.ok(f.moves.some(pose=>Math.abs(pose.x)>.83),'The route goes around the table');
  assert.equal(f.targets.at(-1).id,'phone');assert.equal(f.world.interact(),true);assert.equal(f.interactions.at(-1),'phone');
  f.tick(60000);assert.equal(arrivals.length,1,'No stale arrival callback runs again');
});
test('repeated unpaused synchronization preserves an active walk and its arrival callback',()=>{
  const f=fixture({checkGeometry:false});let arrivals=0;
  f.world.setScene({room:'garden',props:[{id:'table',kind:'table',x:0,z:0},{id:'phone',kind:'phone',x:0,z:-3}]});
  f.world.setPaused(false);assert.equal(f.world.walkTo('phone',()=>arrivals++),true);
  f.tick(0);f.tick(50);const moving=f.world.getPose();
  // Dialog closure synchronizes immediately and again when its queued close
  // event arrives. Both report the same unpaused state during the resumed walk.
  f.world.setPaused(false);f.world.setPaused(false);
  assert.equal(f.frames.size,1,'Repeated synchronization must retain the owned walking frame');
  assert.deepEqual(f.world.getPose(),moving,'Synchronization does not teleport or advance the walk');
  finishWalk(f);assert.equal(arrivals,1,'The original walk still reaches its destination exactly once');
  f.world.setPaused(false);assert.equal(f.frames.size,0,'Idle synchronization does not start animation');
});
test('walk cancellation prevents callbacks after pause, hide, blur, manual controls, changes and destruction',()=>{
  for(const operation of ['cancel','pause','hide','blur','input','step','look','state','scene','destroy']) {
    const f=fixture({checkGeometry:false});let arrived=0;
    f.world.setScene({room:'garden',props:[{id:'phone',kind:'phone',x:0,z:-3}]});f.world.setPaused(false);
    assert.equal(f.world.walkTo('phone',()=>arrived++),true);f.tick(0);f.tick(50);
    if(operation==='cancel')f.world.cancelWalk();
    if(operation==='pause')f.world.setPaused(true);
    if(operation==='hide')f.hidden(true);
    if(operation==='blur')f.window.dispatch('blur');
    if(operation==='input'){f.world.input('left',true);f.world.input('left',false);}
    if(operation==='step')f.world.step('left');
    if(operation==='look')f.world.look(.2);
    if(operation==='state')f.world.setState({phone:'message-read'});
    if(operation==='scene')f.world.setScene({room:'sitting',props:[]});
    if(operation==='destroy')f.world.destroy();
    const stopped=f.world.getPose();f.tick(100000);
    assert.equal(arrived,0,operation+' cancels the arrival');assert.equal(f.frames.size,0,operation+' cancels its RAF');
    assert.deepEqual(f.world.getPose(),stopped,operation+' leaves no background movement');
  }
});
test('reduced motion uses the immediate equivalent focus route; cancelled walks can restart',()=>{
  const f=fixture({checkGeometry:false});let arrived=0;
  f.world.setScene({room:'garden',props});f.world.setPaused(false);
  f.world.walkTo('recipe',()=>arrived++);f.world.setPaused(true);f.world.setPaused(false);
  assert.equal(arrived,0);assert.equal(f.world.walkTo('recipe',()=>arrived++),true);finishWalk(f);assert.equal(arrived,1);
  f.world.setReducedMotion(true);assert.equal(f.world.walkTo('phone',()=>arrived++),true);
  assert.equal(arrived,2);assert.equal(f.frames.size,0);assert.equal(f.targets.at(-1).id,'phone');
  f.world.setPaused(true);assert.equal(f.world.walkTo('mug',()=>arrived++),false);assert.equal(arrived,2);
  f.world.setPaused(false);assert.equal(f.world.walkTo('missing',()=>arrived++),false);assert.equal(arrived,2);
});
test('automatic walking reaches every authored task before and after its primary environment change',()=>{
  const story={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js/presence-story.js'),'utf8'),story);
  for(const tale of story.window.SHPresenceStory.tales) {
    const f=fixture({checkGeometry:false}),flags={};f.world.setScene({room:tale.room,props:tale.props});f.world.setPaused(false);
    for(const step of tale.steps) {
      let arrived=null;
      assert.equal(f.world.walkTo(step.target,value=>{arrived=value;}),true,tale.id+'/'+step.id+' starts a valid route');
      finishWalk(f);assert.equal(arrived?.id,step.target,tale.id+'/'+step.id+' arrives');assert.equal(f.world.interact(),true);
      Object.assign(flags,step.actions[0].effects);f.world.setState(flags);
    }
    // Changed objects can be elsewhere: verify the new colliders and target
    // positions, including Imani’s pots, not just the original room arrangement.
    for(const prop of tale.props) {
      let arrived=false;assert.equal(f.world.walkTo(prop.id,()=>{arrived=true;}),true,tale.id+'/'+prop.id+' remains reachable');
      finishWalk(f);assert.equal(arrived,true,tale.id+'/'+prop.id+' reaches changed position');
    }
    f.world.destroy();
  }
});
test('mouse look accepts horizontal and vertical radians, clamps pitch and preserves number compatibility',()=>{
  const f=fixture({checkGeometry:false});f.world.setScene({room:'garden',props});f.world.setPaused(false);
  const initial=f.world.getPose();f.world.look({x:.25,y:.3});
  assert.ok(f.world.getPose().yaw<initial.yaw,'Positive mouse x looks right');
  assert.ok(f.world.getPose().pitch>initial.pitch,'Positive mouse y looks down');
  const horizontal=f.world.getPose().yaw;f.world.look(.2);assert.equal(f.world.getPose().yaw,horizontal+.2,'Legacy numeric look retains its sign');
  f.world.look({x:NaN,y:100});assert.equal(f.world.getPose().pitch,.9);f.world.look({x:Infinity,y:-100});assert.equal(f.world.getPose().pitch,-.65);
  assert.ok(Object.values(f.world.getPose()).every(Number.isFinite));
  f.world.setPaused(true);const paused=f.world.getPose();f.world.look({x:.2,y:.2});assert.deepEqual(f.world.getPose(),paused);
  f.world.setPaused(false);f.hidden(true);const hidden=f.world.getPose();f.world.look({x:.2,y:.2});assert.deepEqual(f.world.getPose(),hidden);
});
test('restoring a saved scene viewpoint preserves mouse-look pitch and validates imported pitch',()=>{
  const f=fixture({checkGeometry:false});f.world.setScene({room:'garden',props});f.world.setPaused(false);
  f.world.look({x:.3,y:.45});const saved=f.world.getPose();
  f.world.setScene({room:'kitchen',props:[]});assert.equal(f.world.getPose().pitch,.14,'A new scene keeps its default view');
  f.world.setScene({room:'garden',props,spawn:saved});
  assert.deepEqual(f.world.getPose(),saved,'Returning from a demo restores the full viewpoint');
  for(const [pitch,expected] of [[100,.9],[-100,-.65],[Infinity,.14],[NaN,.14]]) {
    f.world.setScene({room:'garden',props,spawn:{...saved,pitch}});
    assert.equal(f.world.getPose().pitch,expected,'Imported pitch remains finite and within camera limits');
  }
});
test('unlocked dragging supports pitch, while pointer-locked movement is left to the controller',()=>{
  const f=fixture({checkGeometry:false});f.world.setScene({room:'garden',props});f.world.setPaused(false);
  const initial=f.world.getPose();f.canvas.dispatch('pointerdown',{button:0,clientX:200,clientY:200});f.canvas.dispatch('pointermove',{clientX:220,clientY:230});f.canvas.dispatch('pointerup',{clientX:220,clientY:230});
  assert.ok(f.world.getPose().yaw<initial.yaw);assert.ok(f.world.getPose().pitch>initial.pitch);assert.equal(f.interactions.length,0,'Dragging is not a click');
  f.document.pointerLockElement=f.canvas;const locked=f.world.getPose();f.canvas.dispatch('pointerdown',{button:0,clientX:200,clientY:200});f.canvas.dispatch('pointermove',{clientX:260,clientY:280});
  assert.deepEqual(f.world.getPose(),locked,'Canvas handlers cannot double-apply pointer-lock movement');
  f.world.look({x:.1,y:.1});assert.notEqual(f.world.getPose().yaw,locked.yaw,'The controller can supply the locked movement');
  f.document.pointerLockElement=null;const beforeTurn=f.world.getPose().yaw;f.world.step('turnRight');assert.ok(f.world.getPose().yaw<beforeTurn,'Named right control has the same direction as mouse look');
});
test('the next objective gets a static collision-route trail and distinctive beacon without an idle animation loop',()=>{
  const f=fixture({checkGeometry:false,trackStyles:true});f.world.setScene({room:'garden',props:[{id:'table',kind:'table',x:0,z:0},{id:'phone',kind:'phone',label:'The phone',x:0,z:-3}]});f.world.setPaused(false);
  f.ctx.fillStyles.clear();f.world.setState({target:'phone'});
  assert.ok(f.ctx.fillStyles.has('rgba(249,220,150,.78)'),'Breadcrumbs are projected on the collision-safe route');
  assert.ok(f.ctx.fillStyles.has('#f4d698'),'The objective has a distinct diamond beacon');
  assert.equal(f.frames.size,0,'Hints do not run an ambient animation loop');
  f.ctx.fillStyles.clear();f.world.setReducedMotion(true);
  assert.ok(f.ctx.fillStyles.has('rgba(249,220,150,.78)'),'Reduced motion preserves route meaning');assert.equal(f.frames.size,0);
  f.ctx.fillStyles.clear();f.world.setState({target:'missing'});assert.ok(!f.ctx.fillStyles.has('rgba(249,220,150,.78)'),'A stale target cannot leave a misleading route');
});

test('a plain click on empty space asks the controller to lock the mouse, but a drag or a locked click does not',()=>{
  const f=fixture({checkGeometry:false});f.world.setScene({room:'garden',props});f.world.setPaused(false);
  f.canvas.dispatch('pointerdown',{button:0,clientX:5,clientY:5});f.canvas.dispatch('pointerup',{clientX:5,clientY:5});
  assert.equal(f.empties.length,1,'A click without dragging is an explicit request to capture the mouse');
  f.canvas.dispatch('pointerdown',{button:0,clientX:200,clientY:200});f.canvas.dispatch('pointermove',{clientX:230,clientY:230});f.canvas.dispatch('pointerup',{clientX:230,clientY:230});
  assert.equal(f.empties.length,1,'Dragging to look is not a lock request');
  f.document.pointerLockElement=f.canvas;f.canvas.dispatch('pointerdown',{button:0,clientX:5,clientY:5});f.canvas.dispatch('pointerup',{clientX:5,clientY:5});
  assert.equal(f.empties.length,1,'While locked, clicks belong to the controller');
});
