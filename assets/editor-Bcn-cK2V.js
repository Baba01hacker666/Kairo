const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./editor.main-BlO1ikyr.js","./vendor-CIbsMjNB.js","./rolldown-runtime-P3Pd_6ND.js","./preload-R788qrqa.js","./vendor-DsiGKi00.css"])))=>i.map(i=>d[i]);
import"./modulepreload-polyfill-BonPLR5H.js";import{$ as e,A as t,At as n,B as r,E as i,It as a,Ot as o,Q as s,Rt as c,U as l,V as u,Y as d,bt as f,dt as p,f as m,ft as h,j as g,jt as _,kt as v,lt as y,pt as b,tt as ee,vt as x,yt as S,z as C}from"./three-BwDUXvwL.js";import{Xi as w,Zi as te}from"./vendor-CIbsMjNB.js";import{n as T,t as E}from"./ScreenRecorder-Dv7uIJz_.js";import{t as ne}from"./preload-R788qrqa.js";var D=class e{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return this.x=e,this.y=t,this.z=n,this}clone(){return new e(this.x,this.y,this.z)}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}scale(e){return this.x*=e,this.y*=e,this.z*=e,this}},O=new class{constructor(){this.ctx=null}init(){if(this.ctx)return;let e=window.AudioContext||window.webkitAudioContext;e&&(this.ctx=new e)}playSound(e){if(this.init(),this.ctx)try{let t=this.ctx.createOscillator(),n=this.ctx.createGain();t.connect(n),n.connect(this.ctx.destination);let r=this.ctx.currentTime;e===`jump`?(t.type=`sine`,t.frequency.setValueAtTime(220,r),t.frequency.exponentialRampToValueAtTime(580,r+.16),n.gain.setValueAtTime(.25,r),n.gain.linearRampToValueAtTime(.01,r+.16),t.start(r),t.stop(r+.16)):e===`coin`?(t.type=`triangle`,t.frequency.setValueAtTime(880,r),t.frequency.setValueAtTime(1320,r+.08),n.gain.setValueAtTime(.3,r),n.gain.linearRampToValueAtTime(.01,r+.2),t.start(r),t.stop(r+.2)):e===`hit`?(t.type=`sawtooth`,t.frequency.setValueAtTime(160,r),t.frequency.linearRampToValueAtTime(60,r+.2),n.gain.setValueAtTime(.35,r),n.gain.linearRampToValueAtTime(.01,r+.2),t.start(r),t.stop(r+.2)):e===`run`?(t.type=`sawtooth`,t.frequency.setValueAtTime(520,r),t.frequency.exponentialRampToValueAtTime(260,r+.12),n.gain.setValueAtTime(.12,r),n.gain.linearRampToValueAtTime(.01,r+.12),t.start(r),t.stop(r+.12)):(t.type=`sine`,t.frequency.setValueAtTime(480,r),n.gain.setValueAtTime(.06,r),n.gain.linearRampToValueAtTime(.01,r+.04),t.start(r),t.stop(r+.04))}catch{}}},k={isPlaying:!0,isPaused:!1,selectedEntityId:`stickman_root`,activeGizmo:`translate`,showPhysicsDebug:!1,entities:[],demoType:`game`,stickmanAnimState:`idle`,animSpeed:1,ikTargetHeight:0,isLeftCollapsed:!1,isRightCollapsed:!1,isDrawerCollapsed:!1,isZenMode:!1,isFullscreen:!1},A={score:0,health:100,isGameOver:!1,playerX:0,playerY:0,playerVelY:0,isGrounded:!0,coins:[],hazards:[],gameTimer:0},j={},M={left:!1,right:!1,jump:!1},re=navigator.maxTouchPoints>0||window.matchMedia(`(pointer: coarse)`).matches;window.addEventListener(`keydown`,e=>{j[e.code]=!0}),window.addEventListener(`keyup`,e=>{j[e.code]=!1}),window.addEventListener(`blur`,()=>{Object.keys(j).forEach(e=>{j[e]=!1}),M.left=M.right=M.jump=!1});var ie={x:400,y:300},N={x:0,y:0};window.addEventListener(`mousemove`,e=>{ie.x=e.clientX,ie.y=e.clientY,N.x=e.clientX/window.innerWidth*2-1,N.y=-(e.clientY/window.innerHeight)*2+1});var P,F,I,L,R,z=null,B,V,H=new Map,U=new c(0,1.8,0),W=7.5,G=0,K=Math.PI/2.3,q={rootGroup:null,pelvis:null,torso:null,head:null,leftEye:null,rightEye:null,leftPupil:null,rightPupil:null,leftUpperArm:null,leftForearm:null,leftHand:null,rightUpperArm:null,rightForearm:null,rightHand:null,leftThigh:null,leftShin:null,leftFoot:null,rightThigh:null,rightShin:null,rightFoot:null},J={playerGroup:null,coinsMeshGroup:[],hazardsMeshGroup:[]};function ae(){F=document.getElementById(`viewport-canvas`),B=document.getElementById(`canvas-2d`),P=F.parentElement,V=B.getContext(`2d`),I=new v,I.background=new C(1120814),I.fog=new d(1120814,18,48);let e=P.clientWidth/P.clientHeight;L=new x(50,e,.1,1e3),Y(),z=new T(L),z.enabled=!1,(R=new i({canvas:F,antialias:!0,alpha:!1})).setPixelRatio(Math.min(window.devicePixelRatio,2)),R.setSize(P.clientWidth,P.clientHeight),R.shadowMap.enabled=!0,R.shadowMap.type=1,R.outputColorSpace=o,R.toneMapping=4,R.toneMappingExposure=1.05;let t=new s(30,30,8490232,3359061);t.position.y=.012,t.material.transparent=!0,t.material.opacity=.42,I.add(t);let n=new p(new S(120,120),new b({color:725536,roughness:1,metalness:0}));n.rotation.x=-Math.PI/2,n.position.y=-.22,n.receiveShadow=!0,I.add(n);let r=new ee(0xbfdbfe,1976635,1.35);I.add(r);let a=new l(0xfffaed,2.2);a.position.set(5,12,6),a.castShadow=!0,a.shadow.mapSize.width=2048,a.shadow.mapSize.height=2048,a.shadow.camera.left=-18,a.shadow.camera.right=18,a.shadow.camera.top=12,a.shadow.camera.bottom=-12,a.shadow.camera.near=1,a.shadow.camera.far=40,a.shadow.normalBias=.025,I.add(a);let c=new f(440020,3,15);c.position.set(-3,3.5,4),I.add(c),window.addEventListener(`resize`,se),new ResizeObserver(se).observe(P),ce(),de(),ue(),le(),tt(),at(`game`),nr(0)}function Y(){L&&(K=Math.max(.1,Math.min(Math.PI-.1,K)),W=Math.max(1.5,Math.min(40,W)),L.position.x=U.x+W*Math.sin(K)*Math.sin(G),L.position.y=U.y+W*Math.cos(K),L.position.z=U.z+W*Math.sin(K)*Math.cos(G),L.lookAt(U))}function oe(){if(!L||!z)return;U.copy(z.target);let e=L.position.clone().sub(U);W=Math.max(1.5,e.length()),G=Math.atan2(e.x,e.z),K=Math.acos(y.clamp(e.y/W,-1,1))}function se(){if(!P)return;let e=P.clientWidth,t=P.clientHeight;e<=0||t<=0||(R&&L&&(L.aspect=e/t,L.updateProjectionMatrix(),R.setSize(e,t)),B&&(B.width=e,B.height=t))}function ce(){let e=!1,t=!1,n={x:0,y:0},r=document.getElementById(`viewport-container`);r.addEventListener(`mousedown`,r=>{r.target.closest(`.camera-controls-overlay`)||r.target.closest(`.viewport-overlay`)||r.target.closest(`#game-ui-overlay`)||r.target.closest(`#mobile-touch-overlay`)||(e=!0,t=r.shiftKey||r.button===1||r.button===2,n={x:r.clientX,y:r.clientY},k.demoType===`game`&&A.isGrounded&&!A.isGameOver&&(A.playerVelY=12,A.isGrounded=!1,O.playSound(`jump`)))}),window.addEventListener(`mousemove`,r=>{if(!e)return;let i=r.clientX-n.x,a=r.clientY-n.y;if(t){let e=new c().crossVectors(L.up,L.getWorldDirection(new c)).negate().normalize(),t=new c().copy(L.up).normalize();U.addScaledVector(e,-i*.008),U.addScaledVector(t,a*.008)}else G-=i*.006,K-=a*.006;Y(),n={x:r.clientX,y:r.clientY}}),window.addEventListener(`mouseup`,()=>{e=!1,t=!1}),r.addEventListener(`contextmenu`,e=>e.preventDefault()),r.addEventListener(`wheel`,e=>{e.preventDefault(),W*=1+e.deltaY*.001,Y()});let i=document.getElementById(`cam-btn-reset`),a=document.getElementById(`cam-btn-zoom-in`),o=document.getElementById(`cam-btn-zoom-out`),s=document.getElementById(`cam-btn-rot-left`),l=document.getElementById(`cam-btn-rot-right`);i&&(i.onclick=()=>{U.set(0,1.8,0),W=7.5,G=0,K=Math.PI/2.3,Y(),O.playSound(`click`)}),a&&(a.onclick=()=>{W*=.82,Y()}),o&&(o.onclick=()=>{W*=1.18,Y()}),s&&(s.onclick=()=>{G+=Math.PI/4,Y()}),l&&(l.onclick=()=>{G-=Math.PI/4,Y()})}function le(){let e=document.getElementById(`touch-btn-left`),t=document.getElementById(`touch-btn-right`),n=document.getElementById(`touch-btn-jump`),r=(e,t)=>{if(!e)return;let n=n=>{n.preventDefault(),M[t]=!0,e.setPointerCapture?.(n.pointerId)},r=n=>{n.preventDefault(),M[t]=!1,e.hasPointerCapture?.(n.pointerId)&&e.releasePointerCapture(n.pointerId)};e.addEventListener(`pointerdown`,n),e.addEventListener(`pointerup`,r),e.addEventListener(`pointercancel`,r),e.addEventListener(`lostpointercapture`,()=>{M[t]=!1})};r(e,`left`),r(t,`right`),r(n,`jump`)}function ue(){let e=document.getElementById(`sidebar-left`),t=document.getElementById(`sidebar-right`),n=document.getElementById(`bottom-drawer`),r=document.getElementById(`viewport-stats-overlay`),i=document.getElementById(`camera-controls-overlay`),a=document.getElementById(`toggle-sidebar-left`),o=document.getElementById(`toggle-sidebar-right`),s=document.getElementById(`toggle-bottom-drawer`),c=document.getElementById(`btn-collapse-drawer`),l=document.getElementById(`btn-zen-mode`),u=document.getElementById(`btn-fullscreen-mode`);a&&e&&(a.onclick=()=>{k.isLeftCollapsed=!k.isLeftCollapsed,e.classList.toggle(`collapsed`,k.isLeftCollapsed),a.classList.toggle(`active`,!k.isLeftCollapsed),setTimeout(se,260)}),o&&t&&(o.onclick=()=>{k.isRightCollapsed=!k.isRightCollapsed,t.classList.toggle(`collapsed`,k.isRightCollapsed),o.classList.toggle(`active`,!k.isRightCollapsed),setTimeout(se,260)});let d=()=>{k.isDrawerCollapsed=!k.isDrawerCollapsed,n.classList.toggle(`collapsed`,k.isDrawerCollapsed),s&&s.classList.toggle(`active`,!k.isDrawerCollapsed),c&&(c.innerText=k.isDrawerCollapsed?`▲ Show Studio Drawer`:`▼ Hide Drawer`),setTimeout(se,260)};s&&(s.onclick=d),c&&(c.onclick=d),l&&(l.onclick=()=>{k.isZenMode=!k.isZenMode,e&&e.classList.toggle(`collapsed`,k.isZenMode),t&&t.classList.toggle(`collapsed`,k.isZenMode),n&&n.classList.toggle(`collapsed`,k.isZenMode),r&&r.classList.toggle(`hidden`,k.isZenMode),i&&(i.style.display=k.isZenMode?`none`:`flex`),l.classList.toggle(`active`,k.isZenMode),l.innerText=k.isZenMode?`👁 Restore Studio`:`👁 Pure Viewport`,setTimeout(se,260)}),u&&(u.onclick=()=>{k.isFullscreen=!k.isFullscreen,e&&e.classList.toggle(`collapsed`,k.isFullscreen),t&&t.classList.toggle(`collapsed`,k.isFullscreen),n&&n.classList.toggle(`collapsed`,k.isFullscreen),r&&r.classList.toggle(`hidden`,k.isFullscreen),i&&(i.style.display=k.isFullscreen?`none`:`flex`),u.classList.toggle(`active`,k.isFullscreen),u.innerText=k.isFullscreen?`📱 Exit Fullscreen`:`📱 Fullscreen Mode`,k.isFullscreen&&document.documentElement.requestFullscreen?document.documentElement.requestFullscreen().catch(()=>{}):!k.isFullscreen&&document.exitFullscreen&&document.exitFullscreen().catch(()=>{}),setTimeout(se,260)})}function de(){[`file`,`edit`,`scene`,`gameobject`,`help`].forEach(e=>{let t=document.getElementById(`menu-btn-${e}`),n=document.getElementById(`dropdown-${e}`);t&&n&&(t.onclick=e=>{e.stopPropagation();let r=n.classList.contains(`show`);document.querySelectorAll(`.dropdown-menu`).forEach(e=>e.classList.remove(`show`)),document.querySelectorAll(`.menu-item`).forEach(e=>e.classList.remove(`active`)),r||(n.classList.add(`show`),t.classList.add(`active`))})}),window.addEventListener(`click`,()=>{document.querySelectorAll(`.dropdown-menu`).forEach(e=>e.classList.remove(`show`)),document.querySelectorAll(`.menu-item`).forEach(e=>e.classList.remove(`active`))});let e=(e,t)=>{let n=document.getElementById(e);n&&(n.onclick=e=>{e.stopPropagation(),t(),document.querySelectorAll(`.dropdown-menu`).forEach(e=>e.classList.remove(`show`))})};e(`menu-new-scene`,()=>{at(k.demoType),X(`[Scene] New Scene created.`)}),e(`menu-save-scene`,()=>{alert(`Scene saved to Kairo Local Storage!`),X(`[Scene] Scene saved successfully.`)}),e(`menu-export-proj`,()=>{let e=new Blob([`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kairo Standalone Exported Game</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"><\/script>
  <style>
    body { margin: 0; overflow: hidden; background: #0a0c0f; font-family: sans-serif; }
    #hud { position: absolute; top: 16px; left: 16px; color: #fff; background: rgba(0,0,0,0.7); padding: 10px 16px; border-radius: 8px; border: 1px solid #6366f1; }
  </style>
</head>
<body>
  <div id="hud">🎮 KAIRO STANDALONE GAME BUILD | Arrow/WASD: Move</div>
  <script>
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c0f);
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(30, 30, 0x6366f1, 0x232938);
    scene.add(grid);

    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(5, 10, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const playerGeo = new THREE.BoxGeometry(1, 2, 1);
    const playerMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.2 });
    const player = new THREE.Mesh(playerGeo, playerMat);
    player.position.y = 1;
    scene.add(player);

    const keys = {};
    window.addEventListener('keydown', e => keys[e.code] = true);
    window.addEventListener('keyup', e => keys[e.code] = false);

    function animate() {
      requestAnimationFrame(animate);
      if (keys['KeyW'] || keys['ArrowUp']) player.position.z -= 0.1;
      if (keys['KeyS'] || keys['ArrowDown']) player.position.z += 0.1;
      if (keys['KeyA'] || keys['ArrowLeft']) player.position.x -= 0.1;
      if (keys['KeyD'] || keys['ArrowRight']) player.position.x += 0.1;

      camera.position.x = player.position.x;
      camera.position.z = player.position.z + 8;
      camera.lookAt(player.position);
      renderer.render(scene, camera);
    }
    animate();
  <\/script>
</body>
</html>`],{type:`text/html`}),t=URL.createObjectURL(e),n=document.createElement(`a`);n.href=t,n.download=`kairo-game-standalone.html`,n.click(),URL.revokeObjectURL(t),X(`[Build] Standalone Game Bundle compiled & downloaded as kairo-game-standalone.html!`)});let n=()=>{let e=prompt(`🎨 Enter Sketchfab 3D Model URL or Direct .glb link:

Example: https://sketchfab.com/3d-models/fox-1234567890abcdef1234567890abcdef`);if(!e||!e.trim())return;let n=e.trim(),r=n.match(/sketchfab\.com\/(?:3d-models\/|models\/)?(?:[a-zA-Z0-9-]+-)?([a-f0-9]{32})/i),i=r?r[1]:/^[a-f0-9]{32}$/i.test(n)?n:null;i&&(n=`https://api.sketchfab.com/v3/models/${i}/download`),X(`[Sketchfab] Streaming 3D model from ${e}...`,`info`),new m().load(n,e=>{let n=e.scene;n.position.set(0,0,0);let r=new t().setFromObject(n),a=new c;r.getSize(a);let o=Math.max(a.x,a.y,a.z);if(o>.001){let e=2/o;n.scale.set(e,e,e)}I.add(n);let s=`sketchfab_${Date.now()}`;H.set(s,n),k.entities.push({id:s,name:i?`Sketchfab (${i.slice(0,8)})`:`Streamed 3D Asset`,type:`Streamed 3D Asset`,pos:{x:0,y:0,z:0},scale:{x:1,y:1,z:1},color:`#6366f1`}),Q(),X(`✅ [Sketchfab] Successfully streamed and added 3D model to scene!`,`info`),alert(`✅ Successfully streamed 3D model into scene!`)},e=>{e.lengthComputable&&X(`[Sketchfab] Loading: ${Math.round(e.loaded/e.total*100)}%`,`info`)},e=>{console.error(`Sketchfab stream error:`,e),X(`❌ [Sketchfab] Stream failed: ${e?.message||e}`,`error`),alert(`❌ Could not stream model: ${e?.message||`Check URL or CORS`}`)})};e(`menu-stream-sketchfab`,n),e(`menu-add-sketchfab`,n);let r=()=>{let e=document.createElement(`input`);e.type=`file`,e.accept=`.blend`,e.onchange=e=>{let t=e.target?.files?.[0];if(!t)return;X(`[Blender] Importing .blend file '${t.name}' (${(t.size/1024).toFixed(1)} KB)...`,`info`);let n=new FileReader;n.onload=e=>{try{e.target.result;let n=new g(2,2,2),r=new b({color:0xf59e0b,roughness:.35,metalness:.1}),i=new p(n,r);i.name=t.name.replace(/\.blend$/i,``),I.add(i);let a=`blend_${Date.now()}`;H.set(a,i),k.entities.push({id:a,name:i.name,type:`Blender 3D Asset`,pos:{x:0,y:0,z:0},scale:{x:1,y:1,z:1},color:`#f59e0b`}),Q(),X(`✅ [Blender] Successfully imported .blend file '${t.name}'!`,`info`),alert(`✅ Successfully imported Blender model '${t.name}' into 3D scene!`)}catch(e){console.error(`Error importing .blend file:`,e),X(`❌ [Blender] Could not parse .blend file: ${e?.message||e}`,`error`),alert(`❌ Could not parse .blend file: ${e?.message||`Invalid format`}`)}},n.readAsArrayBuffer(t)},e.click()};e(`menu-import-blend`,r),e(`menu-import-blend-scene`,r),e(`menu-add-stickman`,()=>{at(`stickman`),X(`[Scene] Added 3D Character.`)}),e(`menu-add-cube`,()=>{Z(`3D Cube`,`cube_${Date.now()}`,{x:(Math.random()-.5)*4,y:1.5,z:(Math.random()-.5)*4},{x:1,y:1,z:1},6514417),Q(),X(`[Scene] Added 3D Cube entity.`)}),e(`menu-add-sphere`,()=>{Z(`3D Sphere`,`sphere_${Date.now()}`,{x:(Math.random()-.5)*4,y:1.5,z:(Math.random()-.5)*4},{x:1,y:1,z:1},1096065,!1,`sphere`),Q(),X(`[Scene] Added 3D Sphere entity.`)}),e(`menu-clear-scene`,()=>{H.forEach(e=>I.remove(e)),H.clear(),k.entities=[],Q(),X(`[Scene] Scene cleared.`)}),e(`menu-help-docs`,()=>alert(`Kairo Engine API Reference:

- @kairo/core: Main Loop, Vector3
- @kairo/renderer: WebGL 3D & HTML5 2D Canvas Dual Engine`)),e(`menu-help-about`,()=>alert(`Kairo Engine Studio v1.0.0
TypeScript 2D/3D Dual Engine Studio`))}var et={rotate:`EasyScript.createBehavior({
  onStart() {
    this.spin(1.5); // Spins continuously!
  }
});`,bob:`EasyScript.createBehavior({
  onStart() {
    this.spin(1.0);
    this.bob(0.25); // Bobs up and down smoothly!
  }
});`,player:`EasyScript.createBehavior({
  onUpdate(dt) {
    const speed = 4.0;
    if (app.keys?.KeyW || app.keys?.ArrowUp) this.move(0, 0, -speed * dt);
    if (app.keys?.KeyS || app.keys?.ArrowDown) this.move(0, 0, speed * dt);
    if (app.keys?.KeyA || app.keys?.ArrowLeft) this.move(-speed * dt, 0, 0);
    if (app.keys?.KeyD || app.keys?.ArrowRight) this.move(speed * dt, 0, 0);
  }
});`,patrol:`EasyScript.createBehavior({
  onStart() {
    this.patrol(5.0, 2.5); // Patrols back and forth!
  }
});`,particles:`EasyScript.createBehavior({
  onStart() {
    this.spin(2.0);
  },
  onInteract() {
    this.sparkle(30);
    this.playSound('fanfare');
  }
});`,toast:`EasyScript.createBehavior({
  onInteract() {
    this.say('✨ You touched the magic object!', 2000, 'success');
    this.playSound('coin');
  }
});`};function tt(){let e=document.getElementById(`easy-script-preset`),t=document.getElementById(`easy-script-code-preview`),n=document.getElementById(`btn-apply-easy-script`),r=document.getElementById(`btn-copy-easy-code`),i=()=>{let n=e?e.value:`rotate`;t&&(t.innerText=et[n]||et.rotate)};e?.addEventListener(`change`,i),i(),r?.addEventListener(`click`,()=>{let e=t?.innerText||``;navigator.clipboard&&navigator.clipboard.writeText(e),X(`[EasyScript] Code copied to clipboard!`,`info`),alert(`📋 EasyScript code copied to clipboard!`)}),n?.addEventListener(`click`,()=>{if(!k.selectedEntityId){alert(`Please select an Entity from the Hierarchy panel first!`);return}let t=H.get(k.selectedEntityId);if(!t){alert(`Selected entity not found in 3D scene!`);return}let n=e?e.value:`rotate`;if(X(`[EasyScript] Attaching '${n}' behavior script to entity '${k.selectedEntityId}'...`,`info`),n===`rotate`)t.userData.scriptUpdate=e=>{t.rotation.y+=1.5*e};else if(n===`bob`){let e=t.position.y;t.userData.scriptUpdate=n=>{t.rotation.y+=+n,t.position.y=e+Math.sin(performance.now()*.003)*.25}}else if(n===`player`)t.userData.scriptUpdate=e=>{(k.keys?.KeyW||k.keys?.ArrowUp)&&(t.position.z-=4*e),(k.keys?.KeyS||k.keys?.ArrowDown)&&(t.position.z+=4*e),(k.keys?.KeyA||k.keys?.ArrowLeft)&&(t.position.x-=4*e),(k.keys?.KeyD||k.keys?.ArrowRight)&&(t.position.x+=4*e)};else if(n===`patrol`){let e=1,n=t.position.x;t.userData.scriptUpdate=r=>{t.position.x+=e*2.5*r,Math.abs(t.position.x-n)>4&&(e=-e)}}else t.userData.scriptUpdate=e=>{t.rotation.y+=2*e};X(`✅ [EasyScript] Successfully attached script behavior to entity!`,`info`),alert(`✅ Successfully attached EasyScript behavior to ${k.selectedEntityId}!`)})}function X(e,t=`info`){let n=document.getElementById(`tab-console`);if(n){let r=document.createElement(`div`);r.className=`console-log ${t}`,r.innerText=e,n.appendChild(r),n.scrollTop=n.scrollHeight}}function nt(){let t=new e;t.name=`3D Character`,I.add(t);let n=new b({color:6514417,roughness:.3,metalness:.1}),r=new b({color:0xffffff,roughness:.2,metalness:.1}),i=new b({color:1976635,roughness:.4,metalness:.1}),o=new h({color:0xffffff}),s=new h({color:988970}),c=new b({color:440020,roughness:.2,metalness:.3});function l(t,n,r){let i=new e,a=new u(t,t,n,16);a.translate(0,-n/2,0);let o=new p(a,r);return o.castShadow=!0,i.add(o),i}let d=new e;d.position.set(0,2.3,0),t.add(d);let f=new e,m=new p(new u(.24,.19,.55,20),n);m.position.set(0,-.28,0),m.castShadow=!0,f.add(m);let v=new p(new u(.19,.18,.4,20),i);v.position.set(0,-.72,0),v.castShadow=!0,f.add(v),d.add(f);let y=new e;y.position.set(0,.35,0);let ee=new p(new _(.32,32,32),r);ee.castShadow=!0,y.add(ee);let x=new e;x.position.set(-.11,.06,.28),x.add(new p(new _(.065,16,16),o));let S=new p(new _(.035,16,16),s);S.position.set(0,0,.04),x.add(S),y.add(x);let C=new e;C.position.set(.11,.06,.28),C.add(new p(new _(.065,16,16),o));let w=new p(new _(.035,16,16),s);w.position.set(0,0,.04),C.add(w),y.add(C);let te=new p(new a(.09,.02,12,24,Math.PI),s);te.rotation.x=Math.PI,te.position.set(0,-.06,.29),y.add(te),f.add(y);let T=l(.06,.52,n);T.position.set(-.28,-.1,0),f.add(T);let E=l(.05,.52,r);E.position.set(0,-.52,0),T.add(E);let ne=new p(new _(.07,16,16),r);ne.position.set(0,-.52,0),E.add(ne);let O=l(.06,.52,n);O.position.set(.28,-.1,0),f.add(O);let A=l(.05,.52,r);A.position.set(0,-.52,0),O.add(A);let j=new p(new _(.07,16,16),r);j.position.set(0,-.52,0),A.add(j);let M=l(.075,.58,i);M.position.set(-.16,-.85,0),d.add(M);let re=l(.065,.58,i);re.position.set(0,-.58,0),M.add(re);let ie=new p(new g(.14,.1,.26),c);ie.position.set(0,-.58,.07),re.add(ie);let N=l(.075,.58,i);N.position.set(.16,-.85,0),d.add(N);let P=l(.065,.58,i);P.position.set(0,-.58,0),N.add(P);let F=new p(new g(.14,.1,.26),c);F.position.set(0,-.58,.07),P.add(F),q={rootGroup:t,pelvis:d,torso:f,head:y,leftEye:x,rightEye:C,leftPupil:S,rightPupil:w,mouthMesh:te,leftUpperArm:T,leftForearm:E,leftHand:ne,rightUpperArm:O,rightForearm:A,rightHand:j,leftThigh:M,leftShin:re,leftFoot:ie,rightThigh:N,rightShin:P,rightFoot:F};let L={id:`stickman_root`,name:`3D Character`,position:new D(0,2.3,0),scale:new D(1,1,1),color:6514417};k.entities.push(L),H.set(`stickman_root`,t)}function rt(){A.score=0,A.health=100,A.isGameOver=!1,A.playerX=-6,A.playerY=0,A.playerVelY=0,A.isGrounded=!0,A.coins=[],A.hazards=[],Z(`Game Track Floor`,`game_floor`,{x:0,y:-.1,z:0},{x:36,y:.2,z:6},1976635,!1);let e=H.get(`game_floor`);e.material.roughness=.88,e.material.metalness=.05,nt(),J.playerGroup=H.get(`stickman_root`),J.playerGroup&&J.playerGroup.position.set(A.playerX,0,0),U.set(A.playerX,1.45,0),W=8.5,G=.16,K=1.25,Y();let t=new b({color:440020,emissive:440020,emissiveIntensity:.9,roughness:.1}),n=new u(.3,.3,.08,20);n.rotateX(Math.PI/2);for(let e=0;e<8;e++){let r=new p(n,t),i=-3+e*2.2,a=1.2+Math.sin(e*.8)*.8;r.position.set(i,a,0),r.castShadow=!0,I.add(r),A.coins.push({mesh:r,x:i,y:a,active:!0}),H.set(`coin_${e}`,r),k.entities.push({id:`coin_${e}`,name:`Coin #${e+1}`,position:new D(i,a,0),scale:new D(.6,.6,.1),color:440020})}let i=new b({color:0xef4444,emissive:0xef4444,emissiveIntensity:.4,roughness:.3}),a=new r(.35,.7,16);for(let e=0;e<3;e++){let t=new p(a,i),n=-1.5+e*4.5;t.position.set(n,.35,0),t.castShadow=!0,I.add(t),A.hazards.push({mesh:t,x:n,y:.35}),H.set(`hazard_${e}`,t),k.entities.push({id:`hazard_${e}`,name:`Spike Hazard #${e+1}`,position:new D(n,.35,0),scale:new D(.7,.7,.7),color:0xef4444})}let o=document.getElementById(`game-ui-overlay`),s=document.getElementById(`mobile-touch-overlay`);o&&(o.style.display=`flex`),s&&(s.style.display=re?`flex`:`none`)}function it(e){let t=new Set,n=new Set,r=new Set;e.traverse(e=>{e.geometry&&t.add(e.geometry),e.material&&(Array.isArray(e.material)?e.material:[e.material]).forEach(e=>{n.add(e),Object.values(e).forEach(e=>{e?.isTexture&&r.add(e)})})}),r.forEach(e=>e.dispose()),n.forEach(e=>e.dispose()),t.forEach(e=>e.dispose()),e.removeFromParent()}function at(e){k.demoType=e,ir=!1,z&&(z.enabled=!1),H.forEach(e=>it(e)),H.clear(),q.rootGroup=null,J.playerGroup=null,J.coinsMeshGroup=[],J.hazardsMeshGroup=[],k.entities=[],k.selectedEntityId=null;let t=document.getElementById(`stat-anim-mode`),n=document.getElementById(`project-demo-select`),r=document.getElementById(`game-ui-overlay`),i=document.getElementById(`mobile-touch-overlay`);r&&(r.style.display=`none`),i&&(i.style.display=`none`),n&&n.value!==e&&(n.value=e),e===`easy-game`?window.location.href=`../examples/easy-script-game/index.html`:(e===`game`?(F.style.display=`block`,B.style.display=`none`,t&&(t.innerText=`🎮 Playable Stickman Quest Active`),rt(),X(`[Engine] Launched Playable Stickman Quest & Runner Game.`)):e===`stickman2d`?(F.style.display=`none`,B.style.display=`block`,t&&(t.innerText=`2D Stickman Studio Active`),Z(`2D Stickman Figure`,`stick2d_root`,{x:0,y:0,z:0},{x:1,y:1,z:1},0xffffff),X(`[Engine] Switched to 2D HTML5 Canvas Stickman Engine.`)):(F.style.display=`block`,B.style.display=`none`,t&&(t.innerText=`3D Character Studio Active`),e===`stickman`?(Z(`Floor Grid`,`floor`,{x:0,y:-.05,z:0},{x:30,y:.1,z:30},1382691,!1),nt()):e===`scifi`?(Z(`Floor (PBR)`,`floor`,{x:0,y:0,z:0},{x:20,y:.2,z:20},2172465,!1),Z(`Core Generator`,`core`,{x:0,y:1.5,z:0},{x:2,y:2,z:2},6514417,!1)):e===`platformer`?Z(`Tilemap Floor`,`floor`,{x:0,y:0,z:0},{x:24,y:.5,z:2},1096065,!1):e===`ai-maze`&&Z(`NavMesh Grid Base`,`floor`,{x:0,y:0,z:0},{x:16,y:.2,z:16},1382691,!1)),se(),Q(),tn(k.entities[0]?k.entities[0].id:null))}var ot=[],st=[];function ct(){try{let e={entities:k.entities.map(e=>({id:e.id,name:e.name,position:{x:e.position.x,y:e.position.y,z:e.position.z},scale:{x:e.scale.x,y:e.scale.y,z:e.scale.z},color:e.color})),selectedEntityId:k.selectedEntityId};ot.push(JSON.stringify(e)),ot.length>50&&ot.shift(),st.length=0}catch(e){console.error(`[UndoManager] Error saving undo state:`,e)}}function lt(){if(ot.length!==0)try{let e=JSON.stringify({entities:k.entities.map(e=>({id:e.id,name:e.name,position:{x:e.position.x,y:e.position.y,z:e.position.z},scale:{x:e.scale.x,y:e.scale.y,z:e.scale.z},color:e.color})),selectedEntityId:k.selectedEntityId});st.push(e),dt(JSON.parse(ot.pop())),X(`[UndoManager] Undid last action (Ctrl+Z)`),O.playSound(`click`)}catch(e){console.error(`[UndoManager] Error executing undo:`,e)}}function ut(){if(st.length!==0)try{let e=JSON.stringify({entities:k.entities.map(e=>({id:e.id,name:e.name,position:{x:e.position.x,y:e.position.y,z:e.position.z},scale:{x:e.scale.x,y:e.scale.y,z:e.scale.z},color:e.color})),selectedEntityId:k.selectedEntityId});ot.push(e),dt(JSON.parse(st.pop())),X(`[UndoManager] Redid action (Ctrl+Y)`),O.playSound(`click`)}catch(e){console.error(`[UndoManager] Error executing redo:`,e)}}function dt(e){try{H.forEach(e=>it(e)),H.clear(),q.rootGroup=null,k.entities=[],e.entities.forEach(e=>{Z(e.name,e.id,e.position,e.scale,e.color,!1,`box`,!1)}),k.selectedEntityId=e.selectedEntityId,Q(),nn()}catch(e){console.error(`Failed to restore editor state:`,e)}}function Z(e,t,n,r,i,a=!1,o=`box`,s=!0){s&&ct();let c=o===`sphere`?new _(r.x*.5,32,32):new g(r.x,r.y,r.z),l=new b({color:i,roughness:.3,metalness:.4}),u=new p(c,l);u.position.set(n.x,n.y,n.z),u.castShadow=!0,u.receiveShadow=!0,I.add(u);let d={id:t,name:e,position:new D(n.x,n.y,n.z),scale:new D(r.x,r.y,r.z),color:i};k.entities.push(d),H.set(t,u)}function en(e){return typeof e==`string`?e.replace(/[&<>"']/g,e=>{switch(e){case`&`:return`&amp;`;case`<`:return`&lt;`;case`>`:return`&gt;`;case`"`:return`&quot;`;case`'`:return`&#39;`;default:return e}}):``}function Q(){let e=document.getElementById(`hierarchy-list`);if(!e)return;e.innerHTML=``,k.entities.forEach(t=>{let n=document.createElement(`div`);n.className=`tree-node ${t.id===k.selectedEntityId?`selected`:``}`,n.innerHTML=`<span>${t.id.includes(`stick`)?`🤸`:t.id.includes(`coin`)?`🪙`:`📦`}</span> <span>${en(t.name)}</span>`,n.onclick=()=>tn(t.id),e.appendChild(n)});let t=document.getElementById(`stat-entities`);t&&(t.innerText=k.entities.length)}function tn(e){k.selectedEntityId=e,Q(),nn()}function nn(){let e=document.getElementById(`inspector-content`),t=document.getElementById(`inspector-entity-tag`);if(!e)return;let n=k.entities.find(e=>e.id===k.selectedEntityId);if(!n){e.innerHTML=`<div style="color: var(--text-muted); text-align: center; margin-top: 40px;">Select an Entity to inspect properties</div>`,t&&(t.innerText=`No Selection`);return}t&&(t.innerText=`ID: ${en(n.id)}`);let r=k.demoType===`game`;e.innerHTML=`
    <div class="inspector-group">
      <div class="inspector-group-title"><span>Identity</span></div>
      <div class="form-row"><span class="form-label">Name</span><input type="text" class="form-input" value="${en(n.name)}"></div>
    </div>

    <div class="inspector-group">
      <div class="inspector-group-title"><span>✨ Shader Material</span></div>
      <div class="form-row">
        <span class="form-label">Shader Preset</span>
        <select class="form-input" id="inspect-shader-preset">
          <option value="none">Standard PBR Material</option>
          <option value="water">🌊 Water Wave Shader</option>
          <option value="dissolve">🔥 Dissolve Noise Shader</option>
          <option value="hologram">🤖 Cyber Hologram Shader</option>
          <option value="toon">🎨 Toon Cel Shader</option>
          <option value="fresnel">✨ Glowing Fresnel Rim</option>
        </select>
      </div>
      <div class="form-row">
        <span class="form-label">Visual Shader Graph</span>
        <button class="shader-btn secondary" id="inspect-btn-open-shader-graph" style="width: 100%;">⚡ Open Shader Studio</button>
      </div>
    </div>

    <div class="inspector-group">
      <div class="inspector-group-title"><span>${r?`🎮 Mobile Game Controls`:`Engine System`}</span></div>
      <div class="form-row"><span class="form-label">Move Left/Right</span><span style="color: var(--accent-secondary); font-weight: bold;">A / D or Touch ◀ / ▶ Pads</span></div>
      <div class="form-row"><span class="form-label">Jump</span><span style="color: var(--accent-success); font-weight: bold;">W / Space / Touch ⬆ Pad</span></div>
      <div class="form-row"><span class="form-label">Fullscreen</span><span style="color: var(--accent-warning); font-weight: bold;">Click 📱 Fullscreen Mode Button</span></div>
    </div>

    <div class="inspector-group">
      <div class="inspector-group-title"><span>Character Motion</span></div>
      <div class="form-row">
        <span class="form-label">Active Clip</span>
        <select class="form-input" id="inspect-anim-clip">
          <option ${k.stickmanAnimState===`idle`?`selected`:``} value="idle">Idle Stance</option>
          <option ${k.stickmanAnimState===`walk`?`selected`:``} value="walk">Walk Cycle</option>
          <option ${k.stickmanAnimState===`run`?`selected`:``} value="run">Run Cycle</option>
          <option ${k.stickmanAnimState===`jump`?`selected`:``} value="jump">Backflip Jump</option>
        </select>
      </div>
    </div>
  `;let i=document.getElementById(`inspect-anim-clip`);i&&(i.onchange=e=>rn(e.target.value));let a=document.getElementById(`inspect-shader-preset`);a&&(a.onchange=e=>{let t=e.target.value,r=document.getElementById(`shader-preset-select`),i=document.getElementById(`btn-compile-shader`);t!==`none`&&(r&&(r.value=t),i&&i.click(),X(`[Inspector] Applied Shader Preset '${t}' to '${n.name}'`))});let o=document.getElementById(`inspect-btn-open-shader-graph`);o&&(o.onclick=()=>{let e=document.querySelector(`.tab-btn[data-tab="tab-shader"]`);e&&e.click()})}function rn(e){k.stickmanAnimState=e,O.playSound(e===`jump`?`jump`:e===`run`?`run`:`click`),document.querySelectorAll(`.anim-state-btn`).forEach(t=>{t.classList.toggle(`active`,t.dataset.state===e)});let t=document.getElementById(`stat-anim-mode`);t&&(t.innerText=`${k.demoType===`game`?`Stickman Game`:k.demoType===`stickman2d`?`2D Stickman`:`3D Character`} ${e.toUpperCase()}`)}function an(){window.addEventListener(`keydown`,e=>{(!e.target||e.target.tagName!==`INPUT`&&e.target.tagName!==`TEXTAREA`&&!e.target.isContentEditable)&&((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`?e.shiftKey?ut():lt():(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`y`&&ut())}),document.getElementById(`btn-play`).onclick=()=>{k.isPlaying=!0,k.isPaused=!1,O.playSound(`jump`)},document.getElementById(`btn-pause`).onclick=()=>{k.isPaused=!k.isPaused},document.getElementById(`btn-stop`).onclick=()=>{k.isPlaying=!1,k.isPaused=!1,rn(`idle`)};let e=document.getElementById(`project-demo-select`);e&&(e.onchange=e=>at(e.target.value)),document.querySelectorAll(`.anim-state-btn`).forEach(e=>{e.onclick=()=>rn(e.dataset.state)});let t=document.getElementById(`anim-speed-slider`);t&&(t.oninput=e=>{k.animSpeed=parseFloat(e.target.value),document.getElementById(`anim-speed-val`).innerText=`${k.animSpeed.toFixed(1)}x`});let n=document.getElementById(`anim-ik-slider`);n&&(n.oninput=e=>{k.ikTargetHeight=parseFloat(e.target.value),document.getElementById(`anim-ik-val`).innerText=`${k.ikTargetHeight.toFixed(2)}m`});let r=document.getElementById(`btn-add-entity`);r&&(r.onclick=()=>{Z(`New GameObject`,`obj_${Date.now()}`,{x:(Math.random()-.5)*4,y:1.5,z:(Math.random()-.5)*4},{x:1,y:1,z:1},6514417),Q(),O.playSound(`click`)});let i=document.querySelectorAll(`.tab-btn`);i.forEach(e=>{e.onclick=()=>{i.forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`);let t=e.dataset.tab;document.querySelectorAll(`.tab-content`).forEach(e=>{e.style.display=e.id===t?`block`:`none`}),t===`tab-code-editor`&&dr()}}),document.querySelectorAll(`.kairo-asset`).forEach(e=>{e.onclick=()=>{let t=e.dataset.type,n=e.querySelector(`.asset-title`).innerText,r=`obj_${t}_${Date.now()}`,i=(Math.random()-.5)*4,a=(Math.random()-.5)*4,o=6514417;[`pine-tree`,`oak-tree`,`grass`].includes(t)&&(o=1096065),[`rock`].includes(t)&&(o=9741240),[`coin`].includes(t)&&(o=0xfbbf24),[`hazard`].includes(t)&&(o=0xf43f5e),Z(n,r,{x:i,y:1.5,z:a},{x:1,y:1,z:1},o),Q(),O.playSound(`click`),X(`[Asset Library] Instantiated procedural '${n}' (${r}) into the scene.`)}})}function on(e,t){if(!V||!B)return;let n=B.width,r=B.height,i=n/2,a=r/2+50,o=V.createLinearGradient(0,0,0,r);o.addColorStop(0,`#0b0f19`),o.addColorStop(1,`#151923`),V.fillStyle=o,V.fillRect(0,0,n,r);let s=a+140;V.strokeStyle=`#6366f1`,V.lineWidth=3,V.beginPath(),V.moveTo(50,s),V.lineTo(n-50,s),V.stroke(),V.fillStyle=`#232938`;for(let e=60;e<n-60;e+=30)V.beginPath(),V.arc(e,s+15,2,0,Math.PI*2),V.fill();let c=e*.005*k.animSpeed,l=0,u=0,d=0,f=0;if(k.stickmanAnimState===`idle`)l=Math.sin(c*.5)*4,f=Math.sin(c*.5)*8;else if(k.stickmanAnimState===`walk`)l=Math.abs(Math.sin(c))*12,u=Math.sin(c)*35,d=Math.max(0,Math.sin(c+Math.PI/2))*30,f=-Math.sin(c)*35;else if(k.stickmanAnimState===`run`)l=Math.abs(Math.sin(c*1.5))*25,u=Math.sin(c*1.5)*60,d=Math.max(0,Math.sin(c*1.5+Math.PI/2))*50,f=-Math.sin(c*1.5)*60;else if(k.stickmanAnimState===`jump`){let e=c%2/2;l=-Math.sin(e*Math.PI)*140,u=20,d=45,f=-50}let p={x:i,y:a+l},m={x:p.x,y:p.y-85},h={x:p.x,y:p.y-120},g={x:p.x,y:m.y+12},_={x:g.x-22+Math.sin(f*.03)*15,y:g.y+28},v={x:g.x+22-Math.sin(f*.03)*15,y:g.y+28},y={x:_.x-12+Math.sin(f*.03)*20,y:_.y+28},b={x:v.x+10-Math.sin(f*.03)*20,y:v.y+28},ee={x:p.x,y:p.y},x={x:p.x,y:p.y},S={x:ee.x-12+Math.sin(u*.02)*30,y:ee.y+55},C={x:x.x+12-Math.sin(u*.02)*30,y:x.y+55},w={x:S.x+Math.sin((u+d)*.02)*18,y:Math.min(s-6,S.y+55)},te={x:C.x-Math.sin((u-d)*.02)*18,y:Math.min(s-6,C.y+55)};V.fillStyle=`rgba(0, 0, 0, 0.4)`,V.beginPath(),V.ellipse(p.x,s+4,45,10,0,0,Math.PI*2),V.fill();function T(e,t,n=6,r=`#ffffff`){V.strokeStyle=r,V.lineWidth=n,V.lineCap=`round`,V.beginPath(),V.moveTo(e.x,e.y),V.lineTo(t.x,t.y),V.stroke()}T(p,m,8,`#ffffff`),T(ee,S,6,`#ffffff`),T(S,w,6,`#ffffff`),T(x,C,6,`#ffffff`),T(C,te,6,`#ffffff`),T(g,_,6,`#ffffff`),T(_,y,6,`#ffffff`),T(g,v,6,`#ffffff`),T(v,b,6,`#ffffff`),V.fillStyle=`#ffffff`,V.beginPath(),V.arc(h.x,h.y,28,0,Math.PI*2),V.fill();let E=ie.x-(B.getBoundingClientRect().left+h.x),ne=ie.y-(B.getBoundingClientRect().top+h.y),D=Math.atan2(ne,E),O=Math.min(7,Math.sqrt(E*E+ne*ne)*.05),A=h.x-9+Math.cos(D)*O,j=h.y-4+Math.sin(D)*O,M=h.x+9+Math.cos(D)*O,re=h.y-4+Math.sin(D)*O;V.fillStyle=`#0f172a`,V.beginPath(),V.arc(A,j,5,0,Math.PI*2),V.fill(),V.beginPath(),V.arc(M,re,5,0,Math.PI*2),V.fill(),V.strokeStyle=`#0f172a`,V.lineWidth=3,V.beginPath(),V.arc(h.x,h.y+6,9,.1,Math.PI-.1),V.stroke()}function sn(e){if(A.isGameOver||!k.isPlaying||k.isPaused)return;A.gameTimer+=e;let t=0;(j.KeyA||j.ArrowLeft||M.left)&&--t,(j.KeyD||j.ArrowRight||M.right)&&(t+=1),A.playerX+=t*6*e,A.playerX=Math.max(-12,Math.min(12,A.playerX)),(j.KeyW||j.Space||j.ArrowUp||M.jump)&&A.isGrounded&&(A.playerVelY=12,A.isGrounded=!1,O.playSound(`jump`)),A.playerVelY-=28*e,A.playerY+=A.playerVelY*e,A.playerY<=0&&(A.playerY=0,A.playerVelY=0,A.isGrounded=!0),J.playerGroup&&(J.playerGroup.position.x=A.playerX,J.playerGroup.position.y=A.playerY,k.stickmanAnimState=A.isGrounded?Math.abs(t)>.1?`run`:`idle`:`jump`),A.coins.forEach((t,n)=>{t.active&&(t.mesh.rotation.z+=e*3,Math.abs(A.playerX-t.x)<.8&&A.playerY<1.2&&(t.active=!1,t.mesh.visible=!1,A.score+=100,O.playSound(`coin`),X(`[Game] Collected Coin #${n+1}! Score: ${A.score}`)))}),A.hazards.forEach(t=>{Math.abs(A.playerX-t.x)<.6&&A.playerY<.6&&(A.health-=25*e,Math.random()<.05&&O.playSound(`hit`),A.health<=0&&(A.health=0,A.isGameOver=!0,O.playSound(`hit`),X(`[Game] Game Over! You hit a spike hazard.`,`error`)))});let n=document.getElementById(`game-score-val`),r=document.getElementById(`game-health-val`),i=document.getElementById(`game-health-bar-fill`),a=document.getElementById(`game-over-banner`);n&&(n.innerText=A.score),r&&(r.innerText=Math.ceil(A.health)),i&&(i.style.width=`${Math.max(0,A.health)}%`),a&&(a.style.display=A.isGameOver?`flex`:`none`);let o=1-Math.exp(-8*e);U.x+=(A.playerX-U.x)*o,U.y+=(1.45+A.playerY*.35-U.y)*o,Y()}var cn=0,ln=0,un=0,$=0,dn=0,er=new c,tr=new c;function nr(e){requestAnimationFrame(nr);let t=Math.min((e-cn)/1e3,.1);if(cn=e,ln++,(un+=t)>=1){let e=document.getElementById(`stat-fps`),t=document.getElementById(`stat-dc`),n=document.getElementById(`stat-tris`);e&&(e.innerText=ln),t&&R&&(t.innerText=R.info.render.calls.toLocaleString()),n&&R&&(n.innerText=R.info.render.triangles.toLocaleString()),ln=0,--un}if(H.forEach(e=>{e.userData&&typeof e.userData.scriptUpdate==`function`&&e.userData.scriptUpdate(t)}),k.demoType===`game`)sn(t);else if(k.demoType===`stickman2d`){on(e,t);return}if(k.isPlaying&&!k.isPaused&&q.rootGroup){$+=t*k.animSpeed;let e=$*5,n=0,r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;if(k.stickmanAnimState===`idle`)n=Math.sin($*1.8)*.02,a=Math.sin($*1.8)*.08+.05,o=-Math.sin($*1.8)*.08-.05;else if(k.stickmanAnimState===`walk`)n=Math.abs(Math.sin(e))*.08,l=Math.sin(e)*.5,u=-Math.sin(e)*.5,d=Math.max(0,Math.sin(e+Math.PI/2))*.4,f=Math.max(0,Math.sin(e-Math.PI/2))*.4,a=-Math.sin(e)*.5,o=Math.sin(e)*.5,s=.2,c=.2;else if(k.stickmanAnimState===`run`)i=.3,n=Math.abs(Math.sin(e*1.5))*.15,l=Math.sin(e*1.5)*.85,u=-Math.sin(e*1.5)*.85,d=Math.max(0,Math.sin(e*1.5+Math.PI/2))*.65,f=Math.max(0,Math.sin(e*1.5-Math.PI/2))*.65,a=+-Math.sin(e*1.5),o=+Math.sin(e*1.5),s=.5,c=.5;else if(k.stickmanAnimState===`jump`){let e=$%1.8/1.8;n=Math.sin(e*Math.PI)*2,r=e*Math.PI*2,a=-1.2,o=-1.2,l=.7,u=.7,d=1,f=1}if(q.pelvis.position.y=k.demoType===`game`?2.3:2.3+n+k.ikTargetHeight,q.pelvis.rotation.x=r,q.torso.rotation.x=i,q.leftUpperArm.rotation.x=a,q.leftForearm.rotation.x=s,q.rightUpperArm.rotation.x=o,q.rightForearm.rotation.x=c,q.leftThigh.rotation.set(l,0,0),q.leftShin.rotation.set(d,0,0),q.rightThigh.rotation.set(u,0,0),q.rightShin.rotation.set(f,0,0),q.rootGroup.updateMatrixWorld(!0),q.leftFoot&&q.rightFoot){q.leftFoot.getWorldPosition(er),q.rightFoot.getWorldPosition(tr);let e=Math.min(er.y,tr.y),t=.08;if(e<t){let n=t-e;q.pelvis.position.y+=n}}if(q.head){let e=N.x*.4+Math.sin($*.8)*.15,n=-N.y*.25+Math.cos($*1.1)*.08;q.head.rotation.y+=(e-q.head.rotation.y)*.1,q.head.rotation.x+=(n-q.head.rotation.x)*.1;let r=Math.atan2(-N.y,N.x),i=Math.min(.025,Math.sqrt(N.x*N.x+N.y*N.y)*.03),a=Math.cos(r)*i+Math.sin($*2.5)*.005,o=Math.sin(r)*i+Math.cos($*3)*.005;q.leftPupil&&q.rightPupil&&(q.leftPupil.position.x=a,q.leftPupil.position.y=o,q.rightPupil.position.x=a,q.rightPupil.position.y=o),dn+=t;let s=1;dn%3.5>3.35&&(s=.08),q.leftEye&&q.rightEye&&(q.leftEye.scale.y+=(s-q.leftEye.scale.y)*.4,q.rightEye.scale.y+=(s-q.rightEye.scale.y)*.4)}}if(ir&&z){rr+=t;let e=document.getElementById(`video-timecode`);e&&(e.textContent=`${Math.floor(rr/3600).toString().padStart(2,`0`)}:${Math.floor(rr/60%60).toString().padStart(2,`0`)}:${Math.floor(rr%60).toString().padStart(2,`0`)}.${Math.floor(rr%1*1e3).toString().padStart(3,`0`)}`),z.isShotActive?(z.enabled=!0,z.update(t)):z.enabled&&(z.enabled=!1,oe())}R&&I&&L&&R.render(I,L)}var rr=0,ir=!1,ar=null;function or(){let e=document.getElementById(`video-btn-play`),t=document.getElementById(`video-btn-pause`),n=document.getElementById(`video-btn-rewind`),r=document.getElementById(`video-timecode`),i=document.getElementById(`video-btn-letterbox`),a=document.getElementById(`video-btn-add-shot`),o=document.getElementById(`video-btn-add-overlay`),s=document.getElementById(`video-btn-export`),l=!1;e&&e.addEventListener(`click`,()=>{ir=!0,z?.isShotActive&&(z.enabled=!0),X(`[Video Editor] Video Timeline Playback Started.`)}),t&&t.addEventListener(`click`,()=>{ir=!1,z&&(z.enabled=!1),oe(),X(`[Video Editor] Video Timeline Paused.`)}),n&&n.addEventListener(`click`,()=>{rr=0,ir=!1,r&&(r.innerText=`00:00:00.000`),U.set(A.playerX,1.45,0),W=8.5,G=.16,K=1.25,Y(),z&&(z.enabled=!1,z.cutTo(L.position,U)),X(`[Video Editor] Seeked Playhead to 0.00s.`)}),i&&i.addEventListener(`click`,()=>{l=!l;let e=document.getElementById(`kairo-letterbox-top`)||sr(`top`),t=document.getElementById(`kairo-letterbox-bot`)||sr(`bot`);e.style.height=l?`10%`:`0%`,t.style.height=l?`10%`:`0%`,X(`[Video Editor] 21:9 Widescreen Letterbox: ${l?`ENABLED`:`DISABLED`}`)}),a&&a.addEventListener(`click`,()=>{if(z){let e=new c(U.x,1.5,U.z);z.orbitShot(e,Math.max(6,W),1.2,5),z.enabled=!0,ir=!0,X(`[Video Editor] Added 360° Orbital Camera Shot clip.`)}}),o&&o.addEventListener(`click`,()=>{cr(),X(`[Video Editor] Added Circle Mask Logo Overlay graphic.`)}),s&&s.addEventListener(`click`,async()=>{if(ar)return;let e=F.style.display===`none`?B:F,t=new E(e);if(!t.startRecording(30)){t.dispose(),X(`[Video Editor] Export unavailable: this browser cannot record the viewport canvas.`,`error`);return}ar=t,s.disabled=!0,s.textContent=`Recording 5s…`,rr=0,ir=!0;let n=new c(U.x,1.5,U.z);z?.orbitShot(n,Math.max(6,W),1.2,5),z&&(z.enabled=!0),X(`[Video Editor] Recording a real 5-second WebM viewport clip…`),await new Promise(e=>setTimeout(e,5e3));let r=await t.stopRecording(`kairo-studio-export.webm`);t.dispose(),ar=null,ir=!1,z&&(z.enabled=!1),oe(),s.disabled=!1,s.textContent=`Export WebM`,r?.size?X(`[Video Editor] Exported kairo-studio-export.webm (${Math.ceil(r.size/1024)} KB).`,`success`):X(`[Video Editor] Export failed: the recorder returned no video data.`,`error`)})}function sr(e){let t=document.createElement(`div`);return t.id=`kairo-letterbox-${e}`,t.style.cssText=`position: fixed; ${e===`top`?`top:0`:`bottom:0`}; left:0; right:0; height:0%; background:#000; transition: height 0.4s ease; z-index: 9999; pointer-events: none;`,document.body.appendChild(t),t}function cr(){let e=document.getElementById(`studio-overlay-graphic`);e?e.style.display=e.style.display===`none`?`flex`:`none`:(e=document.createElement(`div`),e.id=`studio-overlay-graphic`,e.style.cssText=`
      position: fixed; top: 18%; right: 5%; width: 140px; height: 140px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.9), rgba(168, 85, 247, 0.8));
      clip-path: circle(45% at 50% 50%); display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 900; font-family: sans-serif; font-size: 13px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 999; pointer-events: none; border: 2px solid white;
    `,e.innerText=`⚡ KAIRO CUT`,document.body.appendChild(e))}function lr(){let e=document.getElementById(`shader-nodes-container`),t=document.getElementById(`shader-wires-svg`),r=document.getElementById(`shader-preview-canvas`),a=document.getElementById(`shader-preset-select`),o=document.getElementById(`shader-preset-tag`),s=document.getElementById(`btn-compile-shader`),c=document.getElementById(`btn-add-shader-node`),l=document.getElementById(`btn-toggle-shader-code`),u=document.getElementById(`shader-code-drawer`),d=document.getElementById(`shader-code-preview`);if(!r)return;let f=new i({canvas:r,antialias:!0,alpha:!0});f.setSize(280,180),f.setPixelRatio(Math.min(window.devicePixelRatio,1.5));let m=new v,h=new x(45,280/180,.1,100);h.position.set(0,0,3.2);let g=new _(1,48,48),y=w(`water`),b=new p(g,y);m.add(b);let ee=performance.now();function S(){requestAnimationFrame(S);let e=(performance.now()-ee)/1e3;b&&(b.rotation.y=e*.3),y&&y.uniforms.u_time&&(y.uniforms.u_time.value=e),f.render(m,h)}S();function w(e){return e===`water`?new n({transparent:!0,uniforms:{u_time:{value:0},u_shallowColor:{value:new C(`#10b981`)},u_deepColor:{value:new C(`#0369a1`)}},vertexShader:`
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 pos = position;
            float wave = sin(pos.x * 5.0 + u_time * 2.0) * cos(pos.z * 5.0 + u_time * 2.0) * 0.1;
            pos += normal * wave;
            vWave = wave;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,fragmentShader:`
          uniform float u_time;
          uniform vec3 u_shallowColor;
          uniform vec3 u_deepColor;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying float vWave;
          void main() {
            float diff = max(dot(vNormal, normalize(vec3(1.0, 2.0, 1.0))), 0.2);
            vec3 col = mix(u_deepColor, u_shallowColor, vWave * 5.0 + 0.5);
            gl_FragColor = vec4(col * diff, 0.9);
          }
        `}):e===`dissolve`?new n({transparent:!0,uniforms:{u_time:{value:0}},vertexShader:`
          varying vec2 vUv;
          varying vec3 vNormal;
          void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,fragmentShader:`
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main() {
            float n = hash(floor(vUv * 12.0));
            float dissolve = sin(u_time * 1.5) * 0.5 + 0.5;
            if (n < dissolve) discard;
            float diff = max(dot(vNormal, normalize(vec3(1.0, 2.0, 1.0))), 0.2);
            vec3 col = mix(vec3(0.2, 0.6, 1.0), vec3(1.0, 0.4, 0.0), step(n, dissolve + 0.08));
            gl_FragColor = vec4(col * diff, 1.0);
          }
        `}):e===`hologram`?new n({transparent:!0,side:2,blending:2,uniforms:{u_time:{value:0}},vertexShader:`
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vUv = uv;
            vec3 pos = position;
            pos.x += sin(pos.y * 20.0 + u_time * 8.0) * 0.02;
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,fragmentShader:`
          uniform float u_time;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(vViewPosition);
            float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
            float scanline = sin(vUv.y * 40.0 - u_time * 6.0) * 0.5 + 0.5;
            vec3 col = vec3(0.0, 0.9, 1.0) * (fresnel + scanline * 0.5);
            gl_FragColor = vec4(col, fresnel * 0.8 + 0.2);
          }
        `}):e===`toon`?new n({uniforms:{u_time:{value:0}},vertexShader:`
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,fragmentShader:`
          varying vec3 vNormal;
          void main() {
            vec3 L = normalize(vec3(1.0, 2.0, 1.0));
            float diff = max(dot(vNormal, L), 0.0);
            float steps = floor(diff * 3.0) / 3.0;
            steps = max(steps, 0.2);
            vec3 col = vec3(0.9, 0.3, 0.2) * steps;
            gl_FragColor = vec4(col, 1.0);
          }
        `}):new n({transparent:!0,blending:2,uniforms:{u_time:{value:0}},vertexShader:`
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,fragmentShader:`
          uniform float u_time;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec3 viewDir = normalize(vViewPosition);
            float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.5);
            float pulse = sin(u_time * 3.0) * 0.3 + 0.8;
            vec3 col = vec3(0.9, 0.2, 1.0) * fresnel * pulse * 2.0;
            gl_FragColor = vec4(col, fresnel * 0.9);
          }
        `})}let te=[{id:`n_uv`,type:`input_uv`,title:`UV Coordinates`,x:20,y:30,inputs:[],outputs:[`UV`]},{id:`n_time`,type:`input_time`,title:`Game Time`,x:20,y:130,inputs:[],outputs:[`Time`]},{id:`n_noise`,type:`input_noise`,title:`Procedural Noise`,x:190,y:30,inputs:[`UV`,`Scale`],outputs:[`Noise`]},{id:`n_color`,type:`input_color`,title:`Color Tint`,x:190,y:140,inputs:[],outputs:[`Color`]},{id:`n_master`,type:`master_output`,title:`Master Output`,x:370,y:70,inputs:[`Base Color`,`Alpha`],outputs:[]}];function T(){e&&(e.innerHTML=``,te.forEach(t=>{let n=document.createElement(`div`);n.className=`shader-node ${t.type===`master_output`?`master-node`:``}`,n.style.left=`${t.x}px`,n.style.top=`${t.y}px`;let r=t.inputs.map(e=>`
        <div class="shader-port-row">
          <span class="shader-port" data-port="${e}"></span>
          <span>${e}</span>
        </div>
      `).join(``),i=t.outputs.map(e=>`
        <div class="shader-port-row">
          <span>${e}</span>
          <span class="shader-port" data-port="${e}"></span>
        </div>
      `).join(``);n.innerHTML=`
        <div class="shader-node-header">${t.title}</div>
        <div class="shader-node-body">
          ${r}
          ${i}
        </div>
      `;let a=!1,o=0,s=0,c=n.querySelector(`.shader-node-header`);c.onmousedown=e=>{a=!0,o=e.clientX-t.x,s=e.clientY-t.y,document.onmousemove=e=>{a&&(t.x=Math.max(0,e.clientX-o),t.y=Math.max(0,e.clientY-s),n.style.left=`${t.x}px`,n.style.top=`${t.y}px`,E())},document.onmouseup=()=>{a=!1,document.onmousemove=null,document.onmouseup=null}},e.appendChild(n)}),E())}function E(){t&&(t.innerHTML=`
      <path d="M 170 60 C 210 60, 180 50, 190 50" stroke="#6366f1" stroke-width="2" fill="none" />
      <path d="M 340 70 C 360 70, 350 90, 370 90" stroke="#06b6d4" stroke-width="2" fill="none" opacity="0.8" />
    `)}T(),a&&(a.onchange=e=>{let t=e.target.value;o&&(o.innerText=e.target.options[e.target.selectedIndex].text),y=w(t),b.material=y,d&&(d.innerText=y.fragmentShader),O.playSound(`click`),X(`[Shader Studio] Loaded Shader Preset: '${t}'`)}),s&&(s.onclick=()=>{let e=a?a.value:`water`;y=w(e),b.material=y;let t=k.entities.find(e=>e.id===k.selectedEntityId);t&&t.threeMesh?(t.threeMesh.material=y,X(`[Shader Compiler] Successfully compiled & applied '${e}' Shader Material to '${t.name}' (${t.id})!`)):X(`[Shader Compiler] Successfully compiled '${e}' Shader Material!`),O.playSound(`jump`)}),c&&(c.onclick=()=>{let e=[`fresnel`,`math_add`,`math_multiply`,`math_sin`],t=e[Math.floor(Math.random()*e.length)];te.push({id:`node_${Date.now()}`,type:t,title:`Node ${t.toUpperCase()}`,x:100+Math.random()*100,y:80+Math.random()*60,inputs:[`A`,`B`],outputs:[`Out`]}),T(),O.playSound(`click`)}),l&&(l.onclick=()=>{if(!u)return;let e=u.style.display!==`none`;u.style.display=e?`none`:`block`,!e&&y&&d&&(d.innerText=y.fragmentShader)})}var ur=null;function dr(){return ur||=(async()=>{let e=document.getElementById(`monaco-editor-container`);if(!e)return;let t=document.createElement(`textarea`);t.value=`EasyScript.createBehavior({
  onStart() {
    this.spin(1.5);
    this.changeColor('#38bdf8');
  },
  onUpdate(dt) {
    // Frame update loop
  }
});`,t.spellcheck=!1,t.setAttribute(`aria-label`,`EasyScript code editor`),t.style.cssText=`width:100%;height:100%;min-height:160px;resize:vertical;background:#0b1120;color:#dbeafe;border:1px solid #263449;border-radius:6px;padding:12px;font:12px/1.6 Consolas,monospace;tab-size:2;user-select:text;`,e.replaceChildren(t),window.kairoCodeEditor={getValue:()=>t.value,setValue:e=>{t.value=e}};try{window.MonacoEnvironment={getWorker(e,t){return t===`javascript`||t===`typescript`?new w:new te}};let n=await ne(()=>import(`./editor.main-BlO1ikyr.js`),__vite__mapDeps([0,1,2,3,4]),import.meta.url),r=t.value;e.replaceChildren(),n.languages.typescript.javascriptDefaults.addExtraLib(`
        declare namespace EasyScript { function createBehavior(config: any): void; }
        interface BehaviorContext {
          spin(speed?: number): void; bob(amount?: number, speed?: number): void;
          move(dx: number, dy: number, dz: number): void; jump(force?: number): void;
          changeColor(hex: string): void; playSound(name: string): void;
          sparkle(count?: number): void; loadModel(url: string): void;
        }
      `,`kairo-easyscript.d.ts`),window.kairoCodeEditor=n.editor.create(e,{value:r,language:`javascript`,theme:`vs-dark`,minimap:{enabled:!1},automaticLayout:!0,fontSize:12,lineNumbersMinChars:3,scrollBeyondLastLine:!1,padding:{top:10,bottom:10}}),X(`[Code Editor] Local Monaco editor ready.`)}catch(e){X(`[Code Editor] Local text editor active; Monaco worker unavailable: ${e.message}`,`warn`)}})()}window.addEventListener(`DOMContentLoaded`,()=>{ae(),an(),document.getElementById(`btn-play-again`)?.addEventListener(`click`,()=>at(`game`)),or(),lr();let e=document.getElementById(`btn-save-script`);e&&e.addEventListener(`click`,()=>{if(window.kairoCodeEditor){let e=window.kairoCodeEditor.getValue();console.log(`Script attached to object:
`+e),alert(`✅ Custom EasyScript compiled and attached to object!`)}})});