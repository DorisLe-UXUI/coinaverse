{
const P = window.PRODUCTS, L = window.LINES, FT = window.FLAVOR_TXT, SC = window.SCENES || {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = k => k.replace(/_/g, '-');
const byKey = Object.fromEntries(P.map(p => [p.k, p]));
const money = n => '$' + n.toFixed(2);
const FAM = {build:'#1FC8E3', gain:'#E8283F', lean:'#EC4A93'};
P.forEach(p => { p.L = L[p.line]; p.price = p.L.price; p.prot = +((p.chips.find(c => /PROTEIN|CASEIN/.test(c[2])) || [0])[0]); });
const lineLabel = p => p.L.word + ' ' + p.L.code;
const chipHTML = p => p.chips.map(c => `<span><b>${esc(c[0])}${esc(c[1].toLowerCase())}</b> ${esc(c[2].replace('*','').toLowerCase())}</span>`).join('');
const img = k => `img/p/${k}.webp`;

/* ---------- cards ---------- */
const card = (p, flag) => `<article class="card rv" style="--c:${p.L.acc}">
  ${flag ? `<span class="flags">${esc(flag)}</span>` : ''}
  <a class="im" href="#p-${slug(p.k)}" aria-label="${esc(lineLabel(p) + ' ' + p.name)}"><img src="${img(p.k)}" alt="MARBL ${esc(lineLabel(p))} ${esc(p.name)} tub" loading="lazy" width="560" height="834"></a>
  <span class="tag">${esc(lineLabel(p))} · ${esc(p.L.title)}</span>
  <h3><a href="#p-${slug(p.k)}">${esc(p.name)}</a></h3>
  <div class="chips">${chipHTML(p)}</div>
  <div class="ft"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.k}" aria-label="Add ${esc(p.name)} to cart">+</button></div>
</article>`;

/* ---------- home ---------- */
const goals = [
  ['build','BUILD','Build muscle','Whey isolate, whey blend and casein. 24–25 g protein per scoop for every part of your day.','iso_choc','#121215'],
  ['gain','GAIN','Gain mass','650 calories and 40 g protein in one shake, for when eating enough feels like a second job.','gain_vanilla','#0c1626'],
  ['lean','LEAN','Lean in','A balanced 200-calorie shake meal with 20 g protein and 6 g fiber that keeps you full.','lean_straw','#1b0507'],
];
$('#goals').innerHTML = goals.map((g, i) => `<a class="goal rv d${i}" href="#${g[0]}" style="--c:${FAM[g[0]]};--c0:${g[5]}"><img src="${img(g[4])}" alt="" loading="lazy"><span class="kick" style="color:#fff">${g[2]}</span><h3>${g[1]}</h3><p>${g[3]}</p><span class="go">Explore ${g[1]}</span></a>`).join('');
$('#sc').innerHTML = Object.entries(SC).flatMap(([k, a]) => a.map(n => `<a href="#p-${slug(k)}"><img src="img/s/${n}.webp" alt="MARBL ${esc(lineLabel(byKey[k]))} ${esc(byKey[k].name)} campaign image" loading="lazy" width="960" height="1200"></a>`)).join('');

/* quiz */
const QZ = [
  ['What is your main goal?', [['Build muscle and recover','build'],['Gain weight and size','gain'],['Eat better and stay full','lean']]],
  ['When would you drink it?', [['Right after training','post'],['Any time of day','any'],['Before bed','night'],['As breakfast or lunch','meal']]],
  ['Pick a flavor mood', [['Chocolate','choc'],['Vanilla and cream','van'],['Caramel and coffee','car'],['Fruity','fruit']]],
];
let qa = [];
const quizPick = () => {
  const [g, t, f] = qa;
  let line = g === 'gain' ? 'GAIN' : g === 'lean' || t === 'meal' ? 'LEAN' : t === 'night' ? 'BUILD-NIGHT' : t === 'any' ? 'BUILD-WHEY' : 'BUILD-ISO';
  const pool = P.filter(p => p.line === line);
  const want = {choc:/CHOC|BROWNIE|COOKIES/i, van:/VANILLA|CREAM|CINNAMON/i, car:/CARAMEL|MOCHA|CHAI|CAPPUCCINO/i, fruit:/STRAW|BANANA/i}[f];
  return pool.find(p => want.test(p.name)) || pool[0];
};
const quiz = () => {
  const q = $('#quiz');
  if (qa.length >= QZ.length) {
    const p = quizPick();
    q.innerHTML = `<div><div class="kick">Your match</div><h2>${esc(lineLabel(p))}</h2><p class="lead">${esc(p.L.pitch)}</p><button class="btn gh sm" id="qre">Start over</button></div>
      <div class="qres" style="--c:${p.L.acc}"><img src="${img(p.k)}" alt=""><div><span class="tag">${esc(p.L.title)}</span><h3 style="margin:6px 0 12px">${esc(p.name)}</h3><div class="chips">${chipHTML(p)}</div><div class="cta"><a class="btn sm" href="#p-${slug(p.k)}">View product</a><button class="btn gh sm" data-add="${p.k}">Add · ${money(p.price)}</button></div></div></div>`;
    $('#qre').onclick = () => { qa = []; quiz(); };
    return;
  }
  const [t, opts] = QZ[qa.length];
  q.innerHTML = `<div><div class="kick">Formula finder</div><h2>Find your formula in 3 taps</h2><p class="mut">Answer three questions and we match you to a formula and flavor.</p></div>
    <div><span class="qstep">Question ${qa.length + 1} of ${QZ.length}</span><div class="qbar"><i style="width:${(qa.length) / QZ.length * 100}%"></i></div><h3 style="margin-top:14px">${t}</h3>
    <div class="qopts">${opts.map(o => `<button data-q="${o[1]}">${o[0]}</button>`).join('')}</div></div>`;
};
$('#quiz').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { qa.push(b.dataset.q); quiz(); } });
quiz();

