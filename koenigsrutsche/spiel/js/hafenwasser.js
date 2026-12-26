import*as THREE from"three";import{HIMMEL}from"./himmel.glsl.js";import{gemeinsam,NAH}from"./stoffe.js";const NL=20,NP=40,QX=26,QY=12;const WELLEN=[[.62,.78,.55,.62,.04],[-.35,.94,.93,.85,.05],[.97,-.24,1.35,1.05,.044],[.8,.6,2.3,1.5,.05],[-.72,.69,3.7,2,.046],[.15,-.99,6.1,2.7,.04]];const f=v=>Number(v).toFixed(4);const HOEHE=`float hoehe(vec2 p, float w) { return ${WELLEN.slice(0,4).map(([x,z,k,o,a])=>`sin(dot(p, vec2(${f(x)}, ${f(z)})) * ${f(k)} + uZeit * ${f(o)} + w) * ${f(a/k*.45)}`).join(" + ")}; }`;const NEIGUNG=`vec2 neigung(vec2 p, float w, float l) { vec2 s = vec2(0.0); ${WELLEN.map(([x,z,k,o,a])=>`s += vec2(${f(x)}, ${f(z)}) * cos(dot(p, vec2(${f(x)}, ${f(z)})) * ${f(k)} + uZeit * ${f(o)} + w * ${f(1+k*.5)}) * ${f(a)} * exp(-l * ${f(k*.006)});`).join(" ")} return s; }`;const V=`centroid varying vec3 vW; ${HIMMEL} uniform float uZeit; ${HOEHE}
void main() { vec3 p = position; float l = distance(p, cameraPosition); p.y += hoehe(p.xz, 2.4 * rausch(p.xz * .11)) * smoothstep(90.0, 40.0, l); vW = p; vec4 q = projectionMatrix * viewMatrix * vec4(p, 1.0); gl_Position = vec4(q.xy, min(q.z, q.w * .999999), q.w); }`;const F=`centroid varying vec3 vW; uniform float uZeit; uniform vec4 uLicht[${NL}], uPfahl[${NP}], uNah[${NAH}]; uniform vec3 uNahFarbe[${NAH}]; uniform int uZahl, uPf; ${HIMMEL} ${NEIGUNG}
float kasten(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
/** Abstand zum Rumpf des schwarzen Schiffs in der Wasserlinie (t = 0 Heck, 1 Bug) */
float rumpf(vec2 p) {
  float t = (12.8 - p.x) / 33.0, k = clamp(t, 0.0, .97), b = 3.35 * (k < .35 ? .74 + .26 * sin(k / .35 * 1.5708) : k < .58 ? 1.0 : max(1.0 - pow((k - .58) / .42, 2.3), .015)) * .77 * (1.0 - .37 * pow(clamp((k - .55) / .45, 0.0, 1.0), 1.5));
  return length(max(vec2(abs(t - .485) * 33.0 - 16.0, abs(p.y - 16.45) - b), 0.0));
}
void main() {
  vec3 v = vW - cameraPosition; float l = length(v); vec3 d = v / l; vec2 p = vW.xz; float fern = 1.0 - exp(-l * .022), nah = exp(-l * .05);
  vec2 s = neigung(p, 2.4 * rausch(p * .11), l);
  vec2 g = p * vec2(.31, .27); float boe = rausch(p * .035 + uZeit * vec2(.03, .02));                                    // Böen: glatte und raue Felder
  s += (vec2(rausch(g + uZeit * vec2(.16, .09)), rausch(g.yx * 1.3 - uZeit * vec2(.12, .17))) - .5) * .16;
  if (nah > .03) s += (vec2(rausch(p * 3.1 + uZeit * vec2(.7, .4)), rausch(p.yx * 3.7 - uZeit * vec2(.5, .8))) - .5 + .6 * (vec2(rausch(p * 7.3 - uZeit), rausch(p.yx * 8.1 + uZeit * 1.2)) - .5)) * .20 * nah;
  s *= .55 + .9 * boe;
  float kai = kasten(p, vec2(${QX}.0, ${QY}.0)), schiff = rumpf(p), rand = min(kai, schiff);
  for (int i = 0; i < ${NP}; i++) { if (i >= uPf) break; rand = min(rand, length(p - uPfahl[i].xy) - uPfahl[i].z); }
  float rauh = .0016 + .013 * fern + .004 * boe;                                                                          // was an Wellen zu klein fürs Bild ist, macht die Spiegelung stumpf
  vec3 N = normalize(vec3(-s.x, 1.0, -s.y)), R = reflect(d, N); R.y = abs(R.y) + .05 + 1.3 * sqrt(rauh); R = normalize(R);
  float c0 = max(dot(-d, N), 0.0), Fr = .02 + .98 * pow(1.0 - min(c0 + .35 * sqrt(rauh), 1.0), 5.0); Fr *= mix(1.0, .72, fern);
  float enge = mix(.30, 1.0, smoothstep(.0, 2.2, rand));                                                                  // dicht an Mauer und Rumpf fehlt der Himmel
  vec3 tief = vec3(.0030, .0058, .0082) + vec3(.003, .0065, .0070) * smoothstep(.02, .14, length(s)) * nah;
  vec3 c = mix(tief, himmel(R), Fr) * enge; c = mix(vec3(dot(c, vec3(.3, .5, .2))), c, .78);                                // schwarzes Hafenwasser, kein Meerblau
  // Glanz der Lampen: jede steht so weit verwischt im Wasser, wie die Wellen steil sind; daraus werden von selbst lange Streifen
  vec3 V = -d;
  for (int i = 0; i < ${NL}; i++) { if (i >= uZahl) break;
    vec3 q = uLicht[i].xyz - vW; float r2 = dot(q, q); q *= inversesqrt(r2); vec3 h = normalize(V + q); vec2 e = -h.xz / max(h.y, .05) - s; float sig = rauh * 1.2 + .0008;
    c += vec3(1.0, .50, .17) * uLicht[i].w * exp(-dot(e, e) / (2.0 * sig)) * (.02 + .98 * pow(1.0 - max(dot(V, h), 0.0), 5.0)) * smoothstep(.0, .05, q.y) / (1.0 + r2 * .0035) * .5; }
  { vec3 h = normalize(V + normalize(SONNE + vec3(0.0, .05, 0.0))); vec2 e = -h.xz / max(h.y, .05) - s; c += mix(vec3(1.1, .46, .20), vec3(.50, .18, .11), uAbend) * exp(-dot(e, e) / (2.0 * rauh + .002)) * Fr * .55 * enge; }
  // Schaum: läuft an der Mauer auf und ab, reißt ein, weiter draußen treiben Fetzen
  float n = fbm(p * 2.3 + vec2(uZeit * .13, -uZeit * .09)), hub = .12 * sin(uZeit * .9 + rausch(p * .5) * 6.0), saum = 0.0;
  if (l < 90.0) { saum = smoothstep(.34 + hub, .02, rand + (n - .45) * .75) * .9 + smoothstep(.16, .0, abs(rand - .95 - hub * 2.0 + (n - .5) * 1.5)) * .22 * smoothstep(.42, .6, n); saum += smoothstep(.70, .86, fbm(p * .42 + vec2(uZeit * .02, 3.0))) * smoothstep(.50, .66, n) * .16; saum *= .45 + .75 * smoothstep(.32, .62, rausch(p * 8.0 + uZeit * .2)); }
  if (saum > .01) { vec3 li = (himmel(vec3(0.0, 1.0, 0.0)) + himmel(vec3(-.6, .35, .4)) * .5) * .62; for (int i = 0; i < ${NAH}; i++) { vec3 q = uNah[i].xyz - vW; li += uNahFarbe[i] * uNah[i].w * .5 / (dot(q, q) + 1.0); } c = mix(c, li, clamp(saum, 0.0, .85) * exp(-l * .012)); }
  c = mix(c, dunstfarbe(d), 1.0 - exp(-l * .0019 * uDicht));
  gl_FragColor = vec4(c, 1.0 - clamp((.10 + .80 * pow(1.0 - max(-d.y, 0.0), 3.0)) * exp(-l * .007) * (1.0 - saum) * (.65 + .35 * enge), 0.0, .86));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;export function hafenwasser(y,daten={}){const reihe=(von,bis,fein,weit,n)=>{const a=[];for(let k=0;k<n;k++)a.push(von-(weit+von)*((n-k)/n)**3.2);for(let x=von;x<bis;x+=fein)a.push(x);for(let k=0;k<=n;k++)a.push(bis+(weit-bis)*(k/n)**3.2);return a};const X=reihe(-58,58,2,9e3,12),Z=reihe(-14,46,2,9e3,12),o=[],ix=[];for(const x of X)for(const z of Z)o.push(x,y,z);for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){if(X[i]>=-QX-.01&&X[i+1]<=QX+.01&&Z[j+1]<=QY+.01&&Z[j]>-40)continue;const a=i*Z.length+j,b=a+Z.length;ix.push(a,a+1,b+1,a,b+1,b)}const g=new THREE.BufferGeometry;g.setAttribute("position",new THREE.Float32BufferAttribute(o,3));g.setIndex(ix);const auf=(n,l)=>Array.from({length:n},(_,i)=>new THREE.Vector4(...l[i]??[0,0,0,0])),P=daten.wasser?.pfaehle??[];const L=(daten.lichter??[]).filter(q=>q.staerke>0&&!q.still&&(q.art==="fern"||q.ort[2]>QY||Math.abs(q.ort[0])>QX)).sort((a,b)=>b.staerke-a.staerke).slice(0,NL).map(q=>[...q.ort,q.staerke*(q.art==="fern"?3.2:1.6)]);const G=gemeinsam,m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,defines:{DUNSTDICHTE:"0.0072"},side:THREE.DoubleSide,uniforms:{uZeit:G.uZeit,uAbend:G.uAbend,uDicht:G.uDicht,uNah:G.uNah,uNahFarbe:G.uNahFarbe,uLicht:{value:auf(NL,L)},uZahl:{value:L.length},uPfahl:{value:auf(NP,P.map(q=>[...q,0]))},uPf:{value:Math.min(NP,P.length)}}}));m.onBeforeRender=()=>{G.uWasser.value=y};m.name="hafenwasser";m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=.6;return m}
