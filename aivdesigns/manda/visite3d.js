// Look-around visit of the three flats.
// Each viewpoint is a 360 picture projected on a light 3D copy of the flat, so the camera really travels between them.
{
const D=Math.PI/180, lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)), clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, soft=t=>t*t*(3-2*t);
// N: viewpoints. p position (metres), look or see[] good directions (yaw, pitch), to neighbours reachable without crossing a wall, from the overhead view used to drop in
// VIA: points to pass through on the way (door openings). UP: seen from above, ceiling off, only while dropping in and climbing out
// PLAN: the camera of the developer's own plan picture, recovered from its perspective. MAP: the part of it shown as the small plan
const FLATS={
 'f3-136':{name:'F3',dir:'',file:'visite3d-pieces.js',big:k=>/^[LB]/.test(k)?5120:4096,base:{SB:'SL'},warm:['l1-2048','sl-4096','b1-2048','sb-4096'],
  N:{
  L1:{p:[.15,3.5,1.55],look:[118,-11],ph:[137,-12],to:['L2','L3','C1'],enter:{L2:12,L3:150,C1:125},room:'salon'},
  L2:{p:[1.75,1.35,1.55],look:[28,-12],to:['L1','L3','B1'],enter:{L1:159,L3:162,B1:12},room:'salon'},
  L3:{p:[1.15,6.75,1.55],look:[160,-10],to:['L1','L2','H1'],enter:{L1:128,L2:128,H1:160},room:'salon'},
  B1:{p:[2.2,-.55,1.6],look:[102,-7],ph:[97,-9],to:['L2','B2','B3'],enter:{L2:160,B2:88,B3:-88},room:'balcon'},
  B2:{p:[.25,-.78,1.55],look:[118,-5],to:['B1'],enter:{B1:-48},room:'balcon'},
  B3:{p:[7.35,-.62,1.6],look:[-112,-6],to:['B1'],enter:{B1:150},room:'balcon'},
  H1:{p:[.05,7.95,1.55],look:[-15,-7],to:['L3','K1','W1'],enter:{L3:-12,K1:80,W1:-85},room:'entree'},
  K1:{p:[-1.7,7.55,1.55],look:[-30,-11],to:['H1'],enter:{H1:-32},room:'cuisine'},
  W1:{p:[1.4,8.35,1.55],look:[22,-14],to:['H1'],enter:{H1:25},room:'wc'},
  C1:{p:[-2.45,5.7,1.55],look:[-88,-6],to:['L1','M1','D1'],enter:{L1:-84,M1:-80,D1:92},room:'couloir'},
  M1:{p:[-3.15,2.35,1.55],look:[-116,-12],ph:[-108,-13],to:['C1','M2'],enter:{C1:-118,M2:35},room:'chambre'},
  M2:{p:[-6.1,-.1,1.55],look:[45,-12],to:['M1','E1'],enter:{M1:-42,E1:50},room:'chambre'},
  E1:{p:[-7.85,.5,1.55],look:[-68,-15],ph:[-92,-17],to:['M2'],enter:{M2:-70},room:'eau'},
  D1:{p:[-6.35,5.5,1.55],look:[-42,-12],to:['C1','T1'],enter:{C1:-44,T1:-14},room:'chambre2'},
  T1:{p:[-7.95,4.12,1.55],look:[-112,-15],to:['D1'],enter:{D1:-114},room:'bain'}},
  VIA:{L1C1:[[-.95,5.8]],C1M1:[[-2.38,4.4]],D1T1:[[-7.95,5.3]]},
  UP:{SL:{p:[.9,-.5,6.6]},SB:{p:[3,-3.4,5.6]},SM:{p:[-4.8,-.6,6.6]},SD:{p:[-6.6,4.9,6.6]},SK:{p:[-1.6,6.2,6.6]}},
  NAME:{L1:['Au centre du salon','Centre of the living room'],L2:['Près de la baie vitrée','By the glass doors'],L3:['Côté bibliothèque','By the bookshelves'],B1:['Le balcon','The balcony'],B2:['Le coin détente','The seating nook'],B3:['Au bout du balcon','Far end of the balcony'],H1:['L’entrée','The entrance hall'],K1:['La cuisine','The kitchen'],W1:['Les toilettes','The guest WC'],C1:['Le couloir des chambres','The bedroom corridor'],M1:['La chambre 1','Bedroom 1'],M2:['Côté fenêtre','By the window'],E1:['La salle d’eau','The en-suite shower room'],D1:['La chambre 2','Bedroom 2'],T1:['La salle de bain','The bathroom']},
  PLAN:{k:.85,y0:19.13,h:28.298,tilt:.8598,f:2119.2,cx:750,cy:705.5,w:1500,hh:1411},MAP:{x:40,y:390,w:1360,h:680}},
 'f4-216':{name:'F4',dir:'f4-216/',file:'visite3d-pieces-f4-216.js',big:()=>3328,base:{},warm:['f4-216/la-2048','f4-216/s1-4096'],
  N:{LA:{p:[-2.77,7.49,1.55],see:[[-70, -11], [92, -10]],to:["LB", "XB"],room:'salon',from:'S1'},
    LB:{p:[-1.00,7.90,1.55],see:[[-100, -11], [72, -8]],to:["LA", "HA", "XB"],room:'salon',from:'S1'},
    HA:{p:[1.35,8.30,1.55],see:[[-92, -8], [10, -8], [94, -8]],to:["LB", "KA", "PA", "CA", "SA"],room:'entree',from:'S1'},
    KA:{p:[1.30,11.95,1.55],see:[[50, -12], [130, -8]],to:["HA"],room:'cuisine',from:'S3'},
    PA:{p:[-3.30,10.40,1.55],see:[[-76, -7], [88, -7], [4, -8]],to:["HA", "MA", "DA"],room:'couloir',from:'S2'},
    MA:{p:[-7.90,11.60,1.55],see:[[44, -13], [-88, -6], [104, -7]],to:["PA", "XA"],room:'chambre',from:'S2'},
    DA:{p:[-1.55,13.05,1.55],see:[[112, -14], [20, -12]],to:["PA"],room:'bain1',from:'S3'},
    SA:{p:[3.40,5.50,1.55],see:[[70, -12], [20, -10]],to:["HA", "NA", "QA"],room:'salon2',from:'S4'},
    NA:{p:[2.93,3.51,1.55],see:[[-106, -14], [30, -8], [116, -8]],to:["SA", "VA"],room:'chambre2',from:'S4'},
    EA:{p:[3.28,1.62,1.55],see:[[96, -15], [30, -8]],to:["VA"],room:'bain2',from:'S4'},
    QA:{p:[6.35,3.43,1.55],see:[[152, -12], [-30, -8]],to:["SA", "FA"],room:'chambre3',from:'S4'},
    FA:{p:[7.58,4.88,1.55],see:[[-58, -14], [-154, -8]],to:["QA"],room:'bain3',from:'S4'},
    CA:{p:[3.35,9.60,1.55],see:[[56, -15], [-108, -8]],to:["HA"],room:'wc',from:'S3'},
    XA:{p:[-9.30,10.80,1.55],see:[[174, -10], [60, -7], [150, -8]],to:["MA", "XB"],room:'balcon',from:'S2'},
    XB:{p:[-3.79,3.27,1.55],see:[[-158, -6], [6, -9], [112, -7]],to:["LA", "LB", "XA"],room:'balcon',from:'S1'},
    VA:{p:[3.92,2.93,1.55],see:[[-54, -8], [-150, -8]],to:["NA", "EA"],room:'dressing',from:'S4'}},
  VIA:{"LBHA":[[0.09,8.2]],"LAXB":[[-3.38,3.84]],"LBXB":[[-3.0,4.4]],"HAKA":[[2.05,10.6],[2.07,11.5]],"HAPA":[[0.75,10.1],[0.0,10.48],[-0.6,10.45]],"HASA":[[2.35,7.4],[2.4,6.8]],"PADA":[[-2.85,10.9],[-2.9,12.0],[-2.28,12.4]],"XAXB":[[-8.95,6.3]],"SANA":[[3.5,4.9],[3.5,4.4]],"SAQA":[[5.3,4.6],[5.96,4.3]],"NAVA":[[3.52,3.22]],"VAEA":[[3.8,2.4]],"QAFA":[[6.95,4.1],[7.16,4.41]]},
  UP:{"S1":{"p":[-2.4,4.6,6.6]},"S2":{"p":[-7.4,8.6,6.6]},"S3":{"p":[1.4,9.6,6.6]},"S4":{"p":[4.6,1.6,6.6]}},
  NAME:{"LA":["Au centre du salon","Centre of the living room"],"LB":["Côté salle à manger","By the dining table"],"HA":["L’entrée","The entrance hall"],"KA":["La cuisine","The kitchen"],"PA":["Vers la chambre 1","Towards bedroom 1"],"MA":["La chambre 1","Bedroom 1"],"DA":["La salle de bain 1","Bathroom 1"],"SA":["Le second salon","The second living room"],"NA":["La chambre 2","Bedroom 2"],"EA":["La salle de bain 2","Bathroom 2"],"QA":["La chambre 3","Bedroom 3"],"FA":["La salle de bain 3","Bathroom 3"],"CA":["Les toilettes","The guest WC"],"XA":["Le balcon, côté chambre","The balcony, bedroom side"],"XB":["Le balcon, côté salon","The balcony, living room side"],"VA":["Le dressing","The dressing room"]},
  PLAN:{k:.85,y0:14/.85,h:28.8457,tilt:.882456,f:2136.99,cx:750,cy:705.5,w:1500,hh:1411},MAP:{x:30,y:185,w:1450,h:1130}},
 'f4-206':{name:'F4',dir:'f4-206/',file:'visite3d-pieces-f4-206.js',big:()=>3328,base:{},warm:['f4-206/la-2048','f4-206/s1-4096'],
  N:{LA:{p:[-5.49,9.71,1.55],see:[[-104, -11], [14, -8], [140, -9]],to:["DB", "GA", "XA"],room:'salon',from:'S1'},
    DB:{p:[-6.00,12.75,1.55],see:[[24, -11], [-140, -8]],to:["LA", "GA"],room:'sejour',from:'S1'},
    GA:{p:[-1.93,9.05,1.55],see:[[-52, -8], [62, -8], [-14, -8]],to:["LA", "DB", "KA", "CA", "SA", "MA"],room:'couloir',from:'S2'},
    KA:{p:[0.55,9.35,1.55],see:[[-13, -13], [-90, -8]],to:["GA"],room:'cuisine',from:'S2'},
    MA:{p:[-1.20,6.50,1.55],see:[[-92, -14], [-10, -10], [104, -8]],to:["GA", "SA", "VA", "XA"],room:'chambre',from:'S3'},
    VA:{p:[0.49,5.20,1.55],see:[[-74, -8], [108, -8], [-148, -8]],to:["MA", "DA"],room:'dressing',from:'S3'},
    DA:{p:[-0.18,3.00,1.55],see:[[-66, -15], [4, -8]],to:["VA"],room:'bain1',from:'S3'},
    SA:{p:[3.45,4.85,1.55],see:[[-158, -13], [-14, -8], [108, -8]],to:["GA", "MA", "NA", "QA", "XB"],room:'salon2',from:'S4'},
    NA:{p:[5.25,9.75,1.55],see:[[116, -13], [24, -8], [-108, -8]],to:["SA", "EA"],room:'chambre2',from:'S4'},
    EA:{p:[3.60,9.35,1.55],see:[[-72, -15], [88, -8]],to:["NA"],room:'bain2',from:'S4'},
    QA:{p:[5.30,4.50,1.55],see:[[124, -13], [-92, -8]],to:["SA", "FA"],room:'chambre3',from:'S5'},
    FA:{p:[6.75,-0.65,1.55],see:[[42, -14], [-12, -8]],to:["QA"],room:'bain3',from:'S5'},
    CA:{p:[-2.40,12.00,1.55],see:[[-52, -15], [172, -8]],to:["GA"],room:'wc',from:'S2'},
    XA:{p:[-8.18,6.50,1.55],see:[[-138, -6], [36, -9]],to:["LA", "MA", "XB"],room:'balcon',from:'S1'},
    XB:{p:[3.20,-0.40,1.55],see:[[128, -9], [86, -10], [-16, -9]],to:["SA", "XA"],room:'balcon',from:'S5'}},
  VIA:{"LAGA":[[-4.0,10.15],[-3.0,9.85]],"LAXA":[[-7.53,7.48]],"GAKA":[[-1.1,9.0],[-0.75,9.6]],"GACA":[[-2.4,10.6]],"GASA":[[-0.46,8.15],[0.6,7.6]],"GAMA":[[-0.5,8.15],[-0.05,7.7],[-0.2,7.1]],"SAMA":[[0.6,7.5],[-0.1,7.4]],"MAVA":[[-0.3,5.5],[0.05,5.3]],"VADA":[[-0.1,4.3]],"MAXA":[[-3.81,3.86],[-4.6,3.2],[-6.36,4.39]],"SANA":[[4.1,6.78],[4.8,6.78]],"NAEA":[[4.42,9.43]],"SAQA":[[4.42,4.45]],"QAFA":[[6.7,1.4],[6.91,0.5]],"SAXB":[[3.0,0.5]],"XBXA":[[1.15,0.25],[-6.36,4.39]]},
  UP:{"S1":{"p":[-5.8,7.2,6.6]},"S2":{"p":[-0.9,8.8,6.6]},"S3":{"p":[-0.6,2.6,6.6]},"S4":{"p":[4.2,6.2,6.6]},"S5":{"p":[4.6,0.4,6.6]}},
  NAME:{"LA":["Au centre du salon","Centre of the living room"],"DB":["L’entrée et la salle à manger","The entrance and dining area"],"GA":["Le couloir","The corridor"],"KA":["La cuisine","The kitchen"],"MA":["La chambre 1","Bedroom 1"],"VA":["Le dressing","The dressing room"],"DA":["La salle de bain 1","Bathroom 1"],"SA":["Le second salon","The second living room"],"NA":["La chambre 2","Bedroom 2"],"EA":["La salle de bain 2","Bathroom 2"],"QA":["La chambre 3","Bedroom 3"],"FA":["La salle de bain 3","Bathroom 3"],"CA":["Les toilettes","The guest WC"],"XA":["Le balcon, côté salon","The balcony, living room side"],"XB":["La terrasse","The terrace"]},
  PLAN:{k:.85,y0:15/.85,h:28.8457,tilt:.882456,f:2136.99,cx:750,cy:705.5,w:1500,hh:1411},MAP:{x:5,y:98,w:1460,h:1138}}};
{const F=FLATS['f3-136'];for(const k in F.N)F.N[k].from={L:'SL',B:'SB',M:'SM',E:'SM',D:'SD',T:'SD'}[k[0]]||'SK'}
let FL,N,UP,NAME,PLAN,MAP;                                             // the flat being visited
const via=(a,b)=>{const v=FL.VIA[a+b];if(v)return v;const w=FL.VIA[b+a];return w&&[...w].reverse()};
const step=(a,b)=>via(a,b)?.[0]||N[b].p;                                // where the ring to b lies
const fit=k=>Math.min(big,FL.big(k));
const at=k=>(N[k]||UP[k]).p, first=k=>innerWidth<innerHeight&&N[k].ph||N[k].look||N[k].see[0];
let L='fr',el,cv,gl,pr,loc,ui,tex={},mesh=null,cur=null,cam=null,anim=null,raf=0,open=false,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,vel=[0,0],idle=false,done=null,opener=null,planEl=null,lost=false,big=5120,fresh=false;
const tt=(a,b)=>L==='en'?b:a;

