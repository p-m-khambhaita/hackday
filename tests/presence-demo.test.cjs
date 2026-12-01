'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/presence-demo.js'),'utf8'),sandbox);
vm.runInNewContext(fs.readFileSync(path.join(root,'js/presence-story.js'),'utf8'),sandbox);
function fixture({delayedArrival=false,pages=0}={}) {
  let time=0,id=0,arrival=null,more=pages;const timers=new Map(),seen=[],choices=[],states=[],counts={start:0,restore:0,cancel:0};
  const clock={now:()=>time,setTimeout(fn,ms){const key=++id;timers.set(key,{fn,at:time+ms});return key;},clearTimeout:key=>timers.delete(key)};
  const demo=sandbox.window.SHPresenceDemo.create({start(){counts.start++;},prepare(beat){seen.push(beat.id);},arrive(beat,done){arrival=done;if(!delayedArrival)done();},cancelMove(){counts.cancel++;},choose(beat){choices.push(beat.id);},advanceReading(){if(more>0){more--;return true;}return false;},restore(){counts.restore++;},onState:s=>states.push(s)},clock);
  return {demo,timers,seen,choices,states,counts,arrive:()=>arrival?.(),getArrival:()=>arrival,advance(ms){const end=time+ms;let n=0;while(n++<1000){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;time=next[1].at;timers.delete(next[0]);next[1].fn();}time=end;}};
}
test('every demo highlight resolves to authored material and excludes grief',()=>{
  const {highlights}=sandbox.window.SHPresenceDemo,{tales}=sandbox.window.SHPresenceStory;
  assert.equal(highlights.length,8);
  for(const beat of highlights){assert.notEqual(beat.tale,'grief');assert.ok(beat.title&&beat.text&&beat.anchor);if(beat.tale){const tale=tales.find(t=>t.id===beat.tale);assert.ok(tale);assert.equal(tale.warning,undefined);if(beat.kind==='task')assert.ok(tale.steps.find(s=>s.id===beat.step)?.actions[beat.action]);}}
});
test('tour starts only explicitly and owns at most one progression timer',()=>{
  const f=fixture();assert.equal(f.timers.size,0);assert.equal(f.demo.isActive(),false);f.demo.start();assert.equal(f.counts.start,1);assert.equal(f.demo.start(),false);assert.equal(f.timers.size,1);
  f.advance(7000);assert.equal(f.seen.at(-1),'recipe');assert.equal(f.timers.size,1);f.advance(7000);assert.deepEqual(f.choices,['recipe']);f.advance(9000);assert.equal(f.seen.at(-1),'postponed');
});
test('user pause and page/menu blocking preserve remaining reading time',()=>{
  const f=fixture();f.demo.start();f.advance(3000);f.demo.pause();f.advance(50000);assert.deepEqual(f.seen,['opening']);f.demo.resume();f.advance(3999);assert.equal(f.seen.length,1);f.advance(1);assert.equal(f.seen.at(-1),'recipe');
  f.advance(2000);f.demo.setBlocked(true);f.advance(50000);assert.equal(f.choices.length,0);f.demo.setBlocked(false);f.advance(4999);assert.equal(f.choices.length,0);f.advance(1);assert.deepEqual(f.choices,['recipe']);
});
test('stale arrival callbacks cannot advance after pause, next or exit',()=>{
  const f=fixture({delayedArrival:true});f.demo.start();
  const first=f.getArrival();
  f.demo.pause();first();assert.equal(f.timers.size,0);
  f.demo.resume();const resumed=f.getArrival();assert.notEqual(resumed,first,'Resume creates a new movement callback');
  first();assert.equal(f.timers.size,0,'The retained pre-pause callback cannot complete the resumed movement');assert.equal(f.demo.getState().phase,'arriving');
  resumed();assert.equal(f.timers.size,1);
  f.demo.next();const next=f.getArrival();assert.notEqual(next,resumed);
  resumed();assert.equal(f.timers.size,0,'The previous highlight cannot complete the new highlight');assert.equal(f.demo.getState().phase,'arriving');
  f.demo.stop();next();first();f.advance(100000);
  assert.equal(f.demo.isActive(),false);assert.equal(f.counts.restore,1);assert.equal(f.timers.size,0);assert.deepEqual(f.choices,[],'Stale movement cannot select an example action after exit');
});
test('paginated text receives reading time before choosing an action',()=>{
  const f=fixture({pages:2});f.demo.start();f.advance(14000);assert.equal(f.seen.length,1);f.advance(7000);assert.equal(f.seen.at(-1),'recipe');assert.equal(f.choices.length,0);
});
test('completion waits for replay or exit and destruction cleans up once',()=>{
  const f=fixture();f.demo.start();f.advance(500000);assert.equal(f.demo.getState().phase,'complete');assert.equal(f.demo.isPaused(),true);assert.equal(f.timers.size,0);assert.equal(f.counts.restore,0);assert.equal(f.seen.length,8);f.demo.resume();assert.equal(f.seen.at(-1),'opening');f.demo.destroy();f.demo.destroy();assert.equal(f.counts.restore,1);assert.equal(f.demo.start(),false);assert.equal(f.timers.size,0);
});