/* ---------- shop ---------- */
const FILT = [['all','All'],['BUILD-ISO','Build ISO'],['BUILD-WHEY','Build Whey'],['BUILD-NIGHT','Build Night'],['GAIN','Gain'],['LEAN','Lean']];
let fsel = 'all';
const shop = () => {
  $('#filt').innerHTML = FILT.map(f => `<button data-f="${f[0]}" class="${f[0] === fsel ? 'on' : ''}">${f[1]}</button>`).join('');
  let a = P.filter(p => fsel === 'all' || p.line === fsel);
  const s = $('#sort').value;
  if (s === 'lh') a = [...a].sort((x, y) => x.price - y.price);
  if (s === 'hl') a = [...a].sort((x, y) => y.price - x.price);
  if (s === 'p') a = [...a].sort((x, y) => y.prot - x.prot);
  $('#shopGrid').innerHTML = a.map(p => card(p)).join('');
  reveal();
};
$('#filt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { fsel = b.dataset.f; shop(); } });
$('#sort').addEventListener('change', shop);
shop();


/* ---------- campaign banners ---------- */
const BAN = {
  home:[['lineup_three_b','Three formulas. One standard.'],['lineup_three_a','Build. Gain. Lean.'],['podium_18','All 18 flavors']],
  build:[['iso_closeup','BUILD ISO close-up'],['iso_choc','BUILD ISO Chocolate Fudge'],['iso_four','BUILD ISO four flavors'],['whey_four','BUILD WHEY four flavors'],['night_three','BUILD NIGHT three flavors']],
  gain:[['gain_vanilla','GAIN Vanilla Milkshake'],['gain_three','GAIN three flavors']],
  lean:[['lean_caramel','LEAN Salted Caramel'],['lean_four','LEAN four flavors']],
};
const CULT = {build:'build_culture', gain:'gain_culture', lean:'lean_culture'};
let banN = 0;
function banners(key) { const a = BAN[key], id = 'ban' + (banN++);
  return `<section class="cban" aria-label="Campaign"><div class="ctrack" id="${id}">${a.map(b => `<figure><img src="img/c/${b[0]}.webp" alt="MARBL campaign: ${esc(b[1])}" loading="lazy" width="1376" height="768"></figure>`).join('')}</div>
  ${a.length > 1 ? `<div class="cnav"><div class="cdots" data-for="${id}">${a.map((_, i) => `<button data-cd="${i}" aria-label="Slide ${i + 1}" class="${i ? '' : 'on'}"></button>`).join('')}</div><div class="railnav"><button data-cs="${id}" data-dir="-1" aria-label="Previous">←</button><button data-cs="${id}" data-dir="1" aria-label="Next">→</button></div></div>` : ''}</section>`; }
const culture = k => `<section class="cult"><img src="img/c/${CULT[k]}.webp" alt="MARBL ${k.toUpperCase()} performance culture editorial" loading="lazy" width="1376" height="768"></section>`;

/* ---------- line pages ---------- */
const flavorRow = (keys) => `<div class="grid">${keys.map(k => card(byKey[k])).join('')}</div>`;
const scenesOf = fam => Object.entries(SC).filter(([k]) => byKey[k].L.fam === fam).flatMap(([k, a]) => a.map(n => [k, n]));
const sceneStrip = fam => { const s = scenesOf(fam); return s.length ? `<section class="band" style="padding-top:0"><div class="wrap"><div class="kick">Campaign</div><div class="scenes" style="margin-top:20px">${s.map(([k, n]) => `<a href="#p-${slug(k)}"><img src="img/s/${n}.webp" alt="MARBL ${esc(byKey[k].name)} campaign image" loading="lazy"></a>`).join('')}</div></div></section>` : ''; };

const buildPage = () => {
  const subs = ['BUILD-ISO','BUILD-WHEY','BUILD-NIGHT'];
  $('#v-build').style.setProperty('--acc', '#1FC8E3');
  $('#v-build').innerHTML = `
  <div class="lhero" data-ghost="Protein"><div class="wrap">
    <div><div class="kick">Protein · 3 formulas · 11 flavors</div><div class="word">Build</div>
      <p class="lead" style="margin:20px 0 28px">Protein for every hour of the day. Fast isolate after training, an everyday whey blend for the hours in between and slow casein before bed. Each sub-line has its own color: cyan, orange, purple.</p>
      <div class="cta"><a class="btn" href="#build-flavors">Shop BUILD<i>→</i></a><a class="btn gh" href="#build-compare">Compare formulas</a></div></div>
    <div class="pack"><img src="${img('whey_choc')}" alt="BUILD WHEY Rich Chocolate tub"><img src="${img('iso_choc')}" alt="BUILD ISO Chocolate Fudge tub"><img src="${img('night_choc')}" alt="BUILD NIGHT Chocolate Brownie tub"></div>
  </div></div>
  ${banners('build')}
  <section class="band" id="build-compare"><div class="wrap">
    <div class="kick">Compare</div><h2 class="rv" style="margin-bottom:40px">ISO, WHEY or NIGHT?</h2>
    <div class="steps" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${subs.map((s, i) => { const l = L[s]; const p = P.find(x => x.line === s); return `<div class="step rv d${i}" style="--acc:${l.acc}"><span class="tag" style="--c:${l.acc}">BUILD ${l.code}</span><h3 style="color:${l.acc};margin:8px 0">${l.title}</h3><p class="mut">${l.pitch}</p><div class="chips" style="--c:${l.acc}">${chipHTML(p)}</div><p class="small" style="margin:0">Best time: <b style="color:#fff">${l.when}</b> · Digestion: <b style="color:#fff">${l.speed}</b> · From ${money(l.price)}</p></div>`; }).join('')}</div>
  </div></section>
  <section class="band" style="background:var(--bg2)"><div class="wrap">
    <div class="kick">A day on BUILD</div><h2 class="rv">Protein around the clock</h2>
    <div class="day"><div style="--c:#FF8A1F"><small>7:00 a.m.</small><h4>WHEY</h4><p class="mut">Mocha Cappuccino with breakfast.</p></div><div style="--c:#1FC8E3"><small>6:30 p.m.</small><h4>ISO</h4><p class="mut">Within 60 minutes after training.</p></div><div style="--c:#FF8A1F"><small>3:00 p.m.</small><h4>WHEY</h4><p class="mut">Between meals, with water or milk.</p></div><div style="--c:#8E63F0"><small>10:30 p.m.</small><h4>NIGHT</h4><p class="mut">30 minutes before bed.</p></div></div>
    <p class="small" style="margin-top:22px">An example routine. Adjust total protein to your own needs.</p>
  </div></section>
  <section class="band" id="build-flavors"><div class="wrap">
    <div class="sechd"><div><div class="kick">Flavors</div><h2 class="rv">Pick your BUILD</h2></div></div>
    <div class="subs" id="bsubs">${['all', ...subs].map(s => `<button data-s="${s}" style="--c:${s === 'all' ? '#fff' : L[s].acc}" class="${s === 'all' ? 'on' : ''}">${s === 'all' ? 'All BUILD' : 'BUILD ' + L[s].code}</button>`).join('')}</div>
    <div id="bgrid">${flavorRow(P.filter(p => p.L.fam === 'build').map(p => p.k))}</div>
  </div></section>
  ${culture('build')}
  ${sceneStrip('build')}`;
  $('#bsubs').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; $$('#bsubs button').forEach(x => x.classList.toggle('on', x === b));
    $('#bgrid').innerHTML = flavorRow(P.filter(p => p.L.fam === 'build' && (b.dataset.s === 'all' || p.line === b.dataset.s)).map(p => p.k)); reveal(); };
};

