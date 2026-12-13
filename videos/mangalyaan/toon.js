// Respectful flat-vector cartoon characters (SVG strings), drawn in code. Thick warm outlines, cel shading.
// rama({ mouth })  — seated, right hand raised (abhaya) with the ring on it
// hanuman({ pose }) — 'namaste' | 'fly' | 'look'
const OL = '#2a160c', OW = 7;
const st = (fill, w = OW) => `fill="${fill}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const ln = (w = 5, c = OL) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const defs = `<defs>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="0.5" stop-color="#f4b62e"/><stop offset="1" stop-color="#c47f12"/></linearGradient>
  <linearGradient id="silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd23f"/><stop offset="0.6" stop-color="#f7b51c"/><stop offset="1" stop-color="#e09a0c"/></linearGradient>
  <linearGradient id="blue" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b8fe6"/><stop offset="1" stop-color="#3f6fc9"/></linearGradient>
  <linearGradient id="fur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f08a3a"/><stop offset="1" stop-color="#d8642a"/></linearGradient>
  <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2382e"/><stop offset="1" stop-color="#a81e1e"/></linearGradient>
  <radialGradient id="cheek" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff7a8a" stop-opacity="0.45"/><stop offset="1" stop-color="#ff7a8a" stop-opacity="0"/></radialGradient>
