import type { Demo } from './demos.ts';

/** Decorative, resolution-independent card art. All IDs are unique per demo. */
export function artworkFor(demo: Demo): string {
  if (demo.image) {
    const baseUrl = import.meta.env?.BASE_URL ?? '/';
    const src = `${baseUrl}${demo.image}`;
    return `<img class="art-image" src="${src}" alt="" width="1332" height="750" loading="lazy" decoding="async">`;
  }

  const id = demo.href.replace(/[^a-z0-9]/gi, '');
  const bg = `${id}-bg`;
  const glow = `${id}-glow`;
  const grid = `${id}-grid`;
  const commonDefs = `
    <defs>
      <linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#111a2e"/><stop offset="1" stop-color="#070b16"/>
      </linearGradient>
      <radialGradient id="${glow}">
        <stop stop-color="${demo.accent}" stop-opacity=".42"/><stop offset="1" stop-color="${demo.accent}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="${grid}" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="${demo.accent}" stroke-opacity=".12"/>
      </pattern>
    </defs>`;
  const open = `<svg viewBox="0 0 640 360" fill="none" aria-hidden="true" focusable="false">${commonDefs}
    <rect width="640" height="360" rx="20" fill="url(#${bg})"/>
    <ellipse cx="320" cy="180" rx="280" ry="190" fill="url(#${glow})"/>`;
  const close = '</svg>';
  const stroke = `stroke="${demo.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;

  const scenes: Record<Demo['art'], string> = {
    forest: `
      <path d="M0 285Q160 230 320 278T640 250V360H0Z" fill="#102a24"/>
      <path d="M298 280l18-145 24 145M310 196l-58-62M322 176l62-70" ${stroke} opacity=".65"/>
      <g fill="${demo.accent}" opacity=".5">
        <circle cx="220" cy="125" r="72"/><circle cx="365" cy="102" r="88"/><circle cx="440" cy="165" r="58"/><circle cx="272" cy="74" r="54"/>
      </g>
      <g fill="#d9f99d"><circle cx="182" cy="216" r="3"/><circle cx="420" cy="230" r="4"/><circle cx="492" cy="126" r="3"/><circle cx="142" cy="156" r="2"/></g>
      <path d="M0 310q180-45 350 5t290-20" stroke="#34d399" stroke-opacity=".35" stroke-width="3"/>`,
    studio: `
      <rect x="92" y="62" width="456" height="236" rx="14" fill="#0b1120" ${stroke}/>
      <path d="M92 104h456M212 104v194M412 104v194" ${stroke} opacity=".45"/>
      <rect x="112" y="126" width="78" height="12" rx="6" fill="${demo.accent}" opacity=".7"/>
      <rect x="112" y="154" width="58" height="9" rx="4" fill="#94a3b8" opacity=".35"/>
      <rect x="112" y= "180" width="70" height="9" rx="4" fill="#94a3b8" opacity=".2"/>
      <rect x="234" y="126" width="156" height="112" rx="8" fill="url(#${grid})" ${stroke} opacity=".7"/>
      <path d="M434 132h88M434 158h64M434 184h78M434 234h88M434 260h54" ${stroke} opacity=".45"/>
      <path d="M330 238l38 22-18 6-8 18z" fill="#f8fafc"/>`,
    crystal: `
      <path d="M0 292h640" ${stroke} opacity=".25"/>
      <g ${stroke} fill="${demo.accent}" fill-opacity=".16">
        <path d="M298 272l-42-98 42-122 44 122z"/><path d="M222 278l-28-68 30-82 30 82z"/><path d="M382 278l-24-78 34-98 32 98z"/>
      </g>
      <path d="M298 52v220M180 128l44 150M392 102l-34 176" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
      <g fill="#fff"><circle cx="206" cy="70" r="3"/><circle cx="430" cy="82" r="4"/><circle cx="474" cy="190" r="3"/></g>`,
    neon: `
      <rect x="54" y="42" width="532" height="276" rx="18" fill="url(#${grid})"/>
      <ellipse cx="320" cy="184" rx="170" ry="108" ${stroke} opacity=".5"/>
      <ellipse cx="320" cy="184" rx="104" ry="64" ${stroke} opacity=".25"/>
      <circle cx="320" cy="184" r="35" fill="${demo.accent}" fill-opacity=".3" ${stroke}/>
      <circle cx="320" cy="184" r="13" fill="#ecfeff"/>
      <g fill="#fb7185"><path d="M160 130l12 22-12 22-12-22z"/><path d="M476 214l12 22-12 22-12-22z"/></g>
      <g fill="#a5f3fc"><circle cx="218" cy="250" r="7"/><circle cx="424" cy="112" r="7"/><circle cx="460" cy="154" r="5"/></g>`,
    track: `
      <path d="M210 360l70-278h86l72 278z" fill="#111827" ${stroke}/>
      <path d="M328 350l10-46m-2-42 8-44m0-42 6-38" stroke="#f8fafc" stroke-width="5" stroke-linecap="round" opacity=".65"/>
      <path d="M0 110h182M462 110h178M0 220h160M482 220h158" ${stroke} opacity=".35"/>
      <g transform="translate(294 214) skewX(-8)"><rect width="70" height="86" rx="14" fill="${demo.accent}" fill-opacity=".35" ${stroke}/><rect x="14" y="18" width="42" height="24" rx="6" fill="#bae6fd"/></g>
      <circle cx="110" cy="82" r="42" fill="${demo.accent}" fill-opacity=".18" ${stroke}/>`,
    blocks: `
      <rect width="640" height="360" fill="url(#${grid})" opacity=".55"/>
      <g ${stroke} fill="${demo.accent}" fill-opacity=".14">
        <path d="M120 250l70-40 70 40-70 40z"/><path d="M120 250v-80l70-40 70 40v80l-70 40z"/>
        <path d="M360 190l60-34 60 34-60 36z"/><path d="M360 190v-70l60-34 60 34v70l-60 36z"/>
      </g>
      <path d="M120 170l70 40 70-40M190 210v80M360 120l60 36 60-36M420 156v70" ${stroke} opacity=".65"/>
      <circle cx="304" cy="110" r="24" fill="#f8fafc"/><path d="M304 134v70m0-45-34 28m34-28 34 28m-34 17-28 42m28-42 28 42" stroke="#f8fafc" stroke-width="9" stroke-linecap="round"/>`,
    dungeon: `
      <rect width="640" height="360" fill="url(#${grid})" opacity=".45"/>
      <g ${stroke} fill="${demo.accent}" fill-opacity=".1">
        <path d="M80 80h150v90H80zM410 62h150v120H410zM238 212h164v100H238zM82 250h104v62H82z"/>
      </g>
      <path d="M230 125h90V62h90M230 125v130h8M335 125v87M186 280h52" ${stroke} stroke-dasharray="8 8"/>
      <circle cx="320" cy="125" r="12" fill="#f8fafc"/><path d="M320 125l42-42" ${stroke}/>`,
    wasm: `
      <rect width="640" height="360" fill="url(#${grid})" opacity=".5"/>
      <path d="M320 54l130 75v150l-130 75-130-75V129z" fill="${demo.accent}" fill-opacity=".1" ${stroke}/>
      <path d="M190 129l130 75 130-75M320 204v150M255 91l130 75v150M385 91l-130 75v150" ${stroke} opacity=".45"/>
      <text x="320" y="192" text-anchor="middle" fill="#f8fafc" font-family="ui-monospace,monospace" font-size="42" font-weight="700">WASM</text>
      <text x="320" y="228" text-anchor="middle" fill="${demo.accent}" font-family="ui-monospace,monospace" font-size="15" letter-spacing="5">HYBRID RUNTIME</text>`,
    physics: `
      <rect width="640" height="360" fill="url(#${grid})" opacity=".35"/>
      <path d="M70 292h500" ${stroke} opacity=".5"/>
      <circle cx="226" cy="208" r="70" fill="${demo.accent}" fill-opacity=".16" ${stroke}/>
      <circle cx="420" cy="242" r="42" fill="#818cf8" fill-opacity=".18" stroke="#818cf8" stroke-width="3"/>
      <path d="M110 110l86 58m-22-4 22 4-6-22M490 102l-54 74m4-24-4 24 24-5" ${stroke}/>
      <path d="M226 208l92 22" stroke="#f8fafc" stroke-width="3" stroke-dasharray="7 7" opacity=".55"/>`,
    ai: `
      <rect width="640" height="360" fill="url(#${grid})" opacity=".5"/>
      <g ${stroke} opacity=".55"><path d="M140 180l120-90 130 52 110-70M260 90l30 150 150-98M140 180l150 60 160 60M290 240l150 60"/></g>
      <g fill="#0f172a" ${stroke}><circle cx="140" cy="180" r="24"/><circle cx="260" cy="90" r="24"/><circle cx="390" cy="142" r="24"/><circle cx="500" cy="72" r="24"/><circle cx="290" cy="240" r="24"/><circle cx="440" cy="300" r="24"/></g>
      <circle cx="390" cy="142" r="10" fill="${demo.accent}"/><circle cx="290" cy="240" r="10" fill="${demo.accent}"/>`,
    space: `
      <g fill="#e0f2fe"><circle cx="90" cy="70" r="2"/><circle cx="180" cy="42" r="3"/><circle cx="520" cy="64" r="2"/><circle cx="570" cy="180" r="3"/><circle cx="110" cy="270" r="2"/><circle cx="450" cy="300" r="2"/><circle cx="350" cy="52" r="2"/></g>
      <circle cx="320" cy="180" r="82" fill="${demo.accent}" fill-opacity=".13" ${stroke}/>
      <ellipse cx="320" cy="180" rx="150" ry="42" transform="rotate(-14 320 180)" ${stroke}/>
      <path d="M270 154l100 52M280 214l80-74" ${stroke} opacity=".35"/>
      <circle cx="410" cy="118" r="12" fill="#f8fafc"/>`,
    cinematic: `
      <rect width="640" height="360" fill="#050816"/>
      <g fill="#bae6fd"><circle cx="100" cy="82" r="2"/><circle cx="200" cy="48" r="2"/><circle cx="480" cy="72" r="3"/><circle cx="550" cy="150" r="2"/><circle cx="140" cy="210" r="2"/><circle cx="420" cy="40" r="2"/></g>
      <ellipse cx="320" cy="280" rx="180" ry="34" fill="url(#${glow})"/>
      <path d="M272 278l18-190h60l18 190z" fill="#111c2f" ${stroke}/>
      <path d="M320 88v190" ${stroke} opacity=".5"/>
      <path d="M0 42h640M0 318h640" stroke="#000" stroke-width="42"/>`,
    nature: `
      <path d="M0 300q160-50 320 0t320-10v70H0z" fill="#231827"/>
      <path d="M110 330q80-140 230-220m-90 130 120-20m-170 10-50-80" ${stroke} opacity=".55"/>
      <g fill="${demo.accent}" fill-opacity=".75">
        <ellipse cx="180" cy="110" rx="14" ry="7" transform="rotate(25 180 110)"/><ellipse cx="280" cy="82" rx="14" ry="7" transform="rotate(-20 280 82)"/>
        <ellipse cx="380" cy="150" rx="14" ry="7" transform="rotate(35 380 150)"/><ellipse cx="440" cy="240" rx="14" ry="7" transform="rotate(-25 440 240)"/>
        <ellipse cx="240" cy="230" rx="14" ry="7" transform="rotate(45 240 230)"/><ellipse cx="500" cy="100" rx="14" ry="7" transform="rotate(15 500 100)"/>
      </g>`,
    geometry: `
      <rect y="210" width="640" height="150" fill="url(#${grid})"/>
      <g ${stroke} fill="${demo.accent}" fill-opacity=".08">
        <path d="M40 280L210 62l170 218zM270 280L430 96l170 184z"/>
        <path d="M210 62l42 218M110 180h180M430 96l-20 184M350 190h160" opacity=".5"/>
      </g>
      <path d="M0 280h640" ${stroke}/>
      <circle cx="210" cy="62" r="6" fill="#f8fafc"/><circle cx="430" cy="96" r="6" fill="#f8fafc"/>`,
    chart: `
      <rect x="76" y="48" width="488" height="264" rx="16" fill="#0b1120" ${stroke}/>
      <path d="M120 260h400M120 260V92" ${stroke} opacity=".45"/>
      <g fill="${demo.accent}" fill-opacity=".28"><rect x="156" y="190" width="42" height="70" rx="5"/><rect x="232" y="150" width="42" height="110" rx="5"/><rect x="308" y="112" width="42" height="148" rx="5"/><rect x="384" y="76" width="42" height="184" rx="5"/></g>
      <path d="M142 182l92-50 76 22 92-70 76 22" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="#f8fafc"><circle cx="142" cy="182" r="5"/><circle cx="234" cy="132" r="5"/><circle cx="310" cy="154" r="5"/><circle cx="402" cy="84" r="5"/><circle cx="478" cy="106" r="5"/></g>`
  };

  return `${open}${scenes[demo.art]}${close}`;
}
