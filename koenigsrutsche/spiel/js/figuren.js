import{rolle,bildname}from"./sippe.js";import*as THREE from"three";import{GLTFLoader}from"three/addons/loaders/GLTFLoader.js";import*as SkeletonUtils from"three/addons/utils/SkeletonUtils.js";import{gemeinsam}from"./stoffe.js";import{HIMMEL}from"./himmel.glsl.js";import{paket}from"./holen.js";import{Tragen}from"./tragen.js";import{Fusshalt,Schrittweite,renntempo}from"./fusshalt.js";import{beleben,jeFigur,vermessen}from"./gesicht.js";import{mit}from"./grafik.js";import{leib,wesen,wuerfel,zurueck,nach}from"./wesen.js";import{FINGER}from"./finger.js";import{netzeLeeren,dateiLeeren,SPAREN}from"./sparsam.js";const WEITER=FINGER?2.6:1;export const FEINST=FINGER?1:0;import{anlegen,her,weg}from"./nahstufe.js";const OBEN=new THREE.Vector3(0,1,0),NL=6;const NF=4;const STAND={bettler:[1,.62,1,1,4,.6,.9,.8],schauermann:[.85,.46,.85,.9,2.4,.7,.8,.55],seebaer:[.6,.32,.9,.8,2,.5,1,.3],fischfrau:[.75,.4,.7,.7,1.6,.7,.7,.25],junge:[.8,.42,.9,.6,2.6,.8,.2,.6],passant:[.6,.36,.7,.6,1.4,.8,.5,.2],magd:[.45,.3,.6,.5,1.4,.8,.3,.15],blauhaar:[.5,.32,.7,.5,1.6,.8,.2,.2],elfe:[.35,.26,.5,.3,.8,.7,.15,.05],koeter:[.75,.4,.9,.8,1.6,.3,.7,.5],haendlerin:[.28,.18,.4,.35,.6,.7,.3,0],kaufmann:[.18,.13,.3,.25,.3,.5,.2,0],wache:[.28,.2,.35,.3,0,0,.5,.1],dornburg:[.22,.18,.3,.2,0,0,.4,.05],gobbo:[.7,.22,.8,.7,2,.7,0,0],gobbo_kind:[.8,.2,.8,.5,2.2,.7,0,0],gobbo_oma:[.5,.16,.8,.6,2,.6,0,0],gobbo_dick:[.5,.16,.6,.9,1.2,.6,0,0],karl:[.55,.34,.8,.7,1.5,0,0,0],wirtin:[.22,.16,.5,.5,.6,0,0,0],vynn:[.18,.2,.35,.25,.6,0,0,0],gruba:[.5,.22,.7,.6,1,0,0,0],maldrik:[.25,.18,.45,.3,0,0,0,0],floh:[.6,.36,.8,.5,1.5,0,0,0],grymm:[.5,.34,.9,.6,1,0,0,0],brom:[.25,.22,.5,.3,0,0,0,0],chengo:[.3,.22,.5,.4,.6,0,0,0],ralth:[.6,.34,.9,.8,.8,0,0,0],kryk:[.5,.24,.8,.9,1,0,0,0],cian:[.5,.24,.7,.9,1,0,0,0],hark:[.8,.2,.9,.9,2,0,0,0],panjim:[.15,.16,.3,.2,0,0,0,0],graurock:[.3,.22,.5,.3,0,0,0,0],tuermer:[.4,.25,.6,.5,1,0,0,0],schatten:[.25,.3,.5,.2,0,0,0,0],magiesauger:[.15,.15,.3,.2,0,0,0,0]};const REIHE={kleid:.01,last:.02,haut:.03,bild:.04,haarbild:.05,haar:.06};const HAUPT=new Set(["karl","wirtin","vynn","gruba","maldrik","floh","graurock","schatten","magiesauger","grymm","brom","chengo","ralth","kryk","cian","hark","panjim"]);function zuschneiden(v,stufe=null){const netze=[];let g=null;v.szene.traverse(m=>{if(m.isMesh&&m.name.startsWith("kleid")&&(stufe===null||stufe===Math.min(v.grob??2,+m.name.split("_")[1])))netze.push(m.geometry);if(m.isSkinnedMesh)g??=m.skeleton});if(!netze.length||!g)return;const ort=n2=>{const i=g.bones.findIndex(b=>b.name===n2),p=new THREE.Vector3;return i<0?p:p.setFromMatrixPosition(new THREE.Matrix4().copy(g.boneInverses[i]).invert())},H=v.info.hoehe;v.gelenke=[...["upperarm_l","lowerarm_l","calf_l","hand_l"].map(ort),new THREE.Vector3(ort("neck_01").y,ort("pelvis").y,H)];for(const p of v.gelenke.slice(0,4))p.x=Math.abs(p.x);const{position:P,normal:N,uv:U,color:C}=netze[0].attributes,n=P.count,Q=24,zahl=new Map,fach=new Int32Array(n),aus=new Uint8Array(n*4);for(let i=0;i<n;i++){const r=C.getX(i)**2,b=C.getY(i)**2,s=r+b+C.getZ(i)**2;fach[i]=s<1e-4?-1:(Math.round(U.getX(i))*Q+Math.min(Q-1,Math.floor(r/s*Q)))*Q+Math.min(Q-1,Math.floor(b/s*Q));if(fach[i]>=0)zahl.set(fach[i],(zahl.get(fach[i])??0)+1)}const teile=stufe===null?[]:v.teile??=[],von=new Map;for(const[k,z]of[...zahl].sort((a,b)=>b[1]-a[1]||a[0]-b[0])){const art=Math.floor(k/Q/Q),a=Math.floor(k/Q)%Q,b=k%Q;let t=-1,w=z>n*.004?1.6:99;teile.forEach((x,i)=>{const d=Math.hypot(x.a-a,x.b-b);if(x.art===art&&d<w){w=d;t=i}});if(t<0){t=teile.length;teile.push({art,a,b,y:[]})}von.set(k,t)}for(let i=0;i<n;i++)if(fach[i]>=0&&i%7===0)teile[von.get(fach[i])].y.push(P.getY(i));for(const t of teile){t.y.sort((a,b)=>a-b);t.saum??=t.y[Math.floor(t.y.length*.015)]??0;t.y.length=0}const h=H/1.75,[S,E,K,D,B]=v.gelenke,hals=B.x,bund=B.y,st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},nah=(x,y,z,a,b,c,r)=>Math.exp(-((x-a)**2+(y-b)**2+(z-c)**2)/(r*r)),gl=(x,r)=>Math.exp(-((x/r)**2)),byte=x=>Math.round(255*Math.min(1,Math.max(0,x)));for(let i=0;i<n;i++){const t=von.get(fach[i])??0,x=Math.abs(P.getX(i)),y=P.getY(i),z=P.getZ(i),ny=N.getY(i),nz=N.getZ(i),o=4*i;aus[o]=byte(Math.max(nah(x,y,z,K.x,K.y-.02*h,K.z+.05*h,.095*h)*st(-.2,.5,nz),nah(x,y,z,E.x,E.y,E.z,.07*h)*st(.5,-.2,nz),nah(x,y,z,S.x-.03*h,S.y+.05*h,S.z,.13*h)*st(.1,.8,ny)*.3,nah(x,y,z,.09*h,bund-.07*h,-.12*h,.12*h)*st(0,-.6,nz)*.7));aus[o+1]=byte(Math.max(gl(y-hals+.01*h,.035*h)*st(.15*h,.09*h,x),gl(y-bund-.03*h,.045*h)*st(.24*h,.18*h,x)*.8,nah(x,y,z,.13*h,bund-.1*h,.08*h,.085*h),nah(x,y,z,0,bund+.14*h,.13*h,.13*h)*.55,nah(x,y,z,D.x,D.y,D.z,.06*h)));aus[o+2]=byte((y-(teile[t]?.saum??0))/.255);aus[o+3]=t}const A=new THREE.BufferAttribute(aus,4,true);for(const m of netze)m.setAttribute("stueck",A);if(stufe!==null&&v.flickort?.length)return;const alle=[];for(let i=3;i<n;i+=11){const y=P.getY(i),art=Math.abs(U.getX(i)-2.6)<.2?9:Math.round(U.getX(i)),ny=N.getY(i);if(fach[i]<0||art!==0&&art!==3||y<.16*H||y>.8*H||Math.abs(ny)>.5)continue;const p=new THREE.Vector3().fromBufferAttribute(P,i),r=new THREE.Vector3().fromBufferAttribute(N,i).normalize(),q=new THREE.Vector3(Math.abs(p.x),p.y,p.z);if(p.x*r.x+(p.z-.01)*r.z<.01)continue;alle.push({p,r,t:aus[4*i+3],eng:Math.abs(p.x)>v.gelenke[0].x+.03?.55:1,gern:q.distanceTo(v.gelenke[2])<.1*H/1.75&&r.z>.3||q.distanceTo(v.gelenke[1])<.08*H/1.75&&r.z<.3})}v.flickort=alle;for(const f of v.traeger??[])flicken(v,f)}function flicken(v,K){const z=wuerfel(K.saat),L=v.flickort??[],gern=L.filter(o=>o.gern),H=v.info.hoehe/1.75;for(let i=0;i<NF;i++){const a=K.uFlickA.value[i],b=K.uFlickB.value[i],aus=i%2===0&&gern.length?gern:L,o=aus[Math.floor(z()*aus.length)],w=z(),d=z();if(!o||i>=K.flicken){a.w=0;b.w=-9;continue}a.set(o.p.x,o.p.y,o.p.z,(.032+.03*w)*Math.max(H,.62)*o.eng);b.set(o.r.x,o.r.y,o.r.z,o.t+.1+.8*d)}}function person(v,name,saat){const z=wuerfel(saat),R=STAND[rolle(name)]??STAND[name]??STAND.passant,um=(a,k=.45)=>a*(1-k+2*k*z()),H=v.info.hoehe/1.75,frei=!HAUPT.has(name),sel=z();const K={saat,flicken:Math.round(R[4]*(.35+1.3*z())),uEigen:{value:new THREE.Vector4(z(),um(R[1],.5)*(H<.8?1:H),Math.min(1,um(R[0],.35)),Math.min(1.25,um(R[2],.4)))},uEigen2:{value:new THREE.Vector4(Math.min(1,um(R[3])),R[5],um(R[2],.6),0)},uHautArt:{value:frei?new THREE.Vector4(sel<.3?.9+.8*z():.55*z(),(z()*2-1)*(.45+.4*R[6])+.25*R[6],um(R[6],.6),z()<R[7]?.45+.55*z():0):new THREE.Vector4(.3,0,0,0)},uFlickA:{value:Array.from({length:NF},()=>new THREE.Vector4)},uFlickB:{value:Array.from({length:NF},()=>new THREE.Vector4)}};(v.traeger??=[]).push(K);flicken(v,K);return K}const FAERBUNG="vec3 faerbung(float w) { return w < .20 ? vec3(1.12, 1.0, .76) : w < .38 ? vec3(1.30, .93, .60) : w < .50 ? vec3(1.75, .74, .56) : w < .64 ? vec3(.62, 1.04, 1.62) : w < .74 ? vec3(1.10, 1.07, .48) : w < .85 ? vec3(.80, 1.12, .74) : w < .95 ? vec3(1.0) : vec3(1.42, .80, 1.10); }";const VERT=`
#include <common>
#include <skinning_pars_vertex>
uniform vec4 uFigL[${NL}]; uniform vec2 uArm;
uniform vec3 uOrtH, uOrtL; uniform float uOrtS, uHals;
uniform vec4 uAuge, uMund, uMiene; uniform vec2 uBlick; uniform float uMundAuf;
attribute vec4 color;
centroid varying vec3 vOrt, vN, vTon, vRuhe, vRuheN, vLampe, vRicht;
centroid varying vec2 vUv2; centroid varying float vGlanz, vHimmel;
#ifdef KLEIDERNETZ
attribute vec4 stueck; uniform vec4 uFlickA[${NF}], uFlickB[${NF}];                    // je Ecke vorgerechnet (zuschneiden): Abrieb, Speck, Höhe über dem Saum, Nummer des Kleidungsstücks
centroid varying vec4 vAlter;                                                           // dasselbe, die Nummer + .25, wo ein Flicken in der Nähe sitzt. Mehr nicht: jeder weitere Wert kostet bei so vielen Ecken Zeit, und »flat« zwingt Metal, die Ecklisten umzubauen (1,6 ms)
#endif
void main() {
  vec3 objectNormal = normal, ruhe = position;
  #ifdef BILD
  if (color.a > .9 && uAuge.w > 0.0) {                                    // Augapfel dreht sich um seine Mitte
    vec3 m = vec3(uAuge.x * sign(position.x), uAuge.yz); float a = uBlick.x, b = uBlick.y; mat3 D = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)) * mat3(1.0, 0.0, 0.0, 0.0, cos(b), -sin(b), 0.0, sin(b), cos(b));
    ruhe = m + D * (position - m); objectNormal = D * normal;
  }
  #endif
  #if defined(HAUT) || defined(HAAR)
  if (uAuge.w > 0.0 && dot(uMiene, uMiene) > .0001) {                     // Miene (wesen.js): Brauen heben, zusammenziehen oder besorgt hochstellen, Mundwinkel und Wangen
    float m = uMund.w, vorn = smoothstep(uAuge.z - .055 * m, uAuge.z - .015 * m, position.z); vec2 a = vec2(abs(position.x) - uAuge.x, position.y - uAuge.y) / m;
    float br = smoothstep(.006, .019, a.y) * smoothstep(.062, .030, a.y) * smoothstep(.044, .024, abs(a.x)), innen = clamp(-a.x / .022, -1.0, 1.0);
    ruhe.y += m * vorn * br * (uMiene.x * .0060 + innen * uMiene.y * .0062 + sign(position.x) * uMiene.w * .0050); ruhe.x -= sign(position.x) * m * vorn * br * max(-uMiene.y, 0.0) * max(innen, 0.0) * .0030;
    vec2 e = vec2(abs(position.x) - .0255 * m, position.y - uMund.y) / m; float w = exp(-dot(e / vec2(.013, .0115), e / vec2(.013, .0115))), wa = exp(-dot((e - vec2(.013, .020)) / vec2(.016, .013), (e - vec2(.013, .020)) / vec2(.016, .013)));
    ruhe += m * vorn * vec3(sign(position.x) * .0028 * w * max(uMiene.z, 0.0), .0068 * w * uMiene.z + .0030 * wa * max(uMiene.z, 0.0), -.0016 * w * uMiene.z + .0022 * wa * max(uMiene.z, 0.0));
  }
  #endif
  #if defined(HAUT) || defined(HAAR)
  if (uMundAuf > .001) {                                                  // Unterkiefer: Lippe und Kinn sinken, zu den Mundwinkeln und zum Hals hin immer weniger
    vec3 e = (position - uMund.xyz) / uMund.w; float x = abs(e.x), s = mix(.0009, .022, smoothstep(.006, .026, x));
    float k = smoothstep(s, -s, e.y + .0004) * smoothstep(-.095, -.050, e.y) * smoothstep(.062, .010, x) * smoothstep(-.075, -.030, e.z);
    ruhe += vec3(0.0, -.0125, -.0045) * k * uMundAuf * uMund.w;
  }
  #endif
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  vec3 transformed = ruhe;
  #include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.0);
  vOrt = w.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);
  vTon = color.rgb * color.rgb; vGlanz = color.a; vRuhe = position; vRuheN = normal; vUv2 = uv;
  vec3 r = vec3(0.0); float g = 1e-5, s = 0.0;
  for (int i = 0; i < ${NL}; i++) {
    vec3 d = uFigL[i].xyz - w.xyz; float q = dot(d, d) + .25; float c = dot(d, vN) / sqrt(q); float k = uFigL[i].w / q;
    s += k * max(c * .8 + .2, 0.0); k *= smoothstep(-.35, .5, c) / q; r += d * inversesqrt(q) * k; g += k;
  }
  vRicht = r / g;
  #ifdef KLEIDERNETZ
  { float t = floor(stueck.w * 255.0 + .5); vAlter = vec4(stueck.xyz, t);
    for (int i = 0; i < ${NF}; i++) { vec3 d = position - uFlickA[i].xyz; float r = uFlickA[i].w * 1.7 + .05; if (uFlickA[i].w > 0.0 && floor(uFlickB[i].w) == t && dot(d, d) < r * r) vAlter.w = t + .25; } }
  #endif
  vLampe = uOrtL * min(s / uOrtS, 5.0) * 1.9;
  vHimmel = mix(.32, 1.0, .5 + .5 * vN.y);
  gl_Position = projectionMatrix * viewMatrix * w;
  #ifdef HAAR
  // Langes Haar liegt auf Mantel und Schultern auf: unterhalb des Kinns zählt es in der Tiefe ein paar Zentimeter näher, sonst blitzt es durch den Stoff
  vec4 nah = projectionMatrix * (viewMatrix * w + vec4(0.0, 0.0, .07 * smoothstep(uHals, uHals - .07, position.y), 0.0)); gl_Position.z = nah.z / nah.w * gl_Position.w;
  #endif
  #ifdef ARME
  gl_Position.xy *= uArm; gl_Position.z = (-1.0 + .1 * (gl_Position.z / gl_Position.w + 1.0)) * gl_Position.w;
  #endif
}`;const FRAG=`
#ifdef KLEIDER
#define GLANZ_HAUT .30
#define HAUT_KNIE .13
#define HAUT_WEIT .18
#define HAUT_BUNT .90
#define HAUT_DUNKEL .80
#else
#define GLANZ_HAUT .7
#endif
#ifdef HAARBILD
#define SCHWELLE .35
#else
#define SCHWELLE mix(.22, .5, vUv2.y)
#endif
#ifdef ARME
#define GLATT .45
#define NAHKORN .42                                                        // Poren und Fäden der eigenen Kleidung blenden früher aus, sonst wird Leder auf einfachen Bildschirmen zu Fell
#else
#define GLATT 1.0
#define NAHKORN 1.0
#endif
uniform float uZeit, uTausch, uDunst, uLid; uniform vec2 uHelligkeit, uLidUv; uniform vec3 uOrtH, uLidTon; uniform vec4 uAuge, uMund;
uniform sampler2D tRelief, tHautLid, tBild, tStoffN, tGrobN, tStoff, tGrob, tHolz;
centroid varying vec3 vOrt, vN, vTon, vRuhe, vRuheN, vLampe, vRicht;
centroid varying vec2 vUv2; centroid varying float vGlanz, vHimmel;
#ifdef KLEIDER
uniform float uHals; uniform vec4 uEigen;
#ifdef HAUT
uniform vec4 uHautArt;
#endif
#ifdef KLEIDERNETZ
uniform sampler2D tGewebe, tFleck; uniform vec4 uEigen2;
#endif
// uEigen: Zufall, Schmutzhöhe, Schmutz, Abrieb. uEigen2: Speck, Färbung, Sonne
const vec3 SCHLAMM = vec3(.050, .037, .025);
vec3 schlamm(vec3 c) { return SCHLAMM * mix(1.40, .52, smoothstep(.015, .09, dot(c, vec3(.3, .59, .11)))); }      // getrocknet auf Dunklem hell, auf Hellem dunkel
#ifdef KLEIDERNETZ
uniform vec4 uFlickA[${NF}], uFlickB[${NF}]; centroid varying vec4 vAlter; vec4 vWurf; float teil_;                    // Würfel und Nummer des Kleidungsstücks, am Anfang von main gesetzt
float wurf_(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
${FAERBUNG}
#endif
#endif
${HIMMEL}
float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
float luma(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
vec3 beule(vec3 N, float h, float k) {
  vec3 dx = dFdx(vOrt), dy = dFdy(vOrt); vec3 r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * N - k * g);
}
// Leinwandbindung: Fäden, die abwechselnd oben liegen; 1 oben, 0 in der Lücke
float gewebe(vec2 p) { vec2 c = floor(p), f = fract(p) - .5; bool o = mod(c.x + c.y, 2.0) < .5; float a = o ? f.x : f.y, b = o ? f.y : f.x; return (1.0 - 3.6 * a * a) * (.72 + .28 * cos(b * 3.1416)) * (.82 + .36 * hash(o ? vec2(c.x, 7.0) : vec2(c.y, 3.0))); }
// Falten: lange, weiche Grate, die nach unten laufen
float falten(vec3 r) { vec2 q = vec2(r.x * 1.0 + r.z * .8, r.y); q.x += .035 * (rausch(q * vec2(6.0, 4.0)) - .5); float a = rausch(vec2(q.x * 21.0, q.y * 3.6 + 5.0)), b = rausch(vec2(q.x * 43.0 + q.y * 5.0, q.y * 7.0 + 2.0)); return (1.0 - abs(2.0 * a - 1.0)) * .7 + (1.0 - abs(2.0 * b - 1.0)) * .3; }
// Kettengeflecht: zwei versetzte Ringgitter, deren Ringe abwechselnd oben liegen
float ring(vec2 f) { float r = length(f); return smoothstep(.20, .05, abs(r - .40)) * (.72 + .5 * f.y); }
float kettenzeug(vec2 p) { p.y *= 1.12; vec2 a = fract(p) - .5, b = fract(p + .5) - .5; return max(ring(a) * (.8 + .35 * a.x), ring(b) * (.8 - .35 * b.x)); }
// Leder: feine Poren und Knitter
float narben(vec2 p) { return .55 * (1.0 - abs(2.0 * rausch(p) - 1.0)) + .45 * (1.0 - abs(2.0 * rausch(p * 2.3 + 7.0) - 1.0)); }
#ifdef KLEIDERNETZ
// wie falten(), der Schwung kommt aus dem Fleckenbild statt aus einem dritten Rauschen
float wurf(vec3 r, float s) { vec2 q = vec2(r.x + r.z * .8 + .035 * (s - .5), r.y); float a = rausch(vec2(q.x * 21.0, q.y * 3.6 + 5.0)), b = rausch(vec2(q.x * 43.0 + q.y * 5.0, q.y * 7.0 + 2.0)); return (1.0 - abs(2.0 * a - 1.0)) * .7 + (1.0 - abs(2.0 * b - 1.0)) * .3; }
// altes Leder: an den Knicken rissig, an Kanten hell gescheuert, am Bund speckig, unten Schlamm. Gibt die Tiefe der Risse zurück
float altesLeder(inout vec3 c, inout float glanz, vec2 fl, vec3 k1, vec3 k2, float y) {
  if (y > uHals * 1.03) return 0.0;                                       // die Haarkappen unter Frisuren sind im Modell Leder, sie verwittern nicht
  float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), w = uEigen.w, g = step(glanz, .42) + step(.48, glanz) * step(glanz, .52); c = mix(vec3(luma(c)) * vec3(1.12, 1.0, .84), c, mix(.85, .55, smoothstep(.55, .95, (hi - lo) / max(hi, 1e-3))));
  c *= (.80 + .40 * k2.g) * (1.0 - .45 * w * smoothstep(.45, .70, k1.r));
  float al = clamp(vAlter.x * w + smoothstep(.40, .62, k1.r * .7 + k2.r * .3) * w * .95, 0.0, 1.0), ri = al > .02 ? texture2D(tFleck, fl * 6.5 + vWurf.xy).b * al : 0.0;
  c = mix(c, vec3(luma(c)) * vec3(1.85, 1.48, 1.10) + vec3(.010, .007, .005), .40 * smoothstep(.45, .95, al * .9 + (k2.g - .5) * 1.3)); c *= (1.0 - .62 * ri) * (1.0 - .40 * vAlter.y * uEigen2.x);
  float hoch = uEigen.y * (.5 + k1.r); c = mix(c, schlamm(c) * (.55 + .9 * k2.r), clamp(smoothstep(hoch, hoch * .35, y) * (.35 + .9 * k2.r) * uEigen.z, 0.0, .85)); glanz *= 1.0 - .5 * al * g; c = c * 1.17 + .0025; return ri;
}
#endif
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vOrt);
  #ifdef HAAR
  if (!gl_FrontFacing) N = normalize(N - V * min(dot(N, V), 0.0) * 1.6);
  #endif
  vec3 farbe = vTon, M = N;
  #if !defined(HAAR) && !defined(ARME)
  if (!gl_FrontFacing) farbe *= .36;                                      // Blick in Mantel, Kragen oder Ärmel: Stoff von innen, im Schatten. Ohne das sah man durch die gröberen Stufen hindurch auf die Straße
  #endif
  float metall = 0.0, rauh = .8, glanz = vGlanz, weich = 0.0;
  #ifdef HAUT
    vec3 t = texture2D(tBild, vUv2).rgb; farbe *= t;
    #ifdef RELIEF                                                          // die eigenen Hände: gerechnete Falten, Sehnen und Nägel (werkzeug/handbilder.py). Rot, Grün: Steigung in u und v, Blau: Rauheit
    vec3 re_ = texture2D(tRelief, vUv2).rgb; vec2 st_ = (re_.rg - 128.0 / 255.0) * .32; vec3 dx_ = dFdx(vOrt), dy_ = dFdy(vOrt), r1_ = cross(dy_, N), r2_ = cross(N, dx_); float det_ = dot(dx_, r1_);
    M = normalize(abs(det_) * N - sign(det_) * (dot(st_, dFdx(vUv2)) * r1_ + dot(st_, dFdy(vUv2)) * r2_)); rauh = re_.b; weich = 1.0;
    #else
    // Gesicht: feine Zeichnung der Haut anheben, Wangen und Nase durchblutet, aus der Nähe Poren
    vec3 grund_ = texture2D(tBild, vUv2, 4.0).rgb; farbe *= pow(clamp(t / max(grund_, .02), .55, 1.5), vec3(.75));
    #ifdef KLEIDER
    float rote_ = 0.0;
    #endif
    if (uAuge.w > 0.0) {
      vec2 g_ = vec2(abs(vRuhe.x) / uAuge.x, (vRuhe.y - uMund.y) / (uAuge.y - uMund.y)); float vorn_ = smoothstep(.0, .5, vRuheN.z);
      float rot_ = (.8 * exp(-dot((g_ - vec2(1.25, .50)) * vec2(2.2, 3.0), (g_ - vec2(1.25, .50)) * vec2(2.2, 3.0))) + exp(-dot((g_ - vec2(0.0, .52)) * vec2(3.2, 4.0), (g_ - vec2(0.0, .52)) * vec2(3.2, 4.0)))) * vorn_;
      #ifdef KLEIDER
      rote_ = rot_;
      #endif
      farbe *= mix(vec3(1.0), vec3(1.05, .80, .76), rot_ * .55); farbe *= 1.0 - .16 * exp(-dot((g_ - vec2(.95, .92)) * vec2(2.0, 7.0), (g_ - vec2(.95, .92)) * vec2(2.0, 7.0)));      // Schatten unter den Augen
    }
    float nah_ = 1.0 - smoothstep(.25, .8, length(fwidth(vRuhe)) * 900.0), po_ = nah_ > 0.0 ? rausch(vRuhe.xy * 1150.0 + vRuhe.z * 830.0) * .6 + rausch(vRuhe.yx * 520.0 + vRuhe.z * 610.0) * .4 : .5;
    farbe *= 1.0 + (po_ - .5) * .16 * nah_; M = beule(N, luma(t) + (po_ - .5) * .10 * nah_, .004); rauh = .50; weich = 1.0;
    #ifdef KLEIDER                                                         // jeder hat sein eigenes Gesicht vom Leben: rote Nase, blass, gegerbt, schmutzig
    float fl1_ = rausch(vec2(vRuhe.x + vRuhe.z * .6, vRuhe.y + vRuhe.z * .4) * 34.0 + uEigen.x * 17.0); rauh = .66;      // ein Rauschen statt eines Bildes: jeder Bildwechsel je Figur kostet mehr als das Rechnen
    farbe *= 1.06 * mix(vec3(1.0), uHautArt.y < 0.0 ? vec3(1.02, 1.10, 1.16) : vec3(.72, .64, .56), abs(uHautArt.y));
    if (uAuge.w > 0.0) {
      farbe *= mix(vec3(1.0), vec3(1.02, .56, .50), clamp(rote_ * (.55 + .9 * fl1_) * uHautArt.x * .44, 0.0, .6));
      farbe *= 1.0 - uHautArt.z * .30 * smoothstep(.02, .20, luma(grund_) - luma(t));                                              // Falten tiefer
    }
    { float hand_ = smoothstep(.38, .50, abs(vRuhe.x) / max(uMund.w, .5)), dr_ = max(uHautArt.w * .30 * smoothstep(.30, .80, fl1_) * smoothstep(uMund.y - .015, uMund.y - .055, vRuhe.y), hand_ * uEigen.z * (.20 + .5 * smoothstep(.40, .65, fl1_))); farbe = mix(farbe, SCHLAMM * .8, clamp(dr_ * .62, 0.0, .75)); }
    #endif
    #endif
  #endif
  #ifdef BILD
    vec3 t = texture2D(tBild, vUv2).rgb; farbe *= t; rauh = mix(.9, .06, glanz);
    if (glanz > .9 && uAuge.w > 0.0) {                                    // Oberlid: senkt sich beim Lidschlag über den Augapfel, sein Rand ist dunkel von den Wimpern
      float ly = (vRuhe.y - uAuge.y) / uAuge.w, rand = mix(.52, -.62, uLid) - .10 * pow(abs(abs(vRuhe.x) - uAuge.x) / uAuge.w, 2.0);
      if (uLid > .02 && ly > rand) { farbe = textureLod(tHautLid, uLidUv, 5.0).rgb * mix(.25, .92, smoothstep(0.0, .16, ly - rand)); rauh = .5; glanz = .3; weich = 1.0; }
      else farbe *= 1.0 - .45 * smoothstep(.10, .75, ly + .3 * uLid);     // Schatten des Lids auf dem Auge
    }
    #ifdef KLEIDER
    if (glanz < .6 && weich < .5) { vec2 k_ = vec2(rausch(vec2(vRuhe.x + vRuhe.z * .7, vRuhe.y + vRuhe.z * .3) * 24.0 + uEigen.x * 9.0), luma(texture2D(tStoff, vRuhe.xy * 3.0).rgb)); farbe = mix(farbe, schlamm(farbe) * (.45 + .9 * k_.g), clamp(uEigen.z * smoothstep(.18, .0, vRuhe.y - .10 * k_.r) * (.15 + .9 * k_.r), 0.0, .72)); }      // Schuhe
    #endif
    if (glanz < .6 && weich < .5) M = beule(N, luma(texture2D(tStoff, vRuhe.xy * 3.0).rgb), glanz > .1 ? .0008 : .003);
  #endif
  #ifdef HAAR
    vec4 t = texture2D(tBild, vUv2);
    #ifdef HAARBILD
    float deck = t.a;
    #else
    float deck = t.b * smoothstep(0.0, .08, vUv2.y + .06) * smoothstep(1.0, .96, vUv2.y);                 // die Spitze läuft aus, sonst zeichnet das wiederholte Bild dort einen hellen Strich
    farbe *= .55 + .9 * t.r;
    #endif
    float px = fwidth(deck); deck = clamp((deck - SCHWELLE) / max(px, .10) + .5, 0.0, 1.0); if (deck < .04) discard; rauh = .42;
  #endif
  #ifdef KLEID
    glanz = vUv2.y;
    #ifndef DING
    if ((vUv2.x < .5 || abs(vUv2.x - 3.0) < .3) && glanz < .9) farbe = uTausch < .5 ? farbe : uTausch < 1.5 ? mix(farbe, farbe.brg, .75) : uTausch < 2.5 ? mix(farbe, farbe.gbr, .75) * 1.1 : mix(vec3(luma(farbe)), farbe, .35) * (uTausch < 3.5 ? vec3(1.25, .98, .74) : vec3(.62, .70, .80));   // Doppelgänger tragen andere Farben, Leder, Metall und Holz bleiben, geflochtenes Haar (2,6) auch
    #endif
    vec3 a = abs(vRuheN);
    #ifndef KLEIDERNETZ
    a = pow(a, vec3(4.0)); a /= a.x + a.y + a.z;
    #endif
    float art = floor(vUv2.x + .5), m = art < .5 ? 2.2 : art < 1.5 ? 2.6 : art < 2.5 ? 6.0 : 3.4;
    vec3 p = vRuhe * m; float h; vec3 f;
    #ifdef KLEIDERNETZ
    teil_ = floor(vAlter.w + .1); { vec2 k = vec2(teil_ * 7.31 + 1.7, uEigen.x * 83.7 + .3); vWurf = vec4(wurf_(k), wurf_(k + 13.1), wurf_(k + 29.7), wurf_(k + 41.3)); }
    bool tuch_ = art < .5 || (art > 2.5 && art < 3.5); vec2 sk_ = vec2(vRuhe.x + vRuhe.z * .8, vRuhe.y + vRuhe.z * .35), sf_ = a.x > a.y && a.x > a.z ? vRuhe.zy : a.y > a.z ? vRuhe.xz : vRuhe.xy; vec3 k1_ = texture2D(tFleck, sk_ * 1.25 + uEigen.x * vec2(17.0, 31.0) + vWurf.xy).rgb, k2_ = texture2D(tFleck, sf_ * vec2(4.3, 3.1) + uEigen.x * 7.0 + vWurf.zw).rgb;
    #endif
    #ifdef DING
    if (art > 3.5) { p = vRuhe * 1.4; p = vGlanz < .25 ? p : vGlanz < .75 ? p.yxz : p.xzy; f = texture2D(tHolz, vec2(p.y, p.x + p.z)).rgb; }               // getragene Sachen sagen selbst, wohin die Fasern laufen
    #else
    if (art > 3.5) { p = vRuhe * .9; f = texture2D(tHolz, vec2(p.y, atan(vRuhe.x, vRuhe.z) * .25).yx).rgb; }
    #endif
    #ifdef KLEIDERNETZ
    else f = tuch_ ? texture2D(tStoff, sf_ * m).rgb : texture2D(tGrob, sf_ * m).rgb;                       // eine Ebene statt drei: das spart, was die Alterung kostet
    #else
    else if (art < .5 || art > 2.5) { f = texture2D(tStoff, p.zy).rgb * a.x + texture2D(tStoff, p.xz).rgb * a.y + texture2D(tStoff, p.xy).rgb * a.z; }
    else { f = texture2D(tGrob, p.zy).rgb * a.x + texture2D(tGrob, p.xz).rgb * a.y + texture2D(tGrob, p.xy).rgb * a.z; }
    #endif
    h = luma(f);
    #ifndef KLEIDERNETZ
    float fein_ = mix(rausch(vRuhe.xy * 420.0 + vRuhe.z * 390.0), .5, clamp(length(fwidth(vRuhe)) * 260.0, 0.0, 1.0));
    #endif
    #ifdef KLEIDERNETZ
    if (tuch_) farbe *= mix(vec3(1.0), f * 2.0, .70) * (.74 + .52 * k2_.g); else
    #endif
    farbe *= art > 1.5 && art < 2.5 ? mix(vec3(1.0), f * 2.0, .35) : mix(vec3(1.0), f * 2.0, art > .5 && art < 1.5 ? .85 * GLATT : .85);
    #ifndef KLEIDERNETZ
    if (art > 2.5 && art < 3.5) { farbe *= .72 + .56 * fein_; h += fein_ * .2; }
    farbe *= .86 + .28 * fbm(vRuhe.xy * 9.0 + vRuhe.z * 7.0);
    #else
    farbe *= .84 + .32 * k1_.r;
    #endif
    #ifndef DING
    vec2 fl = a.x > a.y && a.x > a.z ? vRuhe.zy : a.y > a.z ? vRuhe.xz : vRuhe.xy;
    bool kette = art > .5 && art < 1.5 && glanz > .53 && glanz < .62; bool stahl = art > 1.5 && art < 2.5 && glanz > .69 && glanz < .9;
    if (kette) {                                                          // Kettenzeug: geschwärzte Ringe, dazwischen dunkel
      vec2 g = fl * 118.0; float nah = 1.0 - smoothstep(.22, .75, length(fwidth(g))), k = nah > 0.0 ? mix(.42, kettenzeug(g), nah) : .42, fa = falten(vRuhe * .8);
      farbe = mix(vec3(luma(farbe)), farbe, .4) * (.08 + 1.7 * k) * (.75 + .4 * fa); farbe = mix(farbe, farbe * vec3(1.5, .82, .45), .5 * smoothstep(.52, .72, fbm(vRuhe.xy * 13.0 + vRuhe.z * 11.0)));
      N = beule(N, fa, .008); h = k; metall = .75; glanz = .62;
    } else if (stahl) {                                                   // Eisen: Kratzer, Beulen und Flugrost
      float kr_ = pow(1.0 - abs(2.0 * rausch(vec2(fl.x * 38.0 + fl.y * 21.0, fl.y * 420.0 - fl.x * 160.0)) - 1.0), 7.0), ro = smoothstep(.50, .74, fbm(vRuhe.xy * 15.0 + vRuhe.z * 19.0));
      farbe = mix(farbe * (.85 + .5 * kr_), vec3(.115, .052, .022), .62 * ro); h = .5 * rausch(vRuhe.xy * 34.0 + vRuhe.z * 29.0) + .05 * kr_; metall = 1.0 - .8 * ro; glanz = mix(min(glanz, .80), .25, ro);
    #ifdef KLEIDERNETZ
    } else if (art > 1.5 && art < 2.5 && glanz < .475 && (glanz > .3 || glanz < .1)) {      // glattes Leder und Ölzeug
      float fa = wurf(vRuhe * .7, k1_.r), ri_ = altesLeder(farbe, glanz, fl, k1_, k2_, vRuhe.y); farbe *= .74 + .40 * fa; N = beule(N, fa * .8 - ri_ * .22, .007); h = .5 + (k2_.g - .5) * .3;
    #endif
    } else if (art > .5 && art < 1.5) {                                   // Leder: genarbt, an den Falten hell gerieben; bei .45 gesteppt
      float na = narben(fl * 210.0), fa = falten(vRuhe * .7), nah = 1.0 - smoothstep(NAHKORN * .3, NAHKORN * 1.1, length(fwidth(fl * 210.0))); farbe *= (.70 + .42 * fa) * mix(1.0, .68 + .55 * na, nah); 
      #ifdef ARME                                                        // Steigung je Bildpunkt gerechnet statt je Viererblock, sonst sieht das Leder dicht vor dem Auge nach Fell aus
      vec3 rx = dFdx(vRuhe), ry = dFdy(vRuhe); vec2 px_ = dFdx(fl), py_ = dFdy(fl); float hx = (falten((vRuhe + rx) * .7) - fa) * .0055, hy = (falten((vRuhe + ry) * .7) - fa) * .0055;
      if (nah > .0 && length(px_) + length(py_) < .02) { hx += (narben((fl + px_) * 210.0) - na) * .0009 * nah; hy += (narben((fl + py_) * 210.0) - na) * .0009 * nah; }
      vec3 dx_ = dFdx(vOrt), dy_ = dFdy(vOrt), r1_ = cross(dy_, N), r2_ = cross(N, dx_); float det_ = dot(dx_, r1_); N = normalize(abs(det_) * N - sign(det_) * (hx * r1_ + hy * r2_)); h = .1;
      #else
      N = beule(N, fa, .006); h = na * .18 * nah;
      #endif
      #ifdef KLEIDERNETZ
      { float ri_ = altesLeder(farbe, glanz, fl, k1_, k2_, vRuhe.y); h -= ri_ * .35; }
      #endif
     
      if (glanz > .43 && glanz < .47) { vec2 q = vec2(atan(vRuhe.x, vRuhe.z) * .17, vRuhe.y) * 21.0; q = vec2(q.x + q.y * .62, q.x - q.y * .62); vec2 s = abs(fract(q) - .5) * 2.0; float t = max(s.x, s.y), n = smoothstep(.86, .99, t); N = beule(N, 1.0 - pow(t, 3.0), .006); farbe *= 1.0 - .55 * n; glanz = .28; }
    } else if (art < .5 || (art > 2.5 && art < 3.5)) {
      #ifdef KLEIDERNETZ
      // Flicken: ein Stück anderer Stoff, mit groben Stichen aufgenäht
      vec4 z_ = vWurf; vec3 tf_ = abs(vUv2.x - 2.6) < .2 ? vec3(1.0) : faerbung(vWurf.z); vec2 fw_ = fl; float pf_ = length(fwidth(vRuhe)), naht_ = 0.0, kante_ = 0.0, innen_ = 0.0;
      if (vAlter.w - teil_ > .001) for (int i = 0; i < ${NF}; i++) { vec4 A_ = uFlickA[i], B_ = uFlickB[i]; if (A_.w <= 0.0 || floor(B_.w) != teil_) continue; vec3 d_ = vRuhe - A_.xyz; if (dot(d_, d_) > A_.w * A_.w * 2.6 || abs(dot(d_, B_.xyz)) > .05) continue;
        float w_ = (fract(B_.w) - .5) * 1.1; vec3 u_ = normalize(vec3(B_.z, 0.0, -B_.x)), v_ = cross(B_.xyz, u_); vec2 q_ = mat2(cos(w_), sin(w_), -sin(w_), cos(w_)) * vec2(dot(d_, u_), dot(d_, v_)); q_ += (k2_.rg - .5) * .006;
        vec2 r_ = A_.w - abs(q_) * vec2(1.0, mix(.75, 1.2, fract(B_.w * 7.0))); float s_ = min(r_.x, r_.y), px_ = max(pf_, 1e-5); float in_ = smoothstep(-px_, px_, s_); if (in_ <= 0.0) { kante_ = max(kante_, .55 * smoothstep(-.007, 0.0, s_)); continue; }
        innen_ = in_; kante_ = max(kante_, .5 * smoothstep(.003 + px_, .0, s_)); fw_ = q_; z_ = fract(vWurf * 3.7 + B_.w * vec4(3.1, 5.3, 7.7, 2.9)); tf_ = faerbung(z_.z); float lang_ = r_.x < r_.y ? q_.y : q_.x; naht_ = smoothstep(.0035 + px_, .0015, abs(s_ - .005)) * step(.45, fract(lang_ * 105.0)) * (1.0 - smoothstep(.002, .005, px_)); }
      float lu_ = luma(farbe); farbe = mix(farbe, lu_ * tf_, clamp(uEigen2.y * (.30 + .55 * z_.w) + innen_ * .55, 0.0, .9)) * mix(1.0, mix(.66, 1.42, z_.y * z_.y * .6 + z_.x * .4), max(uEigen2.y, innen_ * .9));
      { float hi_ = max(farbe.r, max(farbe.g, farbe.b)), lo_ = min(farbe.r, min(farbe.g, farbe.b)); farbe = mix(vec3(luma(farbe)) * vec3(1.06, 1.0, .90), farbe, mix(.86, .62, smoothstep(.45, .90, (hi_ - lo_) / max(hi_, 1e-3)) * 1.0)); }      // nichts leuchtet
      // Webart: grobes Leinen, Köper oder Wolle; das Bild wird mit der Entfernung von selbst zu glattem Mittelgrau
      float web_ = art < .5 ? (z_.x < .46 ? 0.0 : z_.x < .82 ? 1.0 : 2.0) : (z_.x < .62 ? 2.0 : z_.x < .82 ? 1.0 : 0.0), gr_ = web_ < .5 ? mix(5.0, 9.0, z_.w) : web_ < 1.5 ? mix(5.5, 8.5, z_.w) : 6.0;
      float gn_ = 1.0 - smoothstep(.16, .48, length(fwidth(fl)) * gr_ * (web_ > 1.5 ? 40.0 : 56.0)), ge = .5; if (gn_ > 0.0) { vec3 gw_ = texture2D(tGewebe, fw_ * gr_).rgb; ge = mix(.5, web_ < .5 ? gw_.r : web_ < 1.5 ? gw_.g : gw_.b, gn_); }
      float fa = wurf(vRuhe * (web_ > 1.5 ? .75 : 1.0), k1_.r);
      farbe *= (.66 + .46 * smoothstep(.15, .75, fa)) * (web_ > 1.5 ? .55 + .90 * ge : .38 + 1.24 * ge);
      // von der Sonne ausgeblichen, an Knien, Ellbogen, Schultern und Hosenboden dünn gescheuert
      float so_ = clamp(smoothstep(.15, .9, vRuheN.y) * (1.0 - .8 * smoothstep(uHals, uHals * 1.04, vRuhe.y)) * uEigen2.z * (.25 + 1.1 * k1_.r), 0.0, 1.0); farbe = mix(farbe, vec3(luma(farbe)) * vec3(1.45, 1.36, 1.18) + .002, .18 * so_);
      float ab_ = smoothstep(.34, .80, vAlter.x * uEigen.w * 1.15 + (k2_.g - .5) * 1.1 * smoothstep(.05, .3, vAlter.x) + (ge - .5) * .35 + .22 * innen_ * vAlter.x) * (1.0 - .5 * innen_); farbe = mix(farbe, vec3(luma(farbe)) * vec3(1.70, 1.56, 1.32) + .005, .74 * ab_);
      farbe *= mix(vec3(1.0), vec3(.66, .58, .44) * (.75 + .5 * k1_.r), max(uEigen.z, .34) * smoothstep(.08, .50, luma(farbe))); farbe *= 1.0 - .34 * uEigen.z * smoothstep(.62, .30, fa * .6 + k1_.r * .4);                       // Weißes ist hier nie lange weiß
      // speckig von Händen, Schweiß und Fett
      float sp_ = clamp(vAlter.y * uEigen2.x * (.35 + 1.2 * k1_.r), 0.0, 1.0); farbe *= mix(vec3(1.0), vec3(.46, .42, .38), sp_); glanz = mix(glanz, .40, sp_ * .8);
      // Flecken mit dunklem Rand
      float fk_ = k1_.r - .60 + .10 * (1.0 - uEigen.z); farbe *= 1.0 - uEigen.z * (.24 * smoothstep(0.0, .03, fk_) + .16 * smoothstep(.03, .0, abs(fk_ - .012)));
      // Straßendreck: vom Boden herauf, bei jedem verschieden hoch, oben in Spritzer aufgelöst
      float hoch_ = uEigen.y * (.45 + 1.4 * k1_.r), dr_ = smoothstep(hoch_, hoch_ * .30, vRuhe.y) * (.60 + .55 * k2_.r), spr_ = smoothstep(.58, .82, k2_.r) * smoothstep(uEigen.y * 2.2, uEigen.y * .7, vRuhe.y) * .55; dr_ = clamp(max(dr_, spr_) * uEigen.z * 1.45, 0.0, .92);
      farbe = mix(farbe, schlamm(farbe) * (.50 + .70 * k2_.r + .30 * ge), dr_);
      farbe *= 1.0 - .45 * uEigen.w * smoothstep(.022, .0, vAlter.z * .255 + (k2_.g - .5) * .03);                                          // ausgetretener Saum
      farbe = farbe * 1.17 + .0025; farbe *= 1.0 - kante_; farbe = mix(farbe, vec3(.30, .26, .19) * (.4 + 1.2 * k2_.g), naht_ * .8);
      N = beule(N, fa, web_ > 1.5 ? .015 : .011); h = h * .30 + ge * (web_ > 1.5 ? .30 : .24) + (innen_ - kante_) * .10 + naht_ * .10; h *= 1.0 - .4 * dr_;
      #else
      // gefärbt mit dem, was es in der Unterstadt gibt: nichts leuchtet, und zum Saum hin wird es schmutzig
      farbe = mix(vec3(luma(farbe)) * vec3(1.06, 1.0, .90), farbe, .60); farbe = mix(farbe, vec3(.060, .046, .033), .55 * smoothstep(.55, .04, vRuhe.y + .14 * rausch(vRuhe.xz * 14.0)));
      float fa = falten(vRuhe), dicht = art < .5 ? 620.0 : 400.0; 
      #ifdef ARME
      dicht *= 1.6;                                                       // vor dem eigenen Auge sieht man jeden Faden
      #endif
      vec2 g = fl * dicht;
      float nah = 1.0 - smoothstep(NAHKORN * .25, NAHKORN * .8, length(fwidth(g))); float ge = nah > .0 ? mix(.6, gewebe(g), nah) : .6;
      farbe *= (.62 + .50 * smoothstep(.15, .75, fa)) * (.70 + .5 * ge);
      #ifdef ARME
      vec3 dx_ = dFdx(vOrt), dy_ = dFdy(vOrt), r1_ = cross(dy_, N), r2_ = cross(N, dx_); float det_ = dot(dx_, r1_); N = normalize(abs(det_) * N - sign(det_) * .008 * ((falten(vRuhe + dFdx(vRuhe)) - fa) * r1_ + (falten(vRuhe + dFdy(vRuhe)) - fa) * r2_));
      #else
      N = beule(N, fa, .012);
      #endif
      h = h * .45 + ge * .16;
      #endif
    }
    #endif
    M = beule(N, h, metall > .0 ? .0018 : art < .5 ? .008 : art < 1.5 ? .010 : art < 2.5 ? .001 : .007);
    rauh = clamp(mix(.95, .30, min(glanz, 1.0)) + (h - .5) * .3, .06, 1.0); if (glanz > .9) { M = N; if (glanz > .97) { rauh = .05; farbe = vTon; } } if (art > 2.5 && art < 3.5) rauh = 1.0;
  #endif
  // Himmel
  float him = mix(.32, 1.0, .5 + .5 * M.y);
  #ifdef ARME
  vec3 hi_ = mix(vec3(luma(uOrtH)), uOrtH, .40);                          // so nah vor dem Auge färbt der Abendhimmel sonst alles blau (wie bei den Waffen)
  #else
  vec3 hi_ = uOrtH;
  #endif
  vec3 E = hi_ * uHelligkeit.x * him * 1.35 + vLampe * uHelligkeit.y * .22;
  // Lampen, Haut lässt das Licht weicher um die Kante
  float kr = length(vRicht); vec3 L = vRicht / max(kr, 1e-4);
  float nl = dot(M, L), nn = dot(N, L); float rel = (max(nl, 0.0) * .8 + .2) / (max(nn, 0.0) * .8 + .2);
  vec3 lam = vLampe * uHelligkeit.y; float zu = luma(lam); float knie = mix(.8, .26, weich), weit = mix(1.3, .27, weich); if (zu > knie) lam *= (knie + weit * (1.0 - exp(-(zu - knie) / weit))) / zu;      // dicht an der Laterne überstrahlt kein Gesicht mehr
  vec3 aus = farbe * (E + lam * mix(1.0, clamp(rel, 0.0, mix(2.2, 1.6, weich)), clamp(kr * 1.2, 0.0, 1.0)));
  if (weich > .5) { float s = exp(-pow((nl + .08) / .28, 2.0)); aus += farbe * vec3(.55, .13, .06) * lam * s * .45 * kr; }
  #if defined(KLEIDER) && defined(HAUT)                                    // weiche Schulter: helle Haut brennt nicht aus, dunkle wird nicht orange
  { float l = luma(aus), k = HAUT_KNIE, w = HAUT_WEIT; if (l > k) aus *= (k + w * (1.0 - exp(-(l - k) / w))) / l; l = luma(aus); float sa = mix(HAUT_BUNT, HAUT_DUNKEL, smoothstep(.20, .05, luma(farbe))); aus = mix(vec3(l) * vec3(1.16, .98, .80), aus, sa); }
  #endif
  float nv = max(dot(M, V), .02), F = .04 + (max(1.0 - rauh, .04) - .04) * pow(1.0 - nv, 5.0);            // raue Stoffe bekommen am Rand keinen hellen Saum, der flimmert
  float trifft = smoothstep(0.0, .3, nn) * smoothstep(.0, .25, dot(N, V));
  vec3 R = reflect(-V, M), H = normalize(L + V); float al = max(rauh * rauh, .004);
  float offen = clamp(luma(uOrtH) * 9.0, 0.0, 1.0);
  #ifdef HAAR
    vec3 T = normalize(cross(N, vec3(N.z, 0.0, -N.x) + 1e-4)); float th = dot(T, H); aus += lam * pow(max(1.0 - th * th, 0.0), 24.0) * (.03 + farbe * .5) * kr * t.r;
  #else
    if (glanz > .9) F = max(F, .10); if (glanz > .97) F = max(F, .16) ;
    if (metall > 0.0) {                                                   // Metall spiegelt in seiner eigenen Farbe und streut kaum
      vec3 F0 = clamp(farbe * 3.2, 0.0, .85); float um = .5 + .5 * dot(R, L); aus = mix(aus, aus * .35 + F0 * (lam * (.10 + .55 * pow(um, 4.0)) + uOrtH * uHelligkeit.x * (.5 + .9 * smoothstep(-.2, .9, R.y))), metall); F = mix(F, luma(F0) * .55, metall);
    }
    aus += himmel(normalize(vec3(R.x, max(R.y, 0.02), R.z))) * F * (1.0 - rauh) * offen * smoothstep(-.3, .6, R.y) * uHelligkeit.x * (weich > .5 ? .35 : glanz < .5 ? .3 : .8);
    aus += lam * min(ggx(max(dot(M, H), 0.0), al), 40.0) * F * kr * trifft * (weich > .5 ? GLANZ_HAUT : 1.0);
    if (glanz > .85) {                                                    // Lichtpunkt im Auge: Himmel oben, Laterne von der Lampenseite
      vec3 re = normalize(cross(vec3(0.0, 1.0, 0.0), V)); float gr = glanz > .97 ? 1.0 : .55;
      vec3 a1 = normalize(V + vec3(0.0, .62, 0.0) - re * .42), a2 = normalize(V + L * .75 + vec3(0.0, .2, 0.0));
      aus += (himmel(vec3(0.0, 1.0, 0.0)) * uHelligkeit.x * 1.1 + lam * .8) * smoothstep(1.0 - .022 * gr, 1.0 - .014 * gr, dot(M, a1)) * offen;
      aus += lam * 3.0 * smoothstep(1.0 - .007 * gr, 1.0 - .004 * gr, dot(M, a2));
      if (glanz > .97) aus += himmel(vec3(0.0, .6, .8)) * .22 * offen * smoothstep(.15, .9, M.y) + lam * .05 * smoothstep(0.0, -.8, M.y);
    }
  #endif
  #ifdef ARME
  // Streiflicht: Himmel von oben und die Lampe von ihrer Seite fassen den Rand, damit sich die Hand vom Boden abhebt
  float rand_ = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0); aus += (farbe * .8 + .035) * rand_ * (lam * (.25 + .75 * smoothstep(-.3, .7, nn)) * .65 + luma(uOrtH) * uHelligkeit.x * 1.5 * smoothstep(-.4, .8, N.y)) * smoothstep(.0, .25, luma(vTon));
  #endif
  #ifdef KLEID
  if (art > 4.5) aus = vTon * vec3(1.0, .82, .6) * (.95 + .14 * sin(uZeit * 9.0) * sin(uZeit * 5.3));                    // Licht in der Laterne
  #endif
  aus = dunst(aus, cameraPosition, vOrt);
  #ifdef HAAR
  gl_FragColor = vec4(aus, deck);
  #else
  gl_FragColor = vec4(aus, 1.0);
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;class Gelenkwerk{constructor(o,gerippe){Object.assign(this,{o,gerippe,k:[],eltern:[],ruhe:new THREE.Matrix4,lokal:1,karte:0,wurzel:1,ort:new Float64Array(16).fill(NaN),welt:new THREE.Matrix4});const nr=new Map([[o,-1]]);o.traverse(b=>{if(b===o||b.isMesh)return;nr.set(b,this.k.length);this.eltern.push(nr.get(b.parent));this.k.push(b)});const n=this.k.length;this.w=new Float64Array(n*10).fill(NaN);this.stand=new Uint32Array(n);this.eltstand=new Uint32Array(n);this.k.forEach((b,i)=>{const kette=[];for(let j=i;j>=0;j=this.eltern[j])kette.unshift(j);b.updateWorldMatrix=(eltern,kinder)=>{this.fuss();for(const j of kette)this.pruefe(j);if(kinder)this.alles()};b.updateMatrixWorld=()=>{}});const eins=new THREE.Matrix4;this.rest=[];o.updateMatrix();for(const m of o.children)if(m.isSkinnedMesh){m.updateMatrix();if(!m.matrix.equals(eins)||m.children.length){this.rest.push(m);continue}m.matrixAutoUpdate=false;m.matrixWorld=o.matrixWorld;m.bindMatrixInverse=this.ruhe;m.updateMatrixWorld=()=>{};m.updateWorldMatrix=()=>{this.fuss()};m.geteilt=true}const schicken=gerippe?.update;if(schicken)gerippe.update=()=>{if(!this.neu()&&this.karte===this.lokal&&!(this.rest.length&&this.fest!==this.wurzel))return;this.alles();this.ruhe.copy(o.matrixWorld).invert();schicken.call(gerippe);this.karte=this.lokal;this.fest=this.wurzel}}fuss(){const{o,ort,welt}=this,e=o.parent;if(e){if(!e.isScene)e.updateWorldMatrix(true,false);o.updateMatrix();welt.multiplyMatrices(e.matrixWorld,o.matrix)}else{o.updateMatrix();welt.copy(o.matrix)}o.matrixWorldNeedsUpdate=false;const a=welt.elements;for(let i=0;i<16;i++)if(a[i]!==ort[i]){ort.set(a);this.wurzel++;break}o.matrixWorld.copy(welt)}neu(){const{k,w}=this;for(let i=0,o=0;i<k.length;i++,o+=10){const b=k[i],q=b.quaternion,p=b.position,s=b.scale;if(q._x!==w[o]||q._y!==w[o+1]||q._z!==w[o+2]||q._w!==w[o+3]||p.x!==w[o+4]||p.y!==w[o+5]||p.z!==w[o+6]||s.x!==w[o+7]||s.y!==w[o+8]||s.z!==w[o+9])return true}return false}pruefe(i){const b=this.k[i],w=this.w,o=i*10,q=b.quaternion,p=b.position,s=b.scale,e=this.eltern[i],es=e<0?this.wurzel:this.stand[e];let neu=false;if(q._x!==w[o]||q._y!==w[o+1]||q._z!==w[o+2]||q._w!==w[o+3]||p.x!==w[o+4]||p.y!==w[o+5]||p.z!==w[o+6]||s.x!==w[o+7]||s.y!==w[o+8]||s.z!==w[o+9]){w[o]=q._x;w[o+1]=q._y;w[o+2]=q._z;w[o+3]=q._w;w[o+4]=p.x;w[o+5]=p.y;w[o+6]=p.z;w[o+7]=s.x;w[o+8]=s.y;w[o+9]=s.z;b.updateMatrix();b.matrixWorldNeedsUpdate=false;this.lokal++;neu=true}if(neu||this.eltstand[i]!==es){b.matrixWorld.multiplyMatrices(b.parent.matrixWorld,b.matrix);this.eltstand[i]=es;this.stand[i]++}}alles(){this.fuss();for(let i=0;i<this.k.length;i++)this.pruefe(i)}bild(zwang){this.fuss();if(zwang)this.alles();for(const m of this.o.children)if(!m.geteilt&&!m.isBone)m.updateMatrixWorld(true)}}const beste=Array.from({length:NL+1},()=>({l:null,k:0,c:0}));export const lampenWahl=(p,ziel,liste=gemeinsam.alleLampen)=>{let n=0;for(const l of liste){const x=l.x-p.x,z=l.z-p.z;if(Math.abs(x)>=22||Math.abs(z)>=22)continue;const y=l.y-p.y,q=x*x+y*y+z*z+.25,k=l.w/q;if(n>NL&&k<=beste[NL].k)continue;let i=n>NL?NL:n++;const e=beste[i];while(i>0&&beste[i-1].k<k){beste[i]=beste[i-1];i--}beste[i]=e;e.l=l;e.k=k;e.c=Math.max(y/Math.sqrt(q)*.8+.2,0)}const rest=n>NL?beste[NL].k:0;let s=0;for(let i=0;i<NL;i++){if(i>=n){ziel[i].set(p.x,p.y+9,p.z,0);continue}const e=beste[i],g=Math.max(1-rest/Math.max(e.k,1e-9),0);ziel[i].set(e.l.x,e.l.y,e.l.z,e.l.w*g);s+=e.k*g*e.c}return Math.max(s,1e-4)};const NAMEN={POSITION:"position",NORMAL:"normal",TEXCOORD_0:"uv",COLOR_0:"color",JOINTS_0:"skinIndex",WEIGHTS_0:"skinWeight"};const HANG=13;export class Figuren{constructor(szene,holen,bilder){Object.assign(this,{szene,holen,bilder,vorlage:{},alle:[],jeder:[],kleider:mit("kleider"),hang:mit("hang")});if(this.kleider)for(const n of["kleid_gewebe","kleid_fleck"])bilder(n,false).anisotropy=2;this.lader=new GLTFLoader}async lichtkarte(){const k=gemeinsam.karte;const lies=async n=>{const b=await createImageBitmap(new Blob([await this.holen(`./modelle/${n}.webp`)]));const c=new OffscreenCanvas(b.width,b.height),x=c.getContext("2d",{willReadFrequently:true});x.drawImage(b,0,0);return{d:x.getImageData(0,0,b.width,b.height).data,w:b.width,h:b.height}};const[H,L]=await Promise.all([lies("boden_himmel"),lies("boden_lampe")]);const[x0,x1,y0,y1]=k.feld;const NX=Math.ceil((x1-x0)*2),NY=Math.ceil((y1-y0)*2),umher=(B,s)=>{const roh=new Float32Array(NX*NY*3),a=new Float32Array(NX*NY*3);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=4*(Math.min(B.h-1,Math.floor((1-(j+.5)/NY)*B.h))*B.w+Math.min(B.w-1,Math.floor((i+.5)/NX*B.w)));for(let c=0;c<3;c++)roh[(j*NX+i)*3+c]=(B.d[o+c]/255)**2*s}for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){let best=-1,w=0;for(let l=Math.max(0,j-3);l<=Math.min(NY-1,j+3);l++)for(let k2=Math.max(0,i-3);k2<=Math.min(NX-1,i+3);k2++){const o=(l*NX+k2)*3,h=roh[o]+roh[o+1]+roh[o+2];if(h>w&&(k2-i)**2+(l-j)**2<11){w=h;best=o}}if(best>=0)for(let c=0;c<3;c++)a[(j*NX+i)*3+c]=roh[best+c]}return a},UH=umher(H,k.himmel),UL=umher(L,k.lampe);const grund=(U,w,x,z)=>{const u=Math.max(0,Math.min(NX-1.001,(x-x0)*2-.5)),v=Math.max(0,Math.min(NY-1.001,(-z-y0)*2-.5)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,o=(j*NX+i)*3,p=o+NX*3;for(const[c,n]of["x","y","z"].entries())w[n]=Math.max(w[n],.35*((U[o+c]*(1-a)+U[o+3+c]*a)*(1-b)+(U[p+c]*(1-a)+U[p+3+c]*a)*b))};this.aufhellen=f=>{grund(UH,f.licht.H.value,f.ort.x,f.ort.z);grund(UL,f.licht.L.value,f.ort.x,f.ort.z)};this.licht=(x,z)=>{const u=(x-x0)/(x1-x0),v=(-z-y0)/(y1-y0);const m=(B,s)=>{const a=[0,0,0];let n=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const px=Math.min(B.w-1,Math.max(0,Math.round(u*B.w+i*2))),py=Math.min(B.h-1,Math.max(0,Math.round((1-v)*B.h+j*2))),o=4*(py*B.w+px);for(let c=0;c<3;c++)a[c]+=(B.d[o+c]/255)**2;n++}return a.map(q=>q/n*s)};return[m(H,k.himmel),m(L,k.lampe)]}}async sachen(){this.tragen=await Tragen.lesen(await this.holen("./modelle/tragen.glb"));this.tragen.boden=(x,z,y)=>this.boden?.(x,z,y);for(const n in this.vorlage)this.tragen.vorlage(n,this.vorlage)}async laden(name,eilig=false){const T=this.teile(name),spar=!!paket?.dateien[`modelle/fig_${name}.glb#grund`],u=`./modelle/fig_${name}.glb`;eilig&&=spar||!!T;const[roh,...stufen]=await Promise.all(spar?[this.holen(u,"grund"),...eilig?[]:["s2","s1","s0"].slice(0,3-FEINST).filter(t=>paket.dateien[u.slice(2)+"#"+t]).map(t=>this.holen(u,t))]:[eilig?this.holen(u,"fern"):this.ganz(name)]),g=dateiLeeren(await this.lader.parseAsync(roh,""));this.vorlage[name]={fein:!eilig,da:eilig?2:0,gltf:eilig||spar?g:null,szene:g.scene,clips:Object.fromEntries(g.animations.map(a=>[a.name,a])),info:g.scene.userData};if(spar)this.stufen(name,stufen,true);else{if(this.kleider)zuschneiden(this.vorlage[name]);this.sparen(name)}{const v=this.vorlage[name];if(v.clips.rennen&&v.info.tempo)v.info.tempo.rennen=renntempo(v.clips.rennen,v.info.hoehe)}this.tragen?.vorlage(name,this.vorlage);if(!eilig)await this.bilderDa(name)}stufen(name,teile,neu=false){const v=this.vorlage[name],fertig=()=>{if(this.kleider)zuschneiden(v,v.da);this.sparen(name,v.da)};if(neu){anlegen(v);fertig()}for(const t of teile){her(v,t);fertig()}}sparen(name,stufe=null){if(!SPAREN)return;const v=this.vorlage[name];vermessen(v);if(wesen(rolle(name),HAUPT.has(name),"")){const b=v.leib?.becken;v.leib=null;if(leib(v)&&b)v.leib.becken=b}netzeLeeren(v.szene,m=>!(/^(wache|dornburg)/.test(name)&&m.name.startsWith("last")),m=>stufe===null||stufe===Math.min(v.grob??2,+m.name.split("_")[1]))}async ganz(name){const T=this.teile(name);return T?this.gelegt(name,T):this.holen(`./modelle/fig_${name}.glb`)}teile(name){const da=t=>!!paket?.dateien[`modelle/fig_${name}.glb#${t}`];return da("fern")?["fern","mittel","fein"]:null}async gelegt(name,T){const[a,...rest]=(await Promise.all(T.map(t=>this.holen(`./modelle/fig_${name}.glb`,t)))).map(b=>new Uint8Array(b));for(const b of rest)for(let i=0;i<a.length;i++)a[i]|=b[i];return a.buffer}async bilderDa(name){const n=new Set;this.vorlage[name].szene.traverse(m=>{const a=m.isMesh&&m.name.split("_")[0];if(a==="haut"||a==="bild")n.add(a);if(a==="haarbild")n.add("brauen")});await Promise.all([...n].map(a=>this.bilder(bildname(name,a),a!=="brauen").bereit)).catch(e=>console.warn("Bilder fehlen:",name,e.message))}async verfeinern({neben=4,ort=()=>this.alle[0].ort,bis=null}={}){const weit=n=>{const o=ort();let w=1e6;for(const f of this.alle)if(f.bau===n)w=Math.min(w,Math.hypot(f.ort.x-o.x,f.ort.z-o.z));return w};const naechste=()=>{let gut=null,w=Infinity;for(const n in this.vorlage){const v=this.vorlage[n];if(!v.da||v.holt||bis!==null&&v.da<2)continue;const d=weit(n)+(v.da===1?14:0);if(d<w&&(bis===null||d<(v.da===3?FINGER?15:25:bis))){w=d;gut=n}}return gut};const los=async()=>{for(let n;n=naechste();){const v=this.vorlage[n];v.holt=true;try{await this.feiner(n);v.holt=false}catch(e){console.warn("Nahstufe fehlt:",n,e.message)}}};await Promise.all(Array.from({length:neben},los))}async verfeinernNah(kamera,weit=8,zuerst=()=>false){for(const offen=new Map;;){const alle=new Set(this.alle),nah=new Set;let wer=null,d=Infinity;for(const f of this.jeder){const v=f.vorlage,e=f.o.position.distanceTo(kamera.position);if(!v.nah||!f.o.visible)continue;if(e<weit*2)nah.add(v);const redet=f===this.redner;if(v.da<=(redet?0:FEINST)||(offen.get(f.bau)??0)>3)continue;const w=redet?0:e;if((redet||e<weit*(v.da-FEINST))&&w<d){d=w;wer=f.bau}}if(wer&&d>6&&zuerst())wer=null;const nachziehen=()=>{for(const f of this.jeder)if(f.vorlage.nah&&(alle.has(f)?f.stufe<f.vorlage.da:f.stufe!==f.vorlage.da)){for(const m of f.stufen[f.stufe])m.visible=false;f.stufe=f.vorlage.da;for(const m of f.stufen[f.stufe])m.visible=!(f.ohneLast&&m.name.startsWith("last"))}};for(const v of Object.values(this.vorlage))if(!v.da&&v.nah&&!nah.has(v))weg(v);nachziehen();if(wer)try{await this.feiner(wer);for(const f of this.alle)alle.add(f);nachziehen()}catch(e){offen.set(wer,(offen.get(wer)??0)+1);console.warn("Nahstufe fehlt:",wer,e.message)}await new Promise(r=>setTimeout(r,wer?120:600))}}async feiner(name){if(this.vorlage[name].nah){const v2=this.vorlage[name],st2=v2.da-1;this.stufen(name,[await this.holen(`./modelle/fig_${name}.glb`,"s"+st2)]);this.tragen?.vorlage(name,this.vorlage);return}const v=this.vorlage[name],st=v.da-1,{parser,scene}=v.gltf,j=parser.json,d=await this.holen(`./modelle/fig_${name}.glb`,st?"mittel":"fein"),ab=28+new DataView(d).getUint32(12,true);const legen=(nr,a)=>{const z=j.accessors[nr],s=j.bufferViews[z.bufferView],ziel=a.data?.array??a.array,q=new Uint8Array(d,ab+(s.byteOffset??0)+(a.data?0:z.byteOffset??0),ziel.byteLength),alt=new Uint8Array(ziel.buffer,ziel.byteOffset,ziel.byteLength),k=(a.data?a.data.stride:a.itemSize)*ziel.BYTES_PER_ELEMENT;for(let i=0;i<q.length;i+=k){let da=false;for(let e=i;e<i+k&&!da;e++)da=q[e]>0;if(da)for(let e=i;e<i+k;e++)alt[e]=q[e]}(a.data??a).needsUpdate=true};scene.traverse(m=>{if(!m.isMesh||!m.name.endsWith(`_${st}`))return;const o=parser.associations.get(m),p=j.meshes[o.meshes].primitives[o.primitives??0];legen(p.indices,m.geometry.index);for(const[k,nr]of Object.entries(p.attributes))legen(nr,m.geometry.attributes[NAMEN[k]??k.toLowerCase()]);m.normalizeSkinWeights?.()});v.da=st;if(!st){v.fein=true;v.gltf=null}vermessen(v);if(this.kleider)zuschneiden(v);this.tragen?.vorlage(name,this.vorlage)}stoff(mat,name,licht){const b=this.bilder,u={...gemeinsam,uOrtH:licht.H,uOrtL:licht.L,uOrtS:licht.S,uFigL:licht.P,uTausch:licht.T,uDunst:licht.D,uHals:{value:this.vorlage[name].info.hoehe*.86},tStoff:{value:b("stoff_f",true)},tGrob:{value:b("grob_f",true)},tHolz:{value:b("balken_f",true)}};delete u.karte;const d={DUNSTDICHTE:"uDunst"};let o={side:licht.A?THREE.FrontSide:THREE.DoubleSide};if(licht.A){d.ARME=1;u.uArm=licht.A}Object.assign(u,licht.G);if(mat==="bild")u.tHautLid={value:b(bildname(name,"haut"),true)};if(mat==="haut"){d.HAUT=1;u.tBild={value:b(bildname(name,"haut"),true)};if(licht.A){d.RELIEF=1;u.tRelief={value:b(`fig_${name}_relief`,false)}}}if(mat==="bild"){d.BILD=1;u.tBild={value:b(bildname(name,"bild"),true)}}if(mat==="kleid"||mat==="last"||mat==="ding")d.KLEID=1;if(mat==="ding")d.DING=1;if(mat==="haar"){d.HAAR=1;u.tBild={value:b("fig_haar",false)};o={side:THREE.DoubleSide,alphaToCoverage:true}}if(mat==="haarbild"){d.HAAR=1;d.HAARBILD=1;u.tBild={value:b(bildname(name,"brauen"),false)};o={side:THREE.DoubleSide,alphaToCoverage:true}}if(this.kleider&&licht.K&&(mat==="kleid"||mat==="bild"||mat==="haut"&&!name.startsWith("gobbo")&&name!=="hark")){d.KLEIDER=1;if(mat==="kleid")d.KLEIDERNETZ=1;for(const k in licht.K)if(k[0]==="u")u[k]=licht.K[k];u.tGewebe={value:b("kleid_gewebe",false)};u.tFleck={value:b("kleid_fleck",false)}}return new THREE.ShaderMaterial({name:mat,vertexShader:VERT,fragmentShader:FRAG,uniforms:u,defines:d,...o})}setzen(name,{x,quer,blick=0,clip="stehen",weg:weg2=null,hebe=0,drin=null,y=void 0,last=true,start=0,tempo=1,tausch=0,gross=1,redet=false,arme=null}){const v=this.vorlage[name],o=SkeletonUtils.clone(v.szene);const eigen=!arme&&mit("wesen")?wesen(rolle(name),HAUPT.has(name),`${name}|${(+x).toFixed(1)}|${(+quer).toFixed(1)}|${tausch}|${gross}`):null,breit=eigen?.breit??1;o.scale.set(gross*breit,gross,gross*breit);const licht={G:jeFigur(v,eigen),D:{value:drin?.001:.0072},T:{value:tausch},H:{value:new THREE.Vector3},L:{value:new THREE.Vector3},S:{value:1},P:{value:Array.from({length:NL},()=>new THREE.Vector4)},...arme?{A:arme}:{}};if(this.kleider&&!arme&&v.gelenke)licht.K=person(v,name,`${name}|${(+x).toFixed(1)}|${(+quer).toFixed(1)}|${tausch}|${gross}`);let gerippe=null;o.traverse(m=>{if(m.isSkinnedMesh)m.skeleton=gerippe??=m.skeleton});for(const k of o.children)if(k.isBone)k.visible=false;const stufen=[[],[],[],[]],stoffe={};o.traverse(m=>{if(m.isMesh){const[mat,st]=m.name.split("_");if(mat==="last"&&!last){m.visible=false;return}stufen[st].push(m);m.visible=st===String(v.da);m.material=stoffe[mat]??=this.stoff(mat,name,licht);if(licht.K)m.renderOrder=REIHE[mat]??0;m.frustumCulled=true;m.geometry.boundingSphere??=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.6);m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.8,0),1.5)}});const mixer=new THREE.AnimationMixer(o);const a=mixer.clipAction(v.clips[clip]);a.time=start*v.clips[clip].duration;a.timeScale=tempo;a.play();let schritte=null;if(clip==="gehen"&&v.clips.gehen.duration<1.1&&v.info.tempo.gehen){const[t,k]=Schrittweite.fuer(v.info.tempo.gehen*tempo,renntempo(v.clips.gehen,v.info.hoehe)),W=new Schrittweite(o,v.clips.gehen);a.timeScale=t;schritte=()=>W.setze(k)}const s=new THREE.Mesh(Figuren.fleck??=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),Figuren.fleckStoff??=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:"varying vec2 u; void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 u; void main(){float r=length(u);gl_FragColor=vec4(0.,0.,0.,.62*pow(max(1.-r,0.),1.4));}"}));const h=v.info.hoehe*gross;s.scale.set(.5*h*breit,1,.5*h*breit);const steh=v.clips.stehen&&/gehen|singen|tanzen/.test(clip)?mixer.clipAction(v.clips.stehen):null;if(steh){steh.play();steh.setEffectiveWeight(0)}const f={schritte,wesen:eigen,gesicht:licht.G,vorlage:v,stufen,stufe:v.da,geh:a,steh,lauf:1,name:rolle(name),bau:name,o,mixer,licht,s,weg:weg2,i:0,hebe,v:(v.info.tempo[clip]||0)*tempo*gross,hoch:h,redet,aus:0,zur:0,warte:0,blick:null,drin,y,y0:y,starr:y!==void 0&&!weg2,w0:blick*Math.PI/180,ort:new THREE.Vector3(x,0,-quer),w:blick*Math.PI/180,n:new THREE.Vector3(0,1,0)};const werk=f.werk=new Gelenkwerk(o,gerippe);o.updateMatrixWorld=zwang=>{if(zwang||o.visible&&!f.fern&&!f.verdeckt&&!f.hinterm)werk.bild(zwang)};f.stoffNeu=mat=>this.stoff(mat,name,licht);if(this.tragen&&last)this.tragen.gib(f);this.szene.add(o,s);for(const l of stufen)for(const m of l)m.onBeforeRender=()=>{f.gesehen=true};f.nr=this.alle.length;if(drin?.netz&&!drin.netz.visible)o.visible=s.visible=false;this.alle.push(f);if(FINGER)this.jeder.push(f);this.stellen(f,0);return f}stellen(f,dt){if(f.weg){const z=f.weg[f.i],y=f.weg[Math.max(f.i-1,0)],lx=z[0]-y[0],lz=y[1]-z[1],ll=Math.hypot(lx,lz)||1;f.rx=lx/ll;f.rz=lz/ll;const dx=z[0]-f.rz*f.aus-f.ort.x,dz=-z[1]+f.rx*f.aus-f.ort.z;if(Math.hypot(dx,dz)<.25||dx*f.rx+dz*f.rz<0){if(f.i===f.weg.length-1&&f.tag){f.angekommen=true;f.i--}else if(f.i===f.weg.length-1){f.ort.x=f.weg[0][0];f.ort.z=-f.weg[0][1];f.i=0;f.y=f.y0;f.aus=0}f.i++}const w=Math.atan2(dx,dz);let u=((w-f.w+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(!dt)f.w=w;else f.w+=u*(1-Math.exp(-dt*3));let nx=f.ort.x+Math.sin(f.w)*f.v*dt,nz=f.ort.z+Math.cos(f.w)*f.v*dt;if(dt&&!f.drin&&!f.schwelle&&this.platz&&!this.platz(nx,nz)){const s=Math.max(0,Math.min(ll,(f.ort.x-y[0])*f.rx+(f.ort.z+y[1])*f.rz)+f.v*dt),mx=y[0]+f.rx*s-f.ort.x,mz=-y[1]+f.rz*s-f.ort.z,ml=Math.hypot(mx,mz)||1,k=Math.min(1,f.v*dt*1.4/ml);nx=f.ort.x+mx*k;nz=f.ort.z+mz*k;f.aus*=Math.exp(-dt*4);f.ziel=0}f.ort.x=nx;f.ort.z=nz}const st=f.standRest=(f.standRest??0)+dt,ganz=dt===0||f.frisch||f.sieht_===void 0,takt=f.standTakt=(f.standTakt??f.nr??0)+1,hoehe=ganz||(f.sieht_?f.weit<18||takt%2===0:takt%5===0),hell=ganz||(f.sieht_?f.weit<6||takt%3===0:takt%20===0);if(f.schwelle)f.y=f.schwelle(f);else if(hoehe&&(dt===0||f.weg)){f.standRest=0;let b=f.starr?null:this.boden(f.ort.x,f.ort.z,f.y??null);if(!f.starr&&f.y!==void 0&&(!b||Math.abs(b.y-f.y)>.28)){if(!f.drin&&this.platz?.(f.ort.x,f.ort.z))b=this.boden(f.ort.x,f.ort.z)??b;else if(!b||b.y>f.y){b=this.boden(f.ort.x,f.ort.z,f.y-1.32);if(b&&f.y-b.y>.5)b=null}}if(b){f.y=f.y===void 0?b.y:f.y+(b.y-f.y)*(dt?Math.min(1,st*14):1);f.n.copy(b.n)}}if(hell&&(dt===0||f.weg)){const[H,L]=(f.drin??this).licht(f.ort.x,f.ort.z);f.licht.H.value.fromArray(H);f.licht.L.value.fromArray(L);if(!f.drin)this.aufhellen?.(f);f.licht.S.value=lampenWahl({x:f.ort.x,y:f.y??0,z:f.ort.z},f.licht.P.value,f.drin?.lampen)}f.o.position.set(f.ort.x,(f.y??0)+f.hebe,f.ort.z);f.o.rotation.y=f.w;f.s.position.set(f.ort.x,(f.y??0)+.02,f.ort.z);f.s.quaternion.setFromUnitVectors(OBEN,f.n)}ausweichen(dt,ort){const A=this.alle,B=ort?[...A,...[ort,...this.zwischen??[]].map((ort2,i)=>({ort:ort2,weg:null,hoch:1.75,spieler:true,drin:this.spielerIn??null,vx:i?0:(ort2.x-(this.altX??ort2.x))/dt,vz:i?0:(ort2.z-(this.altZ??ort2.z))/dt}))]:A;if(ort){this.altX=ort.x;this.altZ=ort.z}for(const f of A){f.warte-=dt;f.eile=(f.eile??0)-dt;if(f.eile>0)f.geduld=2.5;else if((f.geduld??=2.5)<=0)f.eile=4;else f.geduld=Math.min(f.geduld+dt*.3,2.5);if(f.weg){const v=f.takt===0||f.blick?0:f.v*(f.lauf??1)*(f.brems??1);f.vx=(f.rx??0)*v;f.vz=(f.rz??0)*v}else{f.vx=(f.ort.x-(f.altX??f.ort.x))/dt;f.vz=(f.ort.z-(f.altZ??f.ort.z))/dt;f.altX=f.ort.x;f.altZ=f.ort.z}}if(!(this.ax?.length>=B.length)){this.ax=new Float64Array(B.length+32);this.az=new Float64Array(B.length+32)}const X=this.ax,Z=this.az;for(let i=0;i<B.length;i++){X[i]=B[i].ort.x;Z[i]=B[i].ort.z}for(const f of A){if(!f.weg||f.rx===void 0)continue;if(f.schwelle){f.brems=1;f.aus=f.ziel=0;continue}if(f.takt===0){f.brems=1;continue}f.brems??=1;f.ziel??=0;const drin=f.drin??null,ruhig=Math.min(1.2,1/Math.max(f.v,.3));if((f.denk=(f.denk??Math.random()*.1)-dt)<=0){f.denk=.1;const N=[];for(let i=0,fx=f.ort.x,fz=f.ort.z;i<B.length;i++){const x=X[i]-fx,z=Z[i]-fz;if(x>6||x<-6||z>6||z<-6)continue;const g=B[i];if(g===f||(g.drin??null)!==drin||Math.abs((g.y??f.y)-f.y)>1.6)continue;const vor=x*f.rx+z*f.rz;if(vor<-.7)continue;N.push({g,vor,seit:-x*f.rz+z*f.rx,va:g.vx*f.rx+g.vz*f.rz,vs:-g.vx*f.rz+g.vz*f.rx,r:.21*(f.hoch+g.hoch)/1.75})}const letzte=f.weg.length-f.i<5,frei=a=>{for(const d of[.35,.8,1.3])if(!(f.drin??this).platz(f.ort.x+f.rx*d-f.rz*(a-f.aus),f.ort.z+f.rz*d+f.rx*(a-f.aus)))return d<.5?40:9;return 0};let best=0,wert=1e9;const probe=N.length?7:0;for(let k=-probe;k<=probe;k++){const a=k*.18;let c=(letzte?2.5:.55)*Math.abs(a)+.6*Math.abs(a-f.ziel)+(this.platz?frei(a)*(a?1:.4):0);if(c>=wert)continue;for(const n of N)for(const t of[.25,.6,1,1.5,2.1,2.9]){const dx=n.vor+(n.va-f.v)*t,lat=f.aus+Math.max(-.9*t,Math.min(.9*t,a-f.aus)),dy=n.seit+n.vs*t-(lat-f.aus),e=Math.hypot(dx,dy),soll=n.r+.2;if(e<soll)c+=(soll-e)/soll*11/(t+.4)+(n.va<-.2&&dy>0?.5:0)}if(c<wert){wert=c;best=a}}f.ziel=best;let b=1;for(const n of N){if(n.vor<.05||n.g.spieler&&f.eile>0)continue;const eng=Math.abs(n.seit+n.vs*.3-Math.max(-.27,Math.min(.27,f.ziel-f.aus)));if(eng>n.r+.04)continue;const l=n.vor-n.r;if(l>.9*ruhig+.35*Math.max(0,f.v-n.va))continue;if(n.va>.15)b=Math.min(b,Math.max(.25,n.va/f.v*Math.min(1,.7+l)));else if(l<.4)b=Math.min(b,Math.abs(f.ziel-f.aus)>.1&&l>.06?.35:n.g.weg&&n.g.takt!==0&&n.g.brems<.5&&A.indexOf(f)<A.indexOf(n.g)?.35:.05);else b=Math.min(b,.6)}f.bremsZiel=b}f.brems+=((f.bremsZiel??1)-f.brems)*(1-Math.exp(-dt*7));f.aus+=Math.max(-dt*.9,Math.min(dt*.9,f.ziel-f.aus))*(f.brems>.3?1:.5)}const gehtLos=this.gehend??=[];gehtLos.length=0;for(let i=0;i<A.length;i++)if(A[i].weg&&A[i].takt!==0)gehtLos.push(i);let ab=0;for(let i=0;i<A.length;i++){const f=A[i],fg=f.weg&&f.takt!==0;while(ab<gehtLos.length&&gehtLos[ab]<=i)ab++;for(let k=fg?i+1:ab;k<(fg?A.length:gehtLos.length);k++){const j=fg?k:gehtLos[k],x=X[j]-X[i],z=Z[j]-Z[i];if(x>.6||x<-.6||z>.6||z<-.6)continue;const g=A[j],gg=g.weg&&g.takt!==0;if((f.drin??null)!==(g.drin??null)||Math.abs((g.y??0)-(f.y??0))>1.5)continue;const e=Math.hypot(x,z)||.01,r=.2*(f.hoch+g.hoch)/1.75;if(e>=r)continue;const d=Math.min(r-e,dt*1.6)*(fg&&gg?.5:1),nx=x/e,nz=z/e,P=f.drin??this;const weg2=(h,a,b)=>{if(h.schwelle)return;const fest=P.platz&&!P.platz(h.ort.x,h.ort.z);for(const[u,w]of[[a-b*.7,b+a*.7],[a,b],[a+b,b-a]])if(fest||!P.platz||P.platz(h.ort.x+u*.15,h.ort.z+w*.15)){h.ort.x+=u*d;h.ort.z+=w*d;return}};if(fg)weg2(f,-nx,-nz);if(gg)weg2(g,nx,nz);X[i]=f.ort.x;Z[i]=f.ort.z;X[j]=g.ort.x;Z[j]=g.ort.z}}}kopf(f,dt,auge){const nah=auge&&!f.schlaeft&&(f.blick||f.redet&&f.o.position.distanceTo(auge)<4.5);f.sieht=(f.sieht??0)+((nah?1:0)-(f.sieht??0))*(1-Math.exp(-dt*4));if(f.sieht<.01||!auge)return;f.knochen??=[f.o.getObjectByName("neck_01"),f.o.getObjectByName("head")];const[hals,kopf]=f.knochen;if(!hals||!kopf)return;const q=new THREE.Quaternion,e=new THREE.Quaternion,d=new THREE.Quaternion,vor=new THREE.Vector3,hin=new THREE.Vector3,o=f.kopfOrt??=new THREE.Vector3;for(const[b,teil]of[[hals,.4],[kopf,1]]){kopf.getWorldQuaternion(q);kopf.getWorldPosition(o);vor.set(0,0,1).applyQuaternion(q);hin.copy(auge).sub(o).normalize();d.setFromUnitVectors(vor,hin);const w=2*Math.acos(Math.min(1,Math.abs(d.w)));if(w<.001)continue;const k=f.sieht*teil*Math.min(1,1.05/w);d.slerp(e.identity(),1-k);b.parent.getWorldQuaternion(q);b.quaternion.premultiply(q.clone().invert().multiply(d).multiply(q))}}redenImStehen(f){const{reden:r,stehen:s}=f.vorlage.clips;if(!s||f.geh.getClip().name==="sitzen")return r.clone();const unten=t=>/^(Root|pelvis|spine_01|thigh|calf|foot|ball)/.test(t.name);return new THREE.AnimationClip("reden_steh",r.duration,r.tracks.filter(t=>!unten(t)).map(t=>t.clone()).concat(s.tracks.filter(unten).map(t=>t.clone().scale(r.duration/s.duration))))}unterFuss(f,fern){const h=f.unter??={k:1,boden:(x,z)=>{const y=f.y??0,b=this.boden(x,z,y-1.15);return b&&Math.abs(b.y-y)<.34?b:null}};h.k=Math.min(1,(HANG-fern)/3);return h}maske(f){const m=!f.schwelle&&(f.fern||f.verdeckt||f.hinterm)?0:1;for(const k of f.o.children)if(k.isMesh)k.layers.mask=m;f.s.layers.mask=m}schritt(dt,ort=null,schieben=null,auge=null){if(dt){this.tagwerk?.schritt(dt);this.ausweichen(dt,ort)}const hier=auge&&this.sicht?this.sicht.zeile(auge):null,probe=auge?this.probe:null;probe?.vor(dt);if(!auge)this.probe?.auf();for(const f of[...this.alle]){if(!f.weg&&!f.drin&&!f.hell_){f.hell_=true;this.aufhellen?.(f)}if(this.sicht&&(f.pruef=(f.pruef??this.alle.indexOf(f)%8)-1)<=0){f.pruef=8;f.stelle=f.drin?-1:this.sicht.stelle(f.ort.x,f.ort.z,f.y??0)}if(this.sicht){const weg2=!!hier&&f.stelle>=0&&hier[f.stelle]==="0";if(weg2!==!!f.verdeckt){f.verdeckt=weg2;this.maske(f)}}if(auge){const e=f.o.position.distanceTo(auge)*WEITER,g=f.stufe,s=f===this.redner?f.vorlage.da:Math.max(f.vorlage.da,FEINST,e<(g>0?4.5:5)?0:e<(g>1?12:13)?1:e<(g>2?23:24)||!f.stufen[3].length?2:3);if(s!==g){for(const m of f.stufen[g])m.visible=false;for(const m of f.stufen[s])m.visible=!(f.ohneLast&&m.name.startsWith("last"));f.stufe=s}}if(dt){const x=ort?ort.x-f.ort.x:99,z=ort?ort.z-f.ort.z:99,d=Math.hypot(x,z),r=f.name==="karl"?.55:.42,nah=ort&&(f.drin??null)===(this.spielerIn??null)&&Math.abs(ort.y-(f.y??0))<1.5;if(f.steh){const vor=(x*Math.sin(f.w)+z*Math.cos(f.w))/Math.max(d,.01),ziel=nah&&d<.85&&vor>.6&&!(f.eile>0)&&(f.geduld-=dt*1.3)||f.blick||f.warte>0||f.takt===0?0:f.brems??1;if(!f.geste)f.lauf+=(ziel-f.lauf)*(1-Math.exp(-dt*6));if(!f.geste){f.geh.setEffectiveWeight(f.lauf);f.steh.setEffectiveWeight(1-f.lauf)}}if(f.redenSoll||f.handelStark>.01){if(!f.handel){f.handel=f.mixer.clipAction(this.redenImStehen(f));f.handel.time=Math.random()*2;f.handel.play();f.handelStark=0}const r2=f.handelStark+=((f.blick?0:f.redenSoll)-f.handelStark)*(1-Math.exp(-dt*4));f.handel.setEffectiveWeight(r2);if(f.steh)f.steh.setEffectiveWeight((1-f.lauf)*(1-r2));else f.geh.setEffectiveWeight(1-r2)}if(nah&&d<r&&schieben&&!f.durch)schieben(x/Math.max(d,.01)*(r-d),z/Math.max(d,.01)*(r-d),f)}if(f.blick||f.schau||!f.weg&&f.w!==f.w0){f.blickZeit=(f.blickZeit??0)-dt;const h=f.blick??f.schau,w=h?Math.atan2(h.x-f.ort.x,h.z-f.ort.z):f.w0;const u=((w-f.w+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(!f.fest)f.w+=u*(1-Math.exp(-dt*5));if(f.blickZeit<=0)f.blick=null;f.o.rotation.y=f.w}f.rest=(f.rest??0)+dt;const fern=auge?f.o.position.distanceTo(auge):0,sehbar=probe?f.kegel&&!f.verdeckt&&!f.hinterm&&!f.fern||!!f.schwelle:f.gesehen||fern<8,jedes=!dt||f.blick||sehbar&&!f.sieht_?1:!sehbar?20:fern<8?1:fern<18?2:fern<30?4:8;f.frisch=sehbar&&!f.sieht_;f.sieht_=sehbar;f.weit=fern;f.gesehen=false;if(f.o.visible&&++f.nr%jedes===0){this.tragen?.vorher(f);f.sohlen?.zurueck();zurueck(f);f.mixer.update(f.rest);f.schritte?.();nach(f,f.rest,this.alle,auge,fern);this.kopf(f,f.rest,auge);this.tragen?.nachher(f,f.rest,fern);beleben(f,f.rest,auge,fern);f.gerechnet=f.rest;f.rest=0}if(f.weg&&!((f.blick||f.takt===0)&&f.lauf<.3))this.stellen(f,dt*(f.lauf??1));if(dt&&f.o.visible&&(f.weg||this.hang&&!f.drin&&!f.sitz&&!f.starr&&!f.eigeneFuesse)){const weit=this.hang&&!f.drin?HANG:8;if(fern<weit&&sehbar){if(!f.rest)(f.sohlen??=new Fusshalt(f.o,f.hoch)).nach(f.gerechnet||dt,!!f.weg&&fern<8&&(f.lauf??1)>.15,this.hang&&!f.drin&&!f.schwelle?this.unterFuss(f,fern):null)}else if(f.sohlen){f.sohlen.zurueck();f.sohlen=null}}}}}
