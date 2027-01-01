{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let L='fr';
const t=(fr,en)=>L==='en'?en:fr;

// Prices, sizes and rooms as published by the developer.
const APTS=[
  {id:'f3-136',rooms:{salon:[59,48,2.1],cuisine:[41,29,2.7],chambre:[25,55,2.2],balcon:[66,65,2]},type:'F3',m2:136,cfa:93e6,beds:2,img:'img/plan-f3-136m2.webp'},
  {id:'f4-206',rooms:{salon:[22,31,2.4],cuisine:[49,22,2.7],chambre:[37,43,2.4],balcon:[75,70,2.3]},type:'F4',m2:206,cfa:142e6,beds:3,img:'img/plan-f4-206m2.webp'},
  {id:'f4-216',rooms:{salon:[35,46,2.1],cuisine:[60,21,2.7],chambre:[25,24,2.5],balcon:[10,42,2.4]},type:'F4',m2:216,cfa:154e6,beds:3,img:'img/plan-f4-216m2.webp'}];
const PEG=655.957;
const num=n=>Math.round(n).toLocaleString(L==='en'?'en-GB':'fr-FR').replace(/\s/g,'\u00a0');
const cfa=n=>num(n)+'\u00a0FCFA', eur=n=>L==='en'?'€'+num(n/PEG):num(n/PEG)+'\u00a0€';
let cur=0;

// Building films, dated by the day the developer posted them.
const FILMS=[
  ['barry-vue-aerienne','2026-06-23','Résidence Barry','80\u00a0% d’avancement, vue du ciel','80% complete, seen from above'],
  ['pierre-de-lune-aout','2026-08-04','Résidence Pierre de Lune','La structure monte','The structure goes up'],
  ['barry-escaliers','2026-08-25','Résidence Barry','Pose des garde-corps dans les escaliers','Stair railings fitted'],
  ['barry-cuisine','2026-09-08','Résidence Barry','Pose de la cuisine ouverte et de la buanderie','Open kitchen and laundry room fitted'],
  ['pierre-de-lune-7e','2026-09-15','Résidence Pierre de Lune','Travaux du 7e étage','Works on the 7th floor'],
  ['barry-appartement','2026-11-24','Résidence Barry','Aménagement des appartements','Fitting out the apartments'],
  ['barry-decembre','2026-12-15','Résidence Barry','Cuisines et sols terminés dans un appartement','Kitchen and floors done in one apartment']];

// ---------- static pieces
// the three apartments opened from the building (positions are an example)
const SPOTS=[[1866,1543],[1866,1843],[1370,1035]];
$('.pins').innerHTML=APTS.map((a,i)=>`<button type="button" class="pin3" data-i="${i}" style="left:${SPOTS[i][0]/28.48}%;top:${SPOTS[i][1]/22.4}%"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.8l6 3.4v7.6l-6 3.4-6-3.4V5.2zM3 5.2l6 3.5 6-3.5M9 8.7v7.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><b>${a.type}</b> ${a.m2} m²</button>`).join('');
$('.cam').innerHTML=APTS.map((a,i)=>`<img src="${a.img}" width="1500" height="1411" ${i?'loading="lazy"':''} alt="">`).join('');
$('.tabs').innerHTML=APTS.map((a,i)=>`<button type="button" role="tab" id="tab-${a.id}" data-i="${i}"><b>${a.type}</b><span>${a.m2} m²</span></button>`).join('');
$('#c-apt').innerHTML=APTS.map((a,i)=>`<label><input type="radio" name="apt" id="c-${a.id}" value="${i}"><span>${a.type}<small>${a.m2} m²</small></span></label>`).join('');

function apt(i){
  cur=i; const a=APTS[i]; document.documentElement.dataset.apt=i; dispatchEvent(new Event('manda:apt'));
  $$('.tabs button').forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});
  $$('.plan img').forEach((m,j)=>{m.classList.toggle('on',j===i);m.alt=j===i?t(`Plan 3D de l'appartement ${a.type} de ${a.m2} m²`,`3D plan of the ${a.type} apartment, ${a.m2} m²`):''});
  $('#c-'+a.id).checked=true;
  $('#p-cfa').textContent=cfa(a.cfa); $('#p-eur').textContent=t('soit ','about ')+eur(a.cfa);
  $('#p-rooms').innerHTML=[t(a.beds+' chambres',a.beds+' bedrooms'),t('Salon et balcon','Living room and balcony'),t('Cuisine équipée','Fitted kitchen'),t('Buanderie','Laundry room')].map(x=>`<li>${x}</li>`).join('');
  pay(); room('tout');
}
// ---------- room tour: the camera moves into the plan
const ROOMS=[['tout','Tout voir','Whole plan'],['salon','Salon','Living room'],['cuisine','Cuisine','Kitchen'],['chambre','Chambre','Bedroom'],['balcon','Balcon','Balcony']];
$('.rooms').innerHTML=ROOMS.map(x=>`<button type="button" data-r="${x[0]}"></button>`).join('');
function room(k){
  const c=APTS[cur].rooms[k];
  // plan pictures are cropped to the frame, hence the vertical correction
  window.MAQUETTE&&MAQUETTE.show(APTS[cur].id,k==='tout'); $('.cam').style.transform=c?(([x,y,z])=>`translate(${((50-x)*z).toFixed(1)}%,${((50-(y*1.054-2.7))*z).toFixed(1)}%) scale(${z})`)(c):'none';
  $$('.rooms button').forEach((b,i)=>{const n=t(ROOMS[i][1],ROOMS[i][2]),walk=walkable(cur)&&DOORS[cur][ROOMS[i][0]];b.innerHTML=(walk?EYE:'')+`<span>${n}</span>`;b.toggleAttribute('data-walk',!!walk);
    walk?b.setAttribute('aria-label',t(`${n}, entrer en 3D`,`${n}, step inside in 3D`)):b.removeAttribute('aria-label');b.setAttribute('aria-pressed',b.dataset.r===k)});
  $$('.door').forEach(d=>{d.hidden=+d.dataset.f!==cur||!walkable(cur)||k!=='tout';const n=t(...DOORS[d.dataset.f][d.dataset.go]);d.querySelector('span').textContent=n;d.setAttribute('aria-label',t(`${n}, entrer en 3D`,`${n}, step inside in 3D`))});
  $('.try').textContent=walkable(cur)?t(`Touchez une pièce du ${APTS[cur].type} pour y entrer en 3D`,`Press a room of the ${APTS[cur].type} to step inside in 3D`):t('La visite en 3D de ce plan arrive bientôt','The 3D walk for this plan is coming soon');
}
// every room of these flats can be walked around (visite3d.js, loaded when the plan comes near): label, place on the plan, viewpoint
const WALK=['f3-136', 'f4-216', 'f4-206'], walkable=i=>WALK.includes(APTS[i].id), DOORS=[{chambre2:['Chambre 2','Bedroom 2',20.1,38.9,'D1'],cuisine:['Cuisine','Kitchen',40.2,28.8,'K1'],bain:['Bain','Bathroom',9.6,47.9,'T1'],salon:['Salon','Living room',61.9,49.6,'L1'],chambre:['Chambre 1','Bedroom 1',30.2,59.2,'M1'],eau:['Salle d’eau','Shower room',8.0,58.6,'E1'],balcon:['Balcon','Balcony',78.0,71.0,'B1']},
  {salon:['Salon','Living room',22.1,31.1,'LA',0],sejour:['Salle à manger','Dining area',30.7,16.7,'DB',0],cuisine:['Cuisine','Kitchen',48.3,24.3,'KA',0],chambre:['Chambre 1','Bedroom 1',35.2,44.0,'MA',0],salon2:['Second salon','Second living room',63.9,43.4,'SA',0],chambre2:['Chambre 2','Bedroom 2',80.0,36.1,'NA',1],chambre3:['Chambre 3','Bedroom 3',80.0,56.9,'QA',1],bain:['Bain 1','Bathroom 1',50.8,54.7,'DA',1],balcon:['Terrasse','Terrace',71.4,72.1,'XB',1]},
  {chambre:['Chambre 1','Bedroom 1',25.2,25.4,'MA',0],cuisine:['Cuisine','Kitchen',59.9,20.9,'KA',0],salon:['Salon','Living room',27.5,45.7,'LA',0],bain:['Bain 1','Bathroom 1',45.5,18.1,'DA',1],salon2:['Second salon','Second living room',73.9,47.9,'SA',1],chambre2:['Chambre 2','Bedroom 2',56.8,59.8,'NA',1],chambre3:['Chambre 3','Bedroom 3',83.5,75.5,'QA',1],eau:['Bain 2','Bathroom 2',65.9,66.5,'EA',0],balcon:['Balcon','Balcony',9.1,41.2,'XA',0]}], EYE='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.8l6 3.4v7.6l-6 3.4-6-3.4V5.2zM3 5.2l6 3.5 6-3.5M9 8.7v7.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
