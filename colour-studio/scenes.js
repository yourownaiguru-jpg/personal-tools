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
    <filter id="brush2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="2"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>`;
  const wrap = (label, body) => `<svg class="scene" viewBox="0 0 800 600" role="group" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${defs}${body}</svg>`;
  const fx = s => s.replace(/<(\w+) /g, '<$1 class="fx" ');

  const living = () => wrap('Living room', [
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

  const landscape = () => wrap('Landscape painting', [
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


  const floor = () => `<rect x="0" y="432" width="800" height="168" fill="#b78a5d"/>` + fx(`<g stroke="#000" stroke-opacity=".12" stroke-width="2"><path d="M0 470H800M0 515H800M0 565H800"/><path d="M130 432V470M520 432V470M330 470V515M690 470V515M60 515V565M430 515V565M240 565V600M610 565V600"/></g><rect x="0" y="432" width="800" height="168" fill="url(#vd)"/>`);
  const wallOf = () => part('wall', 'Wall', `<rect class="sh" x="0" y="0" width="800" height="432"/>` + fx(`<rect x="0" y="0" width="800" height="432" fill="url(#wl)"/><rect x="0" y="414" width="800" height="18" fill="#fff" opacity=".5"/><rect x="0" y="432" width="800" height="5" fill="#000" opacity=".16"/>`));
  const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="14" fill="#000" opacity=".26" filter="url(#blur)"/>`;

  const bedroom = () => wrap('Bedroom', [
    wallOf(), floor(),
    `<rect x="44" y="84" width="120" height="196" fill="#f4f0e8"/><rect x="54" y="94" width="100" height="176" fill="url(#sky)"/><path d="M104 94V270M54 182H154" stroke="#f4f0e8" stroke-width="6"/>`,
    part('rug', 'Rug', `<ellipse class="sh" cx="400" cy="536" rx="330" ry="58"/>` + fx(`<ellipse cx="400" cy="536" rx="285" ry="44" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5"/><ellipse cx="400" cy="536" rx="330" ry="58" fill="url(#vd)"/>`)),
    part('art', 'Wall art', `<rect x="332" y="36" width="136" height="98" fill="#2c2621"/><rect x="340" y="44" width="120" height="82" fill="#f3efe6"/><rect class="sh" x="348" y="52" width="104" height="66"/><circle cx="400" cy="82" r="17" style="${tint('art', 45, '#ffffff')}"/><path d="M348 118V96C372 78 396 104 424 90C436 84 444 90 452 88V118Z" style="${tint('art', 62, '#000000')}"/>`),
    part('headboard', 'Headboard', `<rect class="sh" x="196" y="150" width="408" height="210" rx="22"/>` + fx(`<rect x="196" y="150" width="408" height="210" rx="22" fill="url(#vl)"/><g stroke="#000" stroke-opacity=".12" stroke-width="3"><path d="M264 160V350M332 160V350M400 160V350M468 160V350M536 160V350"/></g>`)),
    shadow(400, 470, 250),
    `<rect x="206" y="300" width="388" height="100" rx="14" fill="#f3efe7"/><rect x="204" y="400" width="14" height="52" fill="#4a3628"/><rect x="582" y="400" width="14" height="52" fill="#4a3628"/>`,
    part('pillows', 'Pillows', `<rect class="sh" x="228" y="272" width="150" height="70" rx="30"/><rect class="sh" x="422" y="272" width="150" height="70" rx="30"/>` + fx(`<rect x="228" y="272" width="150" height="70" rx="30" fill="url(#vl)"/><rect x="422" y="272" width="150" height="70" rx="30" fill="url(#vl)"/><rect x="228" y="272" width="150" height="70" rx="30" fill="url(#wl)"/><rect x="422" y="272" width="150" height="70" rx="30" fill="url(#wl)"/>`)),
    part('duvet', 'Duvet', `<path class="sh" d="M196 338Q400 318 604 338V438Q400 452 196 438Z"/>` + fx(`<path d="M196 338Q400 318 604 338V438Q400 452 196 438Z" fill="url(#vd)"/><path d="M196 338Q400 318 604 338V352Q400 332 196 352Z" fill="#fff" opacity=".28"/><g stroke="#000" stroke-opacity=".1" stroke-width="3"><path d="M300 336V440M400 330V446M500 336V440"/></g>`)),
    part('throw', 'Throw', `<path class="sh" d="M190 398Q400 414 610 398V434Q400 450 190 434Z"/>` + fx(`<path d="M190 398Q400 414 610 398V434Q400 450 190 434Z" fill="url(#wl)"/><g stroke="#fff" stroke-opacity=".3" stroke-width="3"><path d="M230 404V440M270 406V442M310 408V444M350 409V445M390 410V446M430 410V446M470 409V445M510 408V444M550 406V442M590 404V440"/></g>`)),
    `<rect x="638" y="372" width="108" height="86" rx="6" fill="#6b4b36"/><rect x="646" y="382" width="92" height="30" fill="#5c3f2c"/><rect x="646" y="418" width="92" height="30" fill="#5c3f2c"/><circle cx="692" cy="397" r="4" fill="#d9b98a"/><circle cx="692" cy="433" r="4" fill="#d9b98a"/><circle cx="692" cy="290" r="82" fill="url(#glow)" opacity=".5"/><rect x="688" y="340" width="8" height="34" fill="#3b3029"/>`,
    part('lamp', 'Bedside lamp', `<path class="sh" d="M660 292H724L738 346H646Z"/>` + fx(`<path d="M660 292H724L738 346H646Z" fill="url(#wl)"/>`))
  ].join(''));

  const kids = () => wrap('Kids room', [
    wallOf(), floor(),
    part('poster', 'Poster', `<rect x="334" y="64" width="116" height="146" fill="#fff" stroke="#2c2621" stroke-width="5"/><rect class="sh" x="342" y="72" width="100" height="130"/><path d="M392 100L398 118H418L403 129L409 147L392 136L375 147L381 129L366 118H386Z" fill="#fff" opacity=".92"/><circle cx="420" cy="92" r="9" fill="#fff" opacity=".85"/>`),
    part('shelf', 'Bookcase', `<rect class="sh" x="36" y="100" width="168" height="314" rx="6"/><rect x="48" y="112" width="144" height="290" fill="#00000026"/><g fill="#2c2621" opacity=".35"><rect x="48" y="196" width="144" height="8"/><rect x="48" y="284" width="144" height="8"/><rect x="48" y="372" width="144" height="8"/></g>` + fx(`<rect x="36" y="100" width="168" height="314" rx="6" fill="url(#wl)"/>`)),
    `<g><rect x="56" y="140" width="14" height="56" fill="#d9534f"/><rect x="72" y="150" width="12" height="46" fill="#4a90c2"/><rect x="86" y="144" width="16" height="52" fill="#f0c04a"/><rect x="104" y="156" width="12" height="40" fill="#5aa469"/><rect x="120" y="140" width="16" height="56" fill="#8e6bb8"/><rect x="140" y="152" width="12" height="44" fill="#e07a3c"/><rect x="156" y="146" width="18" height="50" fill="#3aa6a0"/>
      <rect x="58" y="230" width="46" height="54" fill="#f0c04a"/><circle cx="148" cy="258" r="26" fill="#d9534f"/><rect x="60" y="324" width="16" height="48" fill="#4a90c2"/><rect x="78" y="332" width="14" height="40" fill="#e07a3c"/><rect x="96" y="320" width="18" height="52" fill="#5aa469"/><rect x="130" y="340" width="52" height="32" fill="#8e6bb8"/></g>`,
    part('rug', 'Rug', `<ellipse class="sh" cx="330" cy="542" rx="230" ry="46"/>` + fx(`<ellipse cx="330" cy="542" rx="190" ry="34" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5"/><ellipse cx="330" cy="542" rx="140" ry="22" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4"/><ellipse cx="330" cy="542" rx="230" ry="46" fill="url(#vd)"/>`)),
    // desk and study lamp
    `<rect x="300" y="332" width="156" height="12" fill="#c79a66"/><rect x="308" y="344" width="8" height="100" fill="#a77b4c"/><rect x="440" y="344" width="8" height="100" fill="#a77b4c"/><rect x="316" y="360" width="124" height="46" fill="#b88a58"/><circle cx="378" cy="383" r="4" fill="#5c3f2c"/><rect x="330" y="316" width="30" height="16" fill="#e8e1d2"/><rect x="334" y="304" width="22" height="12" fill="#d9534f"/><circle cx="415" cy="300" r="90" fill="url(#glow)" opacity=".45"/>`,
    part('lamp', 'Study lamp', `<path class="sh" d="M392 252L434 272L418 300L378 282Z"/><path d="M404 292L418 332M388 332H432" stroke="#3b3029" stroke-width="6" stroke-linecap="round" fill="none"/>` + fx(`<path d="M392 252L434 272L418 300L378 282Z" fill="url(#wl)"/>`)),
    shadow(380, 452, 120),
    part('toybox', 'Toy box', `<rect class="sh" x="212" y="396" width="84" height="60" rx="6"/><rect x="206" y="386" width="96" height="14" rx="5" fill="#fff" opacity=".4"/>` + fx(`<rect x="212" y="396" width="84" height="60" rx="6" fill="url(#vd)"/><path d="M254 396V456" stroke="#fff" stroke-opacity=".35" stroke-width="5"/>`)),
    `<circle cx="236" cy="382" r="12" fill="#f0c04a"/><rect x="262" y="372" width="22" height="22" fill="#4a90c2"/>`,
    // bed
    `<rect x="470" y="272" width="290" height="190" rx="8" fill="#7b5a40"/><rect x="480" y="300" width="270" height="120" rx="6" fill="#f3efe7"/>`,
    part('bed', 'Bedspread', `<path class="sh" d="M476 340Q612 324 754 340V436Q612 452 476 436Z"/>` + fx(`<path d="M476 340Q612 324 754 340V436Q612 452 476 436Z" fill="url(#vd)"/><path d="M476 340Q612 324 754 340V354Q612 338 476 354Z" fill="#fff" opacity=".28"/><g fill="#fff" opacity=".4"><circle cx="540" cy="392" r="8"/><circle cx="600" cy="400" r="8"/><circle cx="660" cy="396" r="8"/><circle cx="716" cy="390" r="8"/></g>`)),
    part('pillow', 'Pillow', `<rect class="sh" x="488" y="296" width="100" height="48" rx="22"/>` + fx(`<rect x="488" y="296" width="100" height="48" rx="22" fill="url(#vl)"/>`))
  ].join(''));

  const portrait = () => wrap('Portrait painting', [
    `<g filter="url(#brush)">`,
    part('backdrop', 'Background', `<rect class="sh" x="-30" y="-30" width="860" height="660"/>` + fx(`<rect x="-30" y="-30" width="860" height="660" fill="url(#vl)"/>`)),
    part('hair', 'Hair', `<path class="sh" d="M270 250C262 120 330 80 400 80C470 80 540 120 530 250C534 330 560 400 540 470L260 470C240 400 266 330 270 250Z"/>` + fx(`<path d="M330 130C360 110 440 110 470 130" stroke="#fff" stroke-opacity=".25" stroke-width="10" fill="none"/>`)),
    part('dress', 'Dress', `<path class="sh" d="M150 620C158 460 260 410 330 400L470 400C540 410 642 460 650 620Z"/>` + fx(`<path d="M150 620C158 460 260 410 330 400L470 400C540 410 642 460 650 620Z" fill="url(#vd)" opacity=".6"/>`)),
    `<path d="M366 330H434V420Q400 452 366 420Z" fill="#d9b394"/>`,
    part('shawl', 'Shawl', `<path class="sh" d="M222 456Q300 410 360 428Q400 470 440 428Q500 410 578 456L640 620H160Z"/>` + fx(`<path d="M222 456Q300 410 360 428Q400 470 440 428Q500 410 578 456L640 620H160Z" fill="url(#wl)"/><g stroke="#000" stroke-opacity=".14" stroke-width="5" fill="none"><path d="M250 480Q330 470 380 520"/><path d="M550 480Q470 470 420 520"/></g>`)),
    part('skin', 'Skin', `<ellipse class="sh" cx="400" cy="270" rx="86" ry="106"/>` + fx(`<ellipse cx="400" cy="270" rx="86" ry="106" fill="url(#wl)"/><ellipse cx="372" cy="250" rx="38" ry="46" fill="#fff" opacity=".1"/>`)),
    `<path d="M330 214C350 200 372 202 386 214C376 208 352 206 330 214ZM414 214C428 202 450 200 470 214C448 206 424 208 414 214Z" fill="#2a1d18"/><ellipse cx="358" cy="246" rx="17" ry="9" fill="#fff"/><ellipse cx="442" cy="246" rx="17" ry="9" fill="#fff"/><circle cx="358" cy="246" r="7" fill="#2a1d18"/><circle cx="442" cy="246" r="7" fill="#2a1d18"/><path d="M400 252C396 280 388 296 398 306C404 308 412 308 418 304" stroke="#2a1d18" stroke-opacity=".35" stroke-width="4" fill="none"/><path d="M370 332Q400 350 430 332Q400 344 370 332Z" fill="#b4475a" stroke="#b4475a" stroke-width="8" stroke-linejoin="round"/>`,
    `<path d="M300 130C320 80 400 70 460 96C410 100 340 110 300 190Z" fill="#fff" opacity=".0"/>`,
    part('flower', 'Flower', `<g class="sh" style="fill:var(--c-flower)"><circle class="sh" cx="486" cy="160" r="20"/><circle class="sh" cx="516" cy="170" r="20"/><circle class="sh" cx="526" cy="140" r="20"/><circle class="sh" cx="500" cy="122" r="20"/><circle class="sh" cx="472" cy="132" r="20"/></g><circle cx="502" cy="148" r="12" fill="#f3d36b"/>`),
    `</g>`,
    `<rect x="0" y="0" width="800" height="600" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply;pointer-events:none"/>`
  ].join(''));

  const building = () => wrap('Classical building', [
    `<g filter="url(#brush2)">`,
    part('sky', 'Sky', `<rect class="sh" x="-30" y="-30" width="860" height="560"/>` + fx(`<rect x="-30" y="-30" width="860" height="560" fill="url(#vl)" transform="rotate(180 400 250)"/>`)),
    `<circle cx="660" cy="90" r="40" fill="#fff" opacity=".55"/><ellipse cx="170" cy="100" rx="90" ry="22" fill="#fff" opacity=".55"/><ellipse cx="230" cy="86" rx="60" ry="18" fill="#fff" opacity=".55"/>`,
    part('ground', 'Ground', `<rect class="sh" x="-30" y="470" width="860" height="160"/>` + fx(`<rect x="-30" y="470" width="860" height="160" fill="url(#vd)" opacity=".5"/>`)),
    part('wall', 'Back wall', `<rect class="sh" x="170" y="262" width="460" height="196"/>` + fx(`<rect x="170" y="262" width="460" height="196" fill="url(#vd)" opacity=".5"/>`)),
    part('door', 'Door', `<path class="sh" d="M366 458V338Q400 308 434 338V458Z"/><path d="M400 318V458" stroke="#000" stroke-opacity=".3" stroke-width="4"/>`),
    part('columns', 'Columns', ([196, 262, 328, 438, 504, 570].map(x => `<rect class="sh" x="${x}" y="286" width="34" height="164"/><rect x="${x - 5}" y="278" width="44" height="12" fill="#fff" opacity=".4"/><rect x="${x - 5}" y="446" width="44" height="12" fill="#fff" opacity=".4"/>` + fx(`<path d="M${x + 8} 292V446M${x + 18} 292V446M${x + 27} 292V446" stroke="#000" stroke-opacity=".14" stroke-width="3"/><rect x="${x}" y="286" width="34" height="164" fill="url(#wl)"/>`)).join(''))),
    part('roof', 'Roof and pediment', `<path class="sh" d="M150 266L400 126L650 266Z"/><rect class="sh" x="158" y="262" width="484" height="22"/>` + fx(`<path d="M196 258L400 144L604 258Z" fill="#000" opacity=".1"/><path d="M150 266L400 126L650 266Z" fill="url(#wl)"/>`)),
    part('steps', 'Steps', `<rect class="sh" x="150" y="458" width="500" height="14"/><rect class="sh" x="130" y="472" width="540" height="14"/><rect class="sh" x="110" y="486" width="580" height="14"/>` + fx(`<path d="M150 458H650M130 472H670M110 486H690" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><rect x="110" y="458" width="580" height="42" fill="url(#vd)" opacity=".6"/>`)),
    `</g>`,
    `<rect x="0" y="0" width="800" height="600" filter="url(#grain)" opacity=".12" style="mix-blend-mode:multiply;pointer-events:none"/>`
  ].join(''));

  const owl = () => wrap('Owl painting', [
    `<g filter="url(#brush)">`,
    part('bg', 'Background', `<rect class="sh" x="-30" y="-30" width="860" height="660"/>` + fx(`<rect x="-30" y="-30" width="860" height="660" fill="url(#vl)"/>`)),
    part('moon', 'Moon', `<circle class="sh" cx="640" cy="130" r="110" opacity=".2"/><circle class="sh" cx="640" cy="130" r="64"/>`),
    `<g fill="#fff" opacity=".8"><circle cx="120" cy="90" r="4"/><circle cx="220" cy="160" r="3"/><circle cx="330" cy="70" r="4"/><circle cx="90" cy="250" r="3"/><circle cx="740" cy="300" r="3"/></g>`,
    part('branch', 'Branch', `<rect class="sh" x="90" y="496" width="620" height="30" rx="15"/><path d="M630 504C670 470 700 470 730 478C700 490 670 500 640 512Z" fill="#5f9660"/><path d="M130 504C100 478 80 480 56 490C80 498 104 504 120 514Z" fill="#5f9660"/>` + fx(`<rect x="90" y="496" width="620" height="30" rx="15" fill="url(#vd)"/>`)),
    `<path d="M338 500L330 520M352 500L346 522M450 500L454 522M464 500L472 520" stroke="#e0a030" stroke-width="7" stroke-linecap="round"/>`,
    part('wings', 'Wings', `<path class="sh" d="M268 280C206 330 196 430 250 500C290 470 306 380 296 290Z"/><path class="sh" d="M532 280C594 330 604 430 550 500C510 470 494 380 504 290Z"/>` + fx(`<path d="M268 280C206 330 196 430 250 500C290 470 306 380 296 290Z" fill="url(#wl)"/><path d="M532 280C594 330 604 430 550 500C510 470 494 380 504 290Z" fill="url(#wl)"/><g stroke="#000" stroke-opacity=".18" stroke-width="4" fill="none"><path d="M236 360Q262 380 270 420M232 410Q256 430 262 464M564 360Q538 380 530 420M568 410Q544 430 538 464"/></g>`)),
    part('body', 'Body', `<ellipse class="sh" cx="400" cy="340" rx="140" ry="170"/><path class="sh" d="M286 214L296 130L352 186Z"/><path class="sh" d="M514 214L504 130L448 186Z"/>` + fx(`<ellipse cx="400" cy="340" rx="140" ry="170" fill="url(#wl)"/>`)),
    part('belly', 'Chest', `<ellipse class="sh" cx="400" cy="394" rx="86" ry="104"/>` + fx(`<g stroke="#000" stroke-opacity=".2" stroke-width="5" fill="none" stroke-linecap="round"><path d="M360 350Q378 366 396 350M404 350Q422 366 440 350M340 394Q360 410 380 394M390 394Q410 410 430 394M420 394Q440 410 460 394M362 438Q380 454 398 438M402 438Q420 454 438 438"/></g>`)),
    `<circle cx="350" cy="246" r="50" fill="#f6f1e6"/><circle cx="450" cy="246" r="50" fill="#f6f1e6"/>`,
    part('eyes', 'Eyes', `<circle class="sh" cx="350" cy="246" r="28"/><circle class="sh" cx="450" cy="246" r="28"/><circle cx="350" cy="246" r="13" fill="#1d1613"/><circle cx="450" cy="246" r="13" fill="#1d1613"/><circle cx="356" cy="240" r="5" fill="#fff"/><circle cx="456" cy="240" r="5" fill="#fff"/>`),
    `<path d="M386 270L414 270L400 306Z" fill="#e0a030"/>`,
    `</g>`,
    `<rect x="0" y="0" width="800" height="600" filter="url(#grain)" opacity=".13" style="mix-blend-mode:multiply;pointer-events:none"/>`
  ].join(''));

  const man = () => wrap("Man's outfit", [
    `<rect width="800" height="600" fill="#efece8"/><ellipse cx="400" cy="582" rx="170" ry="12" fill="#000" opacity=".18" filter="url(#blur)"/>`,
    part('trousers', 'Trousers', `<path class="sh" d="M350 292H401L399 548H356Z"/><path class="sh" d="M399 292H450L444 548H401Z"/>` + fx(`<path d="M350 292H401L399 548H356Z" fill="url(#wl)"/><path d="M399 292H450L444 548H401Z" fill="url(#wl)"/><path d="M376 320V540M424 320V540" stroke="#000" stroke-opacity=".12" stroke-width="3"/>`)),
    part('shoes', 'Shoes', `<path class="sh" d="M350 548H400L404 572Q372 584 338 574Z"/><path class="sh" d="M400 548H450L462 574Q428 584 396 572Z"/>` + fx(`<path d="M340 572Q372 582 402 570M398 570Q428 582 460 572" stroke="#000" stroke-opacity=".45" stroke-width="5" fill="none"/>`)),
    part('top', 'Shirt', `<path class="sh" d="M340 124H460L452 304H348Z"/>` + fx(`<path d="M340 124H460L452 304H348Z" fill="url(#vd)" opacity=".7"/><path d="M400 150V300" stroke="#000" stroke-opacity=".15" stroke-width="3"/>`)),
    `<rect x="389" y="92" width="22" height="34" fill="#d3b090"/><ellipse cx="400" cy="62" rx="27" ry="34" fill="#dbbb9d"/><path d="M372 56Q372 24 400 24Q430 24 428 56Q418 40 400 40Q384 40 372 56Z" fill="#2f2420"/><path d="M386 122H414L400 166Z" fill="#d3b090"/>`,
    part('coat', 'Coat', `<path class="sh" d="M334 124L380 120L386 440L324 446L328 300Z"/><path class="sh" d="M466 124L420 120L414 440L476 446L472 300Z"/><path class="sh" d="M334 124L316 136L294 332L322 340L340 236Z"/><path class="sh" d="M466 124L484 136L506 332L478 340L460 236Z"/>` +
      fx(`<path d="M334 124L380 120L386 440L324 446L328 300Z" fill="url(#wl)"/><path d="M466 124L420 120L414 440L476 446L472 300Z" fill="url(#wl)"/><path d="M334 124L316 136L294 332L322 340L340 236Z" fill="url(#vd)" opacity=".6"/><path d="M466 124L484 136L506 332L478 340L460 236Z" fill="url(#vd)" opacity=".6"/><path d="M380 120L396 190L386 300M420 120L404 190L414 300" stroke="#000" stroke-opacity=".22" stroke-width="3" fill="none"/><path d="M340 380H370M430 380H460" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`)),
    `<ellipse cx="308" cy="352" rx="11" ry="16" fill="#d3b090"/>`,
    `<path d="M484 392Q494 362 504 392" fill="none" stroke="#2b2420" stroke-width="5" stroke-linecap="round"/>`,
    part('bag', 'Bag', `<rect class="sh" x="466" y="388" width="62" height="50" rx="8"/>` + fx(`<rect x="466" y="388" width="62" height="50" rx="8" fill="url(#wl)"/><rect x="466" y="388" width="62" height="10" rx="5" fill="#fff" opacity=".22"/>`)),
    `<ellipse cx="494" cy="372" rx="11" ry="16" fill="#d3b090"/>`,
    part('scarf', 'Scarf', `<path class="sh" d="M376 110Q400 134 424 110L428 132Q400 154 372 132Z"/><path class="sh" d="M396 140L418 136L426 250L402 258Z"/>` + fx(`<path d="M396 140L418 136L426 250L402 258Z" fill="url(#wl)"/>`))
  ].join(''));

  const woman = () => wrap("Woman's outfit", [
    `<rect width="800" height="600" fill="#efece8"/><ellipse cx="400" cy="582" rx="150" ry="12" fill="#000" opacity=".18" filter="url(#blur)"/>`,
    part('hair', 'Hair', `<path class="sh" d="M372 56Q370 22 400 22Q432 22 430 56Q444 112 432 168Q420 154 424 104Q420 70 400 66Q380 70 376 104Q380 154 368 168Q356 112 372 56Z"/>`),
    `<path d="M366 438L396 438L392 550L374 550Z" fill="#dbbb9d"/><path d="M404 438L434 438L428 550L408 550Z" fill="#dbbb9d"/>`,
    part('shoes', 'Shoes', `<path class="sh" d="M364 548H394L398 562L350 568Q356 554 364 548Z"/><path class="sh" d="M406 548H436L450 568L402 562Z"/>`),
    `<rect x="390" y="94" width="20" height="30" fill="#d3b090"/><ellipse cx="400" cy="62" rx="25" ry="32" fill="#dbbb9d"/><path d="M376 50Q380 30 400 28Q422 30 424 50Q412 42 400 42Q388 42 376 50Z" fill="#4a2f24"/>`,
    part('dress', 'Dress', `<path class="sh" d="M352 124H448L434 244H366Z"/><path class="sh" d="M366 240H434Q478 330 494 438Q400 458 306 438Q322 330 366 240Z"/>` + fx(`<path d="M366 240H434Q478 330 494 438Q400 458 306 438Q322 330 366 240Z" fill="url(#wl)"/><g stroke="#000" stroke-opacity=".12" stroke-width="3" fill="none"><path d="M384 252Q366 340 346 440M416 252Q434 340 454 440M400 252V446"/></g><path d="M352 124H448L434 244H366Z" fill="url(#vd)" opacity=".5"/>`)),
    `<path d="M386 122H414L400 152Z" fill="#d3b090"/>`,
    part('belt', 'Belt', `<rect class="sh" x="362" y="236" width="76" height="13" rx="4"/><rect x="394" y="236" width="12" height="13" fill="#fff" opacity=".5"/>`),
    part('jacket', 'Jacket', `<path class="sh" d="M350 124L386 120L384 252L354 256L346 186Z"/><path class="sh" d="M450 124L414 120L416 252L446 256L454 186Z"/><path class="sh" d="M350 124L336 136L318 304L342 310L356 204Z"/><path class="sh" d="M450 124L464 136L482 304L458 310L444 204Z"/>` +
      fx(`<path d="M350 124L386 120L384 252L354 256L346 186Z" fill="url(#wl)"/><path d="M450 124L414 120L416 252L446 256L454 186Z" fill="url(#wl)"/><path d="M350 124L336 136L318 304L342 310L356 204Z" fill="url(#vd)" opacity=".6"/><path d="M450 124L464 136L482 304L458 310L444 204Z" fill="url(#vd)" opacity=".6"/><path d="M386 120L398 170L384 250M414 120L402 170L416 250" stroke="#000" stroke-opacity=".2" stroke-width="3" fill="none"/>`)),
    `<ellipse cx="328" cy="320" rx="9" ry="14" fill="#d3b090"/><ellipse cx="472" cy="320" rx="9" ry="14" fill="#d3b090"/>`,
    part('bag', 'Clutch', `<rect class="sh" x="458" y="326" width="52" height="30" rx="6"/>` + fx(`<rect x="458" y="326" width="52" height="30" rx="6" fill="url(#wl)"/>`))
  ].join(''));

  return {
    interiors: [
      { id: 'living', label: 'Living room', svg: living, parts: [['wall', 'Wall', 0, 60, 160], ['curtain', 'Curtains', 2, 140, 215], ['art', 'Wall art', 3, 568, 160], ['sofa', 'Sofa', 1, 420, 405], ['cushion', 'Cushions', 3, 292, 322], ['rug', 'Rug', 2, 420, 545], ['lamp', 'Table lamp', 3, 735, 285], ['pot', 'Plant pot', 2, 68, 430]] },
      { id: 'bedroom', label: 'Bedroom', svg: bedroom, parts: [['wall', 'Wall', 0, 90, 340], ['art', 'Wall art', 3, 400, 150], ['headboard', 'Headboard', 1, 300, 210], ['pillows', 'Pillows', 2, 300, 308], ['duvet', 'Duvet', 1, 400, 380], ['throw', 'Throw', 3, 400, 424], ['lamp', 'Bedside lamp', 3, 692, 322], ['rug', 'Rug', 2, 400, 548]] },
      { id: 'kids', label: 'Kids room', svg: kids, parts: [['wall', 'Wall', 0, 280, 130], ['poster', 'Poster', 3, 392, 190], ['shelf', 'Bookcase', 1, 120, 110], ['lamp', 'Study lamp', 3, 408, 262], ['toybox', 'Toy box', 3, 254, 430], ['bed', 'Bedspread', 2, 612, 396], ['pillow', 'Pillow', 3, 538, 318], ['rug', 'Rug', 2, 330, 548]] }
    ],
    painting: [
      { id: 'landscape', label: 'Landscape', svg: landscape, parts: [['sky', 'Sky', 0, 380, 80], ['sun', 'Sun', 3, 590, 132], ['far', 'Far hills', 1, 420, 310], ['mid', 'Near hills', 2, 270, 395], ['lake', 'Lake', 0, 365, 450], ['house', 'House', 3, 658, 438], ['field', 'Field', 1, 450, 545], ['trunk', 'Trunk', 3, 160, 490], ['foliage', 'Leaves', 2, 160, 270]] },
      { id: 'portrait', label: 'Portrait', svg: portrait, parts: [['backdrop', 'Background', 0, 120, 120], ['hair', 'Hair', 2, 300, 150], ['skin', 'Skin', '#E3BE9F', 400, 290], ['dress', 'Dress', 1, 210, 560], ['shawl', 'Shawl', 3, 560, 560], ['flower', 'Flower', 3, 560, 120]] },
      { id: 'building', label: 'Classical building', svg: building, parts: [['sky', 'Sky', 0, 100, 60], ['roof', 'Roof', 2, 400, 200], ['wall', 'Back wall', 1, 520, 356], ['columns', 'Columns', 0, 213, 360], ['door', 'Door', 3, 400, 410], ['steps', 'Steps', 2, 400, 492], ['ground', 'Ground', 1, 150, 550]] },
      { id: 'owl', label: 'Owl', svg: owl, parts: [['bg', 'Background', 0, 130, 160], ['moon', 'Moon', 3, 640, 130], ['branch', 'Branch', 2, 200, 511], ['body', 'Body', 1, 400, 190], ['wings', 'Wings', 2, 225, 410], ['belly', 'Chest', 0, 400, 420], ['eyes', 'Eyes', 3, 400, 246]] }
    ],
    fashion: [
      { id: 'man', label: "Man's outfit", svg: man, parts: [['coat', 'Coat', 0, 340, 380], ['top', 'Shirt', 2, 400, 270], ['trousers', 'Trousers', 1, 400, 470], ['scarf', 'Scarf', 3, 400, 150], ['bag', 'Bag', 3, 498, 414], ['shoes', 'Shoes', 1, 400, 566]] },
      { id: 'woman', label: "Woman's outfit", svg: woman, parts: [['dress', 'Dress', 1, 400, 380], ['jacket', 'Jacket', 0, 330, 200], ['belt', 'Belt', 3, 400, 243], ['bag', 'Clutch', 3, 486, 342], ['shoes', 'Shoes', 2, 400, 566], ['hair', 'Hair', '#4A2F24', 400, 20]] }
    ]
  };
})();