const VS=`attribute vec3 a;uniform vec3 eye,R,U,F;uniform vec4 pj;uniform float sq;varying vec3 w;
void main(){w=a;vec3 d=a-eye;d.xy*=sq;float z=dot(d,F);gl_Position=vec4(pj.x*dot(d,R)+pj.z*z,pj.y*dot(d,U)+pj.w*z,z-.08,z);}`;
const FS=`precision highp float;uniform sampler2D s;uniform vec3 c;uniform float al,box;varying vec3 w;
void main(){vec3 d=normalize(w-c);vec2 u=vec2(.5+atan(d.x,d.y)/6.2831853,.5-asin(clamp(d.z,-1.,1.))/3.14159265);if(box>.5)u.y=max(u.y*2.-1.,0.);gl_FragColor=vec4(texture2D(s,u).rgb,al);}`;

function build(){
  el=document.createElement('div'); el.className='v3'; el.hidden=true; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true');
  el.innerHTML=`<canvas tabindex="0"></canvas><div class="v3-spots"></div>
  <div class="v3-top"><p class="v3-name" aria-live="polite"></p><button type="button" class="v3-close"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span></span></button></div>
  <div class="v3-bot"><div class="v3-map" aria-hidden="true"><i class="cone"></i></div><p class="v3-note"></p></div><p class="v3-hint" aria-hidden="true"></p>`;
  document.body.append(el); cv=el.querySelector('canvas'); ui=s=>el.querySelector(s);
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,powerPreference:'high-performance'}); if(!gl)return false;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  loc={a:gl.getAttribLocation(pr,'a')};for(const u of['eye','R','U','F','pj','sq','s','c','al','box'])loc[u]=gl.getUniformLocation(pr,u);
  gl.enableVertexAttribArray(loc.a);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  big=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=5120&&innerWidth*devicePixelRatio>1000?5120:gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096?4096:1024;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;if(open)close(true)});
  // floor rings
  ui('.v3-spots').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.n)};
  ui('.v3-close').onclick=()=>close();
  drag(); addEventListener('resize',()=>open&&kick());
  el.addEventListener('keydown',keys); return true;
}
function use(id){
  if(FL===FLATS[id])return; for(const k in tex){gl.deleteTexture(tex[k].g);tex[k].old&&gl.deleteTexture(tex[k].old);tex[k].dead=true} tex={};
  if(mesh){mesh.b.forEach(b=>gl.deleteBuffer(b));mesh=null} FL=FLATS[id]; ({N,UP,NAME,PLAN,MAP}=FL);
  ui('.v3-spots').innerHTML=Object.keys(N).map(k=>`<button type="button" data-n="${k}"><i></i><span></span></button>`).join('');
  const m=ui('.v3-map'); m.style.aspectRatio=MAP.w/MAP.h; m.style.backgroundImage=`url(img/visite/${FL.dir}carte.webp)`; m.querySelectorAll('b').forEach(b=>b.remove());
  m.insertAdjacentHTML('beforeend',Object.keys(N).map(k=>{const [x,y]=mapXY(N[k].p);return `<b data-n="${k}" style="left:${x}%;top:${y}%"></b>`}).join(''));
}
// ---------- geometry
// one light copy of the rooms, plus a far sphere for the street and the sky
function shape(){
  if(mesh)return mesh;
  const P=FL.P,u16=t=>{const b=atob(t),o=new Uint16Array(b.length/2);for(let i=0;i<o.length;i++)o[i]=b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8;return o};
  const q=u16(P.v),e=u16(P.i),n=q.length/3,W=64,H=32,m=(W+1)*(H+1),v=new Float32Array((n+m)*3),ix=new Uint16Array(e.length+W*H*6);
  for(let i=0;i<n;i++)for(let c=0;c<3;c++)v[i*3+c]=P.lo[c]+q[c*n+i]/65535*(P.hi[c]-P.lo[c]);
  let hw=0;for(let i=0;i<e.length;i++){const x=hw-e[i];ix[i]=x;if(x===hw)hw++}
  let o=n*3;for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){const y=i/W*2*Math.PI,p=(.5-j/H)*Math.PI;v[o++]=2+90*Math.cos(p)*Math.sin(y);v[o++]=2+90*Math.cos(p)*Math.cos(y);v[o++]=90*Math.sin(p)}
  o=e.length;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=n+j*(W+1)+i,d=a+W+1;ix.set([a,d,a+1,a+1,d,d+1],o);o+=6}
  const b=[gl.createBuffer(),gl.createBuffer()];gl.bindBuffer(gl.ARRAY_BUFFER,b[0]);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.vertexAttribPointer(loc.a,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
  return mesh={b,open:P.cut,rooms:e.length,all:ix.length};
}
function load(k,s){
  const t=tex[k]||(tex[k]={}); if(t.size>=s||t.want>=s)return t.pr; t.want=s;
  return t.pr=new Promise(res=>{const im=new Image();im.onload=()=>{if(im.src.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(im.src),20000);const up=()=>{ if(lost||t.dead||t.size>=s)return res();
      if(anim&&!anim.early&&s>2048)return void setTimeout(up,120);                      // never upload a big picture mid-move
      const g=gl.createTexture();try{gl.bindTexture(gl.TEXTURE_2D,g);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)}catch{t.want=0;return res()}
      for(const [a,b] of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
      if(t.old)gl.deleteTexture(t.old);t.old=null;if(t.g){if(k===cur&&!anim&&open&&!calm){t.old=t.g;t.t0=performance.now()}else gl.deleteTexture(t.g)}t.g=g;t.size=s;kick();res()};(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(up)};
    im.onerror=()=>{t.want=0;res()};const u=`img/visite/${FL.dir}${k.toLowerCase()}-${s}.webp`;
    // through a blob, so the picture stays readable by WebGL inside a sandboxed frame
    fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>im.src=URL.createObjectURL(b)).catch(()=>{im.crossOrigin='anonymous';im.src=u})});
}
function free(){for(const k in tex)if(N[k]&&k!==cur&&!N[cur].to.includes(k)&&tex[k].size>2048){gl.deleteTexture(tex[k].g);delete tex[k]}}
// ---------- drawing
const axes=(y,p)=>({R:[Math.cos(y),-Math.sin(y),0],F:[Math.sin(y)*Math.cos(p),Math.cos(y)*Math.cos(p),Math.sin(p)],U:[-Math.sin(y)*Math.sin(p),-Math.cos(y)*Math.sin(p),Math.cos(p)]});
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// comfortable field of view: wide on desktop, taller than wide on a phone
const focal=()=>{const w=cv.clientWidth,h=cv.clientHeight;return (w>h?Math.max(w/2/Math.tan(45*D),h/2/Math.tan(36*D)):h/2/Math.tan(39*D))*(cam?.zoom||1)};
function project(q){
  const a=axes(cam.y,cam.t),d=[(q[0]-cam.e[0])*cam.s,(q[1]-cam.e[1])*cam.s,q[2]-cam.e[2]],z=dot(d,a.F),f=cam.f||focal(),c=cam.c||[cv.clientWidth/2,cv.clientHeight/2];
  return [c[0]+f*dot(d,a.R)/z,c[1]-f*dot(d,a.U)/z,z];
}
function draw(){
  const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(devicePixelRatio||1,w>900?1.75:2.5);
  if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const a=axes(cam.y,cam.t),f=cam.f||focal(),c=cam.c||[w/2,h/2];
  gl.uniform3fv(loc.eye,cam.e);gl.uniform3fv(loc.R,a.R);gl.uniform3fv(loc.U,a.U);gl.uniform3fv(loc.F,a.F);gl.uniform1f(loc.sq,cam.s);
  gl.uniform4f(loc.pj,2*f/w,2*f/h,2*c[0]/w-1,1-2*c[1]/h);
  const list=[];for(const [k,al] of cam.on){const t=tex[k];if(!t?.g||al<=0)continue;if(t.old){const x=(performance.now()-t.t0)/350;if(x>=1){gl.deleteTexture(t.old);t.old=null}else{list.push([k,al,t.old],[k,al*clamp(x,.01,1),t.g]);fresh=true;continue}}list.push([k,al,t.g])}
  for(const [k,al,g] of list){const m=shape(),up=UP[k],high=cam.e[2]>2.62;
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,g);gl.uniform1f(loc.box,up?1:0);gl.uniform3fv(loc.c,at(k));gl.uniform1f(loc.al,al);
    // the ceiling is left out while we are above it; depth first, so a fading view never shows through itself
    const go=()=>{if(up||high)gl.drawElements(gl.TRIANGLES,m.open,gl.UNSIGNED_SHORT,0);else gl.drawElements(gl.TRIANGLES,m.all,gl.UNSIGNED_SHORT,0);
      if(high&&!up)gl.drawElements(gl.TRIANGLES,m.all-m.rooms,gl.UNSIGNED_SHORT,m.rooms*2)};
    if(al<1){gl.colorMask(false,false,false,false);go();gl.colorMask(true,true,true,true)}go()}
  // rings on the floor, map cone
  const still=!anim;
  el.querySelectorAll('.v3-spots button').forEach(b=>{const k=b.dataset.n,ok=still&&N[cur].to.includes(k);let p=null;
    if(ok){const q=step(cur,k);p=project([q[0],q[1],.02]);if(p[2]<.2||p[0]<-40||p[0]>w+40||p[1]>h+30||p[1]<0)p=null}
    b.hidden=!p; if(p){const s=clamp(3.2/Math.hypot(...[0,1].map(i=>step(cur,k)[i]-cam.e[i])),.78,1.25);b.style.setProperty('--u',1/s);b.style.transform=`translate(${p[0].toFixed(1)}px,${Math.min(p[1],h-150).toFixed(1)}px) scale(${s.toFixed(2)})`}});
  if(still){const [x,y]=mapXY(cam.e);const c=ui('.cone');c.style.left=x+'%';c.style.top=y+'%';c.style.transform=`rotate(${(cam.y/D).toFixed(1)}deg)`}
}
function frame(now){
  raf=0;if(!open)return;let more=false;
  if(anim){if(!anim.s)anim.s=now;const u=Math.min(1,(now-anim.s)/anim.ms);anim.f(u);if(u>=1){const e=anim.end;anim=null;e&&e()}more=true}
  else if(!held){
    if(Math.abs(vel[0])+Math.abs(vel[1])>.00004){cam.y+=vel[0];cam.t=clamp(cam.t+vel[1],-78*D,70*D);vel=vel.map(v=>v*.93);more=true}
    else if(idle&&!calm){cam.y+=.0009;more=true}
  }
  if(!open)return;fresh=false;draw();if(more||fresh)kick();
}
const kick=()=>{raf||=requestAnimationFrame(frame)};
// ---------- moving about
function names(){
  ui('.v3-name').textContent=tt(...NAME[cur]);
  el.querySelectorAll('.v3-spots button').forEach(b=>{const s=tt(...NAME[b.dataset.n]);b.querySelector('span').textContent=s;b.setAttribute('aria-label',tt('Aller : ','Go to: ')+s)});
  el.querySelectorAll('.v3-map b').forEach(b=>b.classList.toggle('on',b.dataset.n===cur));
  ui('.v3-close span').textContent=tt('Revenir au plan','Back to the plan');
  el.setAttribute('aria-label',tt(`Visite en 3D du ${FL.name}`,`3D visit of the ${FL.name}`));
  cv.setAttribute('aria-label',tt('Vue à 360 degrés. Flèches gauche et droite pour tourner, flèche haut pour avancer, Échap pour revenir au plan.','360 degree view. Left and right arrows to turn, up arrow to move on, Escape to go back to the plan.'));
  ui('.v3-note').textContent=tt('Illustration 3D réalisée pour ce concept d’après le plan publié. Dimensions estimées, meubles, finitions et vue imaginés.','3D illustration made for this concept from the published plan. Sizes estimated; furniture, finishes and view imagined.');
  ui('.v3-hint').textContent=tt('Faites glisser pour regarder, touchez un cercle pour avancer','Drag to look around, tap a circle to move');
}
const near=(a,b)=>a+((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
async function go(k){
  if(anim||k===cur||!N[cur].to.includes(k))return; stopIdle(); el.classList.remove('tip'); vel=[0,0]; await load(k,2048); if(anim||!open)return;
  const a=cur,from=[...cam.e],to=N[k].p,y0=cam.y,t0=cam.t,mid=(via(a,k)||[]).map(q=>[...q.slice(0,2),1.55]),P=[from,...mid,to];
  // walk along the openings, corners rounded off
  const run=[0];for(let i=1;i<P.length;i++)run[i]=run[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const dist=run.at(-1);
  const on=e=>{const d=clamp(e,0,1)*dist;let i=1;while(i<P.length-1&&d>run[i])i++;return mix(P[i-1],P[i],(d-run[i-1])/(run[i]-run[i-1]))};
  const way=e=>{const w=Math.min(.13,e,1-e);if(P.length<3||w<=0)return on(e);const o=[0,0,0];for(let j=-4;j<=4;j++)on(e+w*j/4).forEach((v,c)=>o[c]+=v/9);return o};
  const head=(u,v)=>{const A=on(u),B=on(v);return Math.atan2(B[0]-A[0],B[1]-A[1])};
  // through a door we look where we walk, then turn to the best part of the room
  const door=N[a].room!==N[k].room&&(P.length>2||N[a].room!=='balcon'&&N[k].room!=='balcon'), H=[y0];for(let i=0;i<=12;i++)H.push(near(H.at(-1),head(Math.max(0,i/12-.1),Math.min(1,i/12+.1))));H.shift();
  const last=H.at(-1), sees=N[k].see||[N[k].look], to1=N[k].enter?.[a]??sees.reduce((b,q)=>Math.abs(near(0,q[0]*D-last))<Math.abs(near(0,b*D-last))-.35?q[0]:b,sees[0][0]);
  const y1=near(y0,to1*D), y2=near(last,to1*D), s01=x=>soft(clamp(x,0,1)), face=e=>{const x=clamp(e,0,1)*12,i=Math.min(11,Math.floor(x));return lerp(H[i],H[i+1],x-i)};
  const half=mid.length?run[Math.ceil(mid.length/2)]/dist:.5;
  cur=k;names();
  anim={ms:calm?300:door?clamp(1100+dist*300,1700,3800):clamp(650+dist*260,900,3000),f:u=>{const e=calm?u:soft(u);cam.e=calm?(u<.5?from:[...to]):way(e);
      cam.y=calm?(u<.5?y0:y1):door?lerp(lerp(y0,face(e),s01(u/.34)),y2,s01((u-.6)/.4)):lerp(y0,y1,soft(clamp(u*1.15,0,1)));cam.t=lerp(t0,clamp(t0,-14*D,2*D),e);cam.on=[[a,1],[k,soft(door?clamp((e-half+.2)/.34,0,1):clamp((u-.28)/.44,0,1))]]},
    end:()=>{cam.e=[...to];cam.on=[[k,1]];ready()}};kick();
}
function ready(){load(cur,fit(cur));N[cur].to.forEach(k=>load(k,2048));free();if(innerWidth>900&&!navigator.connection?.saveData)setTimeout(()=>open&&!anim&&N[cur].to.forEach(k=>load(k,fit(k))),2500);kick()}
// ---------- from the plan down into the room, and back up
function planCam(){
  const im=planEl,r=im.getBoundingClientRect(),s=Math.max(r.width/PLAN.w,r.height/PLAN.hh),x=r.left+(r.width-PLAN.w*s)/2,y=r.top+(r.height-PLAN.hh*s)/2;
  return {e:[0,-PLAN.y0*PLAN.k,PLAN.h],y:0,t:-PLAN.tilt,s:1/PLAN.k,f:PLAN.f*s,c:[x+PLAN.cx*s,y+PLAN.cy*s]};
}
function flight(k,look){
  // glide over the flat until we are right above the spot, come straight down through the open ceiling, then lift the eyes:
  // the camera never crosses a wall or a wardrobe on the way
  const A=planCam(),w=cv.clientWidth,h=cv.clientHeight,P=N[k].p,a=axes(0,A.t),y1=near(0,look[0]*D),t1=look[1]*D,f1=focal(),part=(u,a,b)=>soft(clamp((u-a)/(b-a),0,1));
  const T=[P[0],P[1],.4],d0=T.map((v,i)=>v-A.e[i]),D0=Math.hypot(...d0),n0=d0.map(v=>v/D0),D1=P[2]-T[2];
  const ds=[d0[0]*A.s,d0[1]*A.s,d0[2]],z0=dot(ds,a.F),X0=A.c[0]+A.f*dot(ds,a.R)/z0,Y0=A.c[1]-A.f*dot(ds,a.U)/z0;
  return u=>{ // u 0 = plan, 1 = standing in the room
    if(u>=1){cam.e=[...P];cam.y=y1;cam.t=t1;cam.s=1;cam.f=0;cam.c=null;return}
    const over=part(u,.02,.6),dist=Math.exp(lerp(Math.log(D0),Math.log(D1),u)),n=mix(n0,[0,0,-1],over),q=Math.hypot(...n);
    cam.e=T.map((v,i)=>v-n[i]/q*dist); cam.s=lerp(A.s,1,part(u,0,.5)); cam.y=lerp(0,y1,part(u,.12,.95));
    cam.t=lerp(lerp(A.t,-74*D,part(u,.05,.58)),t1,part(u,.6,1)); cam.f=Math.exp(lerp(Math.log(A.f),Math.log(f1),part(u,.1,.7)));
    // hold the room where the plan shows it, then let it slide to the middle
    const c=part(u,.12,.6),m=[w/2,h/2];if(c>=1){cam.c=m;return}
    cam.c=[0,0];const p=project(T),k1=part(u,.05,.5);cam.c=mix([lerp(X0,w/2,k1)-p[0],lerp(Y0,h/2,k1)-p[1]],m,c)
  };
}
// above the walls we look at the open flat, then the real room takes over as the camera comes under the ceiling line
const exitTo=k=>k;
const blend=(k,e,a)=>{const S=N[k].from;if(!S||!tex[S]?.g)return [[k,a]];const m=soft(clamp((e-IN[0])/(IN[1]-IN[0]),0,1));const Z=FL.base[S];if(Z&&e<.62){const n=soft(clamp((e-.4)/.22,0,1));return n<=0?[[Z,a]]:[[Z,a],[S,n]]}return m<=0?[[S,a]]:m>=1?[[k,a]]:[[S,1],[k,m]]};
const IN=[.74,.92];
async function start(id,k,img,lang,over){
  if(open)return true; L=lang; if(lost)return false; const F=FLATS[id]; if(!F)return false;
  if(!F.P)await new Promise((a,b)=>{const s=document.createElement('script');s.src=F.file;s.onload=()=>{F.P=window.PIECES;a()};s.onerror=b;document.head.append(s)});
  if(!el&&!build())return false; if(!gl)return false; use(id);
  await Promise.all([load(k,2048),load(N[k].from,4096),FL.base[N[k].from]&&load(FL.base[N[k].from],4096)]); if(!tex[k].g)return false;
  opener=document.activeElement; planEl=img; done=over; cur=k; el.hidden=false; open=true; document.documentElement.classList.add('v3-open'); el.classList.remove('in','out');
  cam={e:[...N[k].p],y:0,t:0,s:1,zoom:1,on:[[k,0]]}; names(); el.offsetWidth; el.classList.add('fly');
  const S=N[k].from,see=first(k),fl=calm?null:flight(k,see);
  anim={ms:calm?350:3800,early:true,f:u=>{
      if(u>.2&&anim)anim.early=false;
      if(calm){cam.e=[...N[k].p];cam.y=see[0]*D;cam.t=see[1]*D;cam.on=[[k,1]];el.style.setProperty('--veil',u);return}
      fl(soft(clamp((u-.06)/.94,0,1)));cam.on=blend(k,soft(clamp((u-.06)/.94,0,1)),soft(clamp(u/.22,0,1)));el.style.setProperty('--veil',soft(clamp((u-.02)/.3,0,1)))},
    end:()=>{cam={e:[...N[k].p],y:see[0]*D,t:see[1]*D,s:1,zoom:1,on:[[k,1]]};el.classList.remove('fly');el.classList.add('in');cv.focus({preventScroll:true});idle=true;hint();ready()}};
  load(k,fit(k)); kick(); return true;
}
async function close(now){
  if(!open||(anim&&!now))return; stopIdle();
  const end=()=>{open=false;el.hidden=true;el.classList.remove('in','out');document.documentElement.classList.remove('v3-open');opener?.focus?.({preventScroll:true});done&&done()};
  if(now)return end();
  el.classList.remove('in'); const k=exitTo(cur); if(!calm&&!now)await Promise.all([load(N[k].from,4096),FL.base[N[k].from]&&load(FL.base[N[k].from],4096)]); if(anim||!open)return; const y=((cam.y/D+180)%360+360)%360-180,fl=calm?null:flight(k,[y,cam.t/D]);
  anim={ms:calm?300:2300,f:u=>{const v=calm?1-u:1-soft(clamp((u-.74)/.26,0,1));if(fl)fl(1-ease(u));cam.on=fl?blend(exitTo(k),1-ease(u),v):[[k,v]];el.style.setProperty('--veil',v)},end};kick();
}
let ht=0;function hint(){el.classList.add('tip');clearTimeout(ht);ht=setTimeout(()=>el.classList.remove('tip'),6500)}
function stopIdle(){idle=false}
// ---------- hands
let held=null;const pts=new Map();
function drag(){
  let moved=0,pinch=0;
  cv.addEventListener('pointerdown',e=>{if(anim)return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);held=true;moved=0;vel=[0,0];stopIdle();pinch=0});
  cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p||anim)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.zoom=clamp(cam.zoom*d/pinch,.8,2.2);pinch=d;return kick()}
    moved+=Math.abs(dx)+Math.abs(dy);const s=1/focal()*(e.pointerType==='mouse'?1:1.25);vel=[-dx*s,dy*s];cam.y+=vel[0];cam.t=clamp(cam.t+vel[1],-78*D,70*D);el.classList.toggle('tip',el.classList.contains('tip')&&moved<60);kick()});
  const up=e=>{if(!pts.delete(e.pointerId))return;if(!pts.size){held=null;if(moved<8&&e.type==='pointerup'){vel=[0,0];walk(e.clientX,e.clientY)}kick()}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();if(anim)return;stopIdle();cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.0012),.8,2.2);kick()},{passive:false});
}
// a tap anywhere walks to the viewpoint in that direction
function walk(x,y){
  const w=cv.clientWidth,dir=cam.y+Math.atan((x-w/2)/focal());let best=null,bd=24*D;
  for(const k of N[cur].to){const p=step(cur,k),a=Math.abs(near(0,Math.atan2(p[0]-cam.e[0],p[1]-cam.e[1])-dir));if(a<bd){bd=a;best=k}}
  if(best)go(best);
}
function keys(e){
  const k=e.key;if(k==='Escape'){e.preventDefault();return close()}
  if(k==='Tab'){const f=[...el.querySelectorAll('canvas,button')].filter(b=>!b.hidden),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}return}
  if(anim)return;const s=.022;
  if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();stopIdle();vel[0]=(k==='ArrowLeft'?-1:1)*s*1.6;kick()}
  if(k==='ArrowUp'&&document.activeElement===cv){e.preventDefault();walk(cv.clientWidth/2,0)}
}
// ---------- the small plan: same projection as the big one
function mapXY(p){const x=p[0]/PLAN.k,y=p[1]/PLAN.k+PLAN.y0,z=-PLAN.h,c=Math.cos(PLAN.tilt),s=Math.sin(PLAN.tilt),fw=c*y-s*z,up=s*y+c*z,u=PLAN.cx+PLAN.f*x/fw,v=PLAN.cy-PLAN.f*up/fw;return [((u-MAP.x)/MAP.w*100).toFixed(2),((v-MAP.y)/MAP.h*100).toFixed(2)]}
window.VISITE={start,close:()=>close(true),lang:l=>{L=l;if(open)names()},warm(id){const F=FLATS[id];if(F&&!F.hot){F.hot=true;for(const k of F.warm)new Image().src=`img/visite/${k}.webp`}},rooms:FLATS,get open(){return open},_:{get cam(){return cam},go,get cur(){return cur},get busy(){return !!anim}}};
}