let v3=null; const visite=()=>v3||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='visite3d.js';s.onload=()=>ok(window.VISITE);s.onerror=no;document.head.append(s)});
async function enter(k,b){
  stopDemo(); b.classList.add('wait'); let ok=false; await window.MAQUETTE?.rest(450);
  try{ok=await(await visite()).start(APTS[cur].id,DOORS[cur][k][4],$('.plan img.on'),L,()=>room('tout'))}catch{}
  b.classList.remove('wait'); if(!ok)return room(k);
}
$('.plan').insertAdjacentHTML('afterend',`<div class="doors">${DOORS.flatMap((D,f)=>Object.entries(D).map(([k,d])=>`<button type="button" class="door${k==='bain'||k==='eau'?' sm':''}${f&&(d[5]??d[2]>62)?' r':''}" data-f="${f}" data-id="${APTS[f].id}" data-x="${d[2]}" data-y="${d[3]}" data-go="${k}" style="${f&&(d[5]??d[2]>62)?`right:${100-d[2]}`:`left:${d[2]}`}%;top:${d[3]}%"><i></i><span></span></button>`)).join('')}</div>`);
$('.rooms').insertAdjacentHTML('afterend','<p class="try"></p>');
window.MAQ_AT={"f3-136":{"chambre2":[-6.35,5.5],"cuisine":[-1.7,7.55],"bain":[-7.95,4.12],"salon":[0.15,3.5],"chambre":[-3.15,2.35],"eau":[-7.85,0.5],"balcon":[2.2,-0.55]},"f4-216":{"chambre":[-7.9,11.6],"cuisine":[1.3,11.95],"salon":[-2.77,7.49],"bain":[-1.55,13.05],"salon2":[3.4,5.5],"chambre2":[2.93,3.51],"chambre3":[6.35,3.43],"eau":[3.28,1.62],"balcon":[-9.3,10.8]},"f4-206":{"salon":[-5.49,9.71],"sejour":[-6.0,12.75],"cuisine":[0.55,9.35],"chambre":[-1.2,6.5],"salon2":[3.45,4.85],"chambre2":[5.25,9.75],"chambre3":[5.3,4.5],"bain":[-0.18,3.0],"balcon":[3.2,-0.4]}};
// ---------- the bird's-eye view turns under the finger (maquette.js)
{const ar=(d)=>`<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"${d?' style="transform:scaleX(-1)"':''}><path d="M4 7.5A7 7 0 1 1 3 11M4 3v4.6h4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
$('.rooms').insertAdjacentHTML('beforebegin',`<div class="turn" hidden><button type="button" data-t="-1">${ar(0)}</button><button type="button" class="mid" data-t="0" disabled></button><button type="button" data-t="1">${ar(1)}</button></div>`);
const T=$('.turn'),M=$('.turn .mid'); let last;
const say=()=>{const m=window.MAQUETTE;if(!m)return;T.hidden=!m.can;M.disabled=!m.turned;M.textContent=m.turned?t('Vue de départ','Reset the view'):t('Glissez pour tourner','Drag to turn');
  T.children[0].setAttribute('aria-label',t('Tourner à gauche','Turn left'));T.children[2].setAttribute('aria-label',t('Tourner à droite','Turn right'))};
T.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stopDemo();+b.dataset.t?(room('tout'),MAQUETTE.by(+b.dataset.t*Math.PI/4)):MAQUETTE.rest()});
$('.plan').addEventListener('pointerdown',()=>stopDemo());
new MutationObserver(say).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.maq=()=>maq.p||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='maquette.js';s.onerror=()=>{maq.p=null;no()};s.onload=()=>{MAQUETTE.init($('.plan'),say);MAQUETTE.show(APTS[cur].id,$('.cam').style.transform==='none'||!$('.cam').style.transform);say();ok(MAQUETTE)};document.head.append(s)});
addEventListener('load',()=>setTimeout(()=>maq().catch(()=>{}),2500));
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();maq().then(m=>{if(!navigator.connection?.saveData)m.warm()}).catch(()=>{})},{rootMargin:'600px'}).observe($('.plan'))}
$('.doors').addEventListener('click',e=>{const b=e.target.closest('button');b&&enter(b.dataset.go,b)});
let demo=[]; const stopDemo=()=>{demo.forEach(clearTimeout);demo=[]};
$('.rooms').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;stopDemo();b.hasAttribute('data-walk')?enter(b.dataset.r,b):room(b.dataset.r);
  const w=$('.rooms');w.scrollTo({left:b.offsetLeft-(w.clientWidth-b.offsetWidth)/2,behavior:calm?'auto':'smooth'})});
const shown=[0,0]; let tw=0;
function sums(){$('#r-dep').textContent=cfa(shown[0]);$('#r-dep-e').textContent=eur(shown[0]);$('#r-mon').textContent=cfa(shown[1]);$('#r-mon-e').textContent=eur(shown[1])}
function tween(...to){
  cancelAnimationFrame(tw); const from=[...shown], s=performance.now();
  if(calm||!from[0]){shown.splice(0,2,...to);return sums()}
  const f=n=>{const k=Math.min(1,(n-s)/420),e=1-(1-k)**3;to.forEach((v,i)=>shown[i]=k<1?from[i]+(v-from[i])*e:v);sums();if(k<1)tw=requestAnimationFrame(f)};tw=requestAnimationFrame(f);
}
function pay(){
  const a=APTS[cur], m=+$('#months').value, dep=a.cfa*.3, mon=(a.cfa-dep)/m;
  $('#m-out').textContent=m+t(' mois',' months');
  tween(dep,mon);plan(a,m);
  clearTimeout(pay.s);pay.s=setTimeout(()=>$('#r-say').textContent=`${t('À la signature','At signing')} ${cfa(dep)}. ${t('Puis chaque mois','Then each month')} ${cfa(mon)}.`,700);
  if($('#bar').children.length!==m+1)$('#bar').innerHTML=Array.from({length:m+1},(_,i)=>`<i style="--i:${i}"></i>`).join('');
}
$('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');stopDemo();if(b)apt(+b.dataset.i)});
$('.tabs').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const n=(cur+d+3)%3;apt(n);$$('.tabs button')[n].focus()});
$('#c-apt').addEventListener('change',e=>apt(+e.target.value));
$('#months').addEventListener('input',()=>{$('#bar').classList.remove('go');pay()});

// ---------- films
const day=s=>new Date(s+'T12:00:00Z').toLocaleDateString(L==='en'?'en-GB':'fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const PLAY='<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>',PAUSE='<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3 2h3.5v12H3zM9.500 2H13v12H9.500z"/></svg>';
const reel=$('#reel');
reel.innerHTML=FILMS.map(f=>`<article><div class="film"><video src="vid/${f[0]}.mp4" poster="vid/${f[0]}.jpg" muted loop playsinline preload="none"></video><button type="button">${PLAY}</button></div><time datetime="${f[1]}"></time><h3>${f[2]}</h3><p></p></article>`).join('');
const vids=[...reel.querySelectorAll('video')];
function films(){[...reel.children].forEach((a,i)=>{const f=FILMS[i];a.querySelector('time').textContent=day(f[1]);a.querySelector('p').textContent=t(f[3],f[4]);label(vids[i]);const b=$$('.line button')[i];b.setAttribute('aria-label',day(f[1])+', '+f[2])});
  $('#roll-d span').innerHTML=FILMS.map(f=>`<i>${+f[1].slice(8)}</i>`).join('');
  $('#roll-m span').innerHTML=FILMS.map(f=>`<i>${new Date(f[1]+'T12:00:00Z').toLocaleDateString(L==='en'?'en-GB':'fr-FR',{month:'long',timeZone:'UTC'})}</i>`).join('')}
function label(v){const b=v.nextElementSibling;b.innerHTML=v.paused?PLAY:PAUSE;b.setAttribute('aria-label',v.paused?t('Lire la vidéo','Play video'):t('Mettre en pause','Pause video'))}
$('#line').innerHTML=FILMS.map(()=>'<button type="button"><i></i></button>').join('');
$('#roll-d').innerHTML=$('#roll-m').innerHTML='<span></span>';
const pin=!calm, cine=$('#cine'); let film=-1, near=false;
if(pin)$('#chantier').classList.add('pin'); else reel.tabIndex=0;
function show(i){
  if(i===film)return; film=i;
  [...reel.children].forEach((a,j)=>a.className=j===i?'on':j<i?'past':'next');
  $$('.roll span').forEach(s=>s.style.transform=`translateY(${-100*i/FILMS.length}%)`);
  $$('.line button').forEach((b,j)=>{b.className=j<=i?'done':'';j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});
  $('#line').style.setProperty('--k',i/(FILMS.length-1)); play();
}
function play(){vids.forEach((v,j)=>{if(near&&j===film&&!v.dataset.off)v.play().catch(()=>{});else v.pause();if(near&&j===film+1)v.preload='auto'})}
const reach=()=>cine.offsetHeight-innerHeight;
$('#line').onclick=e=>{const i=$$('.line button').indexOf(e.target.closest('button'));if(i>=0)scrollTo({top:cine.getBoundingClientRect().top+scrollY+reach()*(i+.5)/FILMS.length,behavior:'smooth'})};
const seen=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{if(on){if(!calm&&!v.dataset.off)v.play().catch(()=>{})}else v.pause()}),{threshold:.55});
vids.forEach(v=>{v.muted=true;v.onplay=v.onpause=()=>label(v);if(!pin)seen.observe(v);
  v.nextElementSibling.onclick=()=>{if(v.paused){vids.forEach(x=>delete x.dataset.off);v.play().catch(()=>{})}else{(pin?vids:[v]).forEach(x=>x.dataset.off=1);v.pause()}}});
const step=d=>reel.scrollBy({left:d*(reel.children[1].offsetLeft-reel.children[0].offsetLeft),behavior:calm?'auto':'smooth'});
$('#prev').onclick=()=>step(-1); $('#next').onclick=()=>step(1);

// ---------- clocks: Dakar keeps GMT all year
const hm=(d,tz)=>d.toLocaleTimeString(L==='en'?'en-GB':'fr-FR',{hour:'2-digit',minute:'2-digit',...(tz&&{timeZone:tz})});
function clocks(){
  const n=new Date(), dk=hm(n,'Africa/Dakar'), me=hm(n);
  $('#clk').innerHTML=`${t('À Dakar, il est','In Dakar it is')}<b>${dk}</b>${dk===me?'':t('Chez vous, ','Where you are, ')+me}`;
  $('#clk2').innerHTML=`${t('À Dakar, il est','In Dakar it is')} ${dk}${dk===me?'':t('. Chez vous, ','. Where you are, ')+me}.`;
}
setInterval(clocks,15000);

// ---------- enquiry: the hour of the call first (the visitor's clock beside Dakar's, the picture follows the light there), then three short steps
// same fields as the developer's own form: name, phone, email, apartment, availability for a call, message
const A={apt:'',when:'',name:'',phone:'',email:'',note:''}; let q=0, more=false;
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DK='Africa/Dakar';
// tomorrow at m minutes after midnight in Dakar (Dakar keeps GMT all year), and the visitor's own clock at that moment
const at=m=>{const d=new Date();d.setUTCDate(d.getUTCDate()+1);d.setUTCHours(0,Math.round(m),0,0);return d};
const lmin=m=>{const d=at(m);return d.getHours()*60+d.getMinutes()};
// call hours every half hour: 9:00 to 21:00 in Dakar, kept to 8:00-22:00 on the visitor's clock: the longest unbroken run of them
// (far east of Dakar the visitor's night cuts the day in two), or all of them if fewer than three are left
const SL=(()=>{const all=[];for(let m=540;m<=1260;m+=30)all.push(m);let best=[],run=[];
  for(const m of all){const l=lmin(m);if(l>=480&&l<=1320){run.push(m);if(run.length>best.length)best=run}else run=[]}
  return best.length>=3?best:all})();
const SAME=hm(at(720))===hm(at(720),DK);
// where the visitor is: read from the time zone of their own phone or computer (no permission asked, nothing sent anywhere).
// The zone gives the country, by the tz database's own table; a zone it does not know leaves the clock named "Chez vous".
const VTZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}})();
const VCC=(()=>{const P={A:'Africa/',M:'America/',S:'Asia/',E:'Europe/',T:'Atlantic/',P:'Pacific/',I:'Indian/',U:'Australia/',N:'Antarctica/',R:'Arctic/'};
  for(const g of 'AD:EAndorra|AE:SDubai|AF:SKabul|AG:MAntigua|AI:MAnguilla|AL:ETirane|AM:SYerevan|AO:ALuanda|AQ:NCasey,NDavis,NDumontDUrville,NMawson,NMcMurdo,NPalmer,NRothera,NSouth_Pole,NSyowa,NTroll,NVostok|AR:MArgentina/Buenos_Aires,MArgentina/Catamarca,MArgentina/ComodRivadavia,MArgentina/Cordoba,MArgentina/Jujuy,MArgentina/La_Rioja,MArgentina/Mendoza,MArgentina/Rio_Gallegos,MArgentina/Salta,MArgentina/San_Juan,MArgentina/San_Luis,MArgentina/Tucuman,MArgentina/Ushuaia,MBuenos_Aires,MCatamarca,MCordoba,MJujuy,MMendoza,MRosario|AS:PPago_Pago,PSamoa|AT:EVienna|AU:NMacquarie,UACT,UAdelaide,UBrisbane,UBroken_Hill,UCanberra,UDarwin,UEucla,UHobart,ULHI,ULindeman,ULord_Howe,UMelbourne,UNSW,UNorth,UPerth,UQueensland,USouth,USydney,UTasmania,UVictoria,UWest,UYancowinna|AW:MAruba|AX:EMariehamn|AZ:SBaku|BA:ESarajevo|BB:MBarbados|BD:SDacca,SDhaka|BE:EBrussels|BF:AOuagadougou|BG:ESofia|BH:SBahrain|BI:ABujumbura|BJ:APorto-Novo|BL:MSt_Barthelemy|BM:TBermuda|BN:SBrunei|BO:MLa_Paz|BQ:MKralendijk|BR:MAraguaina,MBahia,MBelem,MBoa_Vista,MCampo_Grande,MCuiaba,MEirunepe,MFortaleza,MMaceio,MManaus,MNoronha,MPorto_Acre,MPorto_Velho,MRecife,MRio_Branco,MSantarem,MSao_Paulo|BS:MNassau|BT:SThimbu,SThimphu|BW:AGaborone|BY:EMinsk|BZ:MBelize|CA:MAtikokan,MBlanc-Sablon,MCambridge_Bay,MCoral_Harbour,MCreston,MDawson,MDawson_Creek,MEdmonton,MFort_Nelson,MGlace_Bay,MGoose_Bay,MHalifax,MInuvik,MIqaluit,MMoncton,MMontreal,MNipigon,MPangnirtung,MRainy_River,MRankin_Inlet,MRegina,MResolute,MSt_Johns,MSwift_Current,MThunder_Bay,MToronto,MVancouver,MWhitehorse,MWinnipeg,MYellowknife|CC:ICocos|CD:AKinshasa,ALubumbashi|CF:ABangui|CG:ABrazzaville|CH:EZurich|CI:AAbidjan|CK:PRarotonga|CL:MCoyhaique,MPunta_Arenas,MSantiago,PEaster|CM:ADouala|CN:SChongqing,SChungking,SHarbin,SKashgar,SShanghai,SUrumqi|CO:MBogota|CR:MCosta_Rica|CU:MHavana|CV:TCape_Verde|CW:MCuracao|CX:IChristmas|CY:SFamagusta,SNicosia,ENicosia|CZ:EPrague|DE:EBerlin,EBusingen|DJ:ADjibouti|DK:ECopenhagen|DM:MDominica|DO:MSanto_Domingo|DZ:AAlgiers|EC:MGuayaquil,PGalapagos|EE:ETallinn|EG:ACairo|EH:AEl_Aaiun|ER:AAsmara,AAsmera|ES:ACeuta,TCanary,EMadrid|ET:AAddis_Ababa|FI:EHelsinki|FJ:PFiji|FK:TStanley|FM:PChuuk,PKosrae,PPohnpei,PPonape,PTruk,PYap|FO:TFaeroe,TFaroe|FR:EParis|GA:ALibreville|GB:EBelfast,ELondon|GD:MGrenada|GE:STbilisi|GF:MCayenne|GG:EGuernsey|GH:AAccra|GI:EGibraltar|GL:MDanmarkshavn,MGodthab,MNuuk,MScoresbysund,MThule|GM:ABanjul|GN:AConakry|GP:MGuadeloupe|GQ:AMalabo|GR:EAthens|GS:TSouth_Georgia|GT:MGuatemala|GU:PGuam|GW:ABissau|GY:MGuyana|HK:SHong_Kong|HN:MTegucigalpa|HR:EZagreb|HT:MPort-au-Prince|HU:EBudapest|ID:SJakarta,SJayapura,SMakassar,SPontianak,SUjung_Pandang|IE:EDublin|IL:SJerusalem,STel_Aviv|IM:EIsle_of_Man|IN:SCalcutta,SKolkata|IO:IChagos|IQ:SBaghdad|IR:STehran|IS:TReykjavik|IT:ERome|JE:EJersey|JM:MJamaica|JO:SAmman|JP:STokyo|KE:ANairobi|KG:SBishkek|KH:SPhnom_Penh|KI:PEnderbury,PKanton,PKiritimati,PTarawa|KM:IComoro|KN:MSt_Kitts|KP:SPyongyang|KR:SSeoul|KW:SKuwait|KY:MCayman|KZ:SAlmaty,SAqtau,SAqtobe,SAtyrau,SOral,SQostanay,SQyzylorda|LA:SVientiane|LB:SBeirut|LC:MSt_Lucia|LI:EVaduz|LK:SColombo|LR:AMonrovia|LS:AMaseru|LT:EVilnius|LU:ELuxembourg|LV:ERiga|LY:ATripoli|MA:ACasablanca|MC:EMonaco|MD:EChisinau,ETiraspol|ME:EPodgorica|MF:MMarigot|MG:IAntananarivo|MH:PKwajalein,PMajuro|MK:ESkopje|ML:ABamako,ATimbuktu|MM:SRangoon,SYangon|MN:SHovd,SUlaanbaatar,SUlan_Bator|MO:SMacao,SMacau|MP:PSaipan|MQ:MMartinique|MR:ANouakchott|MS:MMontserrat|MT:EMalta|MU:IMauritius|MV:IMaldives|MW:ABlantyre|MX:MBahia_Banderas,MCancun,MChihuahua,MCiudad_Juarez,MEnsenada,MHermosillo,MMatamoros,MMazatlan,MMerida,MMexico_City,MMonterrey,MOjinaga,MSanta_Isabel,MTijuana|MY:SKuala_Lumpur,SKuching|MZ:AMaputo|NA:AWindhoek|NC:PNoumea|NE:ANiamey|NF:PNorfolk|NG:ALagos|NI:MManagua|NL:EAmsterdam|NO:EOslo|NP:SKathmandu,SKatmandu|NR:PNauru|NU:PNiue|NZ:PAuckland,PChatham|OM:SMuscat|PA:MPanama|PE:MLima|PF:PGambier,PMarquesas,PTahiti|PG:PBougainville,PPort_Moresby|PH:SManila|PK:SKarachi|PL:EWarsaw|PM:MMiquelon|PN:PPitcairn|PR:MPuerto_Rico|PS:SGaza,SHebron|PT:TAzores,TMadeira,ELisbon|PW:PPalau|PY:MAsuncion|QA:SQatar|RE:IReunion|RO:EBucharest|RS:EBelgrade|RU:SAnadyr,SBarnaul,SChita,SIrkutsk,SKamchatka,SKhandyga,SKrasnoyarsk,SMagadan,SNovokuznetsk,SNovosibirsk,SOmsk,SSakhalin,SSrednekolymsk,STomsk,SUst-Nera,SVladivostok,SYakutsk,SYekaterinburg,EAstrakhan,EKaliningrad,EKirov,EMoscow,ESamara,ESaratov,EUlyanovsk,EVolgograd|RW:AKigali|SA:SRiyadh|SB:PGuadalcanal|SC:IMahe|SD:AKhartoum|SE:EStockholm|SG:SSingapore|SH:TSt_Helena|SI:ELjubljana|SJ:RLongyearbyen,TJan_Mayen|SK:EBratislava|SL:AFreetown|SM:ESan_Marino|SN:ADakar|SO:AMogadishu|SR:MParamaribo|SS:AJuba|ST:ASao_Tome|SV:MEl_Salvador|SX:MLower_Princes|SY:SDamascus|SZ:AMbabane|TC:MGrand_Turk|TD:ANdjamena|TF:IKerguelen|TG:ALome|TH:SBangkok|TJ:SDushanbe|TK:PFakaofo|TL:SDili|TM:SAshgabat,SAshkhabad|TN:ATunis|TO:PTongatapu|TR:SIstanbul,EIstanbul|TT:MPort_of_Spain|TV:PFunafuti|TW:STaipei|TZ:ADar_es_Salaam|UA:EKiev,EKyiv,ESimferopol,EUzhgorod,EZaporozhye|UG:AKampala|UM:PJohnston,PMidway,PWake|US:MAdak,MAnchorage,MAtka,MBoise,MChicago,MDenver,MDetroit,MFort_Wayne,MIndiana/Indianapolis,MIndiana/Knox,MIndiana/Marengo,MIndiana/Petersburg,MIndiana/Tell_City,MIndiana/Vevay,MIndiana/Vincennes,MIndiana/Winamac,MIndianapolis,MJuneau,MKentucky/Louisville,MKentucky/Monticello,MKnox_IN,MLos_Angeles,MLouisville,MMenominee,MMetlakatla,MNew_York,MNome,MNorth_Dakota/Beulah,MNorth_Dakota/Center,MNorth_Dakota/New_Salem,MPhoenix,MShiprock,MSitka,MYakutat,PHonolulu|UY:MMontevideo|UZ:SSamarkand,STashkent|VA:EVatican|VC:MSt_Vincent|VE:MCaracas|VG:MTortola|VI:MSt_Thomas,MVirgin|VN:SHo_Chi_Minh,SSaigon|VU:PEfate|WF:PWallis|WS:PApia|YE:SAden|YT:IMayotte|ZA:AJohannesburg|ZM:ALusaka|ZW:AHarare'.split('|'))for(const z of g.slice(3).split(','))if(P[z[0]]+z.slice(1)===VTZ)return g.slice(0,2);
  return ''})();
// a visitor in Senegal is already on Dakar's clock: their second clock is the example of a buyer abroad, in Paris
const HOME=VCC==='SN';
const VSHORT={fr:{AE:'Émirats',CD:'RD Congo',CG:'Congo',HK:'Hong Kong',MO:'Macao'},en:{US:'USA',AE:'UAE',CD:'DR Congo',CG:'Congo'}};
const vland=()=>{if(!VCC)return '';const l=L==='en'?'en':'fr';if(VSHORT[l][VCC])return VSHORT[l][VCC];
  try{return new Intl.DisplayNames([l],{type:'region',style:l==='en'?'short':'long'}).of(VCC)||''}catch(e){return ''}};
// a phone number in the visitor's own format where we know it (numbers kept for examples where the country has some)
const VTEL={FR:'+33 6 12 34 56 78',GB:'+44 7700 900123',US:'+1 212 555 0123',CA:'+1 514 555 0123',IT:'+39 312 345 6789',ES:'+34 612 34 56 78',DE:'+49 1512 3456789',BE:'+32 470 12 34 56',CH:'+41 78 123 45 67',PT:'+351 912 345 678',NL:'+31 6 12345678',MA:'+212 612 345678',SN:'+221 77 123 45 67',CI:'+225 07 12 34 56 78',AE:'+971 50 123 4567'};
const vtel=()=>VTEL[VCC]||t('+33 6 12 34 56 78','+44 7700 900123');
// today's sunset in Dakar, in minutes after midnight there (14.72 N, 17.47 W), by the usual sunrise equation
const SUN=(()=>{const n=new Date(),N=Math.floor((Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-Date.UTC(n.getUTCFullYear(),0,0))/864e5),r=Math.PI/180,g=2*Math.PI/365*(N-.5),
  eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
  de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),
  la=14.7167*r,ha=Math.acos(Math.cos(90.833*r)/(Math.cos(la)*Math.cos(de))-Math.tan(la)*Math.tan(de))/r;
  return 720+4*(17.4677+ha)-eq})();
// how much of the night picture shows at that hour in Dakar: none until 50 minutes before sunset, all of it 40 minutes after
const nk=m=>{const x=Math.max(0,Math.min(1,(m-SUN+50)/90));return x*x*(3-2*x)};
// the hour first shown: the first one where the lights are on (the middle one for visitors whose hours all fall in Dakar's daytime)
const DEF=(()=>{const i=SL.findIndex(m=>nk(m)>=.5);return i<0?SL.length>>1:i})();
// the slider's track: day, sunset, night, as the light will be in Dakar
const TRK=(()=>{const C=[[188,217,238],[243,180,131],[70,90,146]],n=SL.length-1;
  return 'linear-gradient(90deg,'+SL.map((m,i)=>{const k=nk(m),a=k<.5?C[0]:C[1],b=k<.5?C[1]:C[2],f=k<.5?k*2:k*2-1;
    return `rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*f)).join(',')}) calc(14px + (100% - 28px)*${(i/n).toFixed(4)})`}).join(',')+')'})();
const VN=$('#vnight'), VD=$('#vday');
let sw=0, swDone=false;
const canSweep=()=>!calm&&!swDone&&A.when===''&&DEF>=4&&'IntersectionObserver' in window;
const idx=()=>{const i=SL.indexOf(+A.when);return A.when!==''&&i>=0?i:canSweep()?0:DEF};
function sky(m){
  const d=at(Math.round(m/5)*5), me=hm(d), dk=hm(d,DK);
  VN.style.opacity=nk(m).toFixed(3);
  $('#vt1').textContent=me;
  $('#vt2').textContent=HOME?hm(d,'Europe/Paris'):dk;
}
// the clocks' names: the visitor's own country on theirs. Set when the form is drawn and when the room changes, not at each frame:
// the longest wording that fits on one line beside the other clock.
function vnames(){
  const a=$('#vl1'),b=$('#vl2'),box=a.closest('.vclk'),two=b.parentNode,me=t('Chez vous','Your time'),n=vland();
  b.textContent=HOME?t('À Paris','In Paris'):t('À Dakar','In Dakar');
  // it fits while the second clock still ends on the picture's inner edge (a name too long pushes it out)
  const edge=()=>box.getBoundingClientRect().right-parseFloat(getComputedStyle(box).paddingRight);
  for(const s of n?[me+' · '+n,n,me]:[me]){a.textContent=s;if(two.getBoundingClientRect().right<=edge()+.5)break}
}
const vtxt=m=>{const d=at(m),me=hm(d),dk=hm(d,DK);return SAME?t(`${dk} à Dakar, comme chez vous`,`${dk} in Dakar, same as yours`):t(`${me} chez vous, ${dk} à Dakar`,`${me} your time, ${dk} in Dakar`)};
const aptName=(i,low)=>i===3?(low?t('je ne sais pas encore','not sure yet'):t('Je ne sais pas encore','Not sure yet')):`${APTS[i].type}, ${APTS[i].m2} m²`;
const whenText=()=>{const d=at(A.when!==''?+A.when:SL[DEF]),me=hm(d),dk=hm(d,DK);return SAME?t(`vers ${dk}, heure de Dakar`,`around ${dk}, Dakar time`):t(`vers ${me} chez moi (${dk} à Dakar)`,`around ${me} my time (${dk} in Dakar)`)};
const visitMsg=()=>t(`Bonjour, je m’appelle ${A.name}.\nJe souhaite une visite vidéo de la Résidence Manda.\nAppartement\u00a0: ${aptName(+A.apt||0,1)}.\nPour l’appel\u00a0: ${whenText()}.\nWhatsApp\u00a0: ${A.phone}`,
  `Hello, my name is ${A.name}.\nI would like a video visit of Résidence Manda.\nApartment: ${aptName(+A.apt||0,1)}.\nFor the call: ${whenText()}.\nWhatsApp: ${A.phone}`)+(A.email?`\n${t('Email\u00a0: ','Email: ')}${A.email}`:'')+(A.note?`\n${A.note}`:'');
window.__visitMsg=visitMsg;
function form(focus){
  $('#vdots').innerHTML=[0,1,2,3].map(i=>`<i class="${i<=q?'y':''}"></i>`).join('');
  const back=`<button type="button" class="vback">${t('Retour','Back')}</button>`;
  if(A.email||A.note)more=true;
  $('#vq').innerHTML=[
    ()=>`<h3 tabindex="-1" id="vqh">${t('À quelle heure\u00a0?','At what time?')}</h3>
      <div class="vhr"><input type="range" id="vh" min="0" max="${SL.length-1}" step="1" value="${idx()}" aria-labelledby="vqh" aria-valuetext="${esc(vtxt(SL[idx()]))}" style="--trk:${TRK}">
      <div class="tk" aria-hidden="true"><i>${hm(at(SL[0]),SAME?DK:undefined)}</i><i>${hm(at(SL[SL.length-1]),SAME?DK:undefined)}</i></div></div>
      <div class="nav"><button type="button" class="btn" data-go="1">${t('Continuer','Continue')}</button></div>`,
    ()=>`<h3 tabindex="-1">${t('Quel appartement\u00a0?','Which apartment?')}</h3>
      <div class="opts">${[0,1,2,3].map(i=>`<button type="button" class="opt${A.apt===String(i)?' sel':''}" data-v="${i}">${i<3?`${APTS[i].type}<small>${APTS[i].m2} m²</small>`:t('Je ne sais pas encore','Not sure yet')}</button>`).join('')}</div>
      <div class="nav">${back}</div>`,
    ()=>`<h3 tabindex="-1">${t('Où vous joindre\u00a0?','Where can we reach you?')}</h3>
      <div class="vf2"><div><label for="f-name">${t('Nom','Name')}</label><input id="f-name" autocomplete="name" value="${esc(A.name)}"></div>
      <div><label for="f-phone">${t('Numéro WhatsApp','WhatsApp number')}</label><input id="f-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="${vtel()}" value="${esc(A.phone)}"></div></div>
      ${more?`<label for="f-email">${t('Email (facultatif)','Email (optional)')}</label><input id="f-email" type="email" autocomplete="email" value="${esc(A.email)}">
      <label for="f-note">${t('Votre question (facultatif)','Your question (optional)')}</label><textarea id="f-note" rows="2">${esc(A.note)}</textarea>`
      :`<button type="button" class="vback vmore">${t('Ajouter un email ou une question','Add an email or a question')}</button>`}
      <div class="nav">${back}<button class="btn" type="submit">${t('Préparer ma demande','Prepare my request')}</button></div>`,
    ()=>`<h3 tabindex="-1">${t('Votre message est prêt','Your message is ready')}</h3><p class="vmsg">${esc(visitMsg())}</p>`
  ][q]();
  $('#vsend').hidden=q!==3;
  if(q===3)$('#vwa').href='https://wa.me/?text='+encodeURIComponent(visitMsg());
  if(!sw)sky(SL[idx()]);
  vnames();
  if(focus){const v=$('#vq'),h3=$('#vq h3');h3.focus({preventScroll:true});
    if(!calm){v.classList.remove('in');void v.offsetWidth;v.classList.add('in')}
    // keep the new step in view: its title must not sit under the header or below the screen
    const hh=($('header')||{offsetHeight:68}).offsetHeight,r=h3.getBoundingClientRect();
    if(r.top<hh+10||r.bottom>innerHeight-90){const pt=$('#vsky').getBoundingClientRect().top,end=$('#form').getBoundingClientRect().bottom;
      scrollBy({top:end-pt<=innerHeight-hh-24?pt-hh-12:$('#vdots').getBoundingClientRect().top-hh-20})}}
}
const keep=()=>{for(const k of['name','phone','email','note']){const e=$('#f-'+k);if(e)A[k]=e.value.trim()}};
// the first time the picture is on screen, the hours run once from the morning to the hour shown
const stopSweep=()=>{if(!sw)return;sw=0;VN.style.transition='';const r=$('#vh');if(r)sky(SL[+r.value])};
function sweep(){
  if(!canSweep()||q!==0||!$('#vh')){swDone=true;return}
  swDone=true;sw=1;VN.style.transition='none';
  const T=1500,t0=performance.now();
  const tick=now=>{if(!sw)return;const p=Math.min(1,(now-t0)/T),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,f=DEF*e,i=Math.min(DEF-1,Math.floor(f)),m=SL[i]+(SL[i+1]-SL[i])*(f-i),r=$('#vh');
    if(r){r.value=Math.round(f);r.setAttribute('aria-valuetext',vtxt(SL[+r.value]))}
    sky(p<1?m:SL[DEF]);
    if(p<1)requestAnimationFrame(tick);else{sw=0;VN.style.transition=''}};
  requestAnimationFrame(tick);
}
if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();
  const go=()=>sweep(),w=x=>x.decode?x.decode().catch(()=>{}):Promise.resolve();
  Promise.race([Promise.all([w(VD),w(VN)]),new Promise(r=>setTimeout(r,2500))]).then(go,go)},{threshold:.55});io.observe($('#vsky'))}
if('ResizeObserver' in window)new ResizeObserver(()=>vnames()).observe($('.vclk'));
if(document.fonts){if(document.fonts.ready)document.fonts.ready.then(vnames);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',vnames)}
$('#form').addEventListener('pointerdown',e=>{if(e.target.id==='vh')stopSweep()});
$('#form').addEventListener('keydown',e=>{if(e.target.id==='vh')stopSweep()});
$('#form').addEventListener('input',e=>{if(e.target.id!=='vh')return;stopSweep();const m=SL[+e.target.value];A.when=String(m);sky(m);e.target.setAttribute('aria-valuetext',vtxt(m))});
$('#form').addEventListener('click',e=>{
  const o=e.target.closest('.opt'), g=e.target.closest('[data-go]'), b=e.target.closest('.vback');
  if(g){stopSweep();swDone=true;A.when=String(SL[+$('#vh').value]);q=1;form(true)}
  else if(o){A.apt=o.dataset.v;q=2;form(true)}
  else if(b){keep();
    if(b.id==='vagain'){for(const k in A)A[k]='';more=false;q=0;form(true)}
    else if(b.classList.contains('vmore')){more=true;form();$('#f-email').focus()}
    else{q--;form(true)}}
});
$('#form').addEventListener('submit',e=>{
  e.preventDefault(); if(q!==2)return; keep(); $$('#vq .err').forEach(x=>x.remove());
  const bad=[]; const flag=(id,m)=>{const f=$(id);f.setAttribute('aria-invalid','true');f.insertAdjacentHTML('afterend',`<p class="err" role="alert">${m}</p>`);bad.push(f)};
  ['#f-name','#f-phone','#f-email'].forEach(i=>{const f=$(i);if(f)f.removeAttribute('aria-invalid')});
  if(A.name.length<2)flag('#f-name',t('Indiquez votre nom.','Please add your name.'));
  if(!/^\+?[\d\s().-]+$/.test(A.phone)||A.phone.replace(/\D/g,'').length<8)flag('#f-phone',t(`Vérifiez le numéro, par exemple ${vtel()}.`,`Check the number, for example ${vtel()}.`));
  if(A.email&&$('#f-email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(A.email))flag('#f-email',t('Vérifiez l’adresse email.','Check the email address.'));
  if(bad.length)return bad[0].focus();
  q=3;form(true);
});

// ---------- payment plan: the flat's living-room photo, shared out into the deposit and the monthly payments
const PSEC=$('#paiement'), SP=$('#psplit'), PIMG=['f3-salon','f206-salon','f216-salon'];
const PT=Array.from({length:25},()=>{const i=document.createElement('i');i.setAttribute('aria-hidden','true');i.innerHTML='<b></b><b></b>';SP.appendChild(i);return i});
let pN=0, pTo=24, pRaf=0, pW=0, pSeen=false, pIn=false, pOk=false, pLoad=false, pKey=false, pPic=-1, pTok=0;
// the opening move: once the strip is in view and its photo is there, the balance opens out into the monthly panels
function pstart(){if(pSeen||!pIn||!pOk)return; pSeen=true; pgo(pTo,1100)}
// panel k=0 is the deposit (30% of the width); the others share the rest, one for each month. n may be a fraction while it moves
function pdraw(n){
  const W=pW; if(!W)return;
  const dp=devicePixelRatio||1, r=v=>Math.round(v*dp)/dp, G=W<520?3:5, d=Math.round(W*.3), per=(W-d+G/2)/n;
  for(let k=0;k<25;k++){
    const x0=k?d+G/2+(k-1)*per:0, x=r(x0), w=r(k?x0+per-G:d-G/2)-x;
    const e=PT[k]; if(x>W-1||w<1){e.hidden=true;continue}
    e.hidden=false; e.style.left=x+'px'; e.style.width=w+'px';
    e.firstChild.style.transform=e.lastChild.style.transform='translateX('+(-x)+'px)';
  }
}
// the panels close up or open out at a steady rate, whatever their number
function pgo(n,ms){
  cancelAnimationFrame(pRaf);
  if(calm||pKey||!pN||Math.abs(n-pN)<.01){pN=n;return pdraw(n)}
  const a=Math.log(pN), b=Math.log(n), s=performance.now();
  const f=now=>{const k=Math.min(1,(now-s)/ms), e=1-(1-k)**4; pN=k<1?Math.exp(a+(b-a)*e):n; pdraw(pN); if(k<1)pRaf=requestAnimationFrame(f)};
  pRaf=requestAnimationFrame(f);
}
// the photo of the chosen flat, faded over the one before
function ppic(i){
  if(!pLoad||i===pPic)return; pPic=i; const tok=++pTok, im=new Image();
  const src=`img/pieces/${PIMG[i]}-${pW*(devicePixelRatio||1)>820?1536:768}.webp`;
  const put=()=>{if(tok!==pTok)return; const v=`url("${src}")`;
    if(SP.classList.contains('f0')){SP.style.setProperty('--ia',v);SP.classList.remove('f0');setTimeout(()=>{pOk=true;pstart()},calm?0:420)}
    else if(SP.classList.contains('f2')){SP.style.setProperty('--ia',v);SP.classList.remove('f2')}
    else{SP.style.setProperty('--ib',v);SP.classList.add('f2')}};
  im.onload=im.onerror=put; im.src=src;
}
const pmsg=()=>{const a=APTS[cur], m=+$('#months').value, dep=a.cfa*.3, mon=(a.cfa-dep)/m;
  return t(`Bonjour, je m’intéresse au ${a.type} de ${a.m2} m² de la Résidence Manda. Mon plan\u00a0: ${cfa(dep)} à la signature (30\u00a0%), puis ${m} mensualités de ${cfa(mon)}. Cet appartement est-il encore disponible\u00a0?`,
    `Hello, I’m interested in the ${a.m2} m² ${a.type} at Résidence Manda. My plan: ${cfa(dep)} at signing (30%), then ${m} monthly payments of ${cfa(mon)}. Is this apartment still available?`)};
window.__planMsg=pmsg;
function plan(a,m){
  $('#pt').textContent=cfa(a.cfa); $('#pt-e').textContent=eur(a.cfa);
  const mo=$('#months'); mo.style.setProperty('--f',(m-mo.min)/(mo.max-mo.min)); mo.setAttribute('aria-valuetext',m+t(' mois',' months'));
  SP.setAttribute('aria-label',t(`Photo du salon du ${a.type}, partagée en un versement de 30 % à la signature et ${m} mensualités. Image d’illustration.`,`Photo of the ${a.type} living room, shared out into a 30% payment at signing and ${m} monthly payments. Illustration.`));
  $('#pwa').href='https://wa.me/?text='+encodeURIComponent(pmsg());
  pTo=m; ppic(cur);
  if(pSeen)pgo(m,280); else{cancelAnimationFrame(pRaf);pN=calm?m:1;pdraw(pN)}
}
// euros for buyers abroad, FCFA in the countries that use it; the visitor's own choice is kept
function pcur(c,save){PSEC.dataset.cur=c; const r=$(`#pcur input[value="${c}"]`); if(r)r.checked=true; if(save)store.set('manda-cur',c)}
{let c=store.get('manda-cur');
 if(c!=='eur'&&c!=='cfa'){let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}c=/^Africa\/(Dakar|Abidjan|Bamako|Ouagadougou|Lome|Porto-Novo|Niamey|Bissau)$/.test(z)?'cfa':'eur'}
 pcur(c);}
