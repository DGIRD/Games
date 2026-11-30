// Outils communs aux jeux du portail « Mes Jeux » : sons, voix, confettis, mots de la semaine, syllabes, écran de fin.
const J = (() => {
  const $ = id => document.getElementById(id);
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function store(prefix){
    return {
      get(k, d){ try{ const v = localStorage.getItem(prefix + ':' + k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } },
      set(k, v){ try{ localStorage.setItem(prefix + ':' + k, JSON.stringify(v)); }catch(e){} }
    };
  }

  /* ---------- sons ---------- */
  let ac = null;
  function tone(freq, dur, type = 'sine', delay = 0, vol = .16){
    try{
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
    }catch(e){}
  }
  const sfx = {
    tick(){ tone(700, .05, 'triangle', 0, .07); },
    good(){ tone(660, .12, 'triangle'); tone(990, .18, 'triangle', .1); },
    bad(){ tone(180, .25, 'sawtooth', 0, .1); },
    pop(){ tone(1200, .05, 'square', 0, .1); tone(300, .15, 'triangle', .03, .12); },
    coin(){ tone(1320, .07, 'square', 0, .06); tone(1760, .12, 'square', .06, .06); },
    choo(){ tone(520, .12, 'square', 0, .07); tone(440, .18, 'square', .14, .07); },
    win(){ [523, 659, 784, 1046].forEach((f, i) => tone(f, .25, 'triangle', i * .13)); },
    lose(){ [392, 330, 262].forEach((f, i) => tone(f, .3, 'triangle', i * .18)); }
  };

  /* ---------- voix ---------- */
  function say(text, rate = .8){
    try{
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).toLowerCase());
      u.lang = 'fr-FR'; u.rate = rate;
      const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('fr'));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    }catch(e){}
  }

  function confetti(){
    const cols = ['#ff5a5f', '#3a86ff', '#2fbf71', '#ffd23f', '#ff70a6', '#9b5de5'];
    for (let i = 0; i < 70; i++){
      const c = document.createElement('div'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length];
      c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's'; c.style.animationDelay = (Math.random() * .6) + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 4500);
    }
  }
  function bump(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- écrans ---------- */
  function show(id){ document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); window.scrollTo(0, 0); }
  function dots(el, n){ el.innerHTML = Array.from({length: n}, () => '<span class="dot"></span>').join(''); }
  function dot(el, i, cls){ const d = el.children[i]; if (d){ d.classList.remove('cur'); if (cls) d.classList.add(cls); } }
  function cur(el, i){ [...el.children].forEach((d, k) => d.classList.toggle('cur', k === i)); }

  // Écran de fin commun : étoiles selon les erreurs
  function finish({errors, total, onAgain, onMenu, extra = ''}){
    if (!$('result')){
      const s = document.createElement('section'); s.id = 'result'; s.className = 'screen';
      s.innerHTML = `<div class="card rescard"><div class="emoji" id="resEmoji"></div><h2 id="resTitle"></h2>
        <div class="stars" id="resStars"></div><div class="resline" id="resLine"></div>
        <div class="row"><button class="go" id="againBtn">🔁 Rejouer</button><button class="go alt" id="menuBtn">🏠 Menu</button></div></div>`;
      document.body.appendChild(s);
    }
    const ok = total - errors;
    const stars = errors === 0 ? 3 : errors <= Math.max(2, Math.round(total / 5)) ? 2 : 1;
    $('resEmoji').textContent = stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪';
    $('resTitle').textContent = stars === 3 ? 'Parfait, sans faute !' : stars === 2 ? 'Bravo !' : 'Bien joué, on continue !';
    $('resStars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}">⭐</span>`).join('');
    $('resLine').textContent = `${ok} réussi${ok > 1 ? 's' : ''} sur ${total}` + (extra ? ' · ' + extra : '');
    $('againBtn').onclick = onAgain; $('menuBtn').onclick = onMenu;
    show('result');
    if (stars >= 2){ sfx.win(); confetti(); } else sfx.good();
    return stars;
  }

  /* ---------- mots de la semaine (même fichier que la Dictée du Pendu) ---------- */
  // d = fichier complet ; la liste CE2 est à la racine, la liste CP dans d.cp
  const NIVEAUX = {ce2: 'CE2', cp: 'CP'};
  const niveau = () => { try{ return localStorage.getItem('jeux:niveau') === 'cp' ? 'cp' : 'ce2'; }catch(e){ return 'ce2'; } };
  function pickList(d){
    if (!d) return null;
    if (niveau() === 'cp' && d.cp && Array.isArray(d.cp.mots) && d.cp.mots.length) return Object.assign({niveau: 'cp'}, d.cp);
    return Object.assign({}, d, {niveau: 'ce2'});
  }
  // opts.raw : renvoie le fichier complet. Un élément #niveau dans la page reçoit les boutons CE2 / CP.
  function loadSemaine(cb, opts = {}){
    const ok = d => d && Array.isArray(d.mots) && d.mots.length;
    let current = null;
    const emit = d => { current = d; cb(opts.raw ? d : pickList(d)); drawNiveau(); };
    const box = document.getElementById('niveau');
    function drawNiveau(){
      if (!box) return;
      const hasCP = current && current.cp && current.cp.mots && current.cp.mots.length;
      box.innerHTML = hasCP ? '<div class="opts" style="margin-bottom:8px">' + Object.entries(NIVEAUX).map(([k, l]) =>
        `<button class="opt ${niveau() === k ? 'sel' : ''}" data-niveau="${k}"><span class="big">${k === 'cp' ? '🐣' : '🦉'}</span>Mots du ${l}</button>`).join('') + '</div>' : '';
    }
    if (box) box.onclick = e => {
      const b = e.target.closest('[data-niveau]'); if (!b) return;
      try{ localStorage.setItem('jeux:niveau', b.dataset.niveau); }catch(err){}
      sfx.tick(); if (current) emit(current);
    };
    let saved = null;
    try{ saved = JSON.parse(localStorage.getItem('pendu-dictee')); }catch(e){}
    if (ok(saved)) emit(saved);
    fetch('../pendu/dictee.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(d => {
      if (!ok(d)) return;
      try{ localStorage.setItem('pendu-dictee', JSON.stringify(d)); }catch(e){}
      if (JSON.stringify(d) !== JSON.stringify(saved)) emit(d);
    }).catch(() => { if (!ok(saved)) cb(null); });
  }

  // « une école » -> {article:"une", nom:"école"}
  function splitArticle(entry){
    const m = String(entry).trim().match(/^(un|une|le|la|les)\s+(.+)$/i) || String(entry).trim().match(/^(l['’])(.+)$/i);
    return m ? {article: m[1].replace('’', "'"), nom: m[2]} : {article: '', nom: String(entry).trim()};
  }

  /* ---------- découpage en syllabes écrites (é-co-le, ac-cro-cher) ---------- */
  const VOY = /[aeiouyàâäéèêëîïôöùûüœæ]/i;
  const INSEP = ['bl','br','cl','cr','dr','fl','fr','gl','gr','pl','pr','tr','vr','ch','ph','gn','th'];
  function syllabesMot(w){
    const L = [...w], low = L.map(c => c.toLowerCase());
    const isV = low.map((c, i) => {
      if (!VOY.test(c)) return false;
      if (c === 'u' && (low[i - 1] === 'q' || (low[i - 1] === 'g' && /[eiéèêy]/.test(low[i + 1] || '')))) return false;
      if (c === 'y' && i > 0 && VOY.test(low[i - 1]) && VOY.test(low[i + 1] || '')) return false; // ra-yon
      return true;
    });
    const nuc = []; // [début, fin] des groupes de voyelles
    for (let i = 0; i < L.length; i++){
      if (!isV[i]) continue;
      const prev = nuc[nuc.length - 1];
      const hiatus = /[éèêëï]/.test(low[i]) && low[i - 1] !== 'e'; // po-é-sie, ma-ïs
      if (prev && prev[1] === i - 1 && !hiatus) prev[1] = i; else nuc.push([i, i]);
    }
    if (nuc.length < 2) return [w];
    const cuts = [];
    for (let k = 0; k < nuc.length - 1; k++){
      const a = nuc[k][1] + 1, b = nuc[k + 1][0];
      const cl = low.slice(a, b).join(''), n = b - a;
      if (n <= 1) cuts.push(a);
      else if (n === 2) cuts.push(INSEP.includes(cl) ? a : a + 1);
      else cuts.push(INSEP.includes(cl.slice(-2)) ? b - 2 : b - 1);
    }
    const out = []; let s = 0;
    cuts.forEach(c => { out.push(L.slice(s, c).join('')); s = c; });
    out.push(L.slice(s).join(''));
    return out;
  }
  function syllabes(text, overrides){
    if (overrides && overrides[text]) return String(overrides[text]).split('-');
    return String(text).trim().split(/\s+/).flatMap(w => w.split(/(?<=-)/).flatMap(syllabesMot));
  }

  function registerSW(){
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')){
      window.addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {}));
    }
  }

  return {$, rnd, pick, shuffle, sleep, store, tone, sfx, say, confetti, bump, show, dots, dot, cur, finish, loadSemaine, niveau, splitArticle, syllabes, registerSW};
})();