const simpleLine = (fam, line, o) => {
  const l = L[line], ks = P.filter(p => p.line === line).map(p => p.k), v = $('#v-' + fam);
  v.style.setProperty('--acc', l.acc);
  v.innerHTML = `
  <div class="lhero" data-ghost="${o.ghost}"><div class="wrap">
    <div><div class="kick">${o.kick}</div><div class="word">${l.word}</div><h2 style="font-size:clamp(28px,3vw,40px);margin-top:10px">${l.title}</h2>
      <p class="lead" style="margin:20px 0 28px">${o.lead}</p>
      <div class="cta"><a class="btn" href="#${fam}-flavors">Shop ${l.word} · ${money(l.price)}<i>→</i></a><a class="btn gh" href="#${fam}-how">How to use</a></div></div>
    <div class="pack">${ks.slice(0, 3).map(k => `<img src="${img(k)}" alt="MARBL ${l.word} ${esc(byKey[k].name)} tub">`).join('')}</div>
  </div></div>
  ${banners(fam)}
  <section class="band"><div class="wrap">
    <div class="stats" id="${fam}Stats">${o.stats.map(s => `<div><b data-n="${s[0]}" data-u="${s[1]}">0</b><span>${s[2]}</span></div>`).join('')}</div>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap split">
    <div class="sp-img rv"><img src="img/s/${o.scene}.webp" alt="MARBL ${l.word} campaign image" loading="lazy"></div>
    <div><div class="kick">Who it's for</div><h2 class="rv">${o.whoH}</h2><ul class="ticks rv d1">${o.who.map(w => `<li>${w}</li>`).join('')}</ul></div>
  </div></section>
  <section class="band" id="${fam}-how" style="background:var(--bg2)"><div class="wrap">
    <div class="kick">How to use</div><h2 class="rv" style="margin-bottom:36px">${o.howH}</h2>
    <div class="steps">${o.how.map((h, i) => `<div class="step rv d${i}"><b>${i + 1}</b><h3>${h[0]}</h3><p class="mut">${h[1]}</p></div>`).join('')}</div>
    ${o.note ? `<p class="small" style="margin-top:22px">${o.note}</p>` : ''}
  </div></section>
  <section class="band" id="${fam}-flavors"><div class="wrap"><div class="kick">Flavors</div><h2 class="rv" style="margin-bottom:36px">${ks.length} flavors</h2>${flavorRow(ks)}</div></section>
  ${o.day ? `<section class="band" style="padding-top:0"><div class="wrap"><div class="kick">A day with ${l.word}</div><h2 class="rv">${o.dayH}</h2><div class="day">${o.day.map(d => `<div><small>${d[0]}</small><h4>${d[1]}</h4><p class="mut">${d[2]}</p></div>`).join('')}</div></div></section>` : ''}
  ${culture(fam)}
  ${sceneStrip(fam)}`;
};

simpleLine('gain', 'GAIN', {ghost:'Mass', kick:'Mass gainer · 3 flavors', lead:'Two scoops, 650 calories, 40 g protein and 110 g oat-based carbs. For hard gainers, athletes in a size phase and anyone who struggles to eat enough.',
  stats:[[650,'','calories per serving'],[40,'g','milk + whey protein'],[110,'g','carbs from oats and maltodextrin'],[12,'','servings per 4.4 lb tub']],
  scene:'07_GAIN_vanilla_go-bigger', whoH:'Built for the hard gainer', who:['You train hard but the scale does not move','Three big meals a day feels impossible','You need quick calories between meals','You want a shake that tastes like a milkshake'],
  howH:'Two scoops. Cold milk. Shake.', how:[['2 scoops','Add 2 scoops (165 g) to a large shaker or blender.'],['16–20 oz','Pour in cold milk for the most calories, or water for a lighter shake.'],['Shake 20 sec','Shake or blend for 20 seconds. Take 1–2 servings a day between meals.']],
  note:'New to gainers? Start with one scoop for the first week. GAIN is not intended for weight loss.',
  day:[['8:00 a.m.','Breakfast','Eat a normal breakfast.'],['11:00 a.m.','GAIN','First shake between meals.'],['1:00 p.m.','Lunch','Whole-food meal.'],['4:00 p.m.','GAIN','Second shake, or after training.']], dayH:'Two extra meals, zero cooking'});
