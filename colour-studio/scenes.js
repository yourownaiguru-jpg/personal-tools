/* Colour Studio scenes: illustrated living room, landscape painting and outfit.
   Each scene lists its recolourable parts. A part's fill comes from the CSS variable --c-<id>, set by app.js.
   Details that are not recolourable (wood, glass, skin, stitching) use fixed colours. */
window.CS_SCENES = (() => {
  const part = (id, label, inner) =>
    `<g class="part" data-part="${id}" tabindex="0" role="button" aria-label="${label}">${inner.replace(/class="sh"/g, `class="sh" style="fill:var(--c-${id})"`)}</g>`;
  const tint = (id, pct, mix) => `fill:color-mix(in srgb,var(--c-${id}) ${pct}%,${mix})`;
  const defs = `<defs>
    <linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
    <linearGradient id="vd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>
    <linearGradient id="vl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f2"/><stop offset="1" stop-color="#eef7fb"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#fff3bf" stop-opacity=".9"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></radialGradient>
    <filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="brush" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="2"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>`;
  const wrap = (label, body) => `<svg class="scene" viewBox="0 0 800 600" role="group" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${defs}${body}</svg>`;
  const fx = s => s.replace(/<(\w+) /g, '<$1 class="fx" ');

  const interiors = () => wrap('Living room. Click an object to recolour it.', [
    part('wall', 'Wall', `<rect class="sh" x="0" y="0" width="800" height="432"/>` + fx(`<rect x="0" y="0" width="800" height="432" fill="url(#wl)"/><rect x="0" y="414" width="800" height="18" fill="#fff" opacity=".5"/><rect x="0" y="432" width="800" height="5" fill="#000" opacity=".16"/>`)),
    `<rect x="0" y="432" width="800" height="168" fill="#b78a5d"/>` + fx(`<g stroke="#000" stroke-opacity=".12" stroke-width="2"><path d="M0 470H800M0 515H800M0 565H800"/><path d="M130 432V470M520 432V470M330 470V515M690 470V515M60 515V565M430 515V565M240 565V600M610 565V600"/></g><rect x="0" y="432" width="800" height="168" fill="url(#vd)"/>`),
    part('rug', 'Rug', `<ellipse class="sh" cx="420" cy="525" rx="300" ry="60"/>` + fx(`<ellipse cx="420" cy="525" rx="256" ry="46" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5"/><ellipse cx="420" cy="525" rx="300" ry="60" fill="url(#vd)"/>`)),
    // window and curtains
    `<rect x="148" y="66" width="184" height="244" fill="#f4f0e8"/><rect x="160" y="78" width="160" height="220" fill="url(#sky)"/><path d="M240 78V298M160 188H320" stroke="#f4f0e8" stroke-width="8"/><rect x="138" y="298" width="204" height="14" fill="#e9e3d8"/><path d="M175 270 C200 250 215 262 232 245 L232 298 L175 298Z" fill="#9cc79a" opacity=".55"/>`,
    `<rect x="98" y="42" width="284" height="9" rx="4.5" fill="#3b3029"/><circle cx="98" cy="46" r="8" fill="#3b3029"/><circle cx="382" cy="46" r="8" fill="#3b3029"/>`,
    part('curtain', 'Curtains', `<path class="sh" d="M108 52H176V318C160 330 148 322 142 332C130 322 120 330 108 318Z"/><path class="sh" d="M304 52H372V318C360 330 350 322 340 332C328 322 318 330 304 318Z"/>` +
      fx(`<g stroke="#000" stroke-opacity=".14" stroke-width="3"><path d="M124 52V322M140 52V326M156 52V322M320 52V322M336 52V326M352 52V322"/></g><path d="M108 52H176V330H108Z" fill="url(#wl)"/><path d="M304 52H372V330H304Z" fill="url(#wl)"/>`)),
    // wall art
    `<rect x="462" y="86" width="212" height="148" fill="#2c2621"/><rect x="470" y="94" width="196" height="132" fill="#f3efe6"/>`,
    part('art', 'Wall art', `<rect class="sh" x="480" y="104" width="176" height="112"/><circle cx="552" cy="152" r="28" style="${tint('art', 45, '#ffffff')}"/><path d="M480 216V178C520 150 560 192 600 168C625 156 640 168 656 164V216Z" style="${tint('art', 62, '#000000')}"/>`),
    // lamp, table, plant
    `<circle cx="735" cy="290" r="95" fill="url(#glow)" opacity=".55"/><rect x="698" y="394" width="84" height="11" rx="3" fill="#6a4d38"/><rect x="708" y="405" width="7" height="55" fill="#4a3628"/><rect x="765" y="405" width="7" height="55" fill="#4a3628"/><rect x="731" y="322" width="9" height="72" fill="#3b3029"/>`,
    part('lamp', 'Lamp shade', `<path class="sh" d="M702 250H768L786 322H684Z"/>` + fx(`<path d="M702 250H768L786 322H684Z" fill="url(#wl)"/><ellipse cx="735" cy="250" rx="33" ry="5" fill="#fff" opacity=".4"/>`)),
    `<ellipse cx="420" cy="472" rx="282" ry="15" fill="#000" opacity=".28" filter="url(#blur)"/>`,
    // sofa
    part('sofa', 'Sofa', `<rect class="sh" x="228" y="252" width="384" height="126" rx="30"/><rect class="sh" x="183" y="292" width="64" height="154" rx="30"/><rect class="sh" x="593" y="292" width="64" height="154" rx="30"/><rect class="sh" x="205" y="344" width="430" height="90" rx="24"/>` +
      fx(`<rect x="228" y="252" width="384" height="126" rx="30" fill="url(#vl)"/><rect x="183" y="292" width="64" height="154" rx="30" fill="url(#wl)"/><rect x="593" y="292" width="64" height="154" rx="30" fill="url(#wl)"/><rect x="205" y="344" width="430" height="90" rx="24" fill="url(#vd)"/><rect x="216" y="350" width="408" height="14" rx="7" fill="#fff" opacity=".22"/><path d="M420 364V430M420 262V340" stroke="#000" stroke-opacity=".16" stroke-width="3"/>`)),
    `<rect x="214" y="434" width="13" height="24" rx="3" fill="#2b2420"/><rect x="613" y="434" width="13" height="24" rx="3" fill="#2b2420"/>`,
    part('cushion', 'Cushions', `<rect class="sh" x="252" y="282" width="78" height="78" rx="16" transform="rotate(-9 291 321)"/><rect class="sh" x="508" y="288" width="74" height="74" rx="16" transform="rotate(10 545 325)"/>` +
      fx(`<rect x="252" y="282" width="78" height="78" rx="16" transform="rotate(-9 291 321)" fill="url(#wl)"/><rect x="508" y="288" width="74" height="74" rx="16" transform="rotate(10 545 325)" fill="url(#wl)"/>`)),
    // plant
    `<ellipse cx="68" cy="458" rx="48" ry="8" fill="#000" opacity=".25" filter="url(#blur)"/><g fill="#4b7d4d"><ellipse cx="68" cy="338" rx="14" ry="56"/><ellipse cx="42" cy="352" rx="13" ry="46" transform="rotate(-30 42 352)"/><ellipse cx="96" cy="352" rx="13" ry="46" transform="rotate(30 96 352)"/></g><g fill="#63996a"><ellipse cx="30" cy="378" rx="11" ry="34" transform="rotate(-58 30 378)"/><ellipse cx="108" cy="378" rx="11" ry="34" transform="rotate(58 108 378)"/></g>`,
    part('pot', 'Plant pot', `<path class="sh" d="M36 398H100L92 458H44Z"/><rect class="sh" x="30" y="391" width="76" height="14" rx="4"/>` + fx(`<path d="M36 398H100L92 458H44Z" fill="url(#wl)"/><rect x="30" y="391" width="76" height="14" rx="4" fill="url(#vl)"/>`))
  ].join(''));

  const painting = () => wrap('Landscape painting. Click an area to recolour it.', [
    `<g filter="url(#brush)">`,
    part('sky', 'Sky', `<rect class="sh" x="-30" y="-30" width="860" height="400"/>` + fx(`<rect x="-30" y="-30" width="860" height="400" fill="url(#vl)" transform="rotate(180 400 170)"/>`)),
    part('sun', 'Sun', `<circle cx="590" cy="132" r="96" class="sh" opacity=".22"/><circle class="sh" cx="590" cy="132" r="50"/>`),
    part('far', 'Far hills', `<path class="sh" d="M-30 338C90 250 200 286 300 304C420 198 560 262 690 292C750 304 800 284 840 262V430H-30Z"/>` + fx(`<path d="M-30 338C90 250 200 286 300 304C420 198 560 262 690 292C750 304 800 284 840 262V430H-30Z" fill="url(#vd)" opacity=".7"/>`)),
    part('mid', 'Nearer hills', `<path class="sh" d="M-30 402C120 330 260 352 380 394C500 340 640 352 840 384V480H-30Z"/>` + fx(`<path d="M-30 402C120 330 260 352 380 394C500 340 640 352 840 384V480H-30Z" fill="url(#vd)" opacity=".6"/>`)),
    part('lake', 'Lake', `<path class="sh" d="M150 446C250 410 470 410 580 446C510 488 220 488 150 446Z"/>` + fx(`<path d="M220 440H330M380 452H500M300 462H380" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/>`)),
    part('house', 'House', `<rect class="sh" x="610" y="398" width="96" height="72"/><path d="M598 400L658 352L718 400Z" fill="#3a2f2a"/><rect x="640" y="426" width="22" height="44" fill="#3a2f2a" opacity=".85"/><rect x="674" y="418" width="20" height="20" fill="#f7e9b0"/>`),
    part('field', 'Foreground field', `<path class="sh" d="M-30 478C150 444 300 474 450 484C600 462 700 474 840 458V630H-30Z"/>` + fx(`<g stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round" fill="none"><path d="M60 560L74 530M140 580L150 548M260 568L270 536M420 590L432 556M560 575L572 543M700 585L710 552"/></g><path d="M-30 478C150 444 300 474 450 484C600 462 700 474 840 458V630H-30Z" fill="url(#vd)" opacity=".5"/>`)),
    part('trunk', 'Tree trunk', `<path class="sh" d="M146 320L172 320L184 540L134 540Z"/>`),
    part('foliage', 'Tree leaves', `<circle class="sh" cx="160" cy="276" r="74"/><circle class="sh" cx="104" cy="318" r="52"/><circle class="sh" cx="214" cy="316" r="56"/><circle class="sh" cx="160" cy="350" r="48"/>` + fx(`<circle cx="138" cy="254" r="30" fill="#fff" opacity=".14"/><circle cx="200" cy="330" r="38" fill="#000" opacity=".12"/>`)),
    `</g>`,
    `<rect x="0" y="0" width="800" height="600" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply;pointer-events:none"/>`
  ].join(''));

  const fashion = () => wrap('Outfit on a mannequin. Click a garment to recolour it.', [
    `<rect width="800" height="600" fill="#efece8"/><ellipse cx="400" cy="580" rx="230" ry="14" fill="#000" opacity=".18" filter="url(#blur)"/>`,
    part('trousers', 'Trousers', `<path class="sh" d="M338 318H402L396 548H328Z"/><path class="sh" d="M398 318H462L472 548H404Z"/>` + fx(`<path d="M338 318H402L396 548H328Z" fill="url(#wl)"/><path d="M398 318H462L472 548H404Z" fill="url(#wl)"/><path d="M366 336V540M436 336V540" stroke="#000" stroke-opacity=".12" stroke-width="3"/><path d="M338 318H462V338H338Z" fill="#000" opacity=".12"/>`)),
    part('shoes', 'Shoes', `<path class="sh" d="M318 546H396L399 574Q346 588 310 572Z"/><path class="sh" d="M404 546H482L490 572Q454 588 401 574Z"/>` + fx(`<path d="M312 570Q346 584 398 572M402 572Q454 584 488 570" stroke="#000" stroke-opacity=".45" stroke-width="5" fill="none"/>`)),
    part('top', 'Top', `<path class="sh" d="M330 166H470L462 334H338Z"/>` + fx(`<path d="M330 166H470L462 334H338Z" fill="url(#vd)" opacity=".7"/>`)),
    `<rect x="384" y="130" width="32" height="34" fill="#d3b090"/><ellipse cx="400" cy="96" rx="36" ry="46" fill="#dbbb9d"/><path d="M362 96Q362 48 400 46Q440 48 438 96Q422 72 400 72Q378 72 362 96Z" fill="#3a2a22"/><path d="M370 160H430L400 220Z" fill="#d3b090"/>`,
    part('coat', 'Coat', `<path class="sh" d="M294 164L342 160L352 300L342 486L262 492L250 300Q248 202 294 164Z"/><path class="sh" d="M506 164L458 160L448 300L458 486L538 492L550 300Q552 202 506 164Z"/><path class="sh" d="M298 170L246 182L210 432L254 442L278 282Z"/><path class="sh" d="M502 170L554 182L590 432L546 442L522 282Z"/>` +
      fx(`<path d="M294 164L342 160L352 300L342 486L262 492L250 300Q248 202 294 164Z" fill="url(#wl)"/><path d="M506 164L458 160L448 300L458 486L538 492L550 300Q552 202 506 164Z" fill="url(#wl)"/><path d="M298 170L246 182L210 432L254 442L278 282Z" fill="url(#vd)" opacity=".7"/><path d="M502 170L554 182L590 432L546 442L522 282Z" fill="url(#vd)" opacity=".7"/><path d="M342 160L376 232L352 300M458 160L424 232L448 300" stroke="#000" stroke-opacity=".22" stroke-width="4" fill="none"/><path d="M276 400H318M482 400H524" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`)),
    `<ellipse cx="228" cy="452" rx="17" ry="22" fill="#d3b090"/>`,
    `<path d="M548 474Q570 414 592 474" fill="none" stroke="#2b2420" stroke-width="7" stroke-linecap="round"/>`,
    part('bag', 'Bag', `<rect class="sh" x="522" y="470" width="100" height="84" rx="12"/>` + fx(`<rect x="522" y="470" width="100" height="84" rx="12" fill="url(#wl)"/><rect x="522" y="470" width="100" height="14" rx="6" fill="#fff" opacity=".22"/>`)),
    `<ellipse cx="568" cy="456" rx="17" ry="22" fill="#d3b090"/>`,
    part('scarf', 'Scarf', `<path class="sh" d="M350 148Q400 178 450 148L454 184Q400 214 346 184Z"/><path class="sh" d="M404 192L438 186L454 332L418 340Z"/>` + fx(`<path d="M404 192L438 186L454 332L418 340Z" fill="url(#wl)"/><path d="M352 164Q400 192 448 164" stroke="#000" stroke-opacity=".16" stroke-width="4" fill="none"/>`))
  ].join(''));

  return {
    interiors: { svg: interiors, parts: [['wall', 'Wall', 0, 60, 160], ['curtain', 'Curtains', 2, 140, 215], ['art', 'Wall art', 3, 568, 160], ['sofa', 'Sofa', 1, 420, 405], ['cushion', 'Cushions', 3, 292, 322], ['rug', 'Rug', 2, 420, 545], ['lamp', 'Table lamp', 3, 735, 285], ['pot', 'Plant pot', 2, 68, 430]] },
    painting: { svg: painting, parts: [['sky', 'Sky', 0, 380, 80], ['sun', 'Sun', 3, 590, 132], ['far', 'Far hills', 1, 420, 310], ['mid', 'Near hills', 2, 270, 395], ['lake', 'Lake', 0, 365, 450], ['house', 'House', 3, 658, 438], ['field', 'Field', 1, 450, 545], ['trunk', 'Trunk', 3, 160, 490], ['foliage', 'Leaves', 2, 160, 270]] },
    fashion: { svg: fashion, parts: [['coat', 'Coat', 0, 268, 330], ['top', 'Top', 2, 400, 300], ['trousers', 'Trousers', 1, 400, 440], ['scarf', 'Scarf', 3, 400, 168], ['bag', 'Bag', 3, 572, 520], ['shoes', 'Shoes', 1, 400, 562]] }
  };
})();