</defs>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`;

function eye(x, y, s = 1, look = 0) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-34 2 Q0 -30 34 2 Q0 24 -34 2 Z" fill="#fff" stroke="${OL}" stroke-width="5"/>
    <circle cx="${look * 8}" cy="0" r="15" fill="#3a2414"/><circle cx="${look * 8}" cy="0" r="8" fill="#0b0604"/>
    <circle cx="${look * 8 + 6}" cy="-6" r="5" fill="#fff"/>
    <path d="M-38 -2 Q0 -36 38 -2" ${ln(6)}/></g>`;
}
function crown(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-96 40 L-90 -20 Q-80 -70 -60 -100 Q-30 -136 0 -150 Q30 -136 60 -100 Q80 -70 90 -20 L96 40 Z" ${st('url(#gold)')}/>
    <path d="M-90 -20 Q0 -40 90 -20" ${ln(5)}/><path d="M-60 -100 Q0 -116 60 -100" ${ln(5)}/>
    ${[-70, -35, 0, 35, 70].map((px) => `<path d="M${px - 12} ${-104 - (70 - Math.abs(px)) * 0.45} Q${px} ${-150 - (70 - Math.abs(px)) * 0.5} ${px + 12} ${-104 - (70 - Math.abs(px)) * 0.45} Z" ${st('url(#gold)', 4)}/>`).join('')}
    <circle cx="0" cy="-160" r="13" ${st('#e23b4a', 5)}/>
    <circle cx="0" cy="-56" r="20" ${st('#e23b4a', 5)}/><circle cx="-6" cy="-62" r="6" fill="#fff" opacity="0.7"/>
    <circle cx="-48" cy="-4" r="11" ${st('#2fb07a', 4)}/><circle cx="48" cy="-4" r="11" ${st('#2fb07a', 4)}/>
    <circle cx="0" cy="-108" r="10" ${st('#2f7fe0', 4)}/>
    <path d="M-92 40 Q0 18 92 40 L92 58 Q0 36 -92 58 Z" ${st('url(#gold)', 5)}/>
    ${[-70, -42, -14, 14, 42, 70].map((px) => `<circle cx="${px}" cy="${44 - Math.abs(px) * 0.05}" r="5" fill="#fff" stroke="${OL}" stroke-width="2"/>`).join('')}
  </g>`;
}

export function rama({ mouth = 0, ring = true } = {}) {
  const W = 800, H = 1120;
  const m = mouth > 0.5 ? `<path d="M380 318 Q400 336 420 318 Q400 326 380 318 Z" fill="#7a1e24" stroke="${OL}" stroke-width="4"/>` : `<path d="M378 314 Q400 330 422 314" ${ln(5)}/>`;
  return svg(W, H, `
  <!-- bow (behind) -->
  <path d="M600 210 Q700 520 610 860" ${ln(16, '#6b3a16')}/><path d="M600 210 Q700 520 610 860" ${ln(6, '#c98a3a')}/>
  <path d="M600 210 L610 860" ${ln(3, '#e9dcc0')}/>
  <!-- hair falling to the shoulders -->
  <path d="M300 200 Q268 300 286 400 Q300 430 330 420 L340 260 Z" ${st('#1b1410')}/>
  <path d="M500 200 Q532 300 514 400 Q500 430 470 420 L460 260 Z" ${st('#1b1410')}/>
  <!-- angavastram (red shawl, behind the arms) -->
  <path d="M250 400 Q230 560 262 700 L300 690 Q290 560 300 420 Z" ${st('url(#red)')}/>
  <path d="M550 400 Q575 560 540 700 L500 690 Q512 560 500 420 Z" ${st('url(#red)')}/>
  <!-- legs (seated: shins down from the knees) -->
  <path d="M262 760 Q256 880 272 990 L342 990 Q350 880 346 770 Z" ${st('url(#silk)')}/>
  <path d="M454 770 Q450 880 458 990 L528 990 Q544 880 538 760 Z" ${st('url(#silk)')}/>
  <path d="M266 962 L344 962 M456 962 L534 962" ${ln(10, '#c47f12')}/>
  <path d="M300 800 Q306 880 300 950 M496 800 Q490 880 496 950" ${ln(4, '#b77f10')}/>
  <!-- feet -->
  <path d="M262 990 Q248 1040 270 1052 L350 1052 Q358 1030 342 990 Z" ${st('url(#blue)')}/>
  <path d="M458 990 Q442 1030 450 1052 L530 1052 Q552 1040 538 990 Z" ${st('url(#blue)')}/>
  <path d="M266 1000 L344 1000 M456 1000 L534 1000" ${ln(9, '#f4b62e')}/>
  <!-- lap (thighs towards us), knees -->
  <path d="M286 600 Q236 640 236 720 Q240 790 300 796 Q400 808 500 796 Q560 790 564 720 Q564 640 514 600 Z" ${st('url(#silk)')}/>
  <ellipse cx="296" cy="752" rx="52" ry="44" fill="none" stroke="#b77f10" stroke-width="4"/><ellipse cx="504" cy="752" rx="52" ry="44" fill="none" stroke="#b77f10" stroke-width="4"/>
  <path d="M400 620 Q392 700 400 790" ${ln(4, '#b77f10')}/><path d="M340 640 Q370 690 360 720 M460 640 Q430 690 440 720" ${ln(4, '#b77f10')}/>
  <path d="M286 604 Q400 640 514 604" ${ln(12, '#c0392b')}/>
  <!-- torso -->
  <path d="M272 410 Q300 380 360 372 L440 372 Q500 380 528 410 Q540 500 508 606 Q400 630 292 606 Q260 500 272 410 Z" ${st('url(#blue)')}/>
  <path d="M330 460 Q350 500 400 504 Q450 500 470 460" ${ln(4, '#2f58a8')}/><path d="M400 520 L400 580" ${ln(4, '#2f58a8')}/>
  <!-- sacred thread -->
  <path d="M330 390 Q400 520 500 600" ${ln(5, '#fff6e0')}/>
  <!-- necklaces -->
  <path d="M344 376 Q400 430 456 376" ${ln(14, '#f4b62e')}/><path d="M344 376 Q400 430 456 376" ${ln(4, OL)} opacity="0.5"/>
  <path d="M320 390 Q400 500 480 390" ${ln(7, '#fff')} stroke-dasharray="2 12"/>
  <path d="M300 400 Q300 560 400 600 Q500 560 500 400" fill="none" stroke="#e85a8a" stroke-width="16" stroke-linecap="round" stroke-dasharray="1 22"/>
  <path d="M306 404 Q306 556 400 594 Q494 556 494 404" fill="none" stroke="#fff3a0" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 22" stroke-dashoffset="11"/>
  <circle cx="400" cy="424" r="16" ${st('#e23b4a', 5)}/>
  <!-- left arm (viewer's right) resting on the knee -->
  <path d="M520 410 Q570 440 572 520 Q578 620 556 716 L512 708 Q530 620 522 520 Q520 470 500 440 Z" ${st('url(#blue)')}/>
  <path d="M528 450 Q556 452 566 470" ${ln(12, '#f4b62e')}/>
  <path d="M508 700 Q490 730 502 750 Q530 762 560 740 Q566 720 554 706 Z" ${st('url(#blue)')}/>
  <!-- right arm raised, abhaya mudra, the ring on the ring finger -->
  <path d="M280 410 Q236 440 232 520 Q232 570 250 590 L292 576 Q278 540 284 500 Q290 460 300 440 Z" ${st('url(#blue)')}/>
  <path d="M272 452 Q246 454 236 472" ${ln(12, '#f4b62e')}/>
  <path d="M250 590 Q236 520 238 470 L282 470 Q286 520 292 576 Z" ${st('url(#blue)')}/>
  <path d="M232 474 L290 474" ${ln(10, '#f4b62e')}/>
  <g transform="translate(262 420)">
    <path d="M-34 52 Q-40 0 -30 -36 Q-26 -48 -18 -40 L-14 -6 L-12 -58 Q-6 -70 2 -58 L2 -8 L6 -60 Q14 -72 20 -58 L18 -6 L24 -46 Q32 -56 38 -44 Q40 0 32 52 Z" ${st('url(#blue)', 6)}/>
    <circle cx="0" cy="18" r="10" fill="#e85a6a" opacity="0.7"/>
    ${ring ? `<rect x="5" y="-30" width="15" height="9" rx="3" ${st('url(#gold)', 3)}/><circle cx="12" cy="-26" r="4" fill="#ffe58a" stroke="${OL}" stroke-width="2"/>` : ''}
  </g>
  <!-- neck + head -->
  <path d="M368 320 L368 380 Q400 392 432 380 L432 320 Z" ${st('url(#blue)')}/>
  <ellipse cx="315" cy="262" rx="18" ry="26" ${st('url(#blue)')}/><ellipse cx="485" cy="262" rx="18" ry="26" ${st('url(#blue)')}/>
  <circle cx="312" cy="304" r="16" fill="none" stroke="#f4b62e" stroke-width="7"/><circle cx="488" cy="304" r="16" fill="none" stroke="#f4b62e" stroke-width="7"/>
  <path d="M316 230 Q316 150 400 150 Q484 150 484 230 Q486 310 440 344 Q400 362 360 344 Q314 310 316 230 Z" ${st('url(#blue)')}/>
  <ellipse cx="350" cy="292" rx="24" ry="14" fill="url(#cheek)"/><ellipse cx="450" cy="292" rx="24" ry="14" fill="url(#cheek)"/>
  ${eye(360, 252, 0.95)}${eye(440, 252, 0.95)}
  <path d="M400 262 Q394 286 404 290" ${ln(4, '#2a4a90')}/>
  ${m}
  <!-- tilak -->
  <path d="M388 176 Q386 214 400 222 Q414 214 412 176" ${ln(6, '#fff6e8')}/><path d="M400 186 L400 214" ${ln(5, '#e0262e')}/>
  <!-- hair line + crown -->
  <path d="M318 214 Q330 168 400 166 Q470 168 482 214 Q450 190 400 190 Q350 190 318 214 Z" ${st('#1b1410', 5)}/>
  ${crown(400, 152, 0.92)}
  `);
}

export function hanuman({ pose = 'namaste', mouth = 0 } = {}) {
  const W = 640, H = 1120;
  const face = (look = 0, surprised = false) => `
    <ellipse cx="208" cy="230" rx="34" ry="40" ${st('url(#fur)')}/><ellipse cx="208" cy="232" rx="18" ry="24" fill="#f6c08a"/>
    <ellipse cx="432" cy="230" rx="34" ry="40" ${st('url(#fur)')}/><ellipse cx="432" cy="232" rx="18" ry="24" fill="#f6c08a"/>
    <circle cx="320" cy="222" r="118" ${st('url(#fur)')}/>
    <path d="M236 236 Q232 160 290 150 Q320 172 350 150 Q408 160 404 236 Q410 300 320 312 Q230 300 236 236 Z" fill="#f7c895"/>
    <ellipse cx="320" cy="292" rx="78" ry="56" ${st('#f9d4a6', 6)}/>
    <ellipse cx="306" cy="270" rx="7" ry="5" fill="${OL}"/><ellipse cx="334" cy="270" rx="7" ry="5" fill="${OL}"/>
    ${surprised ? `<ellipse cx="320" cy="312" rx="18" ry="16" fill="#7a1e24" stroke="${OL}" stroke-width="5"/>` : (mouth > 0.5 ? `<path d="M284 304 Q320 334 356 304 Q320 318 284 304 Z" fill="#7a1e24" stroke="${OL}" stroke-width="5"/>` : `<path d="M280 302 Q320 330 360 302" ${ln(6)}/>`)}
    ${eye(282, 214, 0.9, look)}${eye(358, 214, 0.9, look)}
    <path d="M248 186 Q282 168 312 186 M328 186 Q358 168 392 186" ${ln(7)}/>
    <path d="M308 150 Q320 130 332 150 L326 176 Q320 184 314 176 Z" fill="#e0262e" stroke="${OL}" stroke-width="4"/>
    <circle cx="200" cy="268" r="13" fill="none" stroke="#f4b62e" stroke-width="7"/><circle cx="440" cy="268" r="13" fill="none" stroke="#f4b62e" stroke-width="7"/>
    <g transform="translate(320 120) scale(0.62)">${crownSmall()}</g>`;
  const tail = (d) => `<path d="${d}" fill="none" stroke="${OL}" stroke-width="40" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#fur)" stroke-width="27" stroke-linecap="round"/>`;
  const dhoti = `<path d="M232 600 Q220 690 236 770 L310 770 L320 700 L330 770 L404 770 Q420 690 408 600 Z" ${st('url(#red)')}/>
    <path d="M226 596 Q320 624 414 596 L414 626 Q320 652 226 626 Z" ${st('url(#gold)', 5)}/>
    <path d="M320 640 L320 700" ${ln(4, '#7a1414')}/><path d="M262 660 Q270 720 262 760 M378 660 Q370 720 378 760" ${ln(4, '#7a1414')}/>`;
  const torso = `<path d="M218 400 Q246 352 320 346 Q394 352 422 400 Q440 500 410 610 Q320 636 230 610 Q200 500 218 400 Z" ${st('url(#fur)')}/>
    <path d="M262 420 Q290 470 320 470 Q350 470 378 420" ${ln(5, '#b8521e')}/><path d="M320 480 L320 580" ${ln(4, '#b8521e')}/>
    <path d="M300 352 Q320 370 340 352 L340 380 Q320 392 300 380 Z" fill="#f7c895"/>
    <path d="M262 362 Q320 420 378 362" ${ln(13, '#f4b62e')}/><path d="M250 372 Q320 470 390 372" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 14"/>
    <path d="M272 362 Q320 520 400 600" ${ln(5, '#fff6e0')}/>`;
  const legsStand = `<path d="M244 760 Q236 900 248 1040 L304 1040 Q312 900 312 760 Z" ${st('url(#fur)')}/>
    <path d="M328 760 Q328 900 336 1040 L392 1040 Q404 900 396 760 Z" ${st('url(#fur)')}/>
    <path d="M236 1040 Q228 1076 250 1084 L310 1084 Q318 1060 304 1040 Z" ${st('#f7c895')}/><path d="M336 1040 Q322 1060 330 1084 L390 1084 Q412 1076 404 1040 Z" ${st('#f7c895')}/>
    <path d="M244 1030 L306 1030 M334 1030 L396 1030" ${ln(8, '#f4b62e')}/>`;
  const arm = (x, y, rot, hand = 'open') => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <path d="M-30 0 Q-36 90 -24 180 L24 180 Q34 90 30 0 Z" ${st('url(#fur)')}/><path d="M-30 50 L30 50" ${ln(12, '#f4b62e')}/>
    <path d="M-22 170 Q-28 250 -18 320 L20 320 Q28 250 22 170 Z" ${st('url(#fur)')}/><path d="M-22 300 L22 300" ${ln(10, '#f4b62e')}/>
    <path d="M-26 316 Q-34 360 -14 384 Q0 396 14 384 Q34 360 26 316 Z" ${st('#f7c895')}/>
    ${hand === 'fist' ? '' : `<path d="M-14 380 L-16 400 M0 386 L0 406 M14 380 L16 400" ${ln(5)}/>`}</g>`;
  let body = '';
  if (pose === 'namaste') {
    body = `${tail('M410 690 Q560 640 540 420 Q526 300 590 270 Q630 262 618 300')}
      ${legsStand}${dhoti}${torso}
      <path d="M226 400 Q190 460 210 540 Q230 560 290 520 L300 486 Q256 500 254 470 Q260 430 250 400 Z" ${st('url(#fur)')}/>
      <path d="M414 400 Q450 460 430 540 Q410 560 350 520 L340 486 Q384 500 386 470 Q380 430 390 400 Z" ${st('url(#fur)')}/>
      <path d="M214 452 L252 448 M426 452 L388 448" ${ln(12, '#f4b62e')}/>
      <path d="M290 520 Q284 440 320 404 Q356 440 350 520 Q320 534 290 520 Z" ${st('#f7c895')}/><path d="M320 410 L320 524" ${ln(4)}/>
      ${face(0)}`;
  } else if (pose === 'fly') {
    body = `${tail('M400 640 Q520 560 560 380 Q580 300 620 290')}
      <g transform="translate(320 760) rotate(-18)"><path d="M-80 0 Q-120 90 -160 140 L-120 176 Q-60 120 -20 30 Z" ${st('url(#fur)')}/><path d="M-160 140 Q-190 170 -170 190 L-110 196 L-120 176 Z" ${st('#f7c895')}/></g>
      <g transform="translate(320 760) rotate(14)"><path d="M10 0 Q40 110 30 230 L84 236 Q96 110 70 10 Z" ${st('url(#fur)')}/><path d="M30 230 Q22 266 44 274 L100 274 Q104 250 84 236 Z" ${st('#f7c895')}/></g>
      ${dhoti}${torso}
      ${arm(232, 410, 150)}${arm(408, 410, -150)}
      ${face(0, true)}`;
  } else {  // look: right hand as a visor over the eyes, left hand holding the gada
    body = `${tail('M410 690 Q560 640 540 420 Q526 300 590 270 Q630 262 618 300')}
      <g transform="translate(470 520) rotate(-8)"><rect x="-9" y="0" width="18" height="460" rx="8" ${st('#8a5a2a', 6)}/>
        <ellipse cx="0" cy="470" rx="62" ry="74" ${st('url(#gold)')}/><path d="M-60 470 Q0 500 60 470 M-48 430 Q0 450 48 430 M-48 512 Q0 530 48 512" ${ln(5)}/><circle cx="0" cy="552" r="12" ${st('url(#gold)', 5)}/></g>
      ${legsStand}${dhoti}${torso}
      ${arm(412, 410, -14)}
      <path d="M226 400 Q176 360 150 300 L190 276 Q214 330 254 380 Z" ${st('url(#fur)')}/>
      <path d="M160 294 Q210 230 276 196 L296 232 Q232 262 196 318 Z" ${st('url(#fur)')}/><path d="M176 296 L206 316" ${ln(10, '#f4b62e')}/>
      ${face(1)}
      <path d="M262 196 Q300 176 352 184 Q366 196 352 206 Q306 206 276 224 Z" ${st('#f7c895')}/>
      <path d="M300 186 L346 192 M296 198 L340 202" ${ln(3)}/>`;
  }
  return svg(W, H, body);
}
function crownSmall() {
  return `<path d="M-90 40 L-70 -30 L-36 0 L0 -70 L36 0 L70 -30 L90 40 Z" ${st('url(#gold)', 8)}/>
    <path d="M-92 40 Q0 20 92 40 L92 62 Q0 42 -92 62 Z" ${st('url(#gold)', 7)}/><circle cx="0" cy="-70" r="14" ${st('#e23b4a', 6)}/><circle cx="0" cy="14" r="14" ${st('#2fb07a', 6)}/>`;
}

// ---------- added for the Bhim–Hanuman story ----------
// bhim({ pose }) — 'walk' (gada on shoulder) | 'proud' (hand on hip, pointing) | 'strain' (bent, both hands down) | 'namaste'
export function bhim({ pose = 'walk' } = {}) {
  const W = 760, H = 1160, sk = '#c98a58', skd = '#a86c40';
  const head = (bow = 0) => `<g transform="translate(380 230) rotate(${bow})">
    <ellipse cx="-96" cy="18" rx="22" ry="30" ${st(sk)}/><ellipse cx="96" cy="18" rx="22" ry="30" ${st(sk)}/>
    <path d="M-96 -10 Q-100 -110 0 -118 Q100 -110 96 -10 Q100 96 0 112 Q-100 96 -96 -10 Z" ${st(sk)}/>
    <path d="M-60 70 Q0 124 60 70 Q40 96 0 100 Q-40 96 -60 70 Z" fill="#1b1410"/><path d="M-46 52 Q0 40 46 52 Q30 66 0 62 Q-30 66 -46 52 Z" fill="#1b1410"/>
    ${pose === 'strain' ? `<path d="M-52 -2 L-18 6 M52 -2 L18 6" ${ln(9)}/><path d="M-24 80 L24 80" ${ln(7, '#7a1e24')}/>` : `${eye(-36, -2, 0.75)}${eye(36, -2, 0.75)}`}
    <path d="M-66 -40 Q-36 -58 -8 -42 M8 -42 Q36 -58 66 -40" ${ln(11)}/><path d="M-6 -36 L0 -12 L6 -36" fill="#e0262e"/>
    <circle cx="-96" cy="46" r="10" fill="none" stroke="#f4b62e" stroke-width="6"/><circle cx="96" cy="46" r="10" fill="none" stroke="#f4b62e" stroke-width="6"/>
    ${crown(0, -96, 0.72)}</g>`;
  const torso = `<path d="M236 400 Q270 330 380 326 Q490 330 524 400 Q552 500 510 620 Q380 650 250 620 Q208 500 236 400 Z" ${st(sk)}/>
    <path d="M300 420 Q340 470 380 456 Q420 470 460 420 M380 470 L380 600 M320 520 Q350 540 380 530 Q410 540 440 520 M320 570 Q350 590 380 580 Q410 590 440 570" ${ln(5, skd)}/>
    <path d="M270 360 Q380 470 490 360" ${ln(14, '#f4b62e')}/><path d="M290 340 Q330 520 520 620" ${ln(16, '#c8281a')}/>`;
  const dhoti = `<path d="M246 608 Q230 720 250 800 L370 800 L380 740 L390 800 L510 800 Q530 720 514 608 Z" ${st('#2a8a4a')}/>
    <path d="M240 604 Q380 640 520 604 L520 640 Q380 676 240 640 Z" ${st('url(#gold)', 5)}/><path d="M250 790 L370 790 M390 790 L510 790" ${ln(12, '#f4b62e')}/>`;
  const legs = `<path d="M262 790 Q252 940 268 1070 L340 1070 Q350 940 352 790 Z" ${st(sk)}/><path d="M408 790 Q410 940 420 1070 L492 1070 Q508 940 498 790 Z" ${st(sk)}/>
    <path d="M256 1066 Q248 1104 272 1112 L346 1112 Q352 1088 340 1066 Z" ${st('#8a5a2a')}/><path d="M420 1066 Q408 1088 414 1112 L488 1112 Q512 1104 504 1066 Z" ${st('#8a5a2a')}/>`;
  const gada = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-12" y="0" width="24" height="520" rx="10" ${st('#8a5a2a', 6)}/>
    <ellipse cx="0" cy="-70" rx="96" ry="112" ${st('url(#gold)')}/><path d="M-94 -70 Q0 -30 94 -70 M-80 -130 Q0 -100 80 -130 M-80 -10 Q0 20 80 -10" ${ln(6)}/><circle cx="0" cy="-190" r="20" ${st('url(#gold)', 5)}/></g>`;
  const armL = (r) => `<g transform="translate(246 400) rotate(${r})"><path d="M-44 0 Q-54 110 -36 220 L36 220 Q50 110 44 0 Z" ${st(sk)}/><path d="M-40 70 L40 70" ${ln(14, '#f4b62e')}/><path d="M-32 210 Q-40 300 -24 380 L26 380 Q38 300 30 210 Z" ${st(sk)}/><ellipse cx="0" cy="400" rx="34" ry="30" ${st(sk)}/></g>`;
  const armR = (r) => `<g transform="translate(514 400) rotate(${r})"><path d="M-44 0 Q-54 110 -36 220 L36 220 Q50 110 44 0 Z" ${st(sk)}/><path d="M-40 70 L40 70" ${ln(14, '#f4b62e')}/><path d="M-32 210 Q-40 300 -24 380 L26 380 Q38 300 30 210 Z" ${st(sk)}/><ellipse cx="0" cy="400" rx="34" ry="30" ${st(sk)}/></g>`;
  let body = '';
  if (pose === 'walk') body = `${gada(600, 420, 18)}${legs}${dhoti}${torso}${armL(14)}<g transform="translate(514 400) rotate(-150)"><path d="M-44 0 Q-54 110 -36 220 L36 220 Q50 110 44 0 Z" ${st(sk)}/><path d="M-40 70 L40 70" ${ln(14, '#f4b62e')}/><ellipse cx="0" cy="236" rx="40" ry="34" ${st(sk)}/></g>${head(0)}`;
  else if (pose === 'proud') body = `${gada(660, 560, 8)}${legs}${dhoti}${torso}<path d="M240 410 Q170 480 200 580 L256 590 Q236 520 286 470 Z" ${st(sk)}/>${armR(-100)}${head(-6)}`;
  else if (pose === 'strain') body = `<g transform="translate(0 120)">${legs}${dhoti}<g transform="rotate(26 380 600)">${torso}${armL(-8)}${armR(8)}${head(10)}</g></g>
    ${[0, 1, 2, 3].map((i) => `<path d="M${560 + i * 30} ${260 + i * 40} q10 22 0 30 q-10 -8 0 -30 Z" fill="#9ad8ff" stroke="${OL}" stroke-width="3"/>`).join('')}`;
  else body = `${legs}${dhoti}${torso}<path d="M246 410 Q200 480 260 540 L370 520 L380 470 Q320 480 300 440 Z" ${st(sk)}/><path d="M514 410 Q560 480 500 540 L390 520 L380 470 Q440 480 460 440 Z" ${st(sk)}/>
    <path d="M356 520 Q350 430 380 396 Q410 430 404 520 Q380 534 356 520 Z" ${st(sk)}/>${head(8)}`;
  return svg(W, H, body);
}
export function draupadi() {
  const W = 520, H = 1180, sk = '#e0aa7a';
  return svg(W, H, `<path d="M140 560 Q120 840 110 1140 L410 1140 Q400 840 380 560 Z" ${st('#a81e3a')}/><path d="M110 1110 L410 1110" ${ln(18, '#f4b62e')}/><path d="M160 600 Q260 820 380 1100" ${ln(14, '#f4b62e')}/>
    <path d="M150 360 Q260 320 370 360 L390 580 L130 580 Z" ${st('#c8285a')}/><path d="M150 360 Q240 460 380 580" ${ln(22, '#a81e3a')}/>
    <path d="M370 380 Q440 300 450 170 L410 160 Q400 290 340 350 Z" ${st(sk)}/><ellipse cx="432" cy="152" rx="24" ry="22" ${st(sk)}/><path d="M424 132 L440 96" ${ln(8)}/>
    <path d="M150 380 Q110 480 140 580 L180 570 Q160 480 190 410 Z" ${st(sk)}/>
    <path d="M160 150 Q150 60 260 52 Q370 60 360 150 Q380 300 340 360 L180 360 Q140 300 160 150 Z" fill="#1b1410"/>
    <ellipse cx="260" cy="200" rx="78" ry="90" ${st(sk)}/><path d="M184 170 Q200 100 260 96 Q320 100 336 170 Q300 130 260 128 Q220 130 184 170 Z" fill="#1b1410"/>
    ${eye(232, 196, 0.6, 1)}${eye(288, 196, 0.6, 1)}<circle cx="260" cy="150" r="7" fill="#e0262e"/><path d="M244 250 Q260 262 276 250" ${ln(5, '#a81e24')}/>
    <circle cx="184" cy="224" r="10" fill="none" stroke="#f4b62e" stroke-width="6"/><circle cx="336" cy="224" r="10" fill="none" stroke="#f4b62e" stroke-width="6"/><path d="M200 300 Q260 336 320 300" ${ln(8, '#f4b62e')}/>`);
}
// old monkey lying on its side (head left), grey-white fur; the tail continues in 3D from the right edge
export function oldMonkey({ smile = false } = {}) {
  const W = 1100, H = 520;
  return svg(W, H, `<defs><linearGradient id="gfur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d2c8"/><stop offset="1" stop-color="#a8a096"/></linearGradient></defs>
    <path d="M300 300 Q420 200 700 220 Q900 230 960 330 Q980 420 860 440 L360 440 Q260 420 300 300 Z" ${st('url(#gfur)')}/>
    <path d="M420 300 Q560 280 700 300 M440 350 Q580 330 720 350" ${ln(4, '#8a8278')}/>
    <path d="M760 430 Q800 470 860 480 L900 470 Q860 450 830 420 Z" ${st('url(#gfur)')}/><path d="M560 430 Q560 480 520 490 L470 490 Q500 470 510 430 Z" ${st('url(#gfur)')}/>
    <path d="M960 330 Q1040 330 1100 340" fill="none" stroke="${OL}" stroke-width="44" stroke-linecap="round"/><path d="M960 330 Q1040 330 1100 340" fill="none" stroke="#c8c0b4" stroke-width="30" stroke-linecap="round"/>
    <g transform="translate(220 300) rotate(-10)">
      <ellipse cx="-110" cy="-10" rx="30" ry="36" ${st('url(#gfur)')}/><ellipse cx="110" cy="-10" rx="30" ry="36" ${st('url(#gfur)')}/>
      <circle cx="0" cy="-18" r="110" ${st('url(#gfur)')}/><path d="M-80 -6 Q-84 -80 -30 -88 Q0 -70 30 -88 Q84 -80 80 -6 Q84 56 0 66 Q-84 56 -80 -6 Z" fill="#ead8c0"/>
      <ellipse cx="0" cy="44" rx="70" ry="46" ${st('#f0e0cc', 6)}/><path d="M-60 -40 Q-36 -50 -12 -40 M12 -40 Q36 -50 60 -40" ${ln(8)}/>
      <path d="M-56 -22 Q-36 ${smile ? -30 : -14} -16 -22 M16 -22 Q36 ${smile ? -30 : -14} 56 -22" ${ln(6)}/><path d="M-40 -66 Q0 -76 40 -66 M-30 -78 Q0 -86 30 -78" ${ln(3, '#8a8278')}/>
      <ellipse cx="-12" cy="22" rx="6" ry="4" fill="${OL}"/><ellipse cx="12" cy="22" rx="6" ry="4" fill="${OL}"/>
      <path d="M-34 52 Q0 ${smile ? 76 : 60} 34 52" ${ln(6)}/><path d="M-36 -110 Q0 -140 36 -110 Q20 -124 0 -126 Q-20 -124 -36 -110 Z" fill="#f4f0e8" stroke="${OL}" stroke-width="4"/></g>`);
}
// Hanuman's flag (kapidhvaja) banner art
export function flag() { return svg(600, 400, `<rect x="0" y="0" width="600" height="400" fill="#ff8a1a"/><path d="M0 0 L600 0 L600 400 L300 340 L0 400 Z" fill="#ff9a2a"/>
  <g transform="translate(300 220) scale(0.34) translate(-320 -560)">${hanumanBody()}</g>`); }
function hanumanBody() { const s = hanuman({ pose: 'fly' }); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); }