simpleLine('lean', 'LEAN', {ghost:'Meal', kick:'Meal replacement · 4 flavors', lead:'A balanced shake meal with 20 g protein, 6 g fiber and 200 calories. Built for busy mornings, desk lunches and anyone managing their weight.',
  stats:[[200,'','calories per shake'],[20,'g','milk + pea protein'],[6,'g','fiber to keep you full'],[20,'','servings per tub']],
  scene:'10_LEAN_straw_kitchen', whoH:'For days that run on autopilot', who:['You skip breakfast or grab fast food','You want a portion-controlled meal in 30 seconds','You are managing weight with a reduced-calorie diet','You want protein and fiber, not just calories'],
  howH:'One scoop. One meal.', how:[['1 scoop','Add 1 scoop (42 g) to your shaker.'],['10–12 oz','Add cold water or milk. Over ice for a café-style shake.'],['Shake well','Shake well and enjoy as a meal or a satisfying snack.']],
  note:'Enjoy as part of a balanced, reduced-calorie diet and regular exercise. LEAN is not meant to replace every meal.',
  day:[['7:30 a.m.','LEAN','Strawberry Cream for breakfast.'],['12:30 p.m.','Lunch','A balanced whole-food meal.'],['3:30 p.m.','Snack','Fruit, yogurt or nuts.'],['7:00 p.m.','Dinner','Protein, vegetables and grains.']], dayH:'One shake, three real meals'});
buildPage();

/* go packs */
const packs = () => {
  const v = $('#v-go-packs');
  v.innerHTML = `
  <div class="lhero" style="--acc:#ffffff"><div class="wrap">
    <div><div class="kick">Go Packs · 24 single-serve packets</div><div class="word" style="color:#fff">Go</div>
      <p class="lead" style="margin:20px 0 28px">Every formula in single-serve packets. Same recipe as the tub, no scoop, no mess. Tear, pour, shake: gym bag, glove box, carry-on.</p>
      <a class="btn" href="#packs-all">Shop Go Packs</a></div>
    <div class="sp-img"><img src="img/v/gain_vanilla_pack.webp" alt="MARBL GAIN Go Pack box of 24 packets" class="packhero"></div>
  </div></div>
  <section class="band"><div class="wrap"><div class="steps">
    <div class="step rv"><b>1</b><h3>Tear</h3><p class="mut">Notched packet opens clean with one hand.</p></div>
    <div class="step rv d1"><b>2</b><h3>Pour</h3><p class="mut">One exact serving, straight into your shaker.</p></div>
    <div class="step rv d2"><b>3</b><h3>Shake</h3><p class="mut">Water or milk, 15–20 seconds. Done anywhere.</p></div>
  </div></div></section>
  <section class="band studio" id="packs-all"><div class="wrap">
    <div class="kick">All Go Packs</div><h2 style="margin-bottom:36px">Choose your box</h2>
    <div class="boxes">${P.map(p => `<article class="boxc" style="--c:${p.L.acc}"><a href="#p-${slug(p.k)}"><img src="img/v/${p.k}_pack.webp" alt="MARBL ${esc(lineLabel(p))} ${esc(p.name)} Go Pack box of 24 packets" loading="lazy"></a>
      <div class="bi"><div><span class="tag">${esc(lineLabel(p))} · 24 packets</span><h3>${esc(p.name)}</h3></div><div style="text-align:right"><div class="price">${money(p.L.box)}</div><button class="btn sm" data-add="${p.k}" data-fmt="box" style="margin-top:6px">Add</button></div></div></article>`).join('')}</div>
  </div></section>`;
};
packs();