$('#pcur').addEventListener('change',e=>pcur(e.target.value,true));
{const mo=$('#months');
 // arrow keys answer at once; a drag is followed smoothly
 mo.addEventListener('keydown',()=>{pKey=true}); mo.addEventListener('pointerdown',()=>{pKey=false});
 const size=()=>{const w=SP.clientWidth; if(!w||w===pW)return; pW=w; SP.style.setProperty('--W',w+'px'); pdraw(pN||1)};
 if('ResizeObserver' in window)new ResizeObserver(size).observe(SP); else addEventListener('resize',size);
 size();
 if('IntersectionObserver' in window){
   new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();pLoad=true;ppic(cur)}},{rootMargin:'700px 0px'}).observe(SP);
   new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();pIn=true;pstart()}},{threshold:.8}).observe(SP);
 }else{pLoad=pIn=true}
 // the monthly panels can be pulled apart or pushed together by hand as well
 let pd=null;
 SP.addEventListener('pointerdown',e=>{if(pd||(e.pointerType==='mouse'&&e.button))return; const r=SP.getBoundingClientRect(); if(e.clientX-r.left<r.width*.3)return; pd={id:e.pointerId,x:e.clientX,m:+mo.value,step:r.width*.7/18,on:false}});
 SP.addEventListener('pointermove',e=>{if(!pd||e.pointerId!==pd.id)return; const dx=e.clientX-pd.x;
   if(!pd.on){if(Math.abs(dx)<8)return; pd.on=true; pKey=false; try{SP.setPointerCapture(pd.id)}catch(_){}}
   const v=Math.max(+mo.min,Math.min(+mo.max,pd.m-Math.round(dx/pd.step))); if(v!==+mo.value){mo.value=v;mo.dispatchEvent(new Event('input',{bubbles:true}))}});
 const end=e=>{if(pd&&e.pointerId===pd.id)pd=null}; SP.addEventListener('pointerup',end); SP.addEventListener('pointercancel',end);
}

