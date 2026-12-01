/* Explicit presentation mode. One owned clock; no storage or story mutations here. */
(function () {
  'use strict';
  const highlights = [
    {id:'opening',kind:'opening',tale:'first',title:'Enter a person’s day',text:'Act and tale openings establish who you are, when it is, and what matters today. Normal play waits for you; this tour advances automatically.',anchor:'#cinema-heading'},
    {id:'recipe',kind:'task',tale:'first',step:'recipe',action:1,title:'A task you carry out',text:'The camera walks to a real object. Nell can mark her place in the recipe. Her choice changes the object and remains part of this afternoon.',anchor:'#objective'},
    {id:'postponed',kind:'task',tale:'first',step:'message',action:0,title:'Loneliness through an ordinary moment',text:'The tour skips ahead to a postponed visit. Nobody arrives as a reward. Nell can say what she wants, and the story makes room for the unanswered message.',anchor:'#interaction'},
    {id:'agency',kind:'task',tale:'memory',step:'ask',action:0,title:'Help without taking over',text:'Six months later, Nell decides what she wants from a visit. This is her request, rather than a test of whether she can complete a task.',anchor:'#interaction'},
    {id:'hearing',kind:'task',tale:'hearing',step:'menu',action:0,title:'The whole conversation',text:'Sam’s missing information and the complete player caption are separate. Access controls remain intact, and a written update changes what is available in the room.',anchor:'#interaction'},
    {id:'route',kind:'task',tale:'sight',step:'pots',action:0,title:'An adjustment changes the world',text:'Imani chooses where her pots belong. Moving them opens the physical route as well as updating its description. The equivalent Objects route offers the same choice.',anchor:'#objects-open'},
    {id:'connection',kind:'task',tale:'still',step:'invite',action:0,title:'Something specific to carry forward',text:'The final tale turns “sometime” into a clear invitation. Connection is not guaranteed by a button press. The optional grief tale is omitted from this demo.',anchor:'#interaction'},
    {id:'map',kind:'map',title:'A structure you can return to',text:'Six unlocked tales, three acts, and a separate grief warning. Pause, replay or leave any tale. Exit this tour to return to your own progress unchanged.',anchor:'#map-tales'}
  ];
  function create(hooks = {}, clock = {}) {
    const later = clock.setTimeout || ((fn,ms)=>setTimeout(fn,ms)), cancel = clock.clearTimeout || (id=>clearTimeout(id)), now = clock.now || (()=>Date.now());
    let active=false,paused=false,blocked=false,index=-1,phase='idle',timer=null,scheduled=null,remaining=0,due=0,revision=0,walking=false,destroyed=false;
    function state() { return {active,paused,blocked,index,phase,highlight:highlights[index] || null,total:highlights.length}; }
    function notify() { hooks.onState?.(state()); }
    function clear(preserve=false) { if(timer!==null){cancel(timer);if(preserve)remaining=Math.max(0,due-now());}timer=null; }
    function stopMovement() { revision++;walking=false;hooks.cancelMove?.(); }
    function arm() {
      if(!active||paused||blocked||timer!==null||!scheduled)return;
      due=now()+remaining;timer=later(()=>{timer=null;const task=scheduled;scheduled=null;if(active&&!paused&&!blocked)task();},remaining);
    }
    function plan(fn,ms) {clear();scheduled=fn;remaining=ms;arm();}
    function readOn() {
      if(hooks.advanceReading?.()) {plan(readOn,7000);return;}
      if(phase==='choice') {hooks.choose?.(highlights[index]);phase='response';notify();plan(readOn,9000);}
      else next();
    }
    function reconcile() {
      if(!active||paused||blocked)return;
      if(phase==='arriving'&&!walking) {
        walking=true;const token=++revision;
        const arrived=()=>{if(!active||token!==revision||paused||blocked)return;walking=false;phase=highlights[index].kind==='task'?'choice':'view';notify();plan(readOn,7000);};
        if(hooks.arrive)hooks.arrive(highlights[index],arrived);else arrived();
      } else arm();
    }
    function show() {clear();scheduled=null;stopMovement();phase='arriving';hooks.prepare?.(highlights[index],index);notify();reconcile();}
    function next() {
      if(!active)return;
      if(index>=highlights.length-1) {clear();scheduled=null;stopMovement();phase='complete';paused=true;hooks.onPause?.();notify();return;}
      index++;show();
    }
    return {
      start() {if(destroyed||active)return false;hooks.start?.();active=true;paused=false;blocked=false;index=0;show();return true;},
      next,
      pause() {if(!active||paused)return;paused=true;clear(true);stopMovement();hooks.onPause?.();notify();},
      resume() {if(!active||!paused)return;if(phase==='complete'){paused=false;index=0;show();hooks.onPause?.();reconcile();return;}paused=false;hooks.onPause?.();notify();reconcile();},
      setBlocked(value) {value=!!value;if(value===blocked)return;blocked=value;if(value){clear(true);stopMovement();}notify();reconcile();},
      stop() {if(!active)return;active=false;clear();scheduled=null;stopMovement();paused=false;phase='idle';index=-1;hooks.restore?.();notify();},
      destroy() {this.stop();destroyed=true;},
      isActive:()=>active,isPaused:()=>paused,getState:state
    };
  }
  window.SHPresenceDemo = {highlights,create};
}());
