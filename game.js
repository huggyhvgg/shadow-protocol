// Three.js is loaded as a classic browser script by index.html.
const THREE = window.THREE;
if (!THREE) throw new Error('3D engine is missing.');

const root = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101b28);
scene.fog = new THREE.Fog(0x101b28, 17, 62);

const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 150);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xa9c9e8, 0x18202b, 1.35));
const key = new THREE.DirectionalLight(0xffdfb0, 2.0);
key.position.set(-8,14,7); key.castShadow=true; key.shadow.mapSize.set(1024,1024); scene.add(key);

const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const floorMat=mat(0x303b48,.85), wallMat=mat(0x526170), darkMat=mat(0x111b28,.55), goldMat=mat(0xb58a4d,.35,.55);
function box(w,h,d,x,y,z,m,cast=true,receive=true){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=receive;scene.add(o);return o;
}
// Hotel lobby floor and architectural shell
box(34,.5,34,0,-.3,0,floorMat);
box(34,8,.6,0,3.7,-17,wallMat); box(.6,8,34,-17,3.7,0,wallMat); box(.6,8,34,17,3.7,0,wallMat);
box(34,.5,.6,0,7.7,0,darkMat,false);
for(let z=-12;z<=12;z+=8){
 box(.45,6,.45,-10,3,z,goldMat); box(.45,6,.45,10,3,z,goldMat);
 box(20,.25,.35,0,5.7,z,darkMat);
}
// reception desk
box(7,1.3,1.5,0,.65,-10,mat(0x263746,.35));
box(7,.12,1.55,0,1.36,-10,goldMat);
// planters and decorative columns
for(const x of [-13,13]) for(const z of [-8,0,8]){
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.65,.8,.8,12),mat(0x202c32));pot.position.set(x,.4,z);scene.add(pot);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.1,8),mat(0x59452f));trunk.position.set(x,1.8,z);scene.add(trunk);
 for(let i=0;i<5;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.65,8,6),mat(0x315b48));leaf.position.set(x+Math.sin(i*1.25)*.55,2.6+Math.cos(i)*.35,z+Math.cos(i*1.25)*.55);leaf.scale.set(1,.7,1);scene.add(leaf);}
}
// ceiling lights
for(let x=-10;x<=10;x+=5) for(let z=-10;z<=10;z+=10){
 const lamp=new THREE.PointLight(0xffd49a,32,12,2);lamp.position.set(x,6.8,z);scene.add(lamp);
 const disk=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.08,16),mat(0xffdca8,.3));disk.position.set(x,7.35,z);scene.add(disk);
}
// corridor side partitions / decorative walls
for(let z=-13;z<=13;z+=6){box(.22,3.4,2.8,-7,1.7,z,mat(0x344452));box(.22,3.4,2.8,7,1.7,z,mat(0x344452));}
// player, stylized placeholder character
const player=new THREE.Group(); scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,5,8),mat(0x182633,.9));body.position.y=1.05;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),mat(0xc5a58c));head.position.y=1.85;head.castShadow=true;player.add(head);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.52,.65,.25),mat(0x101820));pack.position.set(0,1.12,.34);player.add(pack);
player.position.set(0,0,10);

// Data drive collectible
const intel=new THREE.Group();scene.add(intel);intel.position.set(0,.95,-8);
const drive=new THREE.Mesh(new THREE.BoxGeometry(.55,.18,.85),mat(0x111820,.3,.8));drive.castShadow=true;intel.add(drive);
const led=new THREE.PointLight(0x45baff,2,4);led.position.y=.6;intel.add(led);
const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.035,8,32),new THREE.MeshBasicMaterial({color:0x55caff}));ring.rotation.x=Math.PI/2;ring.position.y=.1;intel.add(ring);

// Non-hostile patrol characters, simple visible awareness placeholders
const guards=[];
for(const [x,z] of [[-8,-2],[8,5]]){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.75,4,8),mat(0x455665));torso.position.y=1;g.add(torso);
 const gh=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),mat(0xb99c84));gh.position.y=1.75;g.add(gh);
 const glow=new THREE.PointLight(0xffb45b,.7,3);glow.position.y=2;g.add(glow);
 g.userData={origin:x,phase:Math.random()*6};guards.push(g);
}