// ---------- added for the Barbarik (Khatu Shyam) story ----------
// barbarik({ pose }) — 'stand' (bow in hand, quiver of 3 arrows) | 'aim' (bow drawn) | 'meditate' (seated, eyes closed) | 'namaste' (smiling, eyes closed)
export function barbarik({ pose = 'stand' } = {}) {
  const sk = '#b9784a', skd = '#94593a', closed = pose === 'meditate' || pose === 'namaste';
  const head = (bow = 0) => `<g transform="translate(380 230) rotate(${bow})">
    <ellipse cx="-86" cy="16" rx="20" ry="28" ${st(sk)}/><ellipse cx="86" cy="16" rx="20" ry="28" ${st(sk)}/>
    <path d="M-86 -10 Q-90 -104 0 -110 Q90 -104 86 -10 Q88 86 0 104 Q-88 86 -86 -10 Z" ${st(sk)}/>
    <path d="M-90 -6 Q-100 -96 -30 -112 L30 -112 Q100 -96 90 -6 Q76 -64 0 -70 Q-76 -64 -90 -6 Z" fill="#1b1410"/>
    ${closed ? `<path d="M-58 2 Q-36 18 -14 2 M14 2 Q36 18 58 2" ${ln(7)}/>` : `${eye(-34, -2, 0.66)}${eye(34, -2, 0.66)}`}
    <path d="M-60 -30 Q-36 -42 -12 -32 M12 -32 Q36 -42 60 -30" ${ln(8)}/><path d="M-7 -28 L0 -6 L7 -28" fill="#e0262e"/>
    <ellipse cx="-52" cy="44" rx="20" ry="12" fill="url(#cheek)"/><ellipse cx="52" cy="44" rx="20" ry="12" fill="url(#cheek)"/>
    <path d="M-30 ${closed ? 54 : 58} Q0 ${closed ? 84 : 74} 30 ${closed ? 54 : 58}" ${ln(6, '#6a2216')}/>
    <circle cx="-86" cy="46" r="10" fill="none" stroke="#f4b62e" stroke-width="6"/><circle cx="86" cy="46" r="10" fill="none" stroke="#f4b62e" stroke-width="6"/>
    ${crown(0, -96, 0.6)}</g>`;
  const quiver = `<g transform="translate(520 300) rotate(18)"><rect x="-30" y="0" width="60" height="300" rx="14" ${st('#8a4a1e')}/><path d="M-30 40 L30 40 M-30 250 L30 250" ${ln(8, '#f4b62e')}/>
    ${[-14, 0, 14].map((x, i) => `<path d="M${x} 0 L${x} -70" ${ln(5, '#d8b46a')}/><path d="M${x} -70 l-12 -40 l12 14 l12 -14 Z" ${st(['#e2382e', '#2f7fe0', '#2fb07a'][i], 4)}/>`).join('')}</g>`;
  const torso = `<path d="M256 400 Q284 336 380 332 Q476 336 504 400 Q526 500 494 616 Q380 640 266 616 Q234 500 256 400 Z" ${st(sk)}/>
    <path d="M320 440 Q350 470 380 462 Q410 470 440 440 M380 476 L380 600" ${ln(5, skd)}/>
    <path d="M286 360 Q380 450 474 360" ${ln(13, '#f4b62e')}/><circle cx="380" cy="420" r="16" ${st('#e23b4a', 5)}/><path d="M300 344 Q336 520 500 616" ${ln(16, '#2f5fc9')}/>`;
  const dhoti = `<path d="M262 606 Q246 720 266 800 L372 800 L380 740 L388 800 L494 800 Q514 720 498 606 Z" ${st('#f08a1a')}/>
    <path d="M256 602 Q380 636 504 602 L504 638 Q380 670 256 638 Z" ${st('url(#gold)', 5)}/><path d="M266 790 L372 790 M388 790 L494 790" ${ln(12, '#c8281a')}/>`;
  const legs = `<path d="M276 790 Q268 940 282 1070 L346 1070 Q354 940 356 790 Z" ${st(sk)}/><path d="M404 790 Q406 940 414 1070 L478 1070 Q492 940 484 790 Z" ${st(sk)}/>
    <path d="M270 1066 Q262 1104 286 1112 L352 1112 Q358 1088 346 1066 Z" ${st('#8a5a2a')}/><path d="M414 1066 Q402 1088 408 1112 L474 1112 Q498 1104 490 1066 Z" ${st('#8a5a2a')}/>`;
  const arm = (x, r, hand = true) => `<g transform="translate(${x} 400) rotate(${r})"><path d="M-38 0 Q-46 110 -30 210 L30 210 Q42 110 38 0 Z" ${st(sk)}/><path d="M-34 70 L34 70" ${ln(12, '#f4b62e')}/><path d="M-28 200 Q-34 290 -20 360 L22 360 Q32 290 26 200 Z" ${st(sk)}/>${hand ? `<ellipse cx="0" cy="378" rx="30" ry="26" ${st(sk)}/>` : ''}</g>`;
  const bowV = (x, y1, y2) => `<path d="M${x} ${y1} Q${x - 110} ${(y1 + y2) / 2} ${x} ${y2}" fill="none" stroke="${OL}" stroke-width="26" stroke-linecap="round"/><path d="M${x} ${y1} Q${x - 110} ${(y1 + y2) / 2} ${x} ${y2}" fill="none" stroke="#a8641e" stroke-width="14" stroke-linecap="round"/>`;
  let W = 760, H = 1160, body = '';
  if (pose === 'stand') body = `${quiver}${legs}${dhoti}${torso}${bowV(214, 520, 1040)}<path d="M214 520 L214 1040" ${ln(3, '#f4ecd0')}/>${arm(256, 12)}${arm(504, -8)}${head(0)}`;
  else if (pose === 'aim') { W = 960; body = `<g transform="translate(200 0)">${quiver}${legs}${dhoti}${torso}${head(-4)}</g>
    ${bowV(150, 300, 840)}<path d="M150 300 L560 590 L150 840" ${ln(3, '#f4ecd0')}/><path d="M560 590 L40 590" ${ln(8, '#d8b46a')}/><path d="M40 590 l40 -18 l0 36 Z" fill="#9adfff" stroke="${OL}" stroke-width="4"/>
    <g transform="translate(456 400) rotate(72)"><path d="M-38 0 Q-46 160 -30 300 L30 300 Q42 160 38 0 Z" ${st(sk)}/><ellipse cx="0" cy="320" rx="32" ry="28" ${st(sk)}/></g>
    <g transform="translate(714 400) rotate(60)"><path d="M-38 0 Q-46 90 -30 170 L30 170 Q42 90 38 0 Z" ${st(sk)}/><g transform="translate(0 170) rotate(64)"><path d="M-30 0 Q-34 80 -20 150 L22 150 Q32 80 26 0 Z" ${st(sk)}/><ellipse cx="0" cy="166" rx="28" ry="24" ${st(sk)}/></g></g>`; }
  else if (pose === 'meditate') body = `<g transform="translate(0 300)"><path d="M150 650 Q380 590 610 650 Q660 760 540 790 L220 790 Q100 760 150 650 Z" ${st('#f08a1a')}/><path d="M200 700 Q380 660 560 700" ${ln(10, '#c8281a')}/>
    <ellipse cx="250" cy="770" rx="56" ry="26" ${st(sk)}/><ellipse cx="510" cy="770" rx="56" ry="26" ${st(sk)}/>
    ${torso.replace('Q380 640 266 616', 'Q380 650 266 626')}<path d="M256 602 Q380 636 504 602 L504 638 Q380 670 256 638 Z" ${st('url(#gold)', 5)}/>
    <g transform="translate(256 400) rotate(-6)"><path d="M-38 0 Q-46 110 -30 210 L30 210 Q42 110 38 0 Z" ${st(sk)}/><path d="M-34 70 L34 70" ${ln(12, '#f4b62e')}/><g transform="translate(0 200) rotate(-62)"><path d="M-28 0 Q-34 80 -20 150 L22 150 Q32 80 26 0 Z" ${st(sk)}/><ellipse cx="0" cy="164" rx="30" ry="24" ${st(sk)}/></g></g>
    <g transform="translate(504 400) rotate(6)"><path d="M-38 0 Q-46 110 -30 210 L30 210 Q42 110 38 0 Z" ${st(sk)}/><path d="M-34 70 L34 70" ${ln(12, '#f4b62e')}/><g transform="translate(0 200) rotate(62)"><path d="M-28 0 Q-34 80 -20 150 L22 150 Q32 80 26 0 Z" ${st(sk)}/><ellipse cx="0" cy="164" rx="30" ry="24" ${st(sk)}/></g></g>
    ${head(0)}</g>`;
  else body = `${quiver}${legs}${dhoti}${torso}<path d="M256 410 Q210 480 270 540 L370 520 L380 470 Q320 480 300 440 Z" ${st(sk)}/><path d="M504 410 Q550 480 490 540 L390 520 L380 470 Q440 480 460 440 Z" ${st(sk)}/>
    <path d="M356 520 Q350 430 380 396 Q410 430 404 520 Q380 534 356 520 Z" ${st(sk)}/>${head(6)}`;
  return svg(W, H, body);
}
export const mother = () => draupadi().replaceAll('#a81e3a', '#5a2a7a').replaceAll('#c8285a', '#7a3a9a').replace('<path d="M160 150 Q150 60', '<path fill-opacity="1" d="M160 150 Q150 60').replaceAll('fill="#1b1410"', 'fill="#5a524c"');
export const ghatotkacha = () => bhim({ pose: 'proud' }).replace('width="760" height="1160" viewBox="0 0 760 1160"', 'width="860" height="1160" viewBox="0 0 860 1160"').replaceAll('#c98a58', '#6e4a3a').replaceAll('#a86c40', '#4e3226').replaceAll('#2a8a4a', '#5a2a1a');
// old brahmin (Krishna in disguise): white dhoti, saffron shawl, shikha, white beard, staff
export function brahmin() {
  const W = 620, H = 1160, sk = '#d89a6a';
  return svg(W, H, `<path d="M520 260 L540 1130" ${ln(22, OL)}/><path d="M520 260 L540 1130" ${ln(12, '#a8743a')}/>
    <path d="M200 1060 Q196 1104 220 1112 L290 1112 Q296 1090 286 1066 Z M330 1066 Q320 1090 326 1112 L396 1112 Q420 1104 412 1060 Z" ${st('#8a5a2a')}/>
    <path d="M200 600 Q180 800 200 1070 L290 1070 L306 760 L322 1070 L412 1070 Q432 800 410 600 Z" ${st('#f6f2e8')}/><path d="M306 640 L306 1000" ${ln(5, '#c8c0a8')}/>
    <path d="M190 380 Q306 330 420 380 L430 620 L180 620 Z" ${st(sk)}/><path d="M220 380 Q306 520 410 620" ${ln(5, '#f6f2e8')}/>
    <path d="M180 380 Q306 300 432 380 Q470 520 430 640 L380 640 Q400 480 306 420 Q210 480 232 640 L180 640 Q140 520 180 380 Z" ${st('#f08a1a')}/>
    <path d="M430 400 Q500 470 520 520 L490 560 Q450 500 410 480 Z" ${st(sk)}/><ellipse cx="514" cy="540" rx="28" ry="26" ${st(sk)}/>
    <path d="M250 440 Q306 470 362 440" ${ln(9, '#6a3a1a')}/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${256 + i * 16}" cy="${444 + Math.sin(i / 6 * Math.PI) * 26}" r="7" fill="#6a3a1a"/>`).join('')}
    <g transform="translate(306 230)"><ellipse cx="-82" cy="10" rx="18" ry="26" ${st(sk)}/><ellipse cx="82" cy="10" rx="18" ry="26" ${st(sk)}/>
      <path d="M-82 -10 Q-86 -100 0 -106 Q86 -100 82 -10 Q84 80 0 96 Q-84 80 -82 -10 Z" ${st(sk)}/><path d="M0 -106 Q-10 -150 18 -170" ${ln(10)}/>
      <path d="M-70 30 Q-80 150 0 190 Q80 150 70 30 Q40 60 0 56 Q-40 60 -70 30 Z" ${st('#f4f2ee', 5)}/><path d="M-40 44 Q0 30 40 44 Q20 56 0 52 Q-20 56 -40 44 Z" fill="#f4f2ee" stroke="${OL}" stroke-width="4"/>
      ${eye(-32, -6, 0.6, 1)}${eye(32, -6, 0.6, 1)}<path d="M-56 -34 Q-32 -44 -10 -36 M10 -36 Q32 -44 56 -34" ${ln(8, '#f4f2ee')}/>
      <path d="M-40 -66 L40 -66 M-40 -56 L40 -56 M-40 -46 L40 -46" ${ln(5, '#f6f2e8')}/><circle cx="0" cy="-56" r="7" fill="#e0262e"/></g>`);
}
// krishna({ pose }) — 'flute' | 'bless' (right palm raised) | 'ask' (right hand open, held forward)
export function krishna({ pose = 'flute' } = {}) {
  const W = 760, H = 1160, sk = '#3f78d0', skd = '#2c5aa8';
  const feather = `<g transform="translate(470 40) rotate(24)"><path d="M0 120 Q-34 40 0 -40 Q34 40 0 120 Z" ${st('#1e9a6a', 5)}/><ellipse cx="0" cy="-2" rx="20" ry="30" fill="#2f7fe0" stroke="${OL}" stroke-width="4"/><ellipse cx="0" cy="0" rx="10" ry="15" fill="#1b2a6a"/><circle cx="0" cy="0" r="5" fill="#ffd23f"/></g>`;
  const head = `<g transform="translate(380 230)"><ellipse cx="-86" cy="16" rx="20" ry="28" ${st(sk)}/><ellipse cx="86" cy="16" rx="20" ry="28" ${st(sk)}/>
    <path d="M-86 -10 Q-90 -104 0 -110 Q90 -104 86 -10 Q88 86 0 104 Q-88 86 -86 -10 Z" ${st(sk)}/>
    <path d="M-96 30 Q-110 -100 -20 -116 L20 -116 Q110 -100 96 30 Q80 -60 0 -70 Q-80 -60 -96 30 Z" fill="#1b1410"/>
    ${eye(-34, -2, 0.66, pose === 'flute' ? 1 : 0)}${eye(34, -2, 0.66, pose === 'flute' ? 1 : 0)}<path d="M-60 -30 Q-36 -42 -12 -32 M12 -32 Q36 -42 60 -30" ${ln(8)}/>
    <path d="M-10 -66 L0 -20 L10 -66" fill="#ffd23f" stroke="${OL}" stroke-width="3"/><path d="M-3 -40 L0 -26 L3 -40" fill="#e0262e"/>
    <path d="M-28 58 Q0 82 28 58" ${ln(6, '#7a1e24')}/><ellipse cx="-52" cy="44" rx="20" ry="12" fill="url(#cheek)"/><ellipse cx="52" cy="44" rx="20" ry="12" fill="url(#cheek)"/>
    <path d="M-86 36 l-6 30 l12 0 Z M86 36 l6 30 l-12 0 Z" fill="#f4b62e" stroke="${OL}" stroke-width="3"/>
    <path d="M-92 -50 Q0 -90 92 -50 L86 -84 Q0 -120 -86 -84 Z" ${st('url(#gold)', 5)}/><circle cx="0" cy="-92" r="12" ${st('#e23b4a', 4)}/></g>`;
  const torso = `<path d="M256 400 Q284 336 380 332 Q476 336 504 400 Q526 500 494 616 Q380 640 266 616 Q234 500 256 400 Z" ${st(sk)}/>
    <path d="M286 360 Q380 450 474 360" ${ln(13, '#f4b62e')}/><path d="M270 380 Q380 640 490 380" fill="none" stroke="${OL}" stroke-width="20"/><path d="M270 380 Q380 640 490 380" fill="none" stroke="#ff7aa0" stroke-width="12" stroke-dasharray="14 10"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const k = i / 8, x = 270 + 220 * k, y = 380 + 4 * 260 * k * (1 - k); return `<circle cx="${x}" cy="${y}" r="9" fill="#ffd23f" stroke="${OL}" stroke-width="3"/>`; }).join('')}`;
  const dhoti = `<path d="M262 606 Q240 740 256 860 Q300 1000 290 1070 L360 1070 L380 820 L400 1070 L470 1070 Q460 1000 504 860 Q520 740 498 606 Z" ${st('url(#silk)')}/>
    <path d="M256 602 Q380 636 504 602 L504 638 Q380 670 256 638 Z" ${st('#c8281a', 5)}/><path d="M300 640 Q330 840 300 1020 M460 640 Q430 840 460 1020" ${ln(5, '#c47f12')}/>`;
  const legs = `<path d="M290 1060 Q282 1100 300 1112 L366 1112 Q372 1088 362 1062 Z M398 1062 Q388 1088 394 1112 L460 1112 Q478 1100 470 1060 Z" ${st(sk)}/>
    <path d="M290 1062 L362 1062 M398 1062 L470 1062" ${ln(8, '#f4b62e')}/>`;
  const arm = (x, r) => `<g transform="translate(${x} 400) rotate(${r})"><path d="M-38 0 Q-46 110 -30 210 L30 210 Q42 110 38 0 Z" ${st(sk)}/><path d="M-34 70 L34 70" ${ln(12, '#f4b62e')}/><path d="M-28 200 Q-34 290 -20 360 L22 360 Q32 290 26 200 Z" ${st(sk)}/><path d="M-24 340 L24 340" ${ln(10, '#f4b62e')}/><ellipse cx="0" cy="378" rx="30" ry="26" ${st(sk)}/></g>`;
  const palm = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-34 40 Q-40 -20 -30 -60 Q-24 -74 -16 -60 L-14 -84 Q-8 -98 0 -86 L2 -90 Q10 -102 16 -88 L18 -76 Q26 -86 32 -72 L34 0 Q30 46 0 54 Q-28 52 -34 40 Z" ${st(sk)}/><circle cx="0" cy="0" r="12" fill="#e23b4a" opacity="0.7"/></g>`;
  let body = `${legs}${dhoti}${torso}`;
  if (pose === 'flute') body += `<path d="M180 470 L560 400" fill="none" stroke="${OL}" stroke-width="30" stroke-linecap="round"/><path d="M180 470 L560 400" fill="none" stroke="#a8641e" stroke-width="18" stroke-linecap="round"/>${[0, 1, 2, 3].map((i) => `<circle cx="${300 + i * 40}" cy="${448 - i * 7.4}" r="5" fill="${OL}"/>`).join('')}
    <path d="M560 400 l20 -10 l10 30 Z" fill="#ff7aa0" stroke="${OL}" stroke-width="3"/>
    <g transform="translate(256 400) rotate(36)"><path d="M-38 0 Q-46 70 -30 140 L30 140 Q42 70 38 0 Z" ${st(sk)}/><g transform="translate(0 140) rotate(-120)"><path d="M-28 0 Q-34 60 -20 120 L22 120 Q32 60 26 0 Z" ${st(sk)}/><ellipse cx="0" cy="130" rx="28" ry="24" ${st(sk)}/></g></g>
    <g transform="translate(504 400) rotate(-20)"><path d="M-38 0 Q-46 70 -30 140 L30 140 Q42 70 38 0 Z" ${st(sk)}/><g transform="translate(0 140) rotate(110)"><path d="M-28 0 Q-34 60 -20 120 L22 120 Q32 60 26 0 Z" ${st(sk)}/><ellipse cx="0" cy="130" rx="28" ry="24" ${st(sk)}/></g></g>`;
  const limb = (d) => `<path d="${d}" fill="none" stroke="${OL}" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${sk}" stroke-width="64" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (pose === 'bless') body += `${arm(256, 8)}${limb('M500 420 L640 560 L650 410')}<path d="M622 470 L676 470" ${ln(12, '#f4b62e')}/>${palm(652, 360, 6)}`;
  else if (pose === 'ask') body += `${arm(256, 8)}${limb('M500 420 L600 580 L690 540')}<path d="M630 528 L650 580" ${ln(12, '#f4b62e')}/><ellipse cx="706" cy="530" rx="40" ry="26" transform="rotate(-20 706 530)" ${st(sk)}/>`;
  return svg(W, H, `${feather}${body}${head}`);
}
// Shyam baba — the revered sheesh (face) as worshipped at Khatu: dark face, big eyes, gold crown, flower garlands
export function shyam() {
  const W = 900, H = 1000;
  return svg(W, H, `${[...Array(26)].map((_, i) => { const a = Math.PI * (0.08 + 0.84 * i / 25), r = 360; return `<circle cx="${450 - Math.cos(a) * r}" cy="${560 + Math.sin(a) * r * 0.9}" r="34" ${st(i % 2 ? '#ff9a1a' : '#ff5a7a', 5)}/>`; }).join('')}
    <path d="M190 560 Q190 330 450 320 Q710 330 710 560 Q710 820 450 840 Q190 820 190 560 Z" ${st('#2c3450')}/>
    <path d="M260 600 Q250 420 450 410 Q650 420 640 600" fill="none" stroke="#3e4a6e" stroke-width="16"/>
    <g transform="translate(360 560)"><path d="M-80 0 Q0 -66 80 0 Q0 56 -80 0 Z" fill="#fff" stroke="${OL}" stroke-width="7"/><circle cx="6" cy="0" r="34" fill="#1a1010"/><circle cx="18" cy="-12" r="10" fill="#fff"/><path d="M-84 -4 Q0 -80 84 -4" ${ln(10, '#0a0a10')}/></g>
    <g transform="translate(540 560)"><path d="M-80 0 Q0 -66 80 0 Q0 56 -80 0 Z" fill="#fff" stroke="${OL}" stroke-width="7"/><circle cx="-6" cy="0" r="34" fill="#1a1010"/><circle cx="6" cy="-12" r="10" fill="#fff"/><path d="M-84 -4 Q0 -80 84 -4" ${ln(10, '#0a0a10')}/></g>
    <path d="M430 470 L450 520 L470 470 Z" fill="#ff3a2a"/><path d="M420 440 L450 450 L480 440" ${ln(10, '#ffd23f')}/>
    <path d="M330 720 Q390 690 450 712 Q510 690 570 720 Q520 740 450 728 Q380 740 330 720 Z" fill="#f4f0e8" stroke="${OL}" stroke-width="5"/><path d="M400 770 Q450 790 500 770" ${ln(8, '#c8283a')}/>
    <g transform="translate(450 330) scale(1.6)">${crownSmall()}</g>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<circle cx="${250 + i * 40}" cy="${860 + 30 * Math.sin(i / 10 * Math.PI)}" r="20" ${st(i % 2 ? '#ffd23f' : '#ff7a1a', 4)}/>`).join('')}`);
}
// devotee with folded hands; nishan = carries the saffron Shyam flag
export function devotee({ c = '#e2382e', sk = '#c98a58', female = false, nishan = false } = {}) {
  const W = 460, H = 1100;
  return svg(W, H, `${nishan ? `<path d="M330 40 L330 760" ${ln(14)}/><path d="M330 40 L330 760" ${ln(7, '#a8743a')}/><path d="M330 50 L450 90 L330 140 Z" ${st('#ff8a1a', 5)}/><circle cx="380" cy="94" r="12" fill="#c8281a"/>` : ''}
    <path d="M160 1050 Q150 1090 176 1094 L220 1094 Q226 1070 216 1050 Z M244 1050 Q234 1070 240 1094 L284 1094 Q310 1090 300 1050 Z" ${st('#5a3a22')}/>
    ${female ? `<path d="M130 470 Q110 760 120 1060 L340 1060 Q350 760 330 470 Z" ${st(c)}/><path d="M120 1030 L340 1030" ${ln(14, '#f4b62e')}/>` : `<path d="M150 600 Q140 820 160 1056 L222 1056 L230 760 L238 1056 L300 1056 Q320 820 310 600 Z" ${st('#f6f2e8')}/>`}
    <path d="M140 330 Q230 290 320 330 L336 620 L124 620 Z" ${st(female ? c : c)}/>${female ? `<path d="M140 330 Q220 460 330 600" ${ln(18, '#f4b62e')}/>` : ''}
    <path d="M150 350 Q120 420 170 470 L224 456 L230 420 Q190 424 186 380 Z" ${st(sk)}/><path d="M310 350 Q340 420 290 470 L236 456 L230 420 Q270 424 274 380 Z" ${st(sk)}/>
    <path d="M214 460 Q210 380 230 352 Q250 380 246 460 Q230 470 214 460 Z" ${st(sk)}/>
    <g transform="translate(230 200)"><path d="M-66 0 Q-70 -80 0 -86 Q70 -80 66 0 Q68 70 0 80 Q-68 70 -66 0 Z" ${st(sk)}/>
      ${female ? `<path d="M-70 10 Q-80 -96 0 -96 Q80 -96 70 10 Q60 -50 0 -56 Q-60 -50 -70 10 Z" fill="#1b1410"/><path d="M-70 0 Q-90 140 -60 170 L-40 60 Z" fill="#1b1410"/>` : `<path d="M-66 -10 Q-70 -86 0 -90 Q70 -86 66 -10 Q50 -56 0 -60 Q-50 -56 -66 -10 Z" fill="#1b1410"/>`}
      <path d="M-40 6 Q-26 16 -12 6 M12 6 Q26 16 40 6" ${ln(6)}/><path d="M-20 40 Q0 56 20 40" ${ln(5, '#7a1e24')}/><path d="M-5 -40 L0 -18 L5 -40" fill="#e0262e"/></g>`);
}