/* ---------- product page ---------- */
const facts = p => {
  if (!p.rows.length) { const s = p.sodium || ['220mg','10%']; return `<div class="facts"><h5>Nutrition Facts</h5><div class="r b"><span>Serving size</span><span>${esc(p.serv)}</span></div><div class="r th b"><span>Calories</span><span>200</span></div><div class="r b"><span>Protein</span><span>20g</span></div><div class="r b"><span>Dietary Fiber</span><span>6g</span></div><div class="r b"><span>Sodium</span><span>${esc(s[0])} · ${esc(s[1])}</span></div><div class="r"><span>Full panel on pack</span><span></span></div></div>`; }
  const isF = p.line === 'LEAN';
  return `<div class="facts"><h5>${isF ? 'Nutrition' : 'Supplement'} Facts</h5><div class="r b"><span>Serving Size</span><span>${esc(p.serv)}</span></div><div class="r"><span>Servings Per Container</span><span>About ${p.servings}</span></div>
  <div class="r th b"><span>Amount Per Serving</span><span>%DV</span></div>${p.rows.map(r => `<div class="r ${r[3] ? 'i' + r[3] : ''} ${r[3] ? '' : 'b'}"><span>${esc(r[0])} ${esc(r[1])}</span><span>${esc(r[2].replace('&lt;', '<'))}</span></div>`).join('')}
  <div class="r" style="font-size:11px"><span>*Percent Daily Values are based on a 2,000 calorie diet. †Daily Value not established.</span></div></div>`;
};
let gIdx = 0;
const pdp = key => {
  const p = byKey[key]; if (!p) return false;
  const l = p.L, v = $('#v-pdp'), sib = P.filter(x => x.line === p.line);
  const V = `img/v/${p.k}_`;
  const media = [[V + 'front.webp', 0, 'Front'], [V + 'left.webp', 0, 'Left side'], [V + 'right.webp', 0, 'Right side'], [V + 'back.webp', 0, 'Back · Facts'], [V + 'pack.webp', 0, 'Go Pack · 24 packets'], ...(SC[p.k] || []).map(n => [`img/s/${n}.webp`, 1, 'Campaign'])];
  v.style.setProperty('--acc', l.acc);
  v.dataset.title = `${l.word} ${l.code} ${p.name} — ${l.title} | MARBL`;
  v.dataset.desc = `MARBL ${l.word} ${l.code} ${p.name} ${l.title.toLowerCase()}: ${p.chips.map(c => c[0] + (c[1] ? c[1].toLowerCase() : '') + ' ' + c[2].replace('*', '').toLowerCase()).join(', ')}. ${FT[p.k]}`;
  const ingr = p.ingr.replace(/<(?!\/?b>)[^>]*>/g, '');
  v.innerHTML = `<div class="pdp"><div class="wrap">
    <div class="crumb"><a href="#home">Home</a> / <a href="#${l.fam}">${l.word}</a> / ${esc(p.name)}</div>
    <div class="pdpg">
      <div class="gal">
        <div class="thumbs" id="th">${media.map((m, i) => `<button data-g="${i}" class="${i ? '' : 'on'}" aria-label="${m[2]}"><img src="${m[0]}" alt="" class="${m[1] ? 'full' : ''}" loading="lazy"></button>`).join('')}</div>
        <div class="gmain" id="gm"><span class="gtag" id="gtag">${media[0][2]}</span><span class="gcount" id="gcount">1 / ${media.length}</span>
          <img id="gimg" src="${media[0][0]}" alt="MARBL ${esc(lineLabel(p))} ${esc(p.name)}, front">
          <button class="gnav gp" id="gprev" aria-label="Previous image">←</button><button class="gnav gn" id="gnext" aria-label="Next image">→</button></div>
      </div>
      <div class="pinfo">
        <span class="tag" style="--c:${l.acc}">${esc(lineLabel(p))} · ${esc(l.title)}</span>
        <h1>${esc(p.name)}</h1>
        <div class="sub">${esc(l.net)} · About ${p.servings} servings</div>
        <p class="lead">${esc(FT[p.k])}</p>
        <div class="pchips">${p.chips.map(c => `<div><b>${esc(c[0])}<span style="font-size:.55em">${esc(c[1].toLowerCase())}</span></b><small>${esc(c[2])}</small></div>`).join('')}</div>
        <div class="opt"><h4>Flavor</h4><div class="fl">${sib.map(s => `<a href="#p-${slug(s.k)}" class="${s.k === p.k ? 'on' : ''}">${esc(s.name)}</a>`).join('')}</div>
          <h4>Format</h4><div class="fl" id="fmt"><button data-fm="tub" class="on">Tub · ${money(l.price)}</button><button data-fm="box">Go Pack · 24 packets · ${money(l.box)}</button></div></div>
        <div class="buy"><div class="qty"><button id="qm" aria-label="Decrease">−</button><span id="qn">1</span><button id="qp" aria-label="Increase">+</button></div><button class="btn" id="pAdd">Add to cart · <span id="pPrice">${money(l.price)}</span></button></div>
        <div class="perks"><div>Free US shipping over $75</div><div>30-day flavor promise</div><div>Ships in 1–2 business days</div></div>
        <div class="tabs">
          <details open><summary>Benefits</summary><div class="in"><ul class="ticks" style="margin:0">${l.claims.map(c => `<li>${c}</li>`).join('')}</ul></div></details>
          <details><summary>${p.line === 'LEAN' ? 'Nutrition' : 'Supplement'} facts</summary><div class="in">${facts(p)}</div></details>
          <details><summary>Ingredients</summary><div class="in"><p>${ingr}</p><p><b>Contains: ${esc(p.contains)}.</b> Manufactured in a facility that also processes egg, soy, wheat, tree nuts and peanuts.</p></div></details>
          <details><summary>Directions</summary><div class="in"><p>${esc((window.LINE_TXT[p.line] || {}).dir || '')}</p></div></details>
          <details><summary>Warnings</summary><div class="in"><p>${esc((window.LINE_TXT[p.line] || {}).warn || '')}</p></div></details>
          <details><summary>Reviews</summary><div class="in"><p>No reviews yet. Reviews from verified buyers will appear here after launch.</p></div></details>
        </div>
        <p class="small" style="margin-top:14px">${l.code === 'NIGHT' || l.word === 'GAIN' ? '*These statements have not been evaluated by the Food and Drug Administration. ' : ''}Nutrition values are preview values; refer to the label on your product.</p>
      </div>
    </div>
  </div></div>
  <section class="band" style="padding-top:20px"><div class="wrap"><div class="kick">You may also like</div><h2 style="margin-bottom:30px">More from MARBL</h2>
    <div class="rail">${P.filter(x => x.k !== p.k && (x.line === p.line || x.L.fam !== l.fam)).slice(0, 8).map(x => card(x)).join('')}</div></div></section>`;
  let qty = 1, fm = 'tub';
  const upd = () => { $('#qn').textContent = qty; $('#pPrice').textContent = money((fm === 'box' ? l.box : l.price) * qty); };
  $('#qm').onclick = () => { qty = Math.max(1, qty - 1); upd(); };
  $('#qp').onclick = () => { qty = Math.min(20, qty + 1); upd(); };
  let gi = 0;
  const show = i => { gi = (i + media.length) % media.length; const m = media[gi], im = $('#gimg'); im.style.opacity = 0;
    setTimeout(() => { im.src = m[0]; im.className = m[1] ? 'full' : ''; im.alt = `MARBL ${lineLabel(p)} ${p.name}, ${m[2]}`; im.style.opacity = 1; }, 160);
    $('#gtag').textContent = m[2]; $('#gcount').textContent = `${gi + 1} / ${media.length}`; $$('#th button').forEach((x, j) => x.classList.toggle('on', j === gi)); $$('#th button')[gi].scrollIntoView({block: 'nearest', inline: 'nearest'}); };
  $('#gprev').onclick = () => show(gi - 1); $('#gnext').onclick = () => show(gi + 1);
  $('#gm').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(gi - 1); if (e.key === 'ArrowRight') show(gi + 1); });
  let tx = 0; $('#gm').addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive: true});
  $('#gm').addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) show(gi + (d < 0 ? 1 : -1)); });
  $('#fmt').onclick = e => { const b = e.target.closest('[data-fm]'); if (!b) return; fm = b.dataset.fm; $$('#fmt button').forEach(x => x.classList.toggle('on', x === b)); upd(); show(fm === 'box' ? 4 : 0); };
  $('#pAdd').onclick = () => addCart(p.k, fm, qty);
  $('#th').onclick = e => { const b = e.target.closest('[data-g]'); if (b) show(+b.dataset.g); };
  // structured data for this product
  let ld = document.getElementById('ldp'); if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ldp'; document.head.appendChild(ld); }
  ld.textContent = JSON.stringify({'@context':'https://schema.org','@type':'Product',name:`MARBL ${lineLabel(p)} ${p.name}`,brand:{'@type':'Brand',name:'MARBL'},category:l.title,description:FT[p.k],
    offers:{'@type':'Offer',priceCurrency:'USD',price:l.price.toFixed(2),availability:'https://schema.org/InStock'}});
  return true;
};

/* ---------- cart ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('marbl-cart') || '[]'); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem('marbl-cart', JSON.stringify(cart)); } catch (e) {} };
const unit = c => byKey[c.k].L[c.f === 'box' ? 'box' : 'price'];
const drawCart = () => {
  const n = cart.reduce((a, c) => a + c.q, 0), sub = cart.reduce((a, c) => a + unit(c) * c.q, 0);
  $('#cc').textContent = n || '';
  $('#ci').innerHTML = cart.length ? cart.map((c, i) => { const p = byKey[c.k]; return `<div class="ci"><img src="${img(p.k)}" alt=""><div><h5>${esc(p.name)}</h5><small>${esc(lineLabel(p))} · ${c.f === 'box' ? 'Go Pack 24' : 'Tub'}</small><div class="qty" style="margin-top:8px;width:max-content"><button data-cq="${i}" data-d="-1" aria-label="Decrease">−</button><span>${c.q}</span><button data-cq="${i}" data-d="1" aria-label="Increase">+</button></div></div><b class="price" style="font-size:17px">${money(unit(c) * c.q)}</b></div>`; }).join('')
    : `<div style="text-align:center;padding:60px 10px"><h3>Your cart is empty</h3><p class="mut" style="margin:10px auto 20px">Find the formula that fits your goal.</p><a class="btn sm" href="#shop" data-close>Shop formulas</a></div>`;
  $('#sub').textContent = money(sub);
  const left = Math.max(0, 75 - sub);
  $('#ship').innerHTML = (left ? `You're ${money(left)} away from free US shipping` : `You've unlocked free US shipping`) + `<i><em style="width:${Math.min(100, sub / 75 * 100)}%"></em></i>`;
};
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };
const addCart = (k, f = 'tub', q = 1) => { const c = cart.find(x => x.k === k && x.f === f); c ? c.q += q : cart.push({k, f, q}); save(); drawCart(); toast(`Added ${byKey[k].name} to cart`); openCart(true); };
const openCart = o => { $('#cart').classList.toggle('open', o); $('#shade').classList.toggle('open', o); };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); addCart(a.dataset.add, a.dataset.fmt || 'tub'); return; }
  const q = e.target.closest('[data-cq]'); if (q) { const c = cart[+q.dataset.cq]; c.q += +q.dataset.d; if (c.q < 1) cart.splice(+q.dataset.cq, 1); save(); drawCart(); return; }
  if (e.target.closest('[data-close]')) openCart(false);
  const r = e.target.closest('[data-rail]'); if (r) { const el = document.getElementById(r.dataset.rail); el.scrollBy({left: el.clientWidth * 0.8 * +r.dataset.dir, behavior: 'smooth'}); }
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); location.hash = 'home'; setTimeout(() => document.getElementById(g.dataset.go)?.scrollIntoView(), 80); }
});
$('#cartBtn').onclick = () => openCart(true); $('#cartX').onclick = () => openCart(false); $('#shade').onclick = () => openCart(false);
$('#checkout').onclick = () => { $('#coMsg').textContent = cart.length ? 'Preview only: checkout connects when the store goes live.' : 'Add a product first.'; };
addEventListener('keydown', e => { if (e.key === 'Escape') openCart(false); });
drawCart();

/* ---------- forms ---------- */
[['#nl1', '#nlok1'], ['#nl2', '#nlok2']].forEach(([f, o]) => $(f).addEventListener('submit', e => { e.preventDefault(); $(o).textContent = 'You are on the list. Your code arrives with the welcome email at launch.'; e.target.reset(); }));
$('#cform').addEventListener('submit', e => { e.preventDefault(); $('#cok').textContent = 'Thanks, ' + $('#cName').value.split(' ')[0] + '. This preview does not send messages yet; the form connects at launch.'; e.target.reset(); });
$('#faqList').innerHTML = window.FAQ.map((f, i) => `<details class="rv" ${i ? '' : 'open'}><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');
// FAQ structured data
{ const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:window.FAQ.map(f => ({'@type':'Question',name:f[0],acceptedAnswer:{'@type':'Answer',text:f[1]}}))}); document.head.appendChild(s); }
$('#yr').textContent = new Date().getFullYear();

/* ---------- effects ---------- */
function countUp(b) { const to = +b.dataset.n, u = b.dataset.u || '', t0 = performance.now(); const tick = t => { const k = Math.min(1, (t - t0) / 1400); b.textContent = Math.round(to * (1 - (1 - k) ** 3)) + u; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function check() { const lim = innerHeight * 0.92;
  $$('.view.on .rv:not(.in),footer .rv:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < lim) el.classList.add('in'); });
  $$('.view.on [data-n]:not([data-done])').forEach(b => { if (b.getBoundingClientRect().top < lim) { b.dataset.done = 1; countUp(b); } });
  $$('.view.on .bar em:not([data-done])').forEach(e => { if (e.getBoundingClientRect().top < lim) { e.dataset.done = 1; e.style.width = e.dataset.w + '%'; } }); }
function reveal() { check(); }
const fx = () => check();
addEventListener('resize', check);
setInterval(check, 700);
const hdr = $('#hdr'), prog = $('#prog');
const onScroll = () => { check(); const y = scrollY, h = document.documentElement.scrollHeight - innerHeight; hdr.classList.toggle('sc', y > 30); prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  scrollFx(y); };
addEventListener('scroll', onScroll, {passive: true});
/* ---------- v2 effects ---------- */
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, FINE = matchMedia('(pointer:fine)').matches;
// 3D extruded symbol
if ($('#sx')) { const sx = $('#sx'), N = 22, poly = document.getElementById('sym').innerHTML;
  sx.innerHTML = Array.from({length: N}, (_, i) => { const t = i / (N - 1), front = i === N - 1;
    const fill = front ? 'url(#symg)' : `color-mix(in srgb, var(--acc) ${Math.round(12 + t * 45)}%, #000)`;
    return `<svg viewBox="0 0 552 323" style="transform:translateZ(${(i - N) * 3}px)">${front ? '<defs><linearGradient id="symg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="var(--acc)"/><stop offset="1" stop-color="color-mix(in srgb,var(--acc) 55%,#000)"/></linearGradient></defs>' : ''}<g fill="${fill}">${poly}</g></svg>`; }).join(''); }