// Camera and input
let yaw=0, pitch=.18, moveX=0, moveY=0, running=false, collected=false, elapsed=0, active=false;
const stick=document.getElementById('stick'), nub=document.getElementById('nub'), look=document.getElementById('look');
let stickId=null, lookId=null, lastLookX=0,lastLookY=0;
function stickMove(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}nub.style.transform=`translate(${dx}px,${dy}px)`;moveX=dx/max;moveY=dy/max;}
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);stickMove(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)stickMove(e)});
function releaseStick(e){if(e.pointerId===stickId){stickId=null;moveX=moveY=0;nub.style.transform='translate(0,0)';}}
stick.addEventListener('pointerup',releaseStick);stick.addEventListener('pointercancel',releaseStick);
look.addEventListener('pointerdown',e=>{lookId=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;look.setPointerCapture(lookId)});
look.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;lastLookX=e.clientX;lastLookY=e.clientY;yaw-=dx*.006;pitch=Math.max(-.1,Math.min(.65,pitch+dy*.0035));});
function releaseLook(e){if(e.pointerId===lookId)lookId=null;}
look.addEventListener('pointerup',releaseLook);look.addEventListener('pointercancel',releaseLook);
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('contextmenu',e=>e.preventDefault());
document.getElementById('begin').onclick=()=>{active=true;document.getElementById('start').style.display='none';};
document.getElementById('action').onclick=()=>{
 if(!active)return;
 if(player.position.distanceTo(intel.position)<2.2&&!collected){
  collected=true;scene.remove(intel);document.getElementById('objective').innerHTML='OBJECTIVE COMPLETE<br>Encrypted data drive secured. Find the exit.';
  document.getElementById('status').innerHTML='STEALTH: ACTIVE<br>INTEL: SECURED';
  document.getElementById('hint').textContent='Data secured. Prototype mission complete.';document.getElementById('hint').style.opacity=1;
 } else if(!collected){
  document.getElementById('hint').textContent='The data drive is deeper inside the lobby.';document.getElementById('hint').style.opacity=1;
  setTimeout(()=>document.getElementById('hint').style.opacity=0,1600);
 }
};
function update(dt){
 if(!active)return;
 elapsed+=dt;document.getElementById('clock').textContent=new Date(elapsed*1000).toISOString().slice(14,19);
 let ix=moveX+(keys.d?1:0)-(keys.a?1:0), iz=moveY+(keys.s?1:0)-(keys.w?1:0);
 const len=Math.hypot(ix,iz);if(len>1){ix/=len;iz/=len;}
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const direction=forward.multiplyScalar(-iz).add(right.multiplyScalar(ix));
 if(direction.lengthSq()>0.001){direction.normalize();player.position.addScaledVector(direction,dt*3.1);player.rotation.y=Math.atan2(direction.x,direction.z);}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-14.5,14.5);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-14.5,14.5);
 // Camera follows behind the character
 const offset=new THREE.Vector3(Math.sin(yaw)*6,3.1+pitch*2,Math.cos(yaw)*6);
 camera.position.lerp(new THREE.Vector3(player.position.x+offset.x,player.position.y+offset.y,player.position.z+offset.z),1-Math.pow(.001,dt));
 camera.lookAt(player.position.x,1.2,player.position.z);
 guards.forEach((g,i)=>{g.position.x=g.userData.origin+Math.sin(elapsed*.55+g.userData.phase)*2.1;g.rotation.y=Math.cos(elapsed*.55+g.userData.phase)*.5;});
 if(!collected){intel.rotation.y+=dt*.7;intel.position.y=.95+Math.sin(elapsed*2)*.08;const near=player.position.distanceTo(intel.position)<2.2;document.getElementById('hint').style.opacity=near?1:0;}
}
let prev=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-prev)/1000,.04);prev=now;update(dt);renderer.render(scene,camera);}
requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