// keep the visit form's answers and the calculator's months when a new version of the page reloads it
try{const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot){hot.snapshot(()=>{keep();const mo=$('#months');const pc=$('#paiement');return{v:2,A:Object.assign({},A),q:q,m:mo?+mo.value:0,c:pc&&pc.dataset.cur||''}});
  if(hot.ready)hot.ready(d=>{try{if(!d)return;if((d.c==='eur'||d.c==='cfa')&&typeof pcur==='function')pcur(d.c);const mo=$('#months');if(mo&&d.m>=+mo.min&&d.m<=+mo.max&&+mo.value!==d.m){mo.value=d.m;mo.dispatchEvent(new Event('input',{bubbles:true}))}
    if(!d.A||typeof d.A!=='object')return;for(const k in A)if(typeof d.A[k]==='string')A[k]=d.A[k];
    // the form before 30 Dec 07:00 kept the hour of the call in hours and had five steps (country, flat, hour, contact, ready)
    if(A.when!==''&&+A.when<=24)A.when=String(+A.when*60);if(A.when!==''&&SL.indexOf(+A.when)<0)A.when='';
    q=d.v===2?d.q|0:[0,1,0,2,3][Math.max(0,Math.min(4,d.q|0))];q=Math.max(0,Math.min(3,q));
    if(q===3&&!(A.name&&A.phone))q=2;if(q>=2&&A.apt==='')q=1;if(A.when!==''||q>0)swDone=true;form()}catch(e){for(const k in A)A[k]='';q=0;form()}})}}catch(e){}