let mx = 0, my = 0, rx = 0, ry = 0;
if (FINE && !RM) addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
const loop = t => { rx += (mx - rx) * .06; ry += (my - ry) * .06;
  const sx = $('#sx'); if (sx && sx.offsetParent && !RM) { const idle = Math.sin(t / 1800) * 6; sx.style.transform = `rotateX(${14 - ry * 26}deg) rotateY(${-24 + rx * 46 + idle}deg)`; }
  requestAnimationFrame(loop); };
requestAnimationFrame(loop);
// spotlight
const SPOT = [['BUILD-ISO','iso_choc'],['BUILD-WHEY','whey_caramel'],['BUILD-NIGHT','night_choc'],['GAIN','gain_vanilla'],['LEAN','lean_straw']];
$('#sidx').innerHTML = SPOT.map(([l], i) => `<li><button data-si="${i}" style="--c:${L[l].acc}">${L[l].word} ${L[l].code}</button></li>`).join('');
let sCur = -1;
const setSpot = i => { if (i === sCur) return; sCur = i; const [ln, k] = SPOT[i], l = L[ln], p = byKey[k], sp = $('#spot');
  sp.classList.add('sw'); $('.spin').style.setProperty('--sc', l.acc); $('#sbar').parentElement.style.setProperty('--sc', l.acc);
  $$('#sidx button').forEach((b, j) => b.classList.toggle('on', j === i));
  $('#sghost').textContent = l.word + ' ' + l.code;
  setTimeout(() => { $('#stub').src = img(k); $('#stub').alt = `MARBL ${lineLabel(p)} ${p.name} tub`;
    $('#sinfo').innerHTML = `<span class="tag" style="--c:${l.acc}">${esc(l.title)}</span><h3 style="--c:${l.acc}">${esc(l.word + ' ' + l.code)}</h3><p>${esc(l.pitch)}</p><div class="chips" style="--c:${l.acc}">${chipHTML(p)}</div><a class="btn sm" href="#${l.fam}" style="--acc:${l.acc}">Explore<i>→</i></a>`;
    sp.classList.remove('sw'); }, 260); };
$('#sidx').addEventListener('click', e => { const b = e.target.closest('[data-si]'); if (!b) return; const sp = $('#spot'), top = sp.getBoundingClientRect().top + scrollY;
  scrollTo({top: top + (+b.dataset.si + .5) / SPOT.length * (sp.offsetHeight - innerHeight), behavior: 'smooth'}); });
