import"./modulepreload-polyfill-BonPLR5H.js";function e(e){if(e.image)return`<img class="art-image" src="./${e.image}" alt="" width="1332" height="750" loading="lazy" decoding="async">`;let t=e.href.replace(/[^a-z0-9]/gi,``),n=`${t}-bg`,r=`${t}-glow`,i=`${t}-grid`,a=`<svg viewBox="0 0 640 360" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${n}" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#111a2e"/><stop offset="1" stop-color="#070b16"/>
      </linearGradient>
      <radialGradient id="${r}">
        <stop stop-color="${e.accent}" stop-opacity=".42"/><stop offset="1" stop-color="${e.accent}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="${i}" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="${e.accent}" stroke-opacity=".12"/>
      </pattern>
    </defs>
    <rect width="640" height="360" rx="20" fill="url(#${n})"/>
    <ellipse cx="320" cy="180" rx="280" ry="190" fill="url(#${r})"/>`,o=`stroke="${e.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;return`${a}${{forest:`
      <path d="M0 285Q160 230 320 278T640 250V360H0Z" fill="#102a24"/>
      <path d="M298 280l18-145 24 145M310 196l-58-62M322 176l62-70" ${o} opacity=".65"/>
      <g fill="${e.accent}" opacity=".5">
        <circle cx="220" cy="125" r="72"/><circle cx="365" cy="102" r="88"/><circle cx="440" cy="165" r="58"/><circle cx="272" cy="74" r="54"/>
      </g>
      <g fill="#d9f99d"><circle cx="182" cy="216" r="3"/><circle cx="420" cy="230" r="4"/><circle cx="492" cy="126" r="3"/><circle cx="142" cy="156" r="2"/></g>
      <path d="M0 310q180-45 350 5t290-20" stroke="#34d399" stroke-opacity=".35" stroke-width="3"/>`,studio:`
      <rect x="92" y="62" width="456" height="236" rx="14" fill="#0b1120" ${o}/>
      <path d="M92 104h456M212 104v194M412 104v194" ${o} opacity=".45"/>
      <rect x="112" y="126" width="78" height="12" rx="6" fill="${e.accent}" opacity=".7"/>
      <rect x="112" y="154" width="58" height="9" rx="4" fill="#94a3b8" opacity=".35"/>
      <rect x="112" y= "180" width="70" height="9" rx="4" fill="#94a3b8" opacity=".2"/>
      <rect x="234" y="126" width="156" height="112" rx="8" fill="url(#${i})" ${o} opacity=".7"/>
      <path d="M434 132h88M434 158h64M434 184h78M434 234h88M434 260h54" ${o} opacity=".45"/>
      <path d="M330 238l38 22-18 6-8 18z" fill="#f8fafc"/>`,crystal:`
      <path d="M0 292h640" ${o} opacity=".25"/>
      <g ${o} fill="${e.accent}" fill-opacity=".16">
        <path d="M298 272l-42-98 42-122 44 122z"/><path d="M222 278l-28-68 30-82 30 82z"/><path d="M382 278l-24-78 34-98 32 98z"/>
      </g>
      <path d="M298 52v220M180 128l44 150M392 102l-34 176" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
      <g fill="#fff"><circle cx="206" cy="70" r="3"/><circle cx="430" cy="82" r="4"/><circle cx="474" cy="190" r="3"/></g>`,neon:`
      <rect x="54" y="42" width="532" height="276" rx="18" fill="url(#${i})"/>
      <ellipse cx="320" cy="184" rx="170" ry="108" ${o} opacity=".5"/>
      <ellipse cx="320" cy="184" rx="104" ry="64" ${o} opacity=".25"/>
      <circle cx="320" cy="184" r="35" fill="${e.accent}" fill-opacity=".3" ${o}/>
      <circle cx="320" cy="184" r="13" fill="#ecfeff"/>
      <g fill="#fb7185"><path d="M160 130l12 22-12 22-12-22z"/><path d="M476 214l12 22-12 22-12-22z"/></g>
      <g fill="#a5f3fc"><circle cx="218" cy="250" r="7"/><circle cx="424" cy="112" r="7"/><circle cx="460" cy="154" r="5"/></g>`,track:`
      <path d="M210 360l70-278h86l72 278z" fill="#111827" ${o}/>
      <path d="M328 350l10-46m-2-42 8-44m0-42 6-38" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" opacity=".65"/>
      <path d="M0 110h182M462 110h178M0 220h160M482 220h158" ${o} opacity=".35"/>
      <g transform="translate(294 214) skewX(-8)"><rect width="70" height="86" rx="14" fill="${e.accent}" fill-opacity=".35" ${o}/><rect x="14" y="18" width="42" height="24" rx="6" fill="#bae6fd"/></g>
      <circle cx="110" cy="82" r="42" fill="${e.accent}" fill-opacity=".18" ${o}/>`,blocks:`
      <rect width="640" height="360" fill="url(#${i})" opacity=".55"/>
      <g ${o} fill="${e.accent}" fill-opacity=".14">
        <path d="M120 250l70-40 70 40-70 40z"/><path d="M120 250v-80l70-40 70 40v80l-70 40z"/>
        <path d="M360 190l60-34 60 34-60 36z"/><path d="M360 190v-70l60-34 60 34v70l-60 36z"/>
      </g>
      <path d="M120 170l70 40 70-40M190 210v80M360 120l60 36 60-36M420 156v70" ${o} opacity=".65"/>
      <circle cx="304" cy="110" r="24" fill="#f8fafc"/><path d="M304 134v70m0-45-34 28m34-28 34 28m-34 17-28 42m28-42 28 42" stroke="#f8fafc" stroke-width="9" stroke-linecap="round"/>`,dungeon:`
      <rect width="640" height="360" fill="url(#${i})" opacity=".45"/>
      <g ${o} fill="${e.accent}" fill-opacity=".1">
        <path d="M80 80h150v90H80zM410 62h150v120H410zM238 212h164v100H238zM82 250h104v62H82z"/>
      </g>
      <path d="M230 125h90V62h90M230 125v130h8M335 125v87M186 280h52" ${o} stroke-dasharray="8 8"/>
      <circle cx="320" cy="125" r="12" fill="#f8fafc"/><path d="M320 125l42-42" ${o}/>`,wasm:`
      <rect width="640" height="360" fill="url(#${i})" opacity=".5"/>
      <path d="M320 54l130 75v150l-130 75-130-75V129z" fill="${e.accent}" fill-opacity=".1" ${o}/>
      <path d="M190 129l130 75 130-75M320 204v150M255 91l130 75v150M385 91l-130 75v150" ${o} opacity=".45"/>
      <text x="320" y="192" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace,monospace" font-size="42" font-weight="700">WASM</text>
      <text x="320" y="228" text-anchor="middle" fill="${e.accent}" font-family="ui-monospace,monospace" font-size="15" letter-spacing="5">HYBRID RUNTIME</text>`,physics:`
      <rect width="640" height="360" fill="url(#${i})" opacity=".35"/>
      <path d="M70 292h500" ${o} opacity=".5"/>
      <circle cx="226" cy="208" r="70" fill="${e.accent}" fill-opacity=".16" ${o}/>
      <circle cx="420" cy="242" r="42" fill="#818cf8" fill-opacity=".18" stroke="#818cf8" stroke-width="3"/>
      <path d="M110 110l86 58m-22-4 22 4-6-22M490 102l-54 74m4-24-4 24 24-5" ${o}/>
      <path d="M226 208l92 22" stroke="#f8fafc" stroke-width="3" stroke-dasharray="7 7" opacity=".55"/>`,ai:`
      <rect width="640" height="360" fill="url(#${i})" opacity=".5"/>
      <g ${o} opacity=".55"><path d="M140 180l120-90 130 52 110-70M260 90l30 150 150-98M140 180l150 60 160 60M290 240l150 60"/></g>
      <g fill="#0f172a" ${o}><circle cx="140" cy="180" r="24"/><circle cx="260" cy="90" r="24"/><circle cx="390" cy="142" r="24"/><circle cx="500" cy="72" r="24"/><circle cx="290" cy="240" r="24"/><circle cx="440" cy="300" r="24"/></g>
      <circle cx="390" cy="142" r="10" fill="${e.accent}"/><circle cx="290" cy="240" r="10" fill="${e.accent}"/>`,space:`
      <g fill="#e0f2fe"><circle cx="90" cy="70" r="2"/><circle cx="180" cy="42" r="3"/><circle cx="520" cy="64" r="2"/><circle cx="570" cy="180" r="3"/><circle cx="110" cy="270" r="2"/><circle cx="450" cy="300" r="2"/><circle cx="350" cy="52" r="2"/></g>
      <circle cx="320" cy="180" r="82" fill="${e.accent}" fill-opacity=".13" ${o}/>
      <ellipse cx="320" cy="180" rx="150" ry="42" transform="rotate(-14 320 180)" ${o}/>
      <path d="M270 154l100 52M280 214l80-74" ${o} opacity=".35"/>
      <circle cx="410" cy="118" r="12" fill="#f8fafc"/>`,cinematic:`
      <rect width="640" height="360" fill="#050816"/>
      <g fill="#bae6fd"><circle cx="100" cy="82" r="2"/><circle cx="200" cy="48" r="2"/><circle cx="480" cy="72" r="3"/><circle cx="550" cy="150" r="2"/><circle cx="140" cy="210" r="2"/><circle cx="420" cy="40" r="2"/></g>
      <ellipse cx="320" cy="280" rx="180" ry="34" fill="url(#${r})"/>
      <path d="M272 278l18-190h60l18 190z" fill="#111c2f" ${o}/>
      <path d="M320 88v190" ${o} opacity=".5"/>
      <path d="M0 42h640M0 318h640" stroke="#000" stroke-width="42"/>`,nature:`
      <path d="M0 300q160-50 320 0t320-10v70H0z" fill="#231827"/>
      <path d="M110 330q80-140 230-220m-90 130 120-20m-170 10-50-80" ${o} opacity=".55"/>
      <g fill="${e.accent}" fill-opacity=".75">
        <ellipse cx="180" cy="110" rx="14" ry="7" transform="rotate(25 180 110)"/><ellipse cx="280" cy="82" rx="14" ry="7" transform="rotate(-20 280 82)"/>
        <ellipse cx="380" cy="150" rx="14" ry="7" transform="rotate(35 380 150)"/><ellipse cx="440" cy="240" rx="14" ry="7" transform="rotate(-25 440 240)"/>
        <ellipse cx="240" cy="230" rx="14" ry="7" transform="rotate(45 240 230)"/><ellipse cx="500" cy="100" rx="14" ry="7" transform="rotate(15 500 100)"/>
      </g>`,geometry:`
      <rect y="210" width="640" height="150" fill="url(#${i})"/>
      <g ${o} fill="${e.accent}" fill-opacity=".08">
        <path d="M40 280L210 62l170 218zM270 280L430 96l170 184z"/>
        <path d="M210 62l42 218M110 180h180M430 96l-20 184M350 190h160" opacity=".5"/>
      </g>
      <path d="M0 280h640" ${o}/>
      <circle cx="210" cy="62" r="6" fill="#f8fafc"/><circle cx="430" cy="96" r="6" fill="#f8fafc"/>`,chart:`
      <rect x="76" y="48" width="488" height="264" rx="16" fill="#0b1120" ${o}/>
      <path d="M120 260h400M120 260V92" ${o} opacity=".45"/>
      <g fill="${e.accent}" fill-opacity=".28"><rect x="156" y="190" width="42" height="70" rx="5"/><rect x="232" y="150" width="42" height="110" rx="5"/><rect x="308" y="112" width="42" height="148" rx="5"/><rect x="384" y="76" width="42" height="184" rx="5"/></g>
      <path d="M142 182l92-50 76 22 92-70 76 22" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="#f8fafc"><circle cx="142" cy="182" r="5"/><circle cx="234" cy="132" r="5"/><circle cx="310" cy="154" r="5"/><circle cx="402" cy="84" r="5"/><circle cx="478" cy="106" r="5"/></g>`}[e.art]}</svg>`}var t=[{title:`Fox Odyssey: The Ancient Grove`,description:`Explore an atmospheric 3D realm with spirit companions, realm portals, quests, combat, and local save progression.`,href:`examples/fox-odyssey/index.html`,categories:[`3d`,`physics`],tags:[`adventure`,`rpg`,`three.js`,`mobile`],label:`Featured adventure`,art:`forest`,accent:`#f4b860`,image:`images/fox-odyssey-key-art.jpg`,featured:!0},{title:`Kairo Studio`,description:`Build and inspect scenes in the browser with a hierarchy, entity inspector, animation tools, and integrated play mode.`,href:`editor/index.html`,categories:[`studio`],tags:[`editor`,`level design`,`inspector`,`tools`],label:`Web editor`,art:`studio`,accent:`#a78bfa`},{title:`Gem Hunter — EasyScript`,description:`A complete 3D quest built with Kairo’s beginner-friendly scripting API, collectibles, particles, and chaser bots.`,href:`examples/easy-script-game/index.html`,categories:[`3d`,`studio`],tags:[`beginner`,`scripting`,`quest`,`learn`],label:`Beginner API`,art:`crystal`,accent:`#818cf8`},{title:`Neon Blitz`,description:`Roll through a neon arena, chain orb pickups, dash past spinning hazards, and chase a persistent high score.`,href:`examples/neon-blitz/index.html`,categories:[`3d`,`physics`],tags:[`arcade`,`score`,`particles`,`mobile`],label:`Arena arcade`,art:`neon`,accent:`#22d3ee`},{title:`Neon Drift`,description:`A synthwave racing sandbox with Cannon physics, nitro, skid trails, collectible rings, and synthesized engine audio.`,href:`examples/car-game/index.html`,categories:[`3d`,`physics`],tags:[`racing`,`drifting`,`audio`,`synthwave`],label:`Arcade racer`,art:`track`,accent:`#f472b6`},{title:`Mobile Racing Prototype`,description:`A touch-friendly racing experiment focused on responsive steering, chase cameras, and lightweight web gameplay.`,href:`examples/racing-game/index.html`,categories:[`3d`,`physics`],tags:[`racing`,`mobile`,`touch`,`prototype`],label:`Mobile experiment`,art:`track`,accent:`#fb923c`},{title:`Stickman 3D`,description:`A 2.5D platformer with a procedural character rig, animation, collectibles, physics, and touch controls.`,href:`examples/stickman-game/index.html`,categories:[`3d`,`physics`],tags:[`platformer`,`animation`,`character`,`mobile`],label:`3D platformer`,art:`blocks`,accent:`#34d399`},{title:`2.5D Platformer`,description:`A compact physics platforming sample with responsive movement, hazards, and a side-on 3D camera.`,href:`examples/platformer-2.5d/index.html`,categories:[`3d`,`physics`],tags:[`platformer`,`cannon`,`movement`,`sample`],label:`Physics sample`,art:`blocks`,accent:`#60a5fa`},{title:`Fox’s Puzzle Quest`,description:`Solve fifty puzzle-platforming levels with crate pushing, lasers, and a pure TypeScript game controller.`,href:`examples/fox-game/index.html`,categories:[`3d`,`physics`],tags:[`puzzle`,`levels`,`typescript`,`fox`],label:`50 puzzle levels`,art:`forest`,accent:`#fb923c`},{title:`Procedural Dungeon`,description:`Generate connected dungeon spaces from code and explore a compact procedural-level generation sample.`,href:`examples/procgen-dungeon/index.html`,categories:[`3d`,`ai`],tags:[`procedural`,`generation`,`dungeon`,`algorithm`],label:`Procedural tech`,art:`dungeon`,accent:`#c084fc`},{title:`Babylon Mobile FPS`,description:`A first-person shooter sample with virtual joysticks, projectiles, Havok physics, and glTF assets.`,href:`examples/babylon-shooter/index.html`,categories:[`3d`,`physics`],tags:[`fps`,`babylon`,`havok`,`mobile`],label:`Babylon + Havok`,art:`physics`,accent:`#f87171`},{title:`Go Infinite Runner`,description:`An infinite runner rendered by a Go WebAssembly software renderer with mobile touch input.`,href:`examples/go-runner/index.html`,categories:[`wasm`,`3d`],tags:[`go`,`webassembly`,`runner`,`software renderer`],label:`Go + WASM`,art:`wasm`,accent:`#00add8`},{title:`Go Physics Car`,description:`A drivable car simulation powered by a Go WebAssembly physics backend and a cinematic camera.`,href:`examples/go-car-game/index.html`,categories:[`wasm`,`physics`],tags:[`go`,`webassembly`,`car`,`physics`],label:`Hybrid physics`,art:`track`,accent:`#00add8`},{title:`Go + Three.js Fox`,description:`A hybrid adventure with Go WebAssembly gameplay and collisions alongside Three.js models and animation.`,href:`examples/go-fox/index.html`,categories:[`wasm`,`3d`],tags:[`go`,`webassembly`,`three.js`,`hybrid`],label:`Hybrid runtime`,art:`wasm`,accent:`#38bdf8`},{title:`Go Software 3D Renderer`,description:`Explore vertex transformation and rasterization written in Go and rendered to an HTML canvas.`,href:`examples/go-wasm/index.html`,categories:[`wasm`,`3d`],tags:[`go`,`webassembly`,`rasterization`,`graphics`],label:`Software renderer`,art:`geometry`,accent:`#00add8`},{title:`Go + Raylib System Tester`,description:`Exercise 2D physics, 3D drawing, and ECS stress scenarios in a Go and Raylib WebAssembly test suite.`,href:`examples/go-raylib-tester/index.html`,categories:[`wasm`,`physics`],tags:[`go`,`raylib`,`webassembly`,`testing`],label:`System tester`,art:`wasm`,accent:`#00add8`},{title:`10K Entity Asteroid Swarm`,description:`A structure-of-arrays WebAssembly simulation that renders thousands of moving asteroids with instancing.`,href:`examples/wasm-asteroid-swarm/index.html`,categories:[`wasm`,`3d`,`physics`],tags:[`webassembly`,`ecs`,`instancing`,`benchmark`],label:`WASM / SoA`,art:`space`,accent:`#38bdf8`},{title:`Babylon.js + Havok`,description:`A high-fidelity physics playground combining Babylon.js rendering with Havok WebAssembly simulation.`,href:`examples/babylon-havok/index.html`,categories:[`physics`,`3d`],tags:[`babylon`,`havok`,`webassembly`,`rigid bodies`],label:`Physics lab`,art:`physics`,accent:`#a78bfa`},{title:`AI Pathfinding Lab`,description:`Paint obstacles, compare pathfinding algorithms, and inspect behavior-tree execution in an interactive grid.`,href:`examples/ai-pathfinding/index.html`,categories:[`ai`],tags:[`a*`,`dijkstra`,`behavior tree`,`algorithm`],label:`AI playground`,art:`ai`,accent:`#34d399`},{title:`Sci-Fi Environment Explorer`,description:`Walk through a neon space station with drones, emissive materials, particles, and synthesized audio.`,href:`examples/scifi-explorer/index.html`,categories:[`3d`,`ai`],tags:[`space`,`environment`,`neon`,`exploration`],label:`3D environment`,art:`space`,accent:`#818cf8`},{title:`The Arrival`,description:`A real-time sci-fi short with camera choreography, bloom, a drifting starfield, subtitles, and an awakening monolith.`,href:`examples/the-arrival/index.html`,categories:[`3d`,`ai`],tags:[`cinematic`,`cutscene`,`bloom`,`camera`],label:`Real-time cinematic`,art:`cinematic`,accent:`#7dd3fc`},{title:`Cinematic Cutscene Demo`,description:`A focused example of timed camera shots, scene animation, and cutscene sequencing with the Kairo API.`,href:`examples/cutscene-demo/index.html`,categories:[`3d`,`ai`],tags:[`cinematic`,`camera`,`timeline`,`sample`],label:`Cutscene system`,art:`cinematic`,accent:`#c084fc`},{title:`Cinematic Cherry Blossoms`,description:`A quiet animation scene demonstrating keyframe interpolation and a falling petal particle system.`,href:`examples/cherry-blossoms/index.html`,categories:[`3d`,`ai`],tags:[`animation`,`particles`,`nature`,`cinematic`],label:`Animation study`,art:`nature`,accent:`#f9a8d4`},{title:`High-Quality PBR Render`,description:`A Three.js rendering sample with physically based materials, soft shadows, and skeletal glTF animation.`,href:`examples/high-quality-render/index.html`,categories:[`3d`,`ai`],tags:[`pbr`,`gltf`,`shadows`,`three.js`],label:`Rendering sample`,art:`geometry`,accent:`#e2e8f0`},{title:`Procedural Geometry Library`,description:`Create terrain, instanced grass, trees, rocks, clouds, and primitives through reusable geometry helpers.`,href:`examples/geometry-showcase/index.html`,categories:[`3d`,`ai`],tags:[`geometry`,`instancing`,`terrain`,`library`],label:`@kairo/geometry`,art:`geometry`,accent:`#4ade80`},{title:`Engine Architecture Explainer`,description:`A narrated visual explanation of engine frame cycles, ECS memory layouts, and architecture trade-offs.`,href:`examples/gdp-explainer/index.html`,categories:[`ai`],tags:[`architecture`,`ecs`,`audio`,`explainer`],label:`Interactive explainer`,art:`chart`,accent:`#fbbf24`},{title:`Super Easy Starter`,description:`A minimal starting point for creating 3D entities and rigid bodies with the high-level KairoApp API.`,href:`examples/easy-game/index.html`,categories:[`physics`,`ai`],tags:[`beginner`,`starter`,`physics`,`api`],label:`Starter sample`,art:`blocks`,accent:`#94a3b8`}];function n(e,n){let r=e.trim().toLowerCase().split(/\s+/).filter(Boolean);return t.filter(e=>{if(n!==`all`&&!e.categories.includes(n))return!1;if(r.length===0)return!0;let t=[e.title,e.description,e.label,...e.tags,...e.categories].join(` `).toLowerCase();return r.every(e=>t.includes(e))})}function r(e){let t=document.querySelector(e);if(!t)throw Error(`Hub element not found: ${e}`);return t}var i=r(`#demo-grid`),a=r(`#demo-search`),o=r(`#search-clear`),s=r(`#result-count`),c=r(`#empty-state`),l=Array.from(document.querySelectorAll(`[data-filter]`)),u=new Set([`all`,`studio`,`wasm`,`3d`,`physics`,`ai`]),d=`all`,f=``,p=0,m=`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;function h(t){let n=t.tags.slice(0,3).map(e=>`<li>${e}</li>`).join(``);return`
    <a class="demo-card${t.featured?` featured`:``}" href="${t.href}" style="--accent:${t.accent}" aria-label="Open ${t.title}">
      <div class="demo-art">
        ${e(t)}
        <span class="demo-label">${t.label}</span>
        ${t.featured?`<span class="featured-chip">Editor’s pick</span>`:``}
      </div>
      <div class="demo-body">
        <div class="demo-title-row">
          <h3>${t.title}</h3>
          <span class="card-arrow">${m}</span>
        </div>
        <p>${t.description}</p>
        <div class="demo-card-footer">
          <ul class="demo-tags" aria-label="Topics">${n}</ul>
          <span class="demo-cta">Open ${m}</span>
        </div>
      </div>
    </a>`}function g(){let e=n(f,d);i.innerHTML=e.map(h).join(``),i.hidden=e.length===0,c.hidden=e.length!==0,s.textContent=e.length===t.length?`${t.length} experiences`:`${e.length} of ${t.length} experiences`,o.hidden=f.length===0}function _(){p===0&&(p=requestAnimationFrame(()=>{p=0,g()}))}l.forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.filter??`all`;u.has(t)&&(d=t,l.forEach(t=>{let n=t===e;t.classList.toggle(`active`,n),t.setAttribute(`aria-pressed`,String(n))}),_())})}),a.addEventListener(`input`,()=>{f=a.value,_()}),o.addEventListener(`click`,()=>{f=``,a.value=``,a.focus(),_()}),c.querySelector(`button`)?.addEventListener(`click`,()=>{f=``,a.value=``,d=`all`,l.forEach(e=>{let t=e.dataset.filter===`all`;e.classList.toggle(`active`,t),e.setAttribute(`aria-pressed`,String(t))}),_(),a.focus()}),document.addEventListener(`keydown`,e=>{let t=e.target?.matches(`input, textarea, select, [contenteditable="true"]`);e.key===`/`&&!t?(e.preventDefault(),a.focus()):e.key===`Escape`&&document.activeElement===a&&(f=``,a.value=``,_())}),document.querySelectorAll(`[data-demo-count]`).forEach(e=>{e.textContent=String(t.length)});var v=document.querySelector(`#year`);v&&(v.textContent=String(new Date().getFullYear())),g();