// ---------- language
const tr=$$('[data-en]').map(e=>[e,e.textContent,e.dataset.en]), al=$$('[data-en-alt]').map(e=>[e,e.alt,e.dataset.enAlt]);
function lang(l){
  keep(); L=l; document.documentElement.lang=l; store.set('manda-lang',l);
  tr.forEach(([e,f,n])=>e.textContent=t(f,n)); al.forEach(([e,f,n])=>e.alt=t(f,n));
  $('#lang').textContent=t('EN','FR'); $('#lang').setAttribute('aria-label',t('Switch to English','Passer en français'));
  document.title=t('Résidence Manda | Appartements à vendre à Dakar, Zone B','Résidence Manda | Apartments for sale in Dakar, Zone B');
  window.VISITE?.lang(L);$$('.pin3').forEach((b,i)=>b.setAttribute('aria-label',t(`${APTS[i].type} de ${APTS[i].m2} m², voir du ciel`,`${APTS[i].type}, ${APTS[i].m2} m², see it from above`)));apt(cur);films();clocks();form();
}
$('#lang').onclick=()=>lang(L==='fr'?'en':'fr');
lang(store.get('manda-lang')==='en'?'en':'fr');

// ---------- hero: the day goes by, the lights come on, then three apartments open
const hero=$('#hero'), stage=$('.stage'), head=$('header'), scene=$('#scene'), cv=$('#lum'), cx=cv.getContext('2d');
const lum=new Image(); let ready=false;
// floors, top to bottom, on a 1400 x 788 drawing of the tower: left edge, corner, right edge
const LF=[178,234,291,346,400,453,508,564,620,686], PK=[88,153,216,283,348,412,476,543,606,675], RT=[293,330,368,405,446,485,525,568,613,663];
const yAt=(f,x)=>f<0?0:f>9?788:x<510?LF[f]+(PK[f]-LF[f])*Math.sqrt(Math.max(0,(x-440)/70)):PK[f]+(RT[f]-PK[f])*(x-510)/508;
const BAYS=[420,440,470,510,622,815,1036], GROUPS=[[0,4],[4,5],[5,6]], PATCH=[];
for(let f=10;f>=0;f--)GROUPS.forEach(([a,b],g)=>PATCH.push({f:f-1,xs:BAYS.slice(a,b+1),at:((10-f)*3+[0,2.3,1.1][g]*1.5)/35}));
function lights(l){
  if(!cv.width)return; const w=cv.width,h=cv.height,X=x=>(x/1400-.3)/.44*w,Y=y=>y/788*h;
  cx.globalAlpha=1;cx.clearRect(0,0,w,h); if(l<=0)return;
  if(l>=1)return cx.drawImage(lum,0,0,w,h);
  for(const p of PATCH){const a=Math.min(1,(l*1.12-p.at)/.09);if(a<=0)continue;
    cx.save();cx.beginPath();p.xs.forEach((x,i)=>cx[i?'lineTo':'moveTo'](X(x),Y(yAt(p.f,x))-1));[...p.xs].reverse().forEach(x=>cx.lineTo(X(x)+1,Y(yAt(p.f+1,x))+1));cx.clip();
    cx.globalAlpha=a;cx.drawImage(lum,0,0,w,h);cx.restore()}
}
const cl=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a))), so3=x=>x*x*(3-2*x);
let q1=null, raf=0, G=null, still=false;
// where the picture sits: roof under the menu, the three apartments always in view
const LOW=0.6798;
const ROOF=.2247, SOL=.7785;
function place(){
  // the whole tower, pavement to roof; its name stands behind it and shows over the shoulders
  const w=stage.clientWidth,h=stage.clientHeight,ph=w<=1000&&h>w*.9,pt=$('#pitch1').offsetTop;
  const base=ph?pt-26:h-Math.max(34,h*.055);
  let fs=ph?Math.min(w*.272,h*.17):Math.min(w*.262,h*.46); const cap=fs*.72,nt=ph?80:84;
  let want=nt+cap*(ph?.5:.46),sw=(base-want)/(SOL-ROOF);
  if(ph&&sw>w*2.36){sw=w*2.36;want=base-(SOL-ROOF)*sw}
  sw=Math.max(sw,w/1.44); want=base-(SOL-ROOF)*sw;
  const x=w/2-.5255*sw,y=want-ROOF*sw,wt=Math.max(nt,want-cap*.5);
  G={sw,x,y,ph,w,h};const set=(k,v)=>stage.style.setProperty(k,v);
  set('--sw',sw.toFixed(1)+'px');set('--x',x.toFixed(1)+'px');set('--y',y.toFixed(1)+'px');set('--fs',fs.toFixed(1)+'px');set('--wx',((w/2-x+.25*sw)).toFixed(1)+'px');
  set('--wy',(wt-y-fs*.15).toFixed(1)+'px');set('--pt',pt+'px');set('--up',(base-want+30).toFixed(0)+'px');
}
const draw=()=>{if(!G)place()};
document.fonts?.ready.then(()=>{G=null;place()});
// the opening: the tower comes up, its name drops in behind it, the lights come on floor by floor, then the apartments show
document.documentElement.style.setProperty('--bar',Math.round(hero.getBoundingClientRect().top+scrollY)+'px');
place();
{const im=scene.querySelector('.tower img'), sky=scene.querySelector('img'), done=t=>new Promise(r=>setTimeout(r,t)), ok=i=>i.decode().catch(()=>{});
const big=()=>innerWidth>1000||devicePixelRatio*innerWidth>800;
const open=()=>stage.classList.add('live');
const glow=ms=>new Promise(r=>{let t0=0;const f=t=>{t0||=t;const l=Math.min(1,(t-t0)/ms);lights(l);l<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
lum.src=`img/hero/tour-allumee-${big()?1253:720}.webp`;
const lamp=lum.decode().then(()=>{cv.width=lum.naturalWidth;cv.height=lum.naturalHeight;ready=true}).catch(()=>{});
if(calm){lamp.then(()=>{if(ready)lights(1);open()})}
else{stage.classList.add('pre');
  Promise.race([Promise.all([ok(im),ok(sky),lamp]),done(3000)]).then(async()=>{stage.classList.remove('pre');stage.classList.add('go');await done(350);if(ready)await glow(1620);else{await Promise.race([lamp,done(4000)]);if(ready)lights(1)}open()});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){let mx=0,tx=0,mr=0;const word=$('.word'),step=()=>{mx+=(tx-mx)*.07;word.style.translate=`${mx.toFixed(2)}px 0`;mr=Math.abs(tx-mx)>.05?requestAnimationFrame(step):0};stage.addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*-30;mr||=requestAnimationFrame(step)})}
}}
// pointing at an apartment, on the building or in the list
const hot=i=>$$('.flat,.pin3').forEach(e=>e.classList.toggle('hot',which(e)===i)), which=e=>e?.dataset?.i!==undefined?+e.dataset.i:APTS.findIndex(a=>a.id===e?.dataset?.id);
const veil=document.createElement('div');veil.className='cover';document.body.append(veil);
const fade=(a,b,ms)=>veil.animate({opacity:[a,b]},{duration:calm?1:ms,fill:'forwards',easing:'ease-in-out'}).finished;
let going=false;
const jump=y=>{scrollTo({top:y,behavior:'instant'});q1=null};
async function open2(i){
  hot(i);
  // fly towards the apartment, then look down on it
  const c=getComputedStyle(scene), m=new DOMMatrix(c.transform), P=[SPOTS[i][0]/2848*G.sw,SPOTS[i][1]/2848*G.sw], z=G.ph?3.4:3.8;
  const fly=calm?null:scene.animate({transform:[c.transform,`matrix(${z},0,0,${z},${stage.clientWidth*.5-P[0]*z},${stage.clientHeight*(G.ph?.4:.5)-P[1]*z})`]},{duration:1250,easing:'cubic-bezier(.55,0,.3,1)',fill:'forwards'});stage.classList.add('fly');
  visite().then(v=>v.warm(APTS[i].id)).catch(()=>{});
  await new Promise(r=>setTimeout(r,calm?0:760));await fade(0,1,430);
  apt(i);const T=$('.tour'),r=T.getBoundingClientRect();jump(goal().y);fly?.cancel();stage.classList.remove('fly');hot(-1);
  await $('.plan img.on').decode().catch(()=>{});
  if(!calm)T.animate({transform:['scale(.8)','none'],opacity:[0,1]},{duration:1100,easing:'cubic-bezier(.16,1,.3,1)'});
  T.tabIndex=-1;T.style.outline='none';T.focus({preventScroll:true});await fade(1,0,620);going=false;
}
const ease=(t,a,b)=>{const x=cl(t,a,b);return x<.5?4*x*x*x:1-(2-2*x)**3/2}, sheet=o=>{veil.getAnimations().forEach(a=>a.cancel());veil.style.opacity=o};
// where the plan will stand once the page has moved to it
function goal(){const T=$('.tour'),r=T.getBoundingClientRect(),k=r.top-$('.tabs').getBoundingClientRect().top,lead=k>60&&k+r.height+76<innerHeight+30?76+k:76,y=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,scrollY+r.top-Math.max(lead,(innerHeight-r.height)/2))),b=$('.plan').getBoundingClientRect();return {y,q:[b.left,b.top+scrollY-y]}}
const sceneAt=y=>({sw:G.sw,x:G.x,y:G.y+stage.getBoundingClientRect().top+scrollY-y});
// the photo behind follows the camera: as it looks down, the horizon and the sky leave by the top
let fol=()=>{};const follow=y=>{const s=sceneAt(y),k=s.sw/2848,b=[s.x+1424*k,s.y+2217*k];fol=h=>{if(h){scene.style.translate=`${h[0]-b[0]}px ${Math.max(-4*innerHeight,h[1]-b[1])}px`;scene.style.opacity=Math.max(0,1-Math.max(0,Math.abs(h[2]||0)-.1)/.45)}}};
async function open3(i){
  if(going)return;going=true;hot(i);apt(i);visite().then(v=>v.warm(APTS[i].id)).catch(()=>{});
  document.documentElement.classList.add('pop');const P=$('.picker');P.setAttribute('role','dialog');P.setAttribute('aria-modal','true');P.scrollTop=0;
  dispatchEvent(new Event('resize'));maq().then(M=>M.ready().then(()=>{M.land&&M.land();M.show(APTS[i].id,true)})).catch(()=>{});const T=$('.tour');T.classList.add('seen');T.tabIndex=-1;T.style.outline='none';T.focus({preventScroll:true});hot(-1);going=false;
}
async function shut(){
  if(going)return;room('tout');const h=document.documentElement;if(!h.classList.contains('pop')){jump(0);$('.pin3').focus({preventScroll:true});return}
  h.classList.remove('pop');const P=$('.picker');P.removeAttribute('role');P.removeAttribute('aria-modal');dispatchEvent(new Event('resize'));$(`.pin3[data-i="${cur}"]`).focus({preventScroll:true});hot(-1);
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('pop')&&!document.querySelector('.v3')?.getClientRects().length)shut()});
document.addEventListener('pointerdown',e=>{if(document.documentElement.classList.contains('pop')&&!e.target.closest('.picker,.v3,.cover'))shut()});
async function open3old(i){
  if(going)return;going=true;const M=await maq().catch(()=>0);
  if(calm||!M||!await M.ready().then(()=>M.gl,()=>0))return open2(i);
  hot(i);const from=scrollY;apt(i);visite().then(v=>v.warm(APTS[i].id)).catch(()=>{});stage.classList.add('fly');const T=$('.tour'),e=goal();T.classList.add('arrive','seen');let there=false;follow(from);
  const done=M.open(APTS[i].id,{...sceneAt(from),q:e.q},false,5800,(t,h)=>{
    stage.classList.add('off');fol(h);
    if(!there){sheet(cl(t,.5,.74));if(t>.76){there=true;jump(e.y)}}else sheet(1-cl(t,.88,1));
  });
  await done;sheet(0);if(!there)jump(e.y);await $('.plan img.on').decode().catch(()=>{});M.land();stage.classList.remove('off','fly');scene.style.translate='';scene.style.opacity='';hot(-1);T.classList.remove('arrive');
  T.tabIndex=-1;T.style.outline='none';T.focus({preventScroll:true});going=false;
}
async function shutold(){ // and it closes again
  if(going)return;const M=window.MAQUETTE;
  going=true;if(calm||!M?.gl){await fade(0,1,350);jump(0);$('.pin3').focus({preventScroll:true});hot(-1);await fade(1,0,500);going=false;return}
  room('tout');await M.rest(400);const T=$('.tour'),b=$('.plan').getBoundingClientRect();let there=false;T.classList.add('arrive');stage.classList.add('off','fly');
  await M.open(APTS[cur].id,{...sceneAt(0),q:[b.left,b.top]},true,3800,(t,h)=>{
    fol(h);
    if(!there){sheet(1-cl(t,.88,1));if(t<.76){there=true;jump(0);follow(0)}}else sheet(cl(t,.5,.74));
  });
  sheet(0);stage.classList.remove('off','fly');scene.style.translate='';scene.style.opacity='';M.land();T.classList.remove('arrive');$(`.pin3[data-i="${cur}"]`).focus({preventScroll:true});hot(-1);going=false;
}
stage.addEventListener('pointerover',e=>{const b=e.target.closest('.flat,.pin3');if(b&&e.pointerType==='mouse')hot(which(b))});
stage.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest('.flat,.pin3'))hot(-1)});
$('.pins').addEventListener('focusin',e=>hot(which(e.target)));$('.pins').addEventListener('focusout',()=>hot(-1));
stage.addEventListener('click',e=>{const b=e.target.closest('.flat,.pin3');b&&open3(which(b))});
$('.back').addEventListener('click',shut);
const zone=$('#quartier'), flat=matchMedia('(max-width:1000px) and (max-height:560px)');
function frame(){raf=0;
  const r=hero.getBoundingClientRect(), room=r.height-innerHeight, vh=innerHeight;
  head.classList.toggle('on',r.top<-12);
  if(!G)place();
  if(calm)return;
  if(r.bottom>-vh&&room>80&&!still){const to=Math.min(1,Math.max(0,-r.top/room));q1=q1===null?to:q1+(to-q1)*.2;if(Math.abs(to-q1)<.0006)q1=to;else kick();draw(q1)}
  const c=cine.getBoundingClientRect(), nr=c.top<vh&&c.bottom>0;
  if(c.top<vh*2&&c.bottom>-vh)show(Math.min(FILMS.length-1,Math.max(0,Math.floor(-c.top/reach()*FILMS.length))));
  if(nr!==near){near=nr;play()}
  const z=zone.getBoundingClientRect(); if(z.top<vh&&z.bottom>0)zone.style.setProperty('--z',cl(-z.top,-vh,z.height*.35).toFixed(3));
}
const kick=()=>{raf||=requestAnimationFrame(frame)};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{G=null;q1=null;kick()});
if(pin)show(0); frame();

