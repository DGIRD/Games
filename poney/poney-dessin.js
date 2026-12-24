// Dessin du poney et des décors du Poney Club (canvas 2D, vue de côté, tourné vers la droite).
const PD = (() => {
  const COATS = {blanc:'#fbf7f2', creme:'#f3dfb8', palomino:'#e8b863', caramel:'#d08a45', marron:'#8b5a2b', noir:'#3b3434', gris:'#b3b7bf', rose:'#ffb5d4', lilas:'#c9a7f0', bleu:'#9fd3ff'};
  const MANES = {blond:'#f6d365', brun:'#5b3a1e', noir:'#262222', blanc:'#ffffff', rose:'#ff70a6', violet:'#9b5de5', bleu:'#3a86ff', arcenciel:'rainbow'};
  const RAINBOW = ['#ff5a5f','#ff9f43','#ffd23f','#2fbf71','#3a86ff','#9b5de5'];

  function shade(hex, amt){
    if (!hex || hex[0] !== '#') return '#999';
    const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v + amt)));
    return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  // Remplit plusieurs formes comme une seule, avec un contour commun propre
  function blob(ctx, paths, fill, outline, lw = 3){
    ctx.strokeStyle = outline; ctx.lineWidth = lw * 2;
    paths.forEach(p => { p(); ctx.stroke(); });
    ctx.fillStyle = fill;
    paths.forEach(p => { p(); ctx.fill(); });
  }
  const E = (x, y, rx, ry, r = 0) => ctx => () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };
  function star(ctx, x, y, r){ ctx.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function flower(ctx, x, y, c){ ctx.fillStyle = c; for (let i = 0; i < 5; i++){ const a = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6, 3, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }

  /* pony : {coat, mane, spots, worn[]}
     o : run, speed, tilt, mood ('happy'|'sad'|'sick'), dirt (0..1), flies, wet (0..1) */
  function pony(ctx, x, y, s, t, P, o = {}){
    const coat = COATS[P.coat] || COATS.caramel, maneC = MANES[P.mane] || MANES.blond;
    const rainbow = maneC === 'rainbow';
    const line = shade(coat, coat === COATS.noir ? -30 : -95);
    const dark = shade(coat, -26), light = shade(coat, 30);
    const worn = P.worn || [];
    const run = !!o.run, sp = o.speed || 10;
    const mood = o.mood || null;
    const maneAt = i => rainbow ? RAINBOW[i % RAINBOW.length] : (i % 2 ? shade(maneC, -22) : maneC);
    const maneLine = rainbow ? '#6b4a8a' : shade(maneC, maneC === '#ffffff' ? -60 : -70);

    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineJoin = ctx.lineCap = 'round';
    // ombre
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(0, 2, 66, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (o.tilt) ctx.rotate(o.tilt);
    const bob = run ? -Math.abs(Math.sin(t * sp)) * 7 : Math.sin(t * 2) * 1.2;
    ctx.translate(0, bob);

    // ailes (derrière)
    if (worn.includes('ailes')){
      const flap = Math.sin(t * (run ? 14 : 2.5)) * .3;
      ctx.save(); ctx.translate(-12, -106); ctx.rotate(-.35 + flap);
      for (let i = 3; i >= 0; i--){
        blob(ctx, [E(-6 - i * 3, -22 - i * 13, 14, 32 - i * 4, -.55)(ctx)], i % 2 ? '#ffffff' : '#eef5ff', '#a9bfe0', 2);
      }
      ctx.restore();
    }

    // pattes
    const socks = P.spots === 'chaussettes';
    const leg = (lx, phase, col) => {
      const a = run ? Math.sin(t * sp + phase) * .6 : 0;
      ctx.save(); ctx.translate(lx, -62); ctx.rotate(a);
      // genou plié pendant le galop
      ctx.fillStyle = col; ctx.strokeStyle = line; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-9, 0, 18, 30, 8); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(0, 28); ctx.rotate(run ? Math.max(0, Math.sin(t * sp + phase + 1)) * .7 : 0);
      ctx.fillStyle = socks ? '#ffffff' : col;
      ctx.beginPath(); ctx.roundRect(-8, -2, 16, 22, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4b4141'; ctx.beginPath(); ctx.roundRect(-10, 17, 20, 13, [4, 4, 3, 3]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-7, 19, 5, 8);
      ctx.restore(); ctx.restore();
    };
    leg(-30, Math.PI, dark); leg(36, 0, dark);

    // queue
    const sw = Math.sin(t * (run ? 12 : 2.2)) * (run ? 10 : 5);
    const nTail = rainbow ? 6 : 3;
    for (let i = 0; i < nTail; i++){
      const dx = i * (rainbow ? 2.6 : 5), dy = i * (rainbow ? 3 : 6);
      ctx.beginPath(); ctx.moveTo(-54, -96 + dy * .3);
      ctx.bezierCurveTo(-92 - dx, -100 + sw * .5, -100 - dx, -50 + sw + dy, -80 - dx * .4, -16 + sw + dy * .2);
      ctx.bezierCurveTo(-78, -48 + dy, -70, -78 + dy * .5, -52, -84 + dy * .3);
      ctx.closePath();
      ctx.fillStyle = maneAt(i); ctx.strokeStyle = maneLine; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
    }
    if (worn.includes('ruban')){ ctx.fillStyle = '#ff4f8b'; ctx.strokeStyle = '#b3245a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-62, -92); ctx.lineTo(-76, -102); ctx.lineTo(-74, -82); ctx.closePath(); ctx.moveTo(-62, -92); ctx.lineTo(-50, -104); ctx.lineTo(-48, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-62, -92, 4, 0, 7); ctx.fill(); ctx.stroke(); }

    // corps + cou + tête (une seule silhouette)
    const g = ctx.createRadialGradient(-22, -102, 6, -6, -80, 74);
    g.addColorStop(0, light); g.addColorStop(.6, coat); g.addColorStop(1, shade(coat, -18));
    const neck = () => { ctx.beginPath(); ctx.moveTo(14, -100); ctx.quadraticCurveTo(28, -142, 50, -162); ctx.lineTo(80, -148); ctx.quadraticCurveTo(62, -112, 52, -72); ctx.closePath(); };
    const nodRun = run ? Math.sin(t * sp) * 3 : Math.sin(t * 1.3) * 1;
    ctx.save(); ctx.translate(0, nodRun * .4);
    blob(ctx, [E(-4, -82, 56, 33)(ctx), neck, E(68, -160 + nodRun * .3, 29, 26)(ctx), E(92, -143 + nodRun * .3, 22, 17, .35)(ctx)], g, line, 3);
    ctx.restore();
    // ventre plus clair
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.ellipse(-2, -62, 40, 10, 0, 0, Math.PI * 2); ctx.fill();

    // taches
    if (P.spots === 'taches'){
      ctx.fillStyle = shade(coat, coat === COATS.noir ? 120 : -55);
      ctx.save(); ctx.beginPath(); ctx.ellipse(-4, -82, 54, 31, 0, 0, Math.PI * 2); ctx.clip();
      [[-28,-90,15,11],[6,-70,13,9],[-8,-100,9,7],[30,-88,10,8],[-44,-68,9,8],[16,-104,7,5]].forEach(([a,b,c,d]) => { ctx.beginPath(); ctx.ellipse(a, b, c, d, .4, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    }
    // boue
    if (o.dirt > .05){
      ctx.fillStyle = `rgba(120,80,40,${Math.min(.75, o.dirt)})`;
      [[-30,-60,10,6],[10,-58,12,6],[-46,-76,7,5],[24,-72,6,5],[-12,-66,6,4],[40,-92,6,4],[-20,-96,5,4]].slice(0, 2 + Math.round(o.dirt * 5))
        .forEach(([a,b,c,d]) => { ctx.beginPath(); ctx.ellipse(a, b, c, d, .3, 0, Math.PI * 2); ctx.fill(); });
    }
    // gouttes (douche)
    if (o.wet > 0){ ctx.fillStyle = `rgba(120,190,255,${o.wet})`; for (let i = 0; i < 10; i++){ const xx = -50 + (i * 23) % 110, yy = -110 + ((i * 37 + t * 140) % 90); ctx.beginPath(); ctx.ellipse(xx, yy, 2.4, 4, 0, 0, 7); ctx.fill(); } }

    // couverture / selle
    if (worn.includes('couverture')){
      ctx.fillStyle = '#3a4fb0'; ctx.strokeStyle = '#22307a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-44, -114, 76, 50, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd23f'; star(ctx, -26, -96, 6); star(ctx, -4, -82, 7); star(ctx, 16, -100, 5); star(ctx, -30, -76, 4);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-40, -110, 68, 42, 13); ctx.stroke();
    }
    if (worn.includes('selle')){
      ctx.fillStyle = '#7a3e1d'; ctx.strokeStyle = '#3d1d0c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-30, -116, 46, 18, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d62828'; ctx.beginPath(); ctx.roundRect(-34, -104, 54, 26, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5a2a10'; ctx.fillRect(-10, -80, 7, 30); ctx.strokeRect(-10, -80, 7, 30);
      ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.roundRect(-14, -52, 15, 8, 3); ctx.fill(); ctx.stroke();
    }

    // pattes du côté visible
    leg(-46, 0, coat); leg(44, Math.PI, coat);

    // crinière le long du cou
    ctx.save(); ctx.translate(0, nodRun * .4);
    const mw = run ? Math.sin(t * 12) * 4 : Math.sin(t * 1.8) * 1.5;
    for (let i = 0; i < 7; i++){
      const k = i / 6, mx = 52 - k * 40 - 6 - mw * k, my = -174 + k * 74;
      ctx.fillStyle = maneAt(i); ctx.strokeStyle = maneLine; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(mx, my, 11, 19, -.75 + k * .2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    // tête : oreilles, toupet, yeux…
    ctx.save(); ctx.translate(0, nodRun * .7);
    const droop = mood === 'sad' || mood === 'sick' ? .45 : 0;
    const ear = (ex, ey, rot) => {
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot + droop);
      ctx.fillStyle = coat; ctx.strokeStyle = line; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-7, 2); ctx.quadraticCurveTo(-6, -24, 2, -28); ctx.quadraticCurveTo(10, -18, 8, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffc2d4'; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(-2, -17, 2, -20); ctx.quadraticCurveTo(6, -12, 5, 0); ctx.fill();
      ctx.restore();
    };
    ear(56, -180, -.25); ear(70, -183, .1);
    if (worn.includes('corne')){
      const hg = ctx.createLinearGradient(80, -178, 96, -218); hg.addColorStop(0, '#ffc93c'); hg.addColorStop(1, '#fff6c2');
      ctx.fillStyle = hg; ctx.strokeStyle = '#c99400'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(74, -178); ctx.lineTo(98, -220); ctx.lineTo(86, -174); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(201,148,0,.6)'; ctx.lineWidth = 1.5; [.3, .55, .8].forEach(f => { ctx.beginPath(); ctx.moveTo(74 + 12 * f, -178 - 42 * f + 2); ctx.lineTo(86 + 12 * f - 4, -174 - 46 * f + 4); ctx.stroke(); });
    }
    // toupet
    for (let i = 0; i < 3; i++){
      ctx.fillStyle = maneAt(i + 2); ctx.strokeStyle = maneLine; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(60 + i * 6, -178 + i * 3, 8, 13, .5 + i * .25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (P.spots === 'etoile'){ ctx.fillStyle = '#ffffff'; star(ctx, 80, -166, 7); }
    // œil
    const ex = 76, ey = -158;
    const blink = !mood && (t % 4) < .12;
    if (mood === 'happy' || blink){
      ctx.strokeStyle = '#2b2020'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(ex, ey + 2, 7, Math.PI + .35, -.35); ctx.stroke();
    } else {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = line; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ex, ey, 9, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a2415'; ctx.beginPath(); ctx.ellipse(ex + 1.5, ey + 1, 6.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.ellipse(ex + 2, ey + 2, 3.5, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 3.5, ey - 3, 2.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ex - .5, ey + 4, 1.3, 0, 7); ctx.fill();
      if (mood === 'sad' || mood === 'sick'){
        // paupière tombante (plus basse vers l'arrière) : air triste, pas fâché
        ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(ex - 11, ey + 2); ctx.lineTo(ex + 11, ey - 5); ctx.lineTo(ex + 11, ey - 14); ctx.lineTo(ex - 11, ey - 14); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - 9, ey + 1); ctx.lineTo(ex + 9, ey - 4); ctx.stroke();
        if (mood === 'sad'){ ctx.fillStyle = '#7cc4ff'; ctx.beginPath(); ctx.ellipse(ex - 4, ey + 14 + (t * 20) % 8, 2.5, 4, 0, 0, 7); ctx.fill(); }
      }
    }
    // cils
    ctx.strokeStyle = '#2b2020'; ctx.lineWidth = 2;
    [[-4, -12, -7, -18], [1, -12, 0, -19], [5, -11, 7, -17]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(ex + a, ey + b + (mood === 'happy' || blink ? 6 : 0)); ctx.lineTo(ex + c, ey + d + (mood === 'happy' || blink ? 6 : 0)); ctx.stroke(); });
    // museau
    ctx.fillStyle = mood === 'sick' ? 'rgba(160,210,140,.55)' : 'rgba(255,140,170,.45)';
    ctx.beginPath(); ctx.ellipse(88, -146, 7, 4.5, .3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(coat, -45); ctx.beginPath(); ctx.ellipse(104, -144, 3.2, 4.4, .4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.beginPath();
    if (mood === 'sad' || mood === 'sick') ctx.arc(98, -124, 6, Math.PI + .5, -.4); else ctx.arc(98, -134, 6, .3, 1.6);
    ctx.stroke();
    // couronne, fleurs
    if (worn.includes('fleurs')){ ['#ff70a6','#ffffff','#9b5de5','#ff9f43','#ff70a6'].forEach((c, i) => flower(ctx, 50 + i * 8, -184 + Math.abs(i - 2) * 2, c)); }
    if (worn.includes('couronne')){
      ctx.fillStyle = '#ffc300'; ctx.strokeStyle = '#b07d00'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(56, -186); ctx.lineTo(56, -206); ctx.lineTo(63, -196); ctx.lineTo(70, -212); ctx.lineTo(77, -196); ctx.lineTo(84, -206); ctx.lineTo(84, -186); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(70, -194, 3.5, 0, 7); ctx.fill(); ctx.fillStyle = '#3a86ff'; ctx.beginPath(); ctx.arc(61, -192, 2.4, 0, 7); ctx.arc(79, -192, 2.4, 0, 7); ctx.fill();
    }
    // malade : thermomètre + gouttes de sueur
    if (mood === 'sick'){ ctx.font = '22px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🌡️', 108, -124); }
    ctx.restore();

    // mouches autour du poney si la litière est sale
    if (o.flies){
      ctx.fillStyle = '#222';
      for (let i = 0; i < 4; i++){ const a = t * (3 + i) + i * 2; const fx = -20 + Math.cos(a) * (50 + i * 10), fy = -120 + Math.sin(a * 1.3) * 30; ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(fx - 2, fy - 3, 2.5, 1.5, -.5, 0, 7); ctx.ellipse(fx + 2, fy - 3, 2.5, 1.5, .5, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; }
    }
    ctx.restore();
  }

  /* ---------- décors ---------- */
  function sky(ctx, w, h, top = '#8fd3ff', bottom = '#e6f6ff'){ const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
  function cloud(ctx, x, y, s){ ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x, y, 20 * s, 0, 7); ctx.arc(x + 24 * s, y - 12 * s, 26 * s, 0, 7); ctx.arc(x + 52 * s, y - 2 * s, 20 * s, 0, 7); ctx.arc(x + 28 * s, y + 6 * s, 20 * s, 0, 7); ctx.fill(); }
  function tree(ctx, x, y, s, kind = 0){
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(x - 6 * s, y - 40 * s, 12 * s, 40 * s);
    const cols = kind ? ['#2f9e44', '#40c057', '#69db7c'] : ['#2b8a3e', '#37b24d', '#51cf66'];
    if (kind){ ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.moveTo(x - 30 * s, y - 30 * s); ctx.lineTo(x, y - 110 * s); ctx.lineTo(x + 30 * s, y - 30 * s); ctx.fill(); ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.moveTo(x - 24 * s, y - 60 * s); ctx.lineTo(x, y - 120 * s); ctx.lineTo(x + 24 * s, y - 60 * s); ctx.fill(); return; }
    [[0, -70, 34, 0], [-22, -52, 24, 1], [22, -54, 24, 1], [0, -92, 24, 2]].forEach(([dx, dy, r, c]) => { ctx.fillStyle = cols[c]; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); });
  }
  function meadow(ctx, w, h, ground, off = 0, t = 0){
    sky(ctx, w, ground);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(w - 90, 80, 38, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,224,102,.25)'; ctx.beginPath(); ctx.arc(w - 90, 80, 58, 0, 7); ctx.fill();
    [[.1, 70, .9], [.45, 120, .7], [.75, 60, 1.1]].forEach(([fx, y, s2], i) => { const xx = ((fx * w - off * .05 * (i + 1)) % (w + 160) + w + 160) % (w + 160) - 80; cloud(ctx, xx, y, s2); });
    ctx.fillStyle = '#a9dc85';
    const o1 = off * .2 % 700;
    for (let i = -1; i < w / 700 + 2; i++){ ctx.beginPath(); ctx.ellipse(i * 700 - o1 + 350, ground + 20, 460, 150, 0, Math.PI, 0); ctx.fill(); }
    const o2 = off * .45 % 260;
    for (let i = -1; i < w / 260 + 2; i++) tree(ctx, i * 260 - o2 + 80, ground - 30, .8, i % 2);
    ctx.fillStyle = '#8ccf5c';
    const o3 = off * .7 % 900;
    for (let i = -1; i < w / 900 + 2; i++){ ctx.beginPath(); ctx.ellipse(i * 900 - o3 + 450, ground + 30, 560, 90, 0, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#78c850'; ctx.fillRect(0, ground, w, h - ground);
    const o4 = off % 70;
    for (let i = -1; i < w / 70 + 2; i++){ const fx = i * 70 - o4; flower(ctx, fx + 20, ground + 26 + (i % 3) * 10, ['#ffffff', '#ff8fab', '#ffd23f'][((i % 3) + 3) % 3]); }
  }
  function stable(ctx, w, h, floorY, name){
    // murs en planches
    const pw = 46;
    for (let x = 0; x < w; x += pw){ const g = ctx.createLinearGradient(x, 0, x + pw, 0); g.addColorStop(0, '#c98d55'); g.addColorStop(.5, '#d9a066'); g.addColorStop(1, '#b97c45'); ctx.fillStyle = g; ctx.fillRect(x, 0, pw, floorY); ctx.fillStyle = 'rgba(80,40,10,.25)'; ctx.fillRect(x + pw - 2, 0, 2, floorY);
      ctx.fillStyle = 'rgba(80,40,10,.25)'; ctx.beginPath(); ctx.ellipse(x + 14, (x * 7) % (floorY - 40) + 20, 4, 2, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(0, 0, w, 26); ctx.fillRect(0, floorY * .45, w, 14);
    // fenêtre
    const wx = w * .62, wy = 44, ww = Math.min(170, w * .26), wh = floorY * .3;
    sky(ctx, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip(); sky(ctx, w, wy + wh, '#8fd3ff', '#d8f2ff'); cloud(ctx, wx + 20, wy + 30, .6); ctx.fillStyle = '#8ccf5c'; ctx.fillRect(wx, wy + wh * .7, ww, wh); ctx.restore();
    ctx.strokeStyle = '#6b3f1d'; ctx.lineWidth = 8; ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
    // plaque au nom du poney
    if (name){ ctx.font = 'bold 20px Fredoka, sans-serif'; const tw = ctx.measureText(name).width + 30; const px = w * .2 - tw / 2, py = 40;
      ctx.fillStyle = '#fff3d6'; ctx.strokeStyle = '#6b3f1d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, tw, 36, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b3f1d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, px + tw / 2, py + 19); }
    // sol en paille
    const g = ctx.createLinearGradient(0, floorY, 0, h); g.addColorStop(0, '#e9c46a'); g.addColorStop(1, '#d4a640'); ctx.fillStyle = g; ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = 'rgba(160,110,20,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++){ const x = (i * 131) % w, y = floorY + 8 + (i * 53) % (h - floorY - 10), a = (i % 5) * .5 - 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 4); ctx.stroke(); }
  }
  function hayBale(ctx, x, y, s){
    ctx.fillStyle = '#e8b84a'; ctx.strokeStyle = '#a5761d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y - 50 * s, 90 * s, 50 * s, 8 * s); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(165,118,29,.6)'; ctx.lineWidth = 1.5; for (let i = 1; i < 6; i++){ ctx.beginPath(); ctx.moveTo(x + 4, y - i * 8 * s); ctx.lineTo(x + 86 * s, y - i * 8 * s - 2); ctx.stroke(); }
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 24 * s, y - 50 * s); ctx.lineTo(x + 24 * s, y); ctx.moveTo(x + 66 * s, y - 50 * s); ctx.lineTo(x + 66 * s, y); ctx.stroke();
  }
  function bucket(ctx, x, y, s, level){
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -52, 26, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#6c8ebf'; ctx.strokeStyle = '#3d5a80'; ctx.beginPath(); ctx.moveTo(-28, -52); ctx.lineTo(28, -52); ctx.lineTo(22, 0); ctx.lineTo(-22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d5a80'; ctx.beginPath(); ctx.ellipse(0, -52, 28, 7, 0, 0, 7); ctx.fill();
    if (level > 0){ ctx.fillStyle = '#4dabf7'; ctx.beginPath(); ctx.ellipse(0, -52, 25 * (.6 + .4 * level), 5.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-8, -53, 6, 1.5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-18, -46, 6, 40);
    ctx.restore();
  }
  function trough(ctx, x, y, s, food){
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (food > 0){ ctx.fillStyle = food > 1 ? '#c58f3d' : '#e8c15a'; for (let i = 0; i < 14 * Math.min(1, food); i++){ ctx.beginPath(); ctx.ellipse(-30 + (i * 37) % 60, -30 - (i % 3) * 5, 9, 4, (i % 4) * .6, 0, 7); ctx.fill(); } }
    ctx.fillStyle = '#9c6b3c'; ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-44, -34); ctx.lineTo(44, -34); ctx.lineTo(36, 0); ctx.lineTo(-36, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function poop(ctx, x, y, s, t){
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#7a4a22'; ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 2;
    [[0, 0, 14, 8], [-2, -8, 11, 7], [1, -15, 7, 5]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.ellipse(a, b, c, d, 0, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(110,160,60,.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++){ ctx.beginPath(); const ox = -6 + i * 12; for (let k = 0; k < 10; k++){ const yy = -22 - k * 2.5, xx = ox + Math.sin(k * .8 + t * 3 + i) * 3; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }

  return {COATS, MANES, RAINBOW, shade, pony, sky, cloud, tree, meadow, stable, hayBale, bucket, trough, poop, flower};
})();