setSpot(0);
$('#homeBan').outerHTML = banners('home');
$('#homeCult').innerHTML = `<img src="img/c/culture.webp" alt="MARBL performance culture: built by the work" loading="lazy" width="1376" height="768">`;
// horizontal flavors
$('#htrack').innerHTML = P.map(p => `<a class="fc" href="#p-${slug(p.k)}" style="--c:${p.L.acc}"><img class="ftb" src="${img(p.k)}" alt="MARBL ${esc(lineLabel(p))} ${esc(p.name)} tub" loading="lazy"><span class="tag">${esc(lineLabel(p))}</span><h3>${esc(p.name)}</h3></a>`).join('');
const sizeHS = () => { const hs = $('#hs'), tr = $('#htrack'); if (!hs) return; if (innerWidth <= 860) { hs.style.height = ''; return; } hs.style.height = (tr.scrollWidth - innerWidth + innerHeight * 1.15) + 'px'; };
addEventListener('resize', sizeHS);
function scrollFx(y) {
  if (!$('#v-home').classList.contains('on') || RM) return;
  const ga = $('.g-a'), gb = $('.g-b'); if (ga && gb) { ga.style.transform = `translateX(${-y * .5}px)`; gb.style.transform = `translateX(${-900 + y * .5}px)`; }
  const sp = $('#spot'), r = sp.getBoundingClientRect(), pr = Math.min(1, Math.max(0, -r.top / (sp.offsetHeight - innerHeight)));
  $('#sbar').style.width = pr * 100 + '%'; if (r.top < innerHeight && r.bottom > 0) setSpot(Math.min(SPOT.length - 1, Math.floor(pr * SPOT.length)));
  if (innerWidth > 860) { const hs = $('#hs'), hr = hs.getBoundingClientRect(), tr = $('#htrack'), max = tr.scrollWidth - innerWidth;
    const k = Math.min(1, Math.max(0, -hr.top / (hs.offsetHeight - innerHeight))); tr.style.transform = `translateX(${-k * max}px)`; }
  const kn = $('.kin'), kr = kn.getBoundingClientRect(), kp = (innerHeight - kr.top) / (innerHeight + kr.height);
  $('#kt1').style.transform = `translateX(${(kp - .5) * 40}vw)`; $('#kt2').style.transform = `translateX(${(.5 - kp) * 40}vw)`;
  const tp = $('#tpanels'); if (tp && y < innerHeight) tp.style.transform = `translateY(${y * .08}px)`;
}
// menu
const MENU = [['Shop all','shop','#ffffff','iso_choc','All 18 flavors'],['Build ISO','p-iso-choc','#1FC8E3','iso_choc','Whey Protein Isolate'],['Build Whey','build-flavors','#FF8A1F','whey_caramel','Whey Protein Blend'],['Build Night','build-flavors','#8E63F0','night_choc','Micellar Casein'],['Gain','gain','#E8283F','gain_vanilla','Serious Mass Gainer'],['Lean','lean','#EC4A93','lean_straw','Meal Replacement'],['Go Packs','go-packs','#ffffff','lean_caramel','24 single-serve packets']];
$('#mlist').innerHTML = MENU.map((m, i) => `<li style="animation-delay:${.15 + i * .05}s"><a href="#${m[1]}" data-mi="${i}" style="--c:${m[2]}">${m[0]}<small>${m[4]}</small></a></li>`).join('');
const menuShow = i => { const m = MENU[i]; $('#menu').style.setProperty('--mg', m[2]); $('#mimg').src = img(m[3]); $('#mcap').textContent = m[4]; };
$('#mlist').addEventListener('mouseover', e => { const a = e.target.closest('[data-mi]'); if (a) menuShow(+a.dataset.mi); });
const setMenu = o => { document.body.classList.toggle('mopen', o); $('#burger').setAttribute('aria-expanded', o); $('#menu').setAttribute('aria-hidden', !o); };
$('#burger').onclick = () => setMenu(!document.body.classList.contains('mopen'));
$('#menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
// cursor
if (FINE && !RM) { const c = $('#cur'); let cx = 0, cy = 0, px = 0, py = 0;
  addEventListener('mousemove', e => { cx = e.clientX; cy = e.clientY; c.classList.add('on'); c.classList.toggle('big', !!e.target.closest('a,button,.fc,.card')); });
  const cl = () => { px += (cx - px) * .2; py += (cy - py) * .2; c.style.transform = `translate(${px}px,${py}px)`; requestAnimationFrame(cl); }; cl(); }
// campaign sliders
const ctrackGo = (t, i) => { const n = t.children.length; i = (i + n) % n; t.scrollTo({left: t.children[i].offsetLeft - t.offsetLeft, behavior: 'smooth'}); t.dataset.i = i;
  const d = document.querySelector(`.cdots[data-for="${t.id}"]`); if (d) [...d.children].forEach((b, j) => b.classList.toggle('on', j === i)); };
document.addEventListener('click', e => { const b = e.target.closest('[data-cs]'); if (b) { const t = document.getElementById(b.dataset.cs); ctrackGo(t, (+t.dataset.i || 0) + +b.dataset.dir); }
  const d = e.target.closest('[data-cd]'); if (d) ctrackGo(document.getElementById(d.parentElement.dataset.for), +d.dataset.cd); });
document.addEventListener('scroll', e => { const t = e.target; if (t.classList && t.classList.contains('ctrack')) { const i = Math.round(t.scrollLeft / t.clientWidth); t.dataset.i = i;
  const d = document.querySelector(`.cdots[data-for="${t.id}"]`); if (d) [...d.children].forEach((b, j) => b.classList.toggle('on', j === i)); } }, true);
if (!RM) setInterval(() => $$('.view.on .ctrack').forEach(t => { if (t.matches(':hover') || t.children.length < 2) return; const r = t.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) ctrackGo(t, (+t.dataset.i || 0) + 1); }), 5200);
function banFx() { $$('.view.on .cban figure img, .view.on .cult img').forEach(im => { const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));  }); }
addEventListener('scroll', banFx, {passive: true});

// hero triptych: hover expands a panel, auto-rotates otherwise
{ const ps = $$('#tpanels .tp'); let ti = 1, hov = false;
  const setT = i => { ti = i; ps.forEach((p, j) => p.classList.toggle('on', j === i)); }; setT(1);
  ps.forEach((p, i) => { p.addEventListener('mouseenter', () => { hov = true; setT(i); }); p.addEventListener('focus', () => setT(i)); });
  $('#tpanels').addEventListener('mouseleave', () => { hov = false; });
  if (!RM) setInterval(() => { if (!hov && $('#v-home').classList.contains('on') && scrollY < innerHeight) setT((ti + 1) % ps.length); }, 3800); }

/* ---------- router ---------- */
const lineAcc = {build:'#1FC8E3', gain:'#E8283F', lean:'#EC4A93', 'go-packs':'#ffffff'};
const route = () => {
  let h = location.hash.slice(1) || 'home', id = h, sub = null;
  if (/-(flavors|how|compare)$|^packs-all$/.test(h)) { sub = h; id = h.startsWith('packs') ? 'go-packs' : h.split('-')[0]; }
  if (h === 'finder') { sub = 'finder'; id = 'home'; }
  let view = document.getElementById('v-' + id);
  if (h.startsWith('p-')) { const k = h.slice(2).replace(/-/g, '_'); if (pdp(k)) { view = $('#v-pdp'); id = 'pdp'; } }
  if (!view) { view = $('#v-home'); id = 'home'; }
  const wasOn = view.classList.contains('on');
  $$('.view').forEach(v => v.classList.toggle('on', v === view));
  $$('nav.main a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  if (!wasOn && route.n++ && !RM) { const w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
  const acc = id === 'pdp' ? view.style.getPropertyValue('--acc') : lineAcc[id] || '#1FC8E3';
  document.documentElement.style.setProperty('--acc', acc);
  document.title = view.dataset.title || 'MARBL Performance Nutrition';
  document.querySelector('meta[name=description]').setAttribute('content', view.dataset.desc || '');
  if (sub) { const t = document.getElementById(sub); if (t) setTimeout(() => t.scrollIntoView({behavior: 'smooth'}), wasOn ? 0 : 60); }
  else if (!wasOn || id === 'pdp') scrollTo(0, 0);
  requestAnimationFrame(() => { fx(); onScroll(); banFx(); });
};
route.n = 0;
addEventListener('hashchange', route);
route();
sizeHS(); addEventListener('load', sizeHS);
}