// ---------- quiet entrances
$$('main h2,.head.two>p,.homein>div,.lede').forEach(e=>{if(!e.closest('#visite'))e.classList.add('rv')});
$$('.homein figure,#equipe figure').forEach(e=>e.classList.add('wipe'));
$$('#etapes li').forEach((e,i)=>e.style.setProperty('--i',i));
if(!calm)$('#bar').classList.add('wait');
const once=new IntersectionObserver(es=>es.forEach(({target:e,isIntersecting:on})=>{if(!on)return;once.unobserve(e);
  if(e.id==='bar'){e.classList.remove('wait');e.classList.add('go')}
  else if(e.classList.contains('tour')){if(!navigator.connection?.saveData)visite().then(v=>v.warm(APTS[cur].id)).catch(()=>{})}
  else e.classList.add('in')}),{rootMargin:'99999px 0px -10% 0px'});
$$('.rv,.wipe,#etapes li,#bar,.tour').forEach(e=>once.observe(e));

// ---------- lower sections v2
{const C=$('#carte');
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();C.classList.add('in')}},{threshold:.35}).observe(C);
 $$('#quartier dl div').forEach(d=>{const on=()=>C.dataset.hl=d.dataset.k,off=()=>delete C.dataset.hl;
   d.addEventListener('pointerenter',on);d.addEventListener('pointerleave',off);d.addEventListener('focus',on);d.addEventListener('blur',off)});
 const S=$('.steps'),st=$$('.step');let tk=0;
 const run=()=>{tk=0;const r=S.getBoundingClientRect(),m=innerHeight*.62;S.style.setProperty('--p',calm?1:Math.max(0,Math.min(1,(m-r.top-28)/(r.height-56))).toFixed(3));
   st.forEach(e=>e.classList.toggle('on',calm||e.getBoundingClientRect().top+28<m))};
 addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(run)},{passive:true});addEventListener('resize',run);run();
 const W=$('#wa'),B=$('#wabtn'),P=$('#wapanel'),H=$('#hero');W.hidden=false;
 const msg=()=>$('#wamsg').textContent=t(`Bonjour, je m’intéresse au ${APTS[cur].type} de ${APTS[cur].m2} m² de la Résidence Manda. Pouvez-vous me proposer une visite en vidéo\u00a0?`,`Hello, I’m interested in the ${APTS[cur].m2} m² ${APTS[cur].type} at Résidence Manda. Could you offer me a video visit?`);
 const set=o=>{P.hidden=!o;B.setAttribute('aria-expanded',o);if(o){msg();$('#waclose').setAttribute('aria-label',t('Fermer','Close'))}};
 B.onclick=()=>set(P.hidden);$('#waclose').onclick=()=>{set(false);B.focus()};$('#wago').onclick=()=>set(false);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!P.hidden){set(false);B.focus()}});
 const vis=()=>{const tr=$('.tour').getBoundingClientRect(),off=H.getBoundingClientRect().bottom>innerHeight*.5||(innerWidth<=760&&tr.top<innerHeight*.85&&tr.bottom>innerHeight*.45)||$('#visite').getBoundingClientRect().top<innerHeight*.6;W.classList.toggle('off',off);if(off&&!P.hidden)set(false)};
 addEventListener('scroll',vis,{passive:true});vis();
}
}

