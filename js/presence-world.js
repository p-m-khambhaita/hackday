/* Still Here — a small first-person world. Geometry and controls are local;
 * the controller owns the story, captions and equivalent object buttons.
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;
  const palettes = {
    kitchen: { wall:'#b5ae91', floor:'#917958', trim:'#41594b', light:'#e2d9b5', sky:'#92aaa4' },
    sitting: { wall:'#849183', floor:'#78604b', trim:'#3b5548', light:'#dbc99d', sky:'#a3b6ad' },
    cafe: { wall:'#61796e', floor:'#886e51', trim:'#293f38', light:'#dfc795', sky:'#b1c6ba' },
    greenhouse: { wall:'#91aaa0', floor:'#947e5b', trim:'#526e56', light:'#e4dbb5', sky:'#a9c4ae' },
    garden: { wall:'#728f68', floor:'#6d8058', trim:'#4b674b', light:'#e1d5a8', sky:'#afc5b7' },
    street: { wall:'#9b7e63', floor:'#968e7a', trim:'#405b4e', light:'#e4d8bd', sky:'#adbdba' }
  };
  const kindHeights = { recipe:.98, book:.98, letter:.98, phone:.98, radio:1.06, bowl:1.01, mug:1.02, kettle:1.04, photo:1.17, menu:1.03, notice:1.5, window:1.65, door:1.15, plant:.65, seeds:1.02, tools:1.04, chair:.75, table:.78, bench:.65 };
  function colour(hex, amount) {
    const h = /^#[0-9a-f]{6}$/i.test(hex) ? hex : '#8d9d7c';
    return '#' + [1,3,5].map(i => clamp(parseInt(h.slice(i,i+2),16) + amount,0,255).toString(16).padStart(2,'0')).join('');
  }
  function create({ canvas, onTarget, onMove, onInteract, onEmptyClick, onError } = {}) {
    let ctx;
    try { ctx = canvas?.getContext('2d', { alpha:false }); } catch (_) { /* Use the semantic route. */ }
    if (!ctx) { if (onError) onError('The visual world is unavailable. The object controls still work.'); return null; }
    let room = 'kitchen', props = [], visibleProps = [], state = {}, pose = {x:0,z:3,yaw:0}, paused = true, reduced = false, destroyed = false;
    let frame = 0, lastTime = null, width = 1, height = 1, pixelRatio = 1, current = null, targetKey = '', pointer = null;
    let cameraPitch = .14, projected = [], staticFaces = [], objectFaces = [], shadows = [], solids = [], focusId = null;
    let autoWalk = null, walkVersion = 0, guidance = null;
    const held = new Set(), removers = [];
    function listen(target, type, handler, options) { target.addEventListener(type, handler, options); removers.push(() => target.removeEventListener(type,handler,options)); }
    function condition(value) {
      if(typeof value==='string') return !!state[value];
      if(Array.isArray(value)) return value.every(condition);
      if(value&&typeof value==='object') return Object.entries(value).every(([key,expected]) => state[key]===expected);
      return !!value;
    }
    function resolveProps() {
      return props.filter(p => !p.hidden && !state.removed?.includes(p.id) && (p.visibleWhen===undefined || condition(p.visibleWhen)) && (p.hideWhen===undefined || !condition(p.hideWhen)))
        .map(p => ({...p,...(p.states?.[state[p.id]]||{})}));
    }
    function valid(p) { return Math.abs(p.x) <= 4.28 && Math.abs(p.z) <= 4.28 && !solids.some(s => p.x > s.x-s.w/2-.18 && p.x < s.x+s.w/2+.18 && p.z > s.z-s.d/2-.18 && p.z < s.z+s.d/2+.18); }
    function safePose(candidate) {
      const p = {x:clamp(finite(candidate?.x,0),-4.28,4.28),z:clamp(finite(candidate?.z,3),-4.28,4.28),yaw:finite(candidate?.yaw,0)};
      if (valid(p)) return p;
      for (let r=.35;r<7;r+=.35) for (let a=0;a<TAU;a+=Math.PI/8) {
        const t={x:clamp(p.x+Math.sin(a)*r,-4.28,4.28),z:clamp(p.z+Math.cos(a)*r,-4.28,4.28),yaw:p.yaw}; if(valid(t)) return t;
      }
      return {x:0,z:3,yaw:0};
    }
    function clearSegment(a,b) {
      if(!valid(a)||!valid(b))return false;
      // Intersect the whole segment with each expanded collider. Sampling can
      // miss a tiny slice through a corner even when every sampled point fits.
      for(const solid of solids) {
        let enter=0,leave=1,intersects=true;
        for(const [axis,size] of [['x','w'],['z','d']]) {
          const low=solid[axis]-solid[size]/2-.18,high=solid[axis]+solid[size]/2+.18,delta=b[axis]-a[axis];
          if(Math.abs(delta)<1e-10){if(a[axis]<=low||a[axis]>=high){intersects=false;break;}}
          else {
            const one=(low-a[axis])/delta,two=(high-a[axis])/delta;
            enter=Math.max(enter,Math.min(one,two));leave=Math.min(leave,Math.max(one,two));
            if(enter>=leave){intersects=false;break;}
          }
        }
        if(intersects&&leave>0&&enter<1)return false;
      }
      return true;
    }
    function walkPath(prop) {
      const distance=p=>Math.hypot(p.x-prop.x,p.z-prop.z);
      const inRange=p=>distance(p)>=1.8&&distance(p)<=2.2;
      if(inRange(pose)&&valid(pose)) return [];
      // A small eight-way grid lets the demonstration walk around tables and
      // pots. Edges are checked as segments, so diagonals cannot cut corners.
      const spacing=.35, side=25, nodes=[];
      for(let z=0;z<side;z++) for(let x=0;x<side;x++) {
        const point={x:-4.2+x*spacing,z:-4.2+z*spacing};
        nodes.push(valid(point)?point:null);
      }
      const starts=nodes.map((p,i)=>p?{i,d:Math.hypot(p.x-pose.x,p.z-pose.z)}:null).filter(Boolean).sort((a,b)=>a.d-b.d);
      const start=starts.find(item=>clearSegment(pose,nodes[item.i]));
      if(!start) return null;
      const queue=[start.i], parents=new Map([[start.i,-1]]);
      let found=-1;
      for(let q=0;q<queue.length;q++) {
        const index=queue[q],p=nodes[index];
        if(inRange(p)){found=index;break;}
        const x=index%side,z=Math.floor(index/side);
        for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]]) {
          const nx=x+dx,nz=z+dz,next=nz*side+nx;
          if(nx<0||nx>=side||nz<0||nz>=side||parents.has(next)||!nodes[next]||!clearSegment(p,nodes[next]))continue;
          parents.set(next,index);queue.push(next);
        }
      }
      if(found<0)return null;
      const path=[];
      for(let index=found;index>=0;index=parents.get(index))path.unshift(nodes[index]);
      // Remove needless grid bends while keeping every remaining segment clear.
      const smoothed=[];let from={x:pose.x,z:pose.z},index=0;
      while(index<path.length) {
        let next=index;while(next+1<path.length&&clearSegment(from,path[next+1]))next++;
        smoothed.push(path[next]);from=path[next];index=next+1;
      }
      return smoothed;
    }
    function guidedFaces() {
      const id=state.target||state.objective,prop=visibleProps.find(p=>p.id===id);
      if(!prop||state.guidance===false)return [];
      if(!guidance||guidance.id!==id||Math.hypot(pose.x-guidance.x,pose.z-guidance.z)>.7) {
        const route=walkPath(prop),faces=[];
        if(route) {
          const points=[{x:pose.x,z:pose.z},...route];
          for(let n=1;n<points.length;n++) {
            const a=points[n-1],b=points[n],length=Math.hypot(b.x-a.x,b.z-a.z);
            if(length<.1)continue;
            const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
            for(let d=.22;d<length;d+=.44) {
              const x=a.x+dx*d,z=a.z+dz*d,r=.075;
              faces.push({points:[[x+dx*r,.038,z+dz*r],[x-dz*r,.038,z+dx*r],[x-dx*r,.038,z-dz*r],[x+dz*r,.038,z-dx*r]],fill:'rgba(249,220,150,.78)'});
            }
          }
        }
        guidance={id,x:pose.x,z:pose.z,faces};
      }
      return guidance.faces;
    }
    function cancelWalk() {
      autoWalk=null;walkVersion++;
      if(!held.size){if(frame)cancelAnimationFrame(frame);frame=0;lastTime=null;}
    }
    function faceTarget(prop) {
      pose.yaw=Math.atan2(-(prop.x-pose.x),-(prop.z-pose.z));
      cameraPitch=Math.atan2(1.58-finite(prop.y,kindHeights[prop.kind]||1.02),Math.hypot(prop.x-pose.x,prop.z-pose.z));
      focusId=prop.id;
    }
    function focusTarget(id) {
      const prop=visibleProps.find(p=>p.id===id);if(!prop||destroyed)return false;
      stop();pose=safePose({x:prop.x,z:prop.z+1.8,yaw:0});faceTarget(prop);render();if(onMove)onMove({...pose});return true;
    }
    function walkTo(id,onArrive) {
      cancelWalk();
      if(paused||destroyed||document.hidden)return false;
      const prop=visibleProps.find(p=>p.id===id);if(!prop)return false;
      held.clear();pointer=null;focusId=null;
      if(reduced) {
        if(!focusTarget(id))return false;
        if(!paused&&!destroyed&&!document.hidden&&typeof onArrive==='function')onArrive({...prop,distance:Math.hypot(pose.x-prop.x,pose.z-prop.z),reachable:true});
        return true;
      }
      const path=walkPath(prop);if(!path)return false;
      autoWalk={id,path,index:0,onArrive,version:walkVersion};lastTime=null;schedule();return true;
    }
    function walkFrame(dt) {
      const walk=autoWalk,prop=visibleProps.find(p=>p.id===walk?.id);
      if(!walk||!prop){cancelWalk();return;}
      const waypoint=walk.path[walk.index],dx=waypoint?waypoint.x-pose.x:0,dz=waypoint?waypoint.z-pose.z:0;
      let desiredYaw=waypoint?Math.atan2(-dx,-dz):Math.atan2(-(prop.x-pose.x),-(prop.z-pose.z));
      const delta=Math.atan2(Math.sin(desiredYaw-pose.yaw),Math.cos(desiredYaw-pose.yaw));
      pose.yaw+=clamp(delta,-dt*2.2,dt*2.2);
      if(waypoint) {
        const length=Math.hypot(dx,dz),travel=Math.min(length,dt*1.6);
        if(length>.001) {
          const next={x:pose.x+dx/length*travel,z:pose.z+dz/length*travel};
          if(!clearSegment(pose,next)){cancelWalk();return;}
          pose.x=next.x;pose.z=next.z;
        }
        if(length<=travel+.001)walk.index++;
        cameraPitch+=(.14-cameraPitch)*Math.min(1,dt*4);
      } else {
        const desiredPitch=Math.atan2(1.58-finite(prop.y,kindHeights[prop.kind]||1.02),Math.hypot(prop.x-pose.x,prop.z-pose.z));
        cameraPitch+=(desiredPitch-cameraPitch)*Math.min(1,dt*6);
        if(Math.abs(delta)<.025&&Math.abs(cameraPitch-desiredPitch)<.015) {
          if(!valid(pose)||Math.hypot(pose.x-prop.x,pose.z-prop.z)>3.2){cancelWalk();return;}
          faceTarget(prop);autoWalk=null;lastTime=null;render();if(onMove)onMove({...pose});
          if(walk.version===walkVersion&&!paused&&!destroyed&&!document.hidden&&typeof walk.onArrive==='function')walk.onArrive({...prop,distance:Math.hypot(pose.x-prop.x,pose.z-prop.z),reachable:true});
          return;
        }
      }
      render();if(onMove)onMove({...pose});
    }
    function camera(p) { const dx=p[0]-pose.x,dz=p[2]-pose.z,s=Math.sin(pose.yaw),c=Math.cos(pose.yaw),y=p[1]-1.58,depth=-dx*s-dz*c,cp=Math.cos(cameraPitch),sp=Math.sin(cameraPitch); return [dx*c-dz*s,y*cp+depth*sp,depth*cp-y*sp]; }
    function screen(p) { const f=Math.min(width*.76,height*1.15); return {x:width/2+p[0]*f/p[2],y:height*.48-(p[1])*f/p[2],depth:p[2]}; }
    function project(point) { const p=camera(point); return p[2]>.08 ? screen(p) : null; }
    function clipFace(points) {
      const input=points.map(camera),out=[];
      for(let i=0;i<input.length;i++) {
        const a=input[i],b=input[(i+1)%input.length],ai=a[2]>=.08,bi=b[2]>=.08;
        if(ai) out.push(a);
        if(ai!==bi) { const t=(.08-a[2])/(b[2]-a[2]); out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.08]); }
      }
      return out.length>=3?out.map(screen):[];
    }
    function face(points, fill, line, list = objectFaces) { list.push({points,fill,line}); }
    function box(x,y,z,w,h,d,fill,list=objectFaces) {
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
      face([[a,y,c],[b,y,c],[b,t,c],[a,t,c]],colour(fill,-18),null,list);
      face([[b,y,e],[a,y,e],[a,t,e],[b,t,e]],colour(fill,7),null,list);
      face([[a,y,e],[a,y,c],[a,t,c],[a,t,e]],colour(fill,-11),null,list);
      face([[b,y,c],[b,y,e],[b,t,e],[b,t,c]],colour(fill,-28),null,list);
      face([[a,t,c],[b,t,c],[b,t,e],[a,t,e]],colour(fill,24),null,list);
    }
    function cylinder(x,y,z,r,h,fill,segments=12) {
      const top=[];
      for(let i=0;i<segments;i++) {
        const a=i/segments*TAU,b=(i+1)/segments*TAU;
        const p=[x+Math.sin(a)*r,y,z+Math.cos(a)*r],q=[x+Math.sin(b)*r,y,z+Math.cos(b)*r];
        face([p,q,[q[0],y+h,q[2]],[p[0],y+h,p[2]]],colour(fill,Math.round(Math.cos(a)*15)));
        top.push([p[0],y+h,p[2]]);
      }
      face(top,colour(fill,20));
    }
    function wallDisc(x,y,z,r,fill,segments=24) {
      const points=[];for(let n=0;n<segments;n++){const a=n/segments*TAU;points.push([x+Math.sin(a)*r,y+Math.cos(a)*r,z]);}face(points,fill);
    }
    function leaf(x,y,z,s,fill,angle=0) {
      const dx=Math.cos(angle)*s,dz=Math.sin(angle)*s;
      face([[x-dx,y,z-dz],[x,y+s*.65,z],[x+dx,y,z+dz],[x,y-s*.16,z]],fill);
    }
    function plant(x,y,z,scale=1) {
      cylinder(x,y,z,.21*scale,.32*scale,'#a77b55');
      box(x,y+.25*scale,z,.035*scale,.66*scale,.035*scale,'#5a7250');
      for(let i=0;i<7;i++) { const a=i*2.3; leaf(x+Math.sin(a)*.1*scale,y+(.5+i*.065)*scale,z+Math.cos(a)*.1*scale,(.27-i*.016)*scale,i%2?'#5c7e51':'#79915d',a); }
    }
    function table(x,z,w=1.4,d=.85,h=.9,fill='#987a54',solid=true) {
      box(x,h-.1,z,w,.1,d,fill);
      for(const sx of[-1,1]) for(const sz of[-1,1]) box(x+sx*(w/2-.1),0,z+sz*(d/2-.1),.09,h-.1,.09,colour(fill,-25));
      if(solid) solids.push({x,z,w,d});
      shadows.push({x:x+.17,z:z+.18,w:w+.2,d:d+.2});
    }
    function chair(x,z,fill='#667763',direction=1,rotation=0) {
      const start=objectFaces.length;
      box(x,.42,z,.55,.11,.56,fill); box(x,.48,z-.23*direction,.55,.58,.1,fill);
      for(const sx of[-1,1]) for(const sz of[-1,1]) box(x+sx*.21,0,z+sz*.2,.055,.42,.055,'#655a42');
      if(rotation) for(const f of objectFaces.slice(start)) f.points=f.points.map(p=>{const dx=p[0]-x,dz=p[2]-z,c=Math.cos(rotation),s=Math.sin(rotation);return[x+dx*c-dz*s,p[1],z+dx*s+dz*c];});
    }
    function windowFrame(x,wallZ,w=2.5,h=1.55,bottom=.95) {
      box(x,bottom-.08,wallZ,w+.18,h+.16,.12,'#e0d5b7',staticFaces);
      face([[x-w/2,bottom,wallZ+.07],[x+w/2,bottom,wallZ+.07],[x+w/2,bottom+h,wallZ+.07],[x-w/2,bottom+h,wallZ+.07]],palettes[room].sky,null,staticFaces);
      // A layered garden beyond the glass, built as flat distant silhouettes.
      for(let i=0;i<6;i++) {
        const tx=x-w*.43+i*w*.17,th=.4+(i%3)*.19;
        face([[tx-.35,bottom,wallZ+.075],[tx,bottom+th,wallZ+.075],[tx+.38,bottom,wallZ+.075]],i%2?'#6a886d':'#87a184',null,staticFaces);
      }
      box(x,bottom,wallZ+.1,.045,h,.05,'#d6c9a8',staticFaces); box(x,bottom+h*.48,wallZ+.1,w,.045,.05,'#d6c9a8',staticFaces);
      box(x,bottom-.14,wallZ+.18,w+.3,.1,.32,'#b6a784',staticFaces);
    }
    function environment() {
      staticFaces=[]; objectFaces=[]; shadows=[]; solids=[];visibleProps=resolveProps();guidance=null;
      const p=palettes[room], outdoor=room==='garden'||room==='street';
      // Room structure is drawn before the freestanding objects.
      face([[-4.6,0,-4.6],[4.6,0,-4.6],[4.6,0,4.6],[-4.6,0,4.6]],p.floor,null,staticFaces);
      if(!outdoor) {
        face([[-4.6,0,-4.6],[4.6,0,-4.6],[4.6,3.35,-4.6],[-4.6,3.35,-4.6]],p.wall,null,staticFaces);
        face([[-4.6,0,4.6],[-4.6,0,-4.6],[-4.6,3.35,-4.6],[-4.6,3.35,4.6]],colour(p.wall,-16),null,staticFaces);
        face([[4.6,0,-4.6],[4.6,0,4.6],[4.6,3.35,4.6],[4.6,3.35,-4.6]],colour(p.wall,-27),null,staticFaces);
        face([[4.6,0,4.6],[-4.6,0,4.6],[-4.6,3.35,4.6],[4.6,3.35,4.6]],colour(p.wall,-20),null,staticFaces);
        face([[-4.6,3.35,-4.6],[4.6,3.35,-4.6],[4.6,3.35,4.6],[-4.6,3.35,4.6]],colour(p.wall,-2),null,staticFaces);
        windowFrame(room==='cafe'?1.75:-1.6,-4.48,room==='greenhouse'?6.6:2.7,room==='greenhouse'?2.25:1.6,room==='greenhouse'?.55:1);
        for(const z of[-4.5,4.5]) box(0,.05,z,9,.12,.07,p.trim,staticFaces);
        for(const x of[-4.5,4.5]) box(x,.05,0,.07,.12,9,p.trim,staticFaces);
      } else {
        for(let i=0;i<14;i++) box(-4.4+i*.68,0,-4.45,.49,1.4,.12,colour(p.trim,(i%3)*6),staticFaces);
        box(0,.55,-4.34,9,.11,.1,colour(p.trim,13),staticFaces);
      }
      // Floor boards / paving follow real perspective rather than a flat grid.
      for(let z=-4.5;z<4.5;z+=.75) for(let x=-4.5;x<4.5;x+=1.5) {
        const offset=(Math.round(z/.75)%2)*.75;
        const lx=Math.max(-4.48,x+offset),rx=Math.min(4.48,x+offset+1.47);
        if(rx>lx) {
          face([[lx,.006,z+.02],[rx,.006,z+.02],[rx,.006,z+.72],[lx,.006,z+.72]],colour(p.floor,((Math.round(x*2+z*4)%5)+5)%5*3-6),null,staticFaces);
          if(room==='sitting'||room==='cafe') for(let g=0;g<2;g++) {
            const gz=z+.22+g*.28;face([[lx+.06,.008,gz],[rx-.06,.008,gz+.025],[rx-.08,.008,gz+.035],[lx+.06,.008,gz+.009]],'rgba(49,43,31,.12)',null,staticFaces);
          }
          if(room==='kitchen'&&Math.round((x+4.5)/1.5+(z+4.5)/.75)%2===0)face([[lx+.05,.009,z+.06],[rx-.05,.009,z+.06],[rx-.05,.009,z+.68],[lx+.05,.009,z+.68]],'rgba(225,209,167,.10)',null,staticFaces);
        }
      }
      // A large soft rectangle of window light on the floor.
      if(!outdoor) {
        for(let n=0;n<4;n++){const pad=n*.09;face([[-3.1-pad,.012+n*.0002,-3.5],[-.7+pad,.012+n*.0002,-3.5],[1.7+pad,.012+n*.0002,1.1+pad],[-1.3-pad,.012+n*.0002,1.1+pad]],'rgba(245,226,167,.035)',null,staticFaces);}
        face([[-2,.014,-3.5],[-1.94,.014,-3.5],[.16,.014,1.1],[.08,.014,1.1]],'rgba(43,58,42,.08)',null,staticFaces);
      }
      if(room==='kitchen') {
        box(-3.7,0,-3.65,1.25,.87,1.2,'#5d7462'); box(-3.7,.87,-3.65,1.35,.09,1.26,'#d1c7a5');
        box(2.95,0,-3.9,2.5,.87,1,'#6d7e66');box(2.95,.87,-3.9,2.6,.09,1.1,'#c7c1a4');
        box(3.55,.96,-3.8,.95,.05,.75,'#494f43'); for(const x of[3.3,3.7]) for(const z of[-4,-3.6]) cylinder(x,1.01,z,.14,.012,'#2b352f');
        solids.push({x:-3.7,z:-3.65,w:1.25,d:1.2},{x:2.95,z:-3.9,w:2.5,d:1});
        for(const x of[2.2,3,3.8]) box(x,.42,-3.36,.44,.045,.035,'#b6ad85');
        // Panelled cupboards, a plate rack and hanging utensils make this a
        // domestic workspace rather than a row of interchangeable stands.
        for(const x of[1.9,2.7,3.5]) {
          box(x,.13,-3.37,.71,.65,.035,'#58725e');box(x,.2,-3.34,.57,.48,.018,'#657e65');
          box(x,2.02,-4.32,.74,.85,.32,'#526d5b');box(x,2.08,-4.13,.61,.7,.035,'#728972');box(x+.2,2.35,-4.09,.035,.16,.025,'#cfbc86');
        }
        box(-3.65,2.05,-4.22,1.45,.07,.35,'#8d7652');box(-3.65,2.75,-4.22,1.45,.07,.35,'#8d7652');
        for(let i=0;i<3;i++){wallDisc(-4.08+i*.42,2.4,-4.08,.225,i%2?'#c7cfb2':'#e0d9bd');wallDisc(-4.08+i*.42,2.4,-4.065,.17,'#b7c2a6');wallDisc(-4.08+i*.42,2.4,-4.05,.145,'#e3dec6');}
        box(-3.65,1.65,-4.17,1.4,.035,.06,'#4a5945');
        for(let i=0;i<4;i++){box(-4.06+i*.27,1.2,-4.1,.028,.43,.025,'#92794e');cylinder(-4.06+i*.27,1.2,-4.1,.07,.035,'#b8a47a');}
        plant(-.6,.96,-4.14,.55);
        wallDisc(.66,2.5,-4.29,.36,'#765f42');wallDisc(.66,2.5,-4.27,.31,'#ddd4af');
        for(let n=0;n<12;n++){const a=n/12*TAU;box(.66+Math.sin(a)*.255,2.5+Math.cos(a)*.255,-4.24,.022,.045,.012,'#61715a');}
        face([[.65,2.49,-4.22],[.68,2.51,-4.22],[.87,2.62,-4.22],[.85,2.59,-4.22]],'#4b5e4b');box(.66,2.5,-4.21,.025,.22,.012,'#4b5e4b');
      }
      if(room==='sitting') {
        box(-3.4,.2,-2.4,1.25,.42,2.2,'#647562');box(-3.93,.56,-2.4,.2,.7,2.25,'#5e705e');
        box(-3.4,.5,-3.5,1.3,.45,.17,'#5e705e');box(-3.4,.5,-1.3,1.3,.45,.17,'#5e705e');
        solids.push({x:-3.4,z:-2.4,w:1.25,d:2.2});
        box(3.6,0,-3.6,1.3,1.05,.65,'#775c40');box(3.6,1.05,-3.6,1.4,.07,.74,'#977c56');
        face([[-2.4,.015,-2.9],[2.2,.015,-2.9],[2.2,.015,2.3],[-2.4,.015,2.3]],'#596b5c',null,staticFaces);
        face([[-2.15,.017,-2.65],[1.95,.017,-2.65],[1.95,.017,2.05],[-2.15,.017,2.05]],'#8a8a65',null,staticFaces);
      }
      if(room==='cafe') {
        box(-3.45,0,-3.4,1.4,1.12,1.9,'#485e50');box(-3.45,1.12,-3.4,1.52,.1,2,'#b8a37b');
        box(-3.45,1.22,-3.8,.75,.65,.55,'#66736c'); cylinder(-3.38,1.3,-3.42,.12,.22,'#c8b48a');
        solids.push({x:-3.45,z:-3.4,w:1.4,d:1.9});
        chair(3,-2.8,'#777f5e',1);chair(3,-1.4,'#777f5e',-1);
        for(const x of[-2.4,1.6]) { cylinder(x,2.88,-1.8,.34,.12,'#c5a16b');box(x,3,-1.8,.018,.35,.018,'#3e4c42'); }
      }
      if(room==='greenhouse') {
        for(const x of[-4.3,-2.15,0,2.15,4.3]) box(x,0,-4.35,.07,3.3,.07,'#5e7665');
        for(const z of[-4.35,-2.1,.1,2.3,4.35]) { box(-4.35,0,z,.07,3.2,.07,'#5e7665');box(4.35,0,z,.07,3.2,.07,'#5e7665'); }
        for(const z of[-3.4,-1.5,.6,2.4]) { plant(-3.9,0,z,1.4);plant(4,0,z,1.3); }
      }
      if(outdoor) { for(const x of[-3.7,3.7]) for(const z of[-3.2,-.2,2.6]) plant(x,0,z,1.6); }
      // Related objects share a working table. Other objects keep reachable
      // side surfaces, so changed states remain where the player put them.
      const mainWork = room==='kitchen' ? visibleProps.filter(p=>!['chair','bench','table','door','window','notice','plant','planter'].includes(p.kind)&&p.z<-2.1) : [];
      if(mainWork.length>1) {
        const left=Math.min(...mainWork.map(p=>p.x))-.5,right=Math.max(...mainWork.map(p=>p.x))+.5,back=Math.min(...mainWork.map(p=>p.z))-.43,front=Math.max(...mainWork.map(p=>p.z))+.43;table((left+right)/2,(back+front)/2,right-left,front-back,.9,'#a18b60');
        const cl=left+.2,cr=Math.min(right-.18,cl+1.65);face([[cl,.906,back+.02],[cr,.906,back+.02],[cr,.906,front],[cl,.906,front]],'#bcb995');face([[cl,.906,front],[cr,.906,front],[cr,.73,front+.01],[cl,.73,front+.01]],'#a8aa87');
        for(const x of[cl+.09,cl+.14,cr-.14,cr-.09])face([[x,.908,back+.02],[x+.018,.908,back+.02],[x+.018,.908,front],[x,.908,front]],'#73866d');
      }
      for(const prop of visibleProps) {
        const k=prop.kind, floorKinds=['chair','bench','table','door','window','notice','plant','planter'];
        if(!floorKinds.includes(k)&&!mainWork.includes(prop)) { table(prop.x,prop.z,.92,.72,.9,'#a08a61'); }
        drawProp(prop);
      }
    }
    function drawProp(prop) {
      const x=prop.x,z=prop.z,k=prop.kind,status=state[prop.id]||state.props?.[prop.id],done=state.completed?.includes(prop.id)||!!status,c=prop.color||'#739081';
      const y=finite(prop.y,kindHeights[k]||1.02), altered=typeof status==='object'?status:{};
      if(k==='plant'||k==='planter') { plant(x,0,z,altered.grown?1.5:1); if(status==='watered')cylinder(x,.323,z,.15,.008,'#5b6551'); solids.push({x,z,w:.45,d:.45});return; }
      if(k==='table') { table(x,z,1.3,.85,.88,c);return; }
      if(k==='chair'||k==='bench') { chair(x,z,c,1,finite(prop.rotation,['facing','turned'].includes(status)?Math.PI/2:status==='space'?-Math.PI/4:0));solids.push({x,z,w:.6,d:.6});return; }
      if(k==='door') {box(x,0,z,1.1,2.3,.12,c);box(x+.35,1.05,z+.09,.05,.05,.12,'#c8b479');return;}
      if(k==='window') {box(x,.8,z,1.45,1.6,.12,'#d0c8ab');box(x,.9,z+.07,1.23,1.37,.02,'#a1bdac');box(x,.9,z+.1,.045,1.4,.025,'#e0d5b9');box(x,1.58,z+.1,1.3,.045,.025,'#e0d5b9');return;}
      if(k==='notice') {box(x,.1,z,.08,1.6,.08,'#657352');box(x,1.1,z,1.1,.85,.08,'#8a6b49');box(x,1.2,z+.05,.85,.65,.02,'#ded0a9');for(let i=0;i<4;i++)box(x,1.66-i*.1,z+.07,.52-i*.05,.022,.015,'#7f8b70');return;}
      if(['recipe','book','letter','menu','seeds'].includes(k)) {
        box(x,.915,z,.58,.025,.42,done?'#e1d2a3':'#ded5b8');
        for(let i=0;i<5;i++) box(x,.943,z-.12+i*.055,.38-i*.025,.003,.012,'#8c9479');
        if(k==='recipe'&&(state.recipeMarked||status==='marked'))box(x-.23,.95,z,.045,.02,.42,'#b38a4d');
        if(k==='book')box(x,.942,z,.025,.02,.42,'#7a8066');
      } else if(k==='phone') {
        box(x,.92,z,.25,.035,.42,'#30483d');box(x,.958,z,.2,.003,.31,altered.lit||status==='message-read'?'#d9c995':'#91a595');
        box(x,.96,z+.17,.04,.004,.025,'#d4d0b3');
      } else if(k==='radio') {
        box(x,.92,z,.57,.3,.24,'#9b7f59');box(x-.11,.97,z+.13,.28,.21,.015,'#596957');
        for(let i=0;i<7;i++)box(x-.23+i*.037,.98,z+.145,.014,.18,.008,'#7d8b6f');
        box(x+.18,1.07,z+.15,.08,.075,.018,'#d4c49d');box(x+.18,1.18,z+.15,.12,.035,.018,status==='off'?'#59614c':'#d9c383');
      } else if(k==='bowl') {
        cylinder(x,.93,z,.27,.16,'#b8ba99');cylinder(x,1.091,z,.22,.008,done?'#cfa55e':'#d1c5a3');
        if(done)box(x,1.1,z,.025,.1,.35,'#8f744e');
        if(status==='basil'||status==='chives') {cylinder(x,1.1,z,.22,.01,'#5c5140');for(let i=0;i<6;i++){const a=i*2.4,px=x+Math.sin(a)*.14,pz=z+Math.cos(a)*.14;box(px,1.11,pz,.013,.15,.013,'#6d8953');leaf(px,1.25,pz,status==='basil'?.09:.035,'#859e60',a);}}
        if(room==='kitchen') {
          cylinder(x+.58,.915,z,.36,.018,'#d6d3b7',20);cylinder(x+.58,.933,z,.29,.15,'#bd8a4d',20);cylinder(x+.58,1.084,z,.28,.012,state.cake==='iced'?'#e5d5a2':'#cd9d61',20);
          if(state.cake==='iced')for(let i=0;i<7;i++){const a=i/7*TAU;box(x+.58+Math.sin(a)*.282,1.025+(i%2)*.02,z+Math.cos(a)*.282,.035,.06,.035,'#e5d5a2');}
        }
      } else if(k==='mug'||k==='kettle') {
        cylinder(x,.92,z,k==='kettle'?.19:.12,k==='kettle'?.32:.23,c);
        cylinder(x,k==='kettle'?1.25:1.155,z,k==='kettle'?.17:.095,.007,status==='filled'?'#96784c':'#504f3a');
        box(x+.15,1,z,.055,.11,.14,c);
        if(k==='kettle'){box(x-.2,1.06,z,.14,.1,.1,c);box(x,1.26,z,.07,.05,.07,'#d6c8a0');}
      } else if(k==='photo') {
        box(x,.92,z,.53,.43,.06,'#94794e');box(x,.97,z+.04,.43,.33,.015,'#a1b39b');
        box(x-.08,1.02,z+.052,.12,.17,.015,'#72896f');box(x+.1,1.02,z+.055,.1,.14,.015,'#b29972');
      } else if(k==='tools') {
        box(x,.94,z,.045,.035,.45,'#97774f');box(x,.94,z-.24,.16,.025,.17,'#75877b');
        box(x+.21,.94,z,.035,.025,.36,'#927749');for(let i=0;i<3;i++)box(x+.17+i*.04,.94,z-.22,.02,.02,.16,'#7c8c7c');
      } else {box(x,.92,z,.4,.25,.4,c);}
      shadows.push({x,z,w:.85,d:.7});
    }
    function drawFaces(faces, sort=true) {
      const items=faces.map(f=>({f,points:clipFace(f.points),depth:f.points.reduce((sum,p)=>sum+camera(p)[2],0)/f.points.length}));
      if(sort) items.sort((a,b)=>b.depth-a.depth);
      for(const {f,points} of items) { if(points.length<3)continue;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();if(f.line){ctx.strokeStyle=f.line;ctx.stroke();} }
    }
    function hitProps() {
      projected=[];
      for(const prop of visibleProps) {
        const h=finite(prop.y,kindHeights[prop.kind]||1.02),p=project([prop.x,h+.3,prop.z]);
        if(!p||p.x<-30||p.x>width+30||p.y<-30||p.y>height+30)continue;
        projected.push({prop,p,distance:Math.hypot(pose.x-prop.x,pose.z-prop.z)});
      }
      const candidates=projected.filter(t=>Math.abs(t.p.x-width/2)<Math.max(width*.24,95)).sort((a,b)=>(Math.abs(a.p.x-width/2)+a.distance*20)-(Math.abs(b.p.x-width/2)+b.distance*20));
      const candidate=projected.find(t=>t.prop.id===focusId)||candidates[0];current=candidate?{...candidate.prop,distance:candidate.distance,reachable:candidate.distance<=3.2}:null;
      const key=current?current.id+':'+current.label+':'+current.reachable+':'+Math.round(current.distance*5):'';
      if(key!==targetKey){targetKey=key;if(onTarget)onTarget(current?{...current}:null);}
    }
    function drawMarkers() {
      const objective=state.target||state.objective;
      for(const t of projected) {
        const active=t.prop.id===objective,near=t.distance<=3.2,selected=t.prop.id===current?.id;
        if(!active&&!selected)continue;
        const {x,y}=t.p;
        if(active) {
          const base=project([t.prop.x,finite(t.prop.y,kindHeights[t.prop.kind]||1.02),t.prop.z]);
          if(base){ctx.beginPath();ctx.moveTo(x,y+13);ctx.lineTo(base.x,base.y);ctx.strokeStyle='rgba(248,215,146,.85)';ctx.lineWidth=2;ctx.stroke();}
          ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(x+8,y);ctx.lineTo(x,y+10);ctx.lineTo(x-8,y);ctx.closePath();ctx.fillStyle='#f4d698';ctx.fill();
          ctx.beginPath();ctx.arc(x,y,17,0,TAU);ctx.strokeStyle='rgba(247,221,161,.85)';ctx.lineWidth=2;ctx.stroke();
          // Four corners frame the useful object; it never relies on colour or
          // an animated pulse to distinguish it from an incidental discovery.
          if(base) {
            const size=clamp(105/t.p.depth,14,54),bx=base.x,by=base.y;
            ctx.strokeStyle='#f5dda4';ctx.lineWidth=2;
            for(const sx of[-1,1])for(const sy of[-1,1]){ctx.beginPath();ctx.moveTo(bx+sx*size,by+sy*(size*.65-6));ctx.lineTo(bx+sx*size,by+sy*size*.65);ctx.lineTo(bx+sx*(size-7),by+sy*size*.65);ctx.stroke();}
          }
        } else {ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fillStyle='#efe6cd';ctx.fill();ctx.beginPath();ctx.arc(x,y,10,0,TAU);ctx.strokeStyle='#f0ead1';ctx.lineWidth=1;ctx.stroke();}
        // The controller supplies a native text prompt. Canvas keeps a small
        // positional marker instead of duplicating the caption over the room.
      }
    }
    function render() {
      if(destroyed)return;
      ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      const p=palettes[room],sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,p.sky);sky.addColorStop(.5,p.light);sky.addColorStop(1,p.floor);ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
      drawFaces(staticFaces,false);
      const shadowFaces=shadows.map(s=>({points:[[s.x-s.w/2,.023,s.z-s.d/2],[s.x+s.w/2,.023,s.z-s.d/2],[s.x+s.w/2+.2,.023,s.z+s.d/2],[s.x-s.w/2+.2,.023,s.z+s.d/2]],fill:'rgba(25,39,26,.18)'}));
      drawFaces(shadowFaces,false);drawFaces(guidedFaces(),false);drawFaces(objectFaces,true);
      // Gentle light falloff gives the room depth without hiding information.
      const shade=ctx.createRadialGradient(width*.5,height*.43,Math.min(width,height)*.12,width*.5,height*.5,Math.max(width,height)*.72);shade.addColorStop(0,'rgba(10,21,17,0)');shade.addColorStop(1,'rgba(7,18,13,.38)');ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
      hitProps();drawMarkers();
      ctx.beginPath();ctx.arc(width/2,height*.48,2,0,TAU);ctx.fillStyle='rgba(255,247,219,.75)';ctx.fill();
    }
    function resize() {
      if(destroyed)return;const rect=canvas.getBoundingClientRect();width=Math.max(1,finite(rect.width,960));height=Math.max(1,finite(rect.height,640));pixelRatio=Math.min(2,Math.max(1,window.devicePixelRatio||1));canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio);render();
    }
    function move(forward,side,turn=0) {
      focusId=null;
      pose.yaw=(pose.yaw+turn)%TAU;const s=Math.sin(pose.yaw),c=Math.cos(pose.yaw),dx=-s*forward+c*side,dz=-c*forward-s*side;
      const nx={x:pose.x+dx,z:pose.z};if(valid(nx))pose.x=nx.x;const nz={x:pose.x,z:pose.z+dz};if(valid(nz))pose.z=nz.z;
      if(onMove)onMove({...pose});
    }
    function schedule() { if(!destroyed&&!paused&&!document.hidden&&!frame)frame=requestAnimationFrame(tick); }
    function tick(time) {
      frame=0;if(destroyed||paused||document.hidden){lastTime=null;return;}
      const dt=lastTime===null?0:clamp((time-lastTime)/1000,0,.05);lastTime=time;
      const f=(held.has('forward')?1:0)-(held.has('back')?1:0),s=(held.has('right')?1:0)-(held.has('left')?1:0),turn=(held.has('turnLeft')?1:0)-(held.has('turnRight')?1:0);
      if(autoWalk)walkFrame(dt);
      else if(f||s||turn){const norm=f&&s?Math.SQRT1_2:1;move(f*dt*1.6*norm,s*dt*1.6*norm,turn*dt*1.4);render();}
      if(held.size||autoWalk)schedule();
    }
    function stop() { held.clear();pointer=null;cancelWalk();if(frame)cancelAnimationFrame(frame);frame=0;lastTime=null; }
    function activate(id) { if(paused||destroyed||document.hidden)return false;const prop=visibleProps.find(p=>p.id===id);if(!prop)return false; if(Math.hypot(pose.x-prop.x,pose.z-prop.z)>3.2)return false;if(onInteract)onInteract(prop.id);return true; }
    const aliases={up:'forward',down:'back',backward:'back',strafeLeft:'left',strafeRight:'right',rotateLeft:'turnLeft',rotateRight:'turnRight'};
    function actionName(action){return aliases[action]||action;}
    listen(canvas,'pointerdown',event=>{if(paused||event.button>0||document.pointerLockElement===canvas)return;cancelWalk();pointer={x:event.clientX,y:event.clientY,moved:false};canvas.focus?.({preventScroll:true});});
    listen(canvas,'pointermove',event=>{if(!pointer||paused||reduced||document.pointerLockElement===canvas)return;const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;if(Math.hypot(dx,dy)>2){focusId=null;pointer.moved=true;pose.yaw-=dx*.004;cameraPitch=clamp(cameraPitch+dy*.004,-.65,.9);pointer.x=event.clientX;pointer.y=event.clientY;render();if(onMove)onMove({...pose,pitch:cameraPitch});}});
    listen(canvas,'pointerup',event=>{if(!pointer)return;const click=!pointer.moved;pointer=null;if(!click)return;const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;const target=projected.filter(t=>Math.abs(t.p.x-x)<46&&Math.abs(t.p.y-y)<55).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y)-Math.hypot(b.p.x-x,b.p.y-y))[0];if(target)activate(target.prop.id);else if(onEmptyClick)onEmptyClick();});
    listen(canvas,'pointercancel',()=>{pointer=null;});listen(canvas,'pointerleave',()=>{pointer=null;});
    listen(window,'blur',stop);listen(document,'visibilitychange',()=>{if(document.hidden)stop();else if(!paused)render();});
    let observer;
    if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(resize);observer.observe(canvas);}else listen(window,'resize',resize);
    environment();resize();
    return {
      setScene(scene={}) {stop();room=Object.hasOwn(palettes,scene.room)?scene.room:'kitchen';props=(Array.isArray(scene.props)?scene.props:[]).filter(p=>p&&typeof p.id==='string').map(p=>({...p,label:String(p.label||p.id),kind:String(p.kind||'book'),x:clamp(finite(p.x,0),-3.9,3.9),z:clamp(finite(p.z,-1.5),-3.9,3.9)}));state={};environment();pose=safePose(scene.spawn);targetKey='';current=null;focusId=null;cameraPitch=clamp(finite(scene.spawn?.pitch,.14),-.65,.9);render();if(onMove)onMove({...pose});},
      setState(next={}) {cancelWalk();state={...next};environment();pose=safePose(pose);render();},
      setPaused(value){const next=!!value;if(next===paused)return;paused=next;stop();if(!paused)render();},
      setReducedMotion(value){reduced=!!value;stop();render();},
      input(action,down){action=actionName(action);if(!['forward','back','left','right','turnLeft','turnRight'].includes(action))return;if(!down){held.delete(action);if(!held.size&&!autoWalk){if(frame)cancelAnimationFrame(frame);frame=0;lastTime=null;}return;}if(paused||destroyed||document.hidden)return;cancelWalk();held.add(action);schedule();},
      step(action){if(paused||destroyed||document.hidden)return;cancelWalk();action=actionName(action);move(action==='forward'?.32:action==='back'?-.32:0,action==='right'?.32:action==='left'?-.32:0,action==='turnRight'?-.15:action==='turnLeft'?.15:0);render();},
      look(delta){if(paused||destroyed||document.hidden)return;cancelWalk();focusId=null;if(typeof delta==='number')pose.yaw+=clamp(finite(delta,0),-Math.PI,Math.PI);else{pose.yaw-=clamp(finite(delta?.x,0),-Math.PI,Math.PI);cameraPitch=clamp(cameraPitch+clamp(finite(delta?.y,0),-Math.PI,Math.PI),-.65,.9);}if(onMove)onMove({...pose,pitch:cameraPitch});render();},
      interact(){return current?activate(current.id):false;},
      focusTarget,
      walkTo,
      cancelWalk,
      getPose(){return {...pose,pitch:cameraPitch};},
      destroy(){if(destroyed)return;stop();destroyed=true;observer?.disconnect();removers.forEach(fn=>fn());if(onTarget)onTarget(null);}
    };
  }
  window.SHPresenceWorld={create};
}());