// ---------- added for the Ramanujan story ----------
const RSK = '#8a5a3a', RSKD = '#6e4428';
function rHead({ x = 380, y = 230, s = 1, closed = false, mouth = 'smile', look = 0, boy = false, rot = 0 } = {}) {
  const m = mouth === 'open' ? `<path d="M-30 52 Q0 92 30 52 Q0 62 -30 52 Z" fill="#5a1a14" stroke="${OL}" stroke-width="5"/>` : mouth === 'sad' ? `<path d="M-24 66 Q0 52 24 66" ${ln(6, '#4a1a10')}/>` : `<path d="M-28 56 Q0 78 28 56" ${ln(6, '#4a1a10')}/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <ellipse cx="-92" cy="12" rx="20" ry="28" ${st(RSK)}/><ellipse cx="92" cy="12" rx="20" ry="28" ${st(RSK)}/>
    <path d="M-92 -10 Q-96 -104 0 -112 Q96 -104 92 -10 Q96 96 0 110 Q-96 96 -92 -10 Z" ${st(RSK)}/>
    <path d="M-96 -2 Q-104 -110 -10 -120 Q90 -122 96 -10 Q84 -70 10 -78 Q-20 -60 -60 -66 Q-86 -48 -96 -2 Z" fill="#141010"/>
    ${boy ? `<path d="M30 -116 Q60 -150 40 -176 Q70 -160 56 -116 Z" fill="#141010"/>` : ''}
    ${closed ? `<path d="M-58 4 Q-36 18 -14 4 M14 4 Q36 18 58 4" ${ln(7)}/>` : `${eye(-36, 0, 0.72, look)}${eye(36, 0, 0.72, look)}`}
    <path d="M-62 -30 Q-38 -42 -14 -32 M14 -32 Q38 -42 62 -30" ${ln(8)}/>
    <path d="M-14 -40 L-10 -64 M14 -40 L10 -64 M-14 -40 Q0 -30 14 -40" ${ln(7, '#f6f2ea')}/><path d="M0 -40 L0 -66" ${ln(6, '#e0262e')}/>
    <path d="M-6 16 Q-10 34 0 38 Q10 34 6 16" ${ln(4, RSKD)}/>
    <ellipse cx="-56" cy="40" rx="20" ry="12" fill="url(#cheek)"/><ellipse cx="56" cy="40" rx="20" ry="12" fill="url(#cheek)"/>${m}</g>`;
}
const rArm = (x, y, r, sk, sleeve, len = 1) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-36 0 Q-44 ${100 * len} -28 ${200 * len} L28 ${200 * len} Q40 ${100 * len} 36 0 Z" ${st(sleeve)}/><path d="M-26 ${196 * len} Q-30 ${270 * len} -18 ${330 * len} L20 ${330 * len} Q28 ${270 * len} 24 ${196 * len} Z" ${st(sleeve)}/><ellipse cx="0" cy="${346 * len}" rx="28" ry="24" ${st(sk)}/></g>`;
// ramanujan({ pose }) — 'boy' | 'stand' | 'sit' (writing on a slate) | 'sleep' (lying, dreaming) | 'coat' (Cambridge suit) | 'shawl' (ill, sad) | 'idea' (ill, finger up, eyes bright)
export function ramanujan({ pose = 'stand' } = {}) {
  const shirt = '#f6f2ea', vesh = '#f2ecdc', suit = '#2c3242', shawl = '#8a8a96';
  if (pose === 'sleep') return svg(1200, 460, `<path d="M40 380 L1160 380 L1160 430 L40 430 Z" ${st('#c8a050')}/><path d="M60 300 Q200 250 300 290 L300 380 L60 380 Z" ${st('#f6f2ea')}/>
    <path d="M300 250 Q700 200 1120 270 Q1160 330 1120 380 L300 380 Z" ${st('#b8483a')}/><path d="M340 280 Q700 240 1100 300 M360 330 Q700 300 1110 350" ${ln(6, '#e8b84a')}/>${rHead({ x: 190, y: 270, s: 0.72, closed: true, rot: -84 })}`);
  if (pose === 'boy') return svg(560, 980, `<path d="M180 940 Q170 970 196 976 L250 976 Q256 956 246 940 Z M310 940 Q300 956 306 976 L360 976 Q386 970 376 940 Z" ${st(RSK)}/>
    <path d="M150 560 Q140 760 160 950 L400 950 Q420 760 410 560 Z" ${st(vesh)}/><path d="M160 930 L400 930" ${ln(10, '#e8b84a')}/>
    <path d="M150 380 Q280 340 410 380 L420 590 L140 590 Z" ${st(shirt)}/>${rArm(152, 392, 10, RSK, shirt, 0.62)}${rArm(408, 392, -10, RSK, shirt, 0.62)}${rHead({ x: 280, y: 230, s: 1.0, boy: true })}`);
  if (pose === 'sit') return svg(820, 900, `<path d="M120 700 Q410 640 700 700 Q750 800 620 840 L200 840 Q70 800 120 700 Z" ${st(vesh)}/><path d="M160 760 Q410 720 660 760" ${ln(8, '#e8b84a')}/>
    <path d="M250 440 Q410 400 570 440 L590 720 L230 720 Z" ${st(shirt)}/>
    <g transform="translate(262 460) rotate(-24)"><path d="M-34 0 Q-40 90 -26 170 L26 170 Q38 90 34 0 Z" ${st(shirt)}/><g transform="translate(0 166) rotate(-70)"><path d="M-24 0 Q-28 70 -16 130 L18 130 Q26 70 22 0 Z" ${st(shirt)}/><ellipse cx="0" cy="146" rx="26" ry="22" ${st(RSK)}/></g></g>
    <g transform="translate(558 460) rotate(24)"><path d="M-34 0 Q-40 90 -26 170 L26 170 Q38 90 34 0 Z" ${st(shirt)}/><g transform="translate(0 166) rotate(70)"><path d="M-24 0 Q-28 70 -16 130 L18 130 Q26 70 22 0 Z" ${st(shirt)}/><ellipse cx="0" cy="146" rx="26" ry="22" ${st(RSK)}/><path d="M0 146 L-30 190" ${ln(10, '#f6f2ea')}/></g></g>
    ${rHead({ x: 410, y: 290, s: 1.0, look: 0, mouth: 'smile' })}`);
  if (pose === 'shawl' || pose === 'idea') return svg(820, 980, `<path d="M150 520 Q130 760 170 960 L650 960 Q690 760 670 520 Q560 420 410 420 Q260 420 150 520 Z" ${st(shawl)}/>
    <path d="M200 560 Q410 640 620 560 M190 700 Q410 780 630 700 M200 840 Q410 900 620 840" ${ln(6, '#6a6a76')}/><path d="M300 440 Q410 520 520 440" ${ln(10, '#5a5a66')}/>
    ${pose === 'idea' ? `<g transform="translate(560 640) rotate(-150)"><path d="M-34 0 Q-40 120 -24 230 L26 230 Q38 120 34 0 Z" ${st(shawl)}/></g><ellipse cx="640" cy="440" rx="30" ry="34" ${st(RSK)}/><path d="M636 412 L640 340" fill="none" stroke="${OL}" stroke-width="30" stroke-linecap="round"/><path d="M636 412 L640 340" fill="none" stroke="${RSK}" stroke-width="18" stroke-linecap="round"/>
      <path d="M680 300 l20 -24 M700 340 l30 -4 M660 290 l4 -30" ${ln(6, '#ffd23f')}/>` : `<ellipse cx="350" cy="620" rx="34" ry="28" ${st(RSK)}/><ellipse cx="470" cy="620" rx="34" ry="28" ${st(RSK)}/>`}
    ${rHead({ x: 410, y: 300, s: 1.0, mouth: pose === 'idea' ? 'open' : 'sad', look: pose === 'idea' ? 1 : -0.4 })}`);
  if (pose === 'coat') return svg(760, 1160, `<path d="M270 1060 Q262 1100 286 1112 L352 1112 Q358 1088 346 1062 Z M414 1062 Q402 1088 408 1112 L474 1112 Q498 1100 490 1060 Z" ${st('#1a1a1a')}/>
    <path d="M276 640 Q266 860 282 1066 L352 1066 L380 760 L408 1066 L478 1066 Q494 860 484 640 Z" ${st('#3a4050')}/>
    <path d="M236 380 Q380 330 524 380 Q548 520 520 680 L240 680 Q212 520 236 380 Z" ${st(suit)}/><path d="M330 350 L380 520 L430 350 Z" fill="#f6f2ea" stroke="${OL}" stroke-width="5"/><path d="M372 380 L388 380 L392 480 L380 500 L368 480 Z" fill="#8a2a2a" stroke="${OL}" stroke-width="4"/>
    <path d="M330 350 L380 520 L340 560 L300 400 Z M430 350 L380 520 L420 560 L460 400 Z" ${st('#232838', 5)}/>
    ${rArm(240, 400, 12, RSK, suit)}${rArm(520, 400, -12, RSK, suit)}${rHead({ x: 380, y: 230 })}`);
  // stand: white shirt, veshti, a ledger under the arm
  return svg(760, 1160, `<path d="M270 1060 Q262 1100 286 1112 L352 1112 Q358 1088 346 1062 Z M414 1062 Q402 1088 408 1112 L474 1112 Q498 1100 490 1060 Z" ${st(RSK)}/>
    <path d="M250 620 Q236 860 256 1070 L504 1070 Q524 860 510 620 Z" ${st(vesh)}/><path d="M256 1050 L504 1050" ${ln(10, '#e8b84a')}/>
    <path d="M236 380 Q380 330 524 380 L536 650 L224 650 Z" ${st(shirt)}/><rect x="470" y="520" width="120" height="170" rx="8" transform="rotate(8 530 600)" ${st('#7a3a2a')}/>
    ${rArm(240, 400, 10, RSK, shirt)}${rArm(520, 400, -14, RSK, shirt)}${rHead({ x: 380, y: 230 })}`);
}
// hardy({ pose }) — 'read' (letter in hands, astonished) | 'stand' (overcoat + hat)
export function hardy({ pose = 'read' } = {}) {
  const sk = '#f0c8a8', hair = '#3a2a1e', tweed = '#7a6a54';
  const head = (open) => `<g transform="translate(380 230)"><ellipse cx="-80" cy="14" rx="18" ry="26" ${st(sk)}/><ellipse cx="80" cy="14" rx="18" ry="26" ${st(sk)}/>
    <path d="M-80 -10 Q-84 -110 0 -116 Q84 -110 80 -10 Q80 100 0 112 Q-80 100 -80 -10 Z" ${st(sk)}/>
    ${pose === 'stand' ? `<path d="M-110 -60 Q0 -86 110 -60 L96 -76 Q90 -170 0 -176 Q-90 -170 -96 -76 Z" ${st('#2a2a30')}/><path d="M-90 -80 Q0 -96 90 -80" ${ln(12, '#8a2a2a')}/>` : `<path d="M-84 -6 Q-96 -112 -20 -124 Q70 -128 86 -40 Q60 -84 10 -86 Q-30 -64 -84 -6 Z" fill="${hair}"/>`}
    ${eye(-32, -2, open ? 0.78 : 0.66)}${eye(32, -2, open ? 0.78 : 0.66)}<path d="M-58 ${open ? -44 : -34} Q-34 ${open ? -56 : -44} -12 ${open ? -46 : -36} M12 ${open ? -46 : -36} Q34 ${open ? -56 : -44} 58 ${open ? -44 : -34}" ${ln(7, hair)}/>
    <path d="M-4 10 Q-12 40 0 46 Q12 40 4 10" ${ln(4, '#c89a80')}/>${open ? `<ellipse cx="0" cy="72" rx="18" ry="22" fill="#5a1a14" stroke="${OL}" stroke-width="5"/>` : `<path d="M-24 70 Q0 82 24 70" ${ln(5, '#8a3a30')}/>`}</g>`;
  const legs = `<path d="M280 1060 Q272 1100 296 1112 L356 1112 Q362 1088 350 1062 Z M410 1062 Q398 1088 404 1112 L464 1112 Q488 1100 480 1060 Z" ${st('#1a1410')}/><path d="M286 640 Q276 860 290 1066 L356 1066 L380 760 L404 1066 L470 1066 Q484 860 474 640 Z" ${st('#4a4a52')}/>`;
  if (pose === 'stand') return svg(760, 1160, `${legs}<path d="M226 370 Q380 320 534 370 Q560 640 540 900 L220 900 Q200 640 226 370 Z" ${st('#4a3a2e')}/><path d="M380 380 L380 900" ${ln(5, '#2a1e16')}/>${[460, 560, 660].map((y) => `<circle cx="400" cy="${y}" r="9" fill="#1a1410"/>`).join('')}
    ${rArm(232, 390, 8, sk, '#4a3a2e')}${rArm(528, 390, -8, sk, '#4a3a2e')}<path d="M340 344 L380 400 L420 344" ${st('#f6f2ea', 5)}/>${head(false)}`);
  return svg(860, 1160, `${legs}<path d="M236 380 Q380 330 524 380 Q548 520 520 680 L240 680 Q212 520 236 380 Z" ${st(tweed)}/><path d="M330 350 L380 470 L430 350 Z" fill="#f6f2ea" stroke="${OL}" stroke-width="5"/><path d="M374 370 L386 370 L390 450 L380 466 L370 450 Z" fill="#2a4a7a"/>
    <g transform="translate(250 400) rotate(-38)"><path d="M-36 0 Q-44 100 -28 190 L28 190 Q40 100 36 0 Z" ${st(tweed)}/><g transform="translate(0 186) rotate(-80)"><path d="M-26 0 Q-30 80 -18 140 L20 140 Q28 80 24 0 Z" ${st(tweed)}/><ellipse cx="0" cy="156" rx="28" ry="24" ${st(sk)}/></g></g>
    <g transform="translate(510 400) rotate(38)"><path d="M-36 0 Q-44 100 -28 190 L28 190 Q40 100 36 0 Z" ${st(tweed)}/><g transform="translate(0 186) rotate(80)"><path d="M-26 0 Q-30 80 -18 140 L20 140 Q28 80 24 0 Z" ${st(tweed)}/><ellipse cx="0" cy="156" rx="28" ry="24" ${st(sk)}/></g></g>
    <g transform="translate(380 560) rotate(-4)"><rect x="-170" y="-110" width="340" height="230" ${st('#fbf6e8', 5)}/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-140 ${-80 + i * 34} L${60 + 70 * Math.sin(i * 2)} ${-80 + i * 34}" ${ln(5, '#3a4a8a')}/>`).join('')}<text x="40" y="-70" font-size="34" font-family="serif" fill="#3a4a8a">∑ π ∞</text></g>
    ${head(true)}`);
}

// ---------- added for the Hachiko story ----------
const FUR = '#f4e6c8', FURD = '#dcc49c', EAR = '#e8a890';
function dogHead(x, y, s = 1, { closed = false, happy = false, droop = true, rot = 0 } = {}) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M-60 -60 L-74 -150 L-10 -96 Z" ${st(FUR)}/><path d="M-56 -76 L-64 -130 L-26 -98 Z" fill="${EAR}"/>
    ${droop ? `<path d="M40 -86 Q110 -120 120 -60 Q90 -60 60 -50 Z" ${st(FUR)}/>` : `<path d="M40 -96 L70 -160 L96 -70 Z" ${st(FUR)}/>`}
    <path d="M-90 -10 Q-96 -100 0 -104 Q90 -100 96 -10 Q100 60 40 80 L-40 80 Q-96 60 -90 -10 Z" ${st(FUR)}/>
    <path d="M30 10 Q150 0 170 40 Q170 80 120 86 Q60 90 30 70 Z" ${st(FUR)}/><path d="M60 70 Q110 76 150 64" ${ln(4, FURD)}/>
    <ellipse cx="166" cy="34" rx="18" ry="14" fill="#1a1412"/><circle cx="160" cy="28" r="4" fill="#fff" opacity="0.7"/>
    ${happy ? `<path d="M100 84 Q130 120 150 80" fill="#e0505a" stroke="${OL}" stroke-width="5"/>` : `<path d="M110 82 Q130 90 150 76" ${ln(5)}/>`}
    ${closed ? `<path d="M10 -16 Q30 -4 50 -16" ${ln(7)}/><path d="M-50 -16 Q-34 -4 -18 -16" ${ln(7)}/>` : `<ellipse cx="36" cy="-16" rx="13" ry="15" fill="#1a1210"/><circle cx="40" cy="-21" r="5" fill="#fff"/><ellipse cx="-34" cy="-16" rx="12" ry="14" fill="#1a1210"/><circle cx="-30" cy="-21" r="4" fill="#fff"/>`}
    <path d="M18 -46 Q36 -54 56 -44 M-52 -44 Q-36 -52 -18 -46" ${ln(5, FURD)}/><ellipse cx="-56" cy="36" rx="16" ry="9" fill="url(#cheek)"/></g>`;
}
// hachiko({ pose }) — 'sit' | 'walk' | 'jump' | 'lie' | 'puppy' | 'look' (sitting, head turned up toward the station)
export function hachiko({ pose = 'sit' } = {}) {
  const tail = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-80 -40 -60 -110 Q-30 -150 20 -120 Q50 -90 20 -70 Q-10 -60 -10 -90 Q-30 -60 0 0 Z" ${st(FUR)}/><path d="M-40 -100 Q-10 -120 10 -100" ${ln(4, FURD)}/></g>`;
  if (pose === 'walk') return svg(1000, 720, `${tail(230, 300)}<path d="M200 330 Q220 230 420 240 L640 250 Q740 260 740 360 Q730 460 640 470 L280 470 Q190 450 200 330 Z" ${st(FUR)}/>
    <path d="M280 450 L250 660 L300 660 L330 470 Z M380 460 L400 660 L450 660 L430 470 Z M600 460 L580 660 L630 660 L650 460 Z M680 440 L720 650 L770 650 L720 430 Z" ${st(FUR)}/><path d="M250 660 L300 660 M400 660 L450 660 M580 660 L630 660 M720 650 L770 650" ${ln(10, FURD)}/>
    <path d="M330 300 Q450 330 600 300" ${ln(5, FURD)}/><path d="M650 300 L740 340" ${ln(18, '#c8281a')}/>${dogHead(760, 230, 0.95)}`);
  if (pose === 'jump') return svg(900, 1000, `${tail(250, 640)}<path d="M240 700 Q200 560 330 460 L520 300 Q600 260 640 340 Q660 420 560 500 L380 720 Q300 790 240 700 Z" ${st(FUR)}/>
    <path d="M260 700 L220 940 L280 940 L320 720 Z M360 700 L380 940 L440 940 L420 700 Z" ${st(FUR)}/><path d="M540 380 Q640 380 700 300 L730 330 Q680 430 560 450 Z M520 440 Q600 470 660 420 L690 450 Q620 520 520 500 Z" ${st(FUR)}/>
    <path d="M560 300 L640 340" ${ln(18, '#c8281a')}/>${dogHead(620, 210, 1.0, { happy: true, droop: false, rot: -14 })}`);
  if (pose === 'lie') return svg(1100, 520, `${tail(260, 330, 0.8)}<path d="M180 380 Q200 260 420 270 L700 290 Q800 300 800 380 Q800 450 700 460 L250 460 Q170 450 180 380 Z" ${st(FUR)}/>
    <path d="M700 430 L960 440 L960 480 L690 476 Z M640 440 L900 456 L900 494 L630 490 Z" ${st(FUR)}/>${dogHead(860, 360, 0.8, { closed: true, rot: 8 })}`);
  const s = pose === 'puppy' ? 0.82 : 1;
  return svg(760, 1000, `<g transform="translate(${pose === 'puppy' ? 60 : 0} ${pose === 'puppy' ? 140 : 0}) scale(${s})">${tail(250, 640)}
    <path d="M190 760 Q170 600 280 520 Q340 420 470 420 Q560 430 560 540 L560 900 L230 900 Q170 860 190 760 Z" ${st(FUR)}/><ellipse cx="300" cy="820" rx="120" ry="110" ${st(FUR)}/>
    <path d="M440 560 L430 930 L500 930 L510 560 Z M520 560 L520 930 L590 930 L580 560 Z" ${st(FUR)}/><path d="M430 930 L500 930 M520 930 L590 930" ${ln(10, FURD)}/><ellipse cx="300" cy="920" rx="90" ry="26" ${st(FUR)}/>
    <path d="M430 470 Q500 510 560 470" ${ln(18, '#c8281a')}/><circle cx="500" cy="500" r="12" fill="#e8b84a" stroke="${OL}" stroke-width="4"/>
    ${dogHead(470, 330, pose === 'puppy' ? 1.15 : 1.0, { droop: pose !== 'puppy', rot: pose === 'look' ? -16 : 0 })}</g>`);
}
// professor Ueno: round glasses, moustache, grey suit, hat — 'walk' (briefcase) | 'wave' | 'arms' (open arms) | 'hold' (cradling the puppy)
export function ueno({ pose = 'walk' } = {}) {
  const sk = '#e8c098', suit = '#5a5a62';
  const head = `<g transform="translate(380 230)"><ellipse cx="-80" cy="14" rx="18" ry="26" ${st(sk)}/><ellipse cx="80" cy="14" rx="18" ry="26" ${st(sk)}/>
    <path d="M-80 -10 Q-84 -100 0 -106 Q84 -100 80 -10 Q80 96 0 108 Q-80 96 -80 -10 Z" ${st(sk)}/>
    ${eye(-32, 0, 0.62, pose === 'arms' ? 0 : 0.6)}${eye(32, 0, 0.62, pose === 'arms' ? 0 : 0.6)}<circle cx="-32" cy="0" r="30" fill="none" stroke="${OL}" stroke-width="6"/><circle cx="32" cy="0" r="30" fill="none" stroke="${OL}" stroke-width="6"/><path d="M-2 0 L2 0" ${ln(6)}/>
    <path d="M-44 52 Q-20 40 0 50 Q20 40 44 52 Q24 64 0 58 Q-24 64 -44 52 Z" fill="#3a3a3a"/><path d="M-22 76 Q0 ${pose === 'arms' ? 96 : 86} 22 76" ${ln(5, '#8a3a30')}/>
    <path d="M-120 -60 Q0 -40 120 -60 Q100 -36 0 -40 Q-100 -36 -120 -60 Z" ${st('#3a3a40')}/><path d="M-80 -60 Q-80 -146 0 -150 Q80 -146 80 -60 Z" ${st('#3a3a40')}/><path d="M-80 -74 Q0 -86 80 -74" ${ln(12, '#1a1a1e')}/></g>`;
  const legs = `<path d="M280 1060 Q272 1100 296 1112 L356 1112 Q362 1088 350 1062 Z M410 1062 Q398 1088 404 1112 L464 1112 Q488 1100 480 1060 Z" ${st('#1a1410')}/><path d="M286 640 Q276 860 290 1066 L356 1066 L380 760 L404 1066 L470 1066 Q484 860 474 640 Z" ${st(suit)}/>`;
  const torso = `<path d="M236 380 Q380 330 524 380 Q548 520 520 680 L240 680 Q212 520 236 380 Z" ${st(suit)}/><path d="M330 350 L380 470 L430 350 Z" fill="#f6f2ea" stroke="${OL}" stroke-width="5"/><path d="M374 370 L386 370 L390 450 L380 466 L370 450 Z" fill="#7a2a2a"/>`;
  const arm = (x, r, hand = true) => `<g transform="translate(${x} 400) rotate(${r})"><path d="M-36 0 Q-44 100 -28 200 L28 200 Q40 100 36 0 Z" ${st(suit)}/><path d="M-26 196 Q-30 270 -18 330 L20 330 Q28 270 24 196 Z" ${st(suit)}/>${hand ? `<ellipse cx="0" cy="346" rx="28" ry="24" ${st(sk)}/>` : ''}</g>`;
  let body = legs + torso;
  if (pose === 'walk') body += `${arm(240, 10)}${arm(520, -6)}<rect x="500" y="740" width="150" height="110" rx="12" ${st('#6a3a1e')}/><path d="M545 740 Q575 700 605 740" ${ln(8)}/>`;
  else if (pose === 'wave') body += `${arm(240, 10)}<g transform="translate(520 400) rotate(-150)"><path d="M-36 0 Q-44 100 -28 200 L28 200 Q40 100 36 0 Z" ${st(suit)}/><g transform="translate(0 196) rotate(30)"><path d="M-26 0 Q-30 70 -18 130 L20 130 Q28 70 24 0 Z" ${st(suit)}/><ellipse cx="0" cy="148" rx="28" ry="26" ${st(sk)}/></g></g>`;
  else if (pose === 'arms') body += `<g transform="translate(240 400) rotate(110)"><path d="M-36 0 Q-44 100 -28 200 L28 200 Q40 100 36 0 Z" ${st(suit)}/><path d="M-26 196 Q-30 270 -18 330 L20 330 Q28 270 24 196 Z" ${st(suit)}/><ellipse cx="0" cy="346" rx="28" ry="24" ${st(sk)}/></g><g transform="translate(520 400) rotate(-110)"><path d="M-36 0 Q-44 100 -28 200 L28 200 Q40 100 36 0 Z" ${st(suit)}/><path d="M-26 196 Q-30 270 -18 330 L20 330 Q28 270 24 196 Z" ${st(suit)}/><ellipse cx="0" cy="346" rx="28" ry="24" ${st(sk)}/></g>`;
  else body += `<g transform="translate(240 400) rotate(-30)"><path d="M-36 0 Q-44 100 -28 200 L28 200 Q40 100 36 0 Z" ${st(suit)}/><g transform="translate(0 196) rotate(-70)"><path d="M-26 0 Q-30 70 -18 130 L20 130 Q28 70 24 0 Z" ${st(suit)}/><ellipse cx="0" cy="148" rx="28" ry="24" ${st(sk)}/></g></g><g transform="translate(520 400) rotate(30)"><path d="M-36 0 Q-44 100 -28 200 L28 200 Q40 100 36 0 Z" ${st(suit)}/><g transform="translate(0 196) rotate(70)"><path d="M-26 0 Q-30 70 -18 130 L20 130 Q28 70 24 0 Z" ${st(suit)}/><ellipse cx="0" cy="148" rx="28" ry="24" ${st(sk)}/></g></g>`;
  return svg(pose === 'arms' ? 1000 : pose === 'wave' ? 880 : 760, 1160, `<g transform="translate(${pose === 'arms' ? 120 : 0} 0)">${body}${head}</g>`);
}
// 1920s Tokyo commuters: kind = 'suit' | 'kimono' | 'student' | 'feed' (woman offering food)
export function commuter({ kind = 'suit', c = '#3a4a6a', sk = '#ecc8a0' } = {}) {
  const legs = `<path d="M296 1060 L360 1060 L362 1110 L290 1110 Z M400 1060 L464 1060 L470 1110 L398 1110 Z" ${st('#1a1410')}/>`;
  const face = (hat) => `<g transform="translate(380 230)"><path d="M-74 -10 Q-78 -96 0 -100 Q78 -96 74 -10 Q74 90 0 100 Q-74 90 -74 -10 Z" ${st(sk)}/>
    <path d="M-40 4 Q-28 12 -16 4 M16 4 Q28 12 40 4" ${ln(6)}/><path d="M-16 60 Q0 70 16 60" ${ln(5, '#8a3a30')}/>${hat}</g>`;
  if (kind === 'kimono' || kind === 'feed') return svg(760, 1160, `${legs}<path d="M250 380 Q380 330 510 380 L530 1070 L230 1070 Z" ${st(c)}/><path d="M330 360 L380 520 L430 360" ${ln(10, '#f6f2ea')}/><path d="M240 600 L520 600 L522 700 L238 700 Z" ${st('#e8b84a')}/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${290 + i * 46}" cy="${820 + 60 * Math.sin(i)}" r="16" fill="#ffffff" opacity="0.5"/>`).join('')}
    ${kind === 'feed' ? `<g transform="translate(520 470)"><path d="M-30 0 Q40 -10 120 20 L120 60 Q40 40 -30 60 Z" ${st(c)}/><ellipse cx="140" cy="40" rx="60" ry="22" ${st('#f4f0e8')}/><ellipse cx="140" cy="30" rx="40" ry="14" fill="#c8843a"/></g>` : ''}
    ${face(`<path d="M-80 -20 Q-90 -110 0 -116 Q90 -110 80 -20 Q60 -80 0 -84 Q-60 -80 -80 -20 Z" fill="#141010"/><ellipse cx="0" cy="-120" rx="60" ry="40" fill="#141010"/><path d="M40 -140 L80 -170" ${ln(6, '#c8281a')}/>`)}`);
  const hat = kind === 'student' ? `<path d="M-84 -50 Q0 -150 84 -50 Z" ${st('#1a1a22')}/><path d="M-84 -50 L84 -50 L110 -30 L-84 -30 Z" ${st('#1a1a22')}/>` : `<path d="M-110 -56 Q0 -40 110 -56 Q90 -34 0 -38 Q-90 -34 -110 -56 Z" ${st('#e8d8a8')}/><path d="M-74 -56 L-70 -120 L70 -120 L74 -56 Z" ${st('#e8d8a8')}/><path d="M-72 -76 L72 -76" ${ln(12, '#2a2a2a')}/>`;
  return svg(760, 1160, `${legs}<path d="M290 640 L300 1066 L370 1066 L380 760 L390 1066 L460 1066 L470 640 Z" ${st(kind === 'student' ? '#1a1a22' : '#3a3a40')}/>
    <path d="M240 380 Q380 330 520 380 Q540 520 516 680 L244 680 Q220 520 240 380 Z" ${st(kind === 'student' ? '#1a1a22' : c)}/>${kind === 'student' ? [440, 500, 560, 620].map((y) => `<circle cx="380" cy="${y}" r="9" fill="#e8b84a"/>`).join('') : `<path d="M330 350 L380 460 L430 350 Z" fill="#f6f2ea" stroke="${OL}" stroke-width="5"/>`}
    <g transform="translate(244 400) rotate(8)"><path d="M-34 0 Q-40 160 -24 320 L24 320 Q36 160 32 0 Z" ${st(kind === 'student' ? '#1a1a22' : c)}/><ellipse cx="0" cy="340" rx="26" ry="22" ${st(sk)}/></g><g transform="translate(516 400) rotate(-8)"><path d="M-34 0 Q-40 160 -24 320 L24 320 Q36 160 32 0 Z" ${st(kind === 'student' ? '#1a1a22' : c)}/><ellipse cx="0" cy="340" rx="26" ry="22" ${st(sk)}/></g>${face(hat)}`);
}

// ---------- added for the Mangalyaan documentary ----------
// scientist({ female, c, sk, pose }) — ISRO scientists: men in shirt + ID badge, women in saree. pose: 'stand' | 'cheer' | 'clap' | 'worry' | 'point'
export function scientist({ female = false, c = female ? '#c8285a' : '#cfe0f4', sk = '#b07a52', pose = 'stand', glasses = false, hair = '#141010' } = {}) {
  const arm = (x, y, r, len = 1, sleeve = female ? c : c) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-30 0 Q-36 ${80 * len} -22 ${160 * len} L22 ${160 * len} Q32 ${80 * len} 30 0 Z" ${st(female ? sk : sleeve)}/>${female ? `<path d="M-30 0 Q-30 40 -26 70 L26 70 Q30 40 30 0 Z" ${st(c === '#f4b62e' ? '#c8285a' : '#f4b62e')}/>` : ''}<path d="M-22 ${156 * len} Q-26 ${230 * len} -16 ${290 * len} L18 ${290 * len} Q24 ${230 * len} 20 ${156 * len} Z" ${st(female ? sk : sleeve)}/><ellipse cx="0" cy="${304 * len}" rx="26" ry="22" ${st(sk)}/></g>`;
  const A = { stand: [[8, 1], [-8, 1]], cheer: [[158, 1], [-158, 1]], clap: [[-28, 0.7], [28, 0.7]], worry: [[8, 1], [-150, 0.62]], point: [[8, 1], [-112, 1]] }[pose] || [[8, 1], [-8, 1]];
  const mouth = pose === 'cheer' ? `<path d="M-26 50 Q0 92 26 50 Q0 60 -26 50 Z" fill="#5a1a14" stroke="${OL}" stroke-width="5"/>` : pose === 'worry' ? `<path d="M-18 64 Q0 54 18 64" ${ln(5, '#4a1a10')}/>` : `<path d="M-22 54 Q0 70 22 54" ${ln(5, '#4a1a10')}/>`;
  const brows = pose === 'worry' ? `<path d="M-56 -30 Q-36 -40 -16 -26 M16 -26 Q36 -40 56 -30" ${ln(7)}/>` : `<path d="M-56 -34 Q-36 -44 -16 -36 M16 -36 Q36 -44 56 -34" ${ln(7)}/>`;
  const gl = glasses ? `<circle cx="-34" cy="2" r="24" fill="none" stroke="${OL}" stroke-width="6"/><circle cx="34" cy="2" r="24" fill="none" stroke="${OL}" stroke-width="6"/><path d="M-10 0 L10 0" ${ln(6)}/>` : '';
  const head = `<g transform="translate(380 230)">
    ${female ? `<circle cx="0" cy="-70" r="62" fill="${hair}"/><ellipse cx="0" cy="-118" rx="44" ry="36" fill="${hair}"/>` : ''}
    <ellipse cx="-78" cy="10" rx="16" ry="24" ${st(sk)}/><ellipse cx="78" cy="10" rx="16" ry="24" ${st(sk)}/>
    <path d="M-76 -10 Q-80 -96 0 -102 Q80 -96 76 -10 Q78 88 0 100 Q-78 88 -76 -10 Z" ${st(sk)}/>
    ${female ? `<path d="M-82 10 Q-90 -104 0 -108 Q90 -104 82 10 Q70 -56 0 -62 Q-70 -56 -82 10 Z" fill="${hair}"/>` : `<path d="M-80 -6 Q-86 -104 0 -110 Q86 -104 80 -6 Q70 -66 0 -72 Q-70 -66 -80 -6 Z" fill="${hair}"/>`}
    ${eye(-34, 2, 0.62)}${eye(34, 2, 0.62)}${gl}${brows}
    <path d="M-5 14 Q-9 32 0 36 Q9 32 5 14" ${ln(4, '#7a4a2a')}/>${female ? `<circle cx="0" cy="-30" r="7" fill="#d8182a"/>` : ''}
    <ellipse cx="-50" cy="40" rx="18" ry="10" fill="url(#cheek)"/><ellipse cx="50" cy="40" rx="18" ry="10" fill="url(#cheek)"/>${mouth}</g>`;
  const legs = `<path d="M300 1060 L362 1060 L364 1110 L292 1110 Z M398 1060 L460 1060 L468 1110 L396 1110 Z" ${st('#2a1a14')}/>`;
  const body = female
    ? `<path d="M250 640 Q236 860 244 1068 L516 1068 Q524 860 510 640 Z" ${st(c)}/><path d="M244 1036 L516 1036" ${ln(16, '#f4b62e')}/>
       <path d="M270 380 Q380 340 490 380 L500 650 L260 650 Z" ${st(c === '#f4b62e' ? '#c8285a' : '#f4b62e')}/>
       <path d="M290 372 Q420 520 500 660 L520 1060 L470 1060 Q450 820 330 560 Z" ${st(c)}/><path d="M300 380 Q420 520 496 650" ${ln(14, '#f4b62e')}/>`
    : `<path d="M290 640 L300 1066 L370 1066 L380 760 L390 1066 L460 1066 L470 640 Z" ${st('#3a3f4a')}/>
       <path d="M250 380 Q380 336 510 380 Q530 520 506 670 L254 670 Q230 520 250 380 Z" ${st(c)}/><path d="M340 352 L380 430 L420 352" ${ln(6)}/><path d="M380 430 L380 660" ${ln(4, '#8aa0bc')}/>
       <path d="M420 470 L470 470 L470 540 L420 540 Z" ${st('#ffffff', 4)}/><path d="M420 470 L470 470 L470 488 L420 488 Z" fill="#2a6ad8"/><path d="M445 470 L432 400" ${ln(4, '#2a6ad8')}/>`;
  return svg(760, 1160, `${legs}${body}${arm(female ? 270 : 252, 396, A[0][0], A[0][1])}${arm(female ? 490 : 508, 396, A[1][0], A[1][1])}${head}`);
}
// cleanroom engineer in a white bunny suit (hood, goggles, mask). pose: 'stand' | 'reach' | 'hold'
export function cleanSuit({ pose = 'stand', sk = '#b07a52' } = {}) {
  const W2 = '#f4f6fa', arm = (x, y, r, len = 1) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-34 0 Q-40 ${150 * len} -24 ${300 * len} L24 ${300 * len} Q36 ${150 * len} 32 0 Z" ${st(W2)}/><ellipse cx="0" cy="${318 * len}" rx="28" ry="24" ${st('#7ab0e0')}/></g>`;
  const A = { stand: [10, -10], reach: [-60, -120], hold: [-50, 50] }[pose] || [10, -10];
  return svg(760, 1160, `<path d="M296 1060 L362 1060 L364 1110 L290 1110 Z M398 1060 L464 1060 L470 1110 L396 1110 Z" ${st('#9ab8d8')}/>
    <path d="M250 370 Q380 330 510 370 Q540 700 520 1066 L400 1066 L380 800 L360 1066 L240 1066 Q220 700 250 370 Z" ${st(W2)}/><path d="M380 380 L380 780" ${ln(4, '#c8d0dc')}/>
    ${arm(252, 400, A[0])}${arm(508, 400, A[1])}
    <g transform="translate(380 220)"><path d="M-100 40 Q-110 -120 0 -126 Q110 -120 100 40 Q90 110 0 116 Q-90 110 -100 40 Z" ${st(W2)}/>
      <path d="M-70 -10 Q0 -40 70 -10 L70 60 Q0 80 -70 60 Z" ${st(sk)}/><path d="M-76 -20 Q0 -46 76 -20 L72 22 Q0 0 -72 22 Z" fill="#2a3a4a" stroke="${OL}" stroke-width="5"/><path d="M-50 -14 L-20 -22" ${ln(5, '#9ad0ff')}/>
      <path d="M-66 30 Q0 20 66 30 L60 84 Q0 100 -60 84 Z" ${st('#dfe8f2')}/></g>`);
}
// child on a swing seat (seat drawn separately in 3D)
export function kid({ c = '#ff8a1a', sk = '#b07a52' } = {}) {
  return svg(600, 760, `<path d="M220 520 Q200 640 236 700 L280 700 Q276 620 290 540 Z M380 520 Q400 640 364 700 L320 700 Q324 620 310 540 Z" ${st('#2a4a8a')}/>
    <path d="M200 300 Q300 270 400 300 L410 540 L190 540 Z" ${st(c)}/>
    <g transform="translate(206 310) rotate(-20)"><path d="M-26 0 Q-30 120 -18 230 L18 230 Q28 120 24 0 Z" ${st(c)}/><ellipse cx="0" cy="244" rx="22" ry="20" ${st(sk)}/></g><g transform="translate(394 310) rotate(20)"><path d="M-26 0 Q-30 120 -18 230 L18 230 Q28 120 24 0 Z" ${st(c)}/><ellipse cx="0" cy="244" rx="22" ry="20" ${st(sk)}/></g>
    <g transform="translate(300 170)"><path d="M-80 -6 Q-84 -100 0 -104 Q84 -100 80 -6 Q80 92 0 100 Q-80 92 -80 -6 Z" ${st(sk)}/><path d="M-86 -4 Q-90 -116 0 -118 Q90 -116 86 -4 Q70 -64 0 -70 Q-70 -64 -86 -4 Z" fill="#141010"/>
      ${eye(-32, 4, 0.6)}${eye(32, 4, 0.6)}<path d="M-26 50 Q0 84 26 50 Q0 60 -26 50 Z" fill="#5a1a14" stroke="${OL}" stroke-width="5"/><ellipse cx="-50" cy="40" rx="18" ry="10" fill="url(#cheek)"/><ellipse cx="50" cy="40" rx="18" ry="10" fill="url(#cheek)"/></g>`);
}