;(function(){var W=document.getElementById('walk');if(!W)return;var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,N=2,rows=[],tw=[],hold=0,ok='',ot=0,ret=null,H=document.documentElement,was=false;window.MANDA=window.MANDA||{};
function open(r){var k=r&&r.dataset.k;if((k||'')!==ok){ok=k||'';ot=Date.now()}rows.forEach(function(x){var o=!!k&&x.dataset.k===k;if(x.classList.contains('open')!==o){x.classList.toggle('open',o);x.setAttribute('aria-expanded',o)}})}
function seen(r){var a=r.parentNode.getBoundingClientRect(),b=r.getBoundingClientRect();return b.left>=a.left-4&&b.right<=a.right+4}
function flat(r){var k=r.dataset.k,n=k.indexOf('f206')===0?1:k.indexOf('f216')===0?2:0,p=document.querySelector('.pin3[data-i="'+n+'"]');if(!p)return;ret=r.getAttribute('aria-hidden')?W.querySelector('.wrow[data-k="'+k+'"]:not([aria-hidden])')||r:r;MANDA.pic=k;MANDA.from='pics';p.click();if(!H.classList.contains('pop')){MANDA.pic=MANDA.from=ret=null}}
function full(r){var l=r.parentNode,a=l.getBoundingClientRect(),b=r.getBoundingClientRect(),d=l.classList.contains('rev')?b.right-a.right:b.left-a.left;if(b.left<a.left-4||b.right>a.right+4){hold=Date.now()+1500;l.scrollTo({left:l.scrollLeft+d,behavior:calm?'auto':'smooth'})}}
[].slice.call(W.querySelectorAll('.wline')).forEach(function(l){var o=[].slice.call(l.children),n=o.length,rev=l.classList.contains('rev'),idx=N*n+(rev?n-1:0),lw=0,on=false,touch=false,x0=0,s0=0,t,i;
function twin(e){var c=e.cloneNode(true);c.setAttribute('aria-hidden','true');c.tabIndex=-1;tw.push([c,e]);return c}
function step(){return o[1].getBoundingClientRect().left-o[0].getBoundingClientRect().left}
function off(){return rev?l.getBoundingClientRect().width-o[0].getBoundingClientRect().width:0}
function go(j,soft){l.scrollTo({left:j*step()-off(),behavior:soft&&!calm?'smooth':'auto'})}
function fix(){var s=step(),f=off(),x=l.scrollLeft+f,a,b;if(!(s>0))return;a=b=Math.round(x/s);while(b<N*n)b+=n;while(b>=(N+1)*n)b-=n;if(b!==a)l.scrollLeft=x-f+(b-a)*s;idx=b}
function settle(){if(on)return;l.classList.remove('drag');fix();if(hold>Date.now())hold=Date.now()+220}
function later(ms){clearTimeout(t);t=setTimeout(settle,ms)}
function up(){if(!on)return;on=false;if(!l.dataset.moved)return;var s=step(),f=off(),x=l.scrollLeft+f,d=l.scrollLeft-s0;go(Math.abs(d)>s*.1?(d>0?Math.ceil(x/s-.02):Math.floor(x/s+.02)):Math.round((s0+f)/s),true);later(calm?40:160)}
for(i=0;i<N;i++){o.forEach(function(e){l.insertBefore(twin(e),o[0])});o.forEach(function(e){l.appendChild(twin(e))})}
l.classList.add('loop');l.scrollLeft=idx*step()-off();
l.addEventListener('scroll',function(){later(140);if(on||touch)return;var s=step(),x=l.scrollLeft,m=l.scrollWidth-l.clientWidth;if(s>0&&(x<s*.5||x>m-s*.5))l.scrollLeft=x+(x<s?1:-1)*N*n*s},{passive:true});
l.addEventListener('touchstart',function(){touch=true;fix()},{passive:true});
['touchend','touchcancel'].forEach(function(v){l.addEventListener(v,function(){touch=false},{passive:true})});
l.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')open(null)});
l.addEventListener('pointerdown',function(e){l.dataset.moved='';if(e.pointerType!=='mouse'||e.button)return;fix();on=true;x0=e.clientX;s0=l.scrollLeft});
addEventListener('pointermove',function(e){if(!on)return;if(!(e.buttons&1)){up();return}var d=e.clientX-x0;if(!l.dataset.moved&&Math.abs(d)>6){l.dataset.moved='1';l.classList.add('drag')}if(l.dataset.moved)l.scrollLeft=s0-d});
addEventListener('pointerup',up);addEventListener('pointercancel',up);
l.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();fix();go(Math.round((l.scrollLeft+off())/step())+d,true)});
if(window.ResizeObserver)new ResizeObserver(function(){var w=l.clientWidth;if(w&&w!==lw){lw=w;l.scrollLeft=idx*step()-off()}}).observe(l)});
rows=[].slice.call(W.querySelectorAll('.wrow'));
rows.forEach(function(r){r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&Date.now()>hold)open(r)});r.addEventListener('click',function(){if(r.parentNode.dataset.moved==='1')return;if(r.classList.contains('open')&&seen(r)&&Date.now()-ot>350){flat(r);return}full(r);open(r)})});
new MutationObserver(function(){tw.forEach(function(p){p[0].innerHTML=p[1].innerHTML})}).observe(H,{attributes:true,attributeFilter:['lang']});
new MutationObserver(function(){var p=H.classList.contains('pop');if(was&&!p&&ret){try{ret.focus({preventScroll:true})}catch(e){}ret=null}was=p}).observe(H,{attributes:true,attributeFilter:['class']})})();

;(function(){var T=document.querySelector('.tour'),G=document.getElementById('gal');if(!T||!G)return;
var H=document.documentElement,M=window.MANDA=window.MANDA||{},calm=matchMedia('(prefers-reduced-motion:reduce)').matches,P={"f3":[["salon","Salon","Living room"],["salon2","Salon, côté baie vitrée","Living room, by the glass doors"],["cuisine","Cuisine","Kitchen"],["chambre","Chambre 1","Bedroom 1"],["bain","Salle d’eau","En-suite shower room"],["chambre2","Chambre 2","Bedroom 2"],["eau","Toilettes invités","Guest WC"],["balcon","Balcon","Balcony"]],"f206":[["salon","Salon","Living room"],["sejour","Salle à manger","Dining room"],["cuisine","Cuisine","Kitchen"],["salon2","Second salon","Second living room"],["chambre","Chambre 1","Bedroom 1"],["chambre2","Chambre 2","Bedroom 2"],["bain","Salle de bain 2","Bathroom 2"],["terrasse","Balcon, côté salon","Balcony, living room side"]],"f216":[["salon","Salon et salle à manger","Living and dining room"],["terrasse","Salon côté terrasse","Living room, terrace side"],["cuisine","Cuisine","Kitchen"],["chambre","Chambre 1","Bedroom 1"],["chambre2","Chambre 2","Bedroom 2"],["chambre3","Chambre 3","Bedroom 3"],["bain","Salle de bain 2","Bathroom 2"],["vue","Balcon","Balcony"]]},F=['f3','f206','f216'],A=[['F3 de 136 m²','F3, 136 m²'],['F4 de 206 m²','F4, 206 m²'],['F4 de 216 m²','F4, 216 m²']],
st=G.querySelector('.gst'),gw=G.querySelector('.gw'),cap=G.querySelector('.gc b'),cnt=G.querySelector('.gk'),th=G.querySelector('.gth'),ar=[].slice.call(G.querySelectorAll('.ga')),sw=[].slice.call(document.querySelectorAll('#vsw button')),bk=T.querySelector('.back span'),
im=[0,1].map(function(){var x=new Image();x.className='gi';x.alt='';x.decoding='async';x.draggable=false;gw.appendChild(x);return x}),
f=+H.dataset.apt||0,i=0,top=0,z=1,on=false,dirty=true,pop=false,lg=H.lang,sx=0,sy=0,held=false,swiped=0,tm=0;
function en(){return H.lang==='en'}
function name(j){return P[F[f]][j][en()?2:1]}
function alt(j){return en()?name(j)+' of the '+A[f][1]+' apartment, Résidence Manda, illustration':name(j)+' du '+A[f][0]+', Résidence Manda, image d’illustration'}
function url(j,w){return 'img/pieces/'+F[f]+'-'+P[F[f]][j][0]+'-'+w+'.webp'}
function text(){var n=P[F[f]].length;cap.textContent=name(i);cnt.textContent=(i+1)+' / '+n;
  [].forEach.call(th.children,function(b,j){b.setAttribute('aria-label',name(j));b.setAttribute('aria-current',j===i)});
  im.forEach(function(x){if(x.dataset.j)x.alt=alt(+x.dataset.j)});
  ar[0].setAttribute('aria-label',en()?'Previous photo':'Photo précédente');ar[1].setAttribute('aria-label',en()?'Next photo':'Photo suivante');sw[0].setAttribute('aria-label',en()?'3D view':'Vue 3D');
  if(bk){var t=pop&&M.from==='pics'?(en()?'Back to the photos':'Revenir aux photos'):(en()?'Back to the building':'Revenir à l’immeuble');if(bk.textContent!==t)bk.textContent=t}}
function show(j){var n=P[F[f]].length;i=(j%n+n)%n;var a=im[top^1],b=im[top],done=function(){a.onload=a.onerror=null;a.style.zIndex=++z;a.classList.add('on');top^=1;clearTimeout(tm);tm=setTimeout(function(){b.classList.remove('on')},calm?0:440);
    var q=new Image();q.sizes=a.sizes;q.srcset=url((i+1)%n,768)+' 768w, '+url((i+1)%n,1536)+' 1536w'};
  a.classList.remove('on');a.onload=a.onerror=done;a.dataset.j=String(i);a.alt=alt(i);a.sizes='(max-width:700px) 92vw, 700px';a.srcset=url(i,768)+' 768w, '+url(i,1536)+' 1536w';a.src=url(i,768);
  text()}
function build(){dirty=false;var p=P[F[f]],j=0;th.innerHTML=p.map(function(x,q){return '<button type="button" data-j="'+q+'"><img src="'+url(q,320)+'" alt="" width="320" height="213" decoding="async" draggable="false"></button>'}).join('');
  if(M.pic)p.forEach(function(x,q){if(F[f]+'-'+x[0]===M.pic)j=q});M.pic=null;
  clearTimeout(tm);im.forEach(function(x){x.onload=x.onerror=null;x.classList.remove('on');x.dataset.j=''});show(j)}
function mode(ph){if(ph===on)return;on=ph;T.classList.toggle('ph',ph);G.hidden=!ph;sw.forEach(function(b){b.setAttribute('aria-pressed',(b.dataset.v==='ph')===ph)});if(ph&&dirty)build()}
sw.forEach(function(b){b.addEventListener('click',function(){mode(b.dataset.v==='ph')})});
th.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(+b.dataset.j)});
ar[0].addEventListener('click',function(e){e.stopPropagation();show(i-1)});ar[1].addEventListener('click',function(e){e.stopPropagation();show(i+1)});
st.addEventListener('pointerdown',function(e){if(e.button)return;held=true;sx=e.clientX;sy=e.clientY});
addEventListener('pointerup',function(e){if(!held)return;held=false;var dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.2){swiped=Date.now();show(i+(dx<0?1:-1))}});
addEventListener('pointercancel',function(){held=false});
st.addEventListener('click',function(e){if(Date.now()-swiped<450||e.target.closest('.ga'))return;show(i+1)});
G.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();show(i+d)}});
addEventListener('manda:apt',function(){var n=+H.dataset.apt||0;if(n!==f){f=n;dirty=true;if(on)build()}});
new MutationObserver(function(){var p=H.classList.contains('pop'),l=H.lang;if(p===pop&&l===lg)return;lg=l;if(p!==pop){pop=p;if(p)mode(false);else{M.from=null;M.pic=null}}text()}).observe(H,{attributes:true,attributeFilter:['class','lang']});
text()})();
// ---------- WhatsApp buttons: the opening screen's, the payment plan's and the visit request's (demo: WhatsApp opens with the message written and no number)
;(function(){
  var P=document.getElementById('wad');if(!P)return;
  var H=document.documentElement,x=document.getElementById('wadx'),B=document.getElementById('wadm'),from=null,list=[];
  var M=['Bonjour, je m’intéresse à la Résidence Manda. Quels appartements sont encore disponibles, et pouvez-vous me proposer une visite en vidéo ?','Hello, I’m interested in Résidence Manda. Which apartments are still available, and could you offer me a video visit?'];
  function en(){return H.lang==='en'}
  function show(o,back){if(P.hidden===!o)return;P.hidden=!o;
    if(o){try{P.focus({preventScroll:true})}catch(e){}}else if(back&&from){try{from.focus({preventScroll:true})}catch(e){}}}
  function bind(a,msg,zone,tip){if(!a)return;
    var it={a:a,set:function(){var m=msg();a.href='https://wa.me/?text='+encodeURIComponent(m);if(tip)a.title=en()?'Write on WhatsApp':'Écrire sur WhatsApp';return m}};
    list.push(it);it.set();
    a.addEventListener('click',function(){from=a;P.setAttribute('data-from',a.id);B.textContent=it.set();show(true)});
    // the note belongs to the part of the page its button is in: it closes when that part is left
    if('IntersectionObserver' in window&&zone)new IntersectionObserver(function(e){if(!e[0].isIntersecting&&from===a)show(false)},{threshold:.15}).observe(zone)}
  bind(document.getElementById('wab'),function(){return M[en()?1:0]},document.getElementById('hero'),true);
  bind(document.getElementById('pwa'),function(){return typeof window.__planMsg==='function'?window.__planMsg():M[en()?1:0]},document.getElementById('paiement'));
  bind(document.getElementById('vwa'),function(){return typeof window.__visitMsg==='function'?window.__visitMsg():M[en()?1:0]},document.getElementById('visite'));
  if(!list.length)return;
  function label(){x.setAttribute('aria-label',en()?'Close':'Fermer')}
  x.addEventListener('click',function(){show(false,true)});
  document.getElementById('wadv').addEventListener('click',function(){show(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!P.hidden){show(false,true)}});
  addEventListener('pointerdown',function(e){if(!P.hidden&&!P.contains(e.target)&&!(from&&from.contains(e.target)))show(false)},true);
  // a flat opening closes the note; a change of language rewrites the messages
  new MutationObserver(function(){label();list.forEach(function(i){var m=i.set();if(i.a===from&&!P.hidden)B.textContent=m});if(H.classList.contains('pop'))show(false)}).observe(H,{attributes:true,attributeFilter:['lang','class']});
  label();
})();


// ---------- AIV bubble: enters once the opening screen has scrolled away, says what it is
// for a few seconds, then stays as the round mark; opens again at the end of the page
;(()=>{try{
  const b=document.getElementById('aivb'); if(!b)return;
  const hero=document.getElementById('hero'), foot=document.querySelector('footer');
  let on=false,end=false,seen=false,intro=false,q=0;
  const paint=()=>{b.classList.toggle('aivb-on',on);b.classList.toggle('aivb-open',on&&(end||intro))};
  const upd=()=>{
    const vh=innerHeight;
    const n=hero?hero.getBoundingClientRect().bottom<vh-110:scrollY>vh*.5;
    const e=!!foot&&foot.getBoundingClientRect().top<vh-120;
    if(n&&!seen){seen=true;intro=true;setTimeout(()=>{intro=false;paint()},5200)}
    if(n!==on||e!==end||intro){on=n;end=e;paint()}
  };
  const req=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;upd()})};
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
  window.__aivb={upd};
}catch(e){}})();
