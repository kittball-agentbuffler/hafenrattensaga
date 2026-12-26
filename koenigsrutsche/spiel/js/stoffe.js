import*as THREE from"three";import{HIMMEL}from"./himmel.glsl.js";import{mit}from"./grafik.js";export const NL=48;const NG=10;export const gemeinsam={uZeit:{value:0},uMat:{value:1},uLampen:{value:Array.from({length:NL},()=>new THREE.Vector4)},uLampenFarbe:{value:Array.from({length:NL},()=>new THREE.Vector3)},uNah:{value:Array.from({length:NG},()=>new THREE.Vector4)},uNahFarbe:{value:Array.from({length:NG},()=>new THREE.Vector3)},uSkalen:{value:new THREE.Vector3(1,1,64)},uHelligkeit:{value:new THREE.Vector2(1,1)},uSchein:{value:new THREE.Vector2(1,1)},uAbend:{value:0},uNebel:{value:new THREE.Vector4},uDicht:{value:1},uWind:{value:1},uWasser:{value:-999}};const VERT=`
uniform vec3 uSkalen;
uniform float uKachel;
#ifdef WIND
uniform float uZeit, uWind;
#endif
attribute vec4 _ton, _himmel, _lampe, _richt;
#ifdef ALTER
attribute float _haus; flat varying float vHaus;
#endif
centroid varying vec3 vOrt, vN, vTon, vHimmel, vLampe;
centroid varying vec4 vRicht;
centroid varying vec2 vUv2;
centroid varying float vExtra;
#ifdef BODEN
centroid varying vec2 vRinne;
#endif
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  #ifdef WIND
  float fall = _ton.a * 2.0, boe = .55 + .45 * sin(uZeit * .37 + w.x * .05) * sin(uZeit * .23 + 1.7);
  float wz = sin(uZeit * 1.35 + w.x * .9 + w.z * .7) + .45 * sin(uZeit * 2.9 + w.x * 2.1 - w.z * 1.6 + w.y * 1.4) + .20 * sin(uZeit * 5.3 + (w.x + w.z) * 5.0 + w.y * 8.0);
  w.xyz += vec3(.80, .0, .60) * fall * wz * boe * .10 * uWind; w.y += fall * wz * wz * .012 * uWind;
  #endif
  vOrt = w.xyz;
  #ifdef ALTER
  vHaus = _haus;
  #endif
  #ifdef DING
  vN = mat3(modelMatrix) * normal; vN = dot(vN, vN) > 1e-6 ? normalize(vN) : vec3(0.0, 1.0, 0.0);
  #else
  vN = normalize(normal);
  #endif
  #ifdef BODEN
  vUv2 = vec2(w.x, -w.z);
  #else
  vUv2 = uv * uSkalen.z / uKachel;
  #endif
  vTon = _ton.rgb * _ton.rgb; vExtra = _ton.a;
  vHimmel = _himmel.rgb * _himmel.rgb * uSkalen.x;
  vLampe = _lampe.rgb * _lampe.rgb * uSkalen.y;
  vRicht = vec4(_richt.xyz, 0.0);
  #ifdef BODEN
  vRinne = vec2(uv.x * uSkalen.z, uv.y * uSkalen.z);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}`;const FRAG=`
uniform float uZeit, uMat, uRauh, uRelief, uGlanz;
#ifdef INNEN
uniform vec3 uHerd;
#endif
uniform vec2 uHelligkeit;
uniform sampler2D tFarbe, tNormal;
#ifdef BODEN
uniform sampler2D tFarbe2, tNormal2, tFarbe3, tNormal3, tKarteH, tKarteL;
uniform vec4 uFeld; uniform vec2 uKarte;
uniform vec4 uNah[${NG}]; uniform vec3 uNahFarbe[${NG}];
centroid varying vec2 vRinne;
#endif
centroid varying vec3 vOrt, vN, vTon, vHimmel, vLampe;
centroid varying vec4 vRicht;
centroid varying vec2 vUv2;
centroid varying float vExtra;
#ifdef ALTER
precision highp sampler2DArray;
uniform sampler2DArray tSchmutz, tMasken; uniform highp sampler2D tHaus; uniform vec2 uTiefe; flat varying float vHaus;
#ifdef PUTZ
uniform sampler2D tFarbe2, tNormal2;
#endif
#endif
${HIMMEL}
float luma(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
mat3 tangenten(vec3 N, vec3 p, vec2 uv) {
  vec3 dp1 = dFdx(p), dp2 = dFdy(p); vec2 u1 = dFdx(uv), u2 = dFdy(uv);
  vec3 a = cross(dp2, N), b = cross(N, dp1);
  vec3 T = a * u1.x + b * u2.x, B = a * u1.y + b * u2.y;
  float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return mat3(T * m, B * m, N);
}
float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vOrt);
  #ifdef ZWEISEITIG
  if (!gl_FrontFacing) N = -N;
  #endif
  vec3 farbe, nt; float rauh, nass = 0.0;
  #ifdef BODEN
    vec2 g = vUv2;
    vec3 a1 = texture2D(tFarbe, g / 2.56).rgb, a2 = texture2D(tFarbe2, g / 3.2).rgb, a3 = texture2D(tFarbe3, g / 3.0).rgb;
    vec3 n1 = texture2D(tNormal, g / 2.56).rgb, n2 = texture2D(tNormal2, g / 3.2).rgb, n3 = texture2D(tNormal3, g / 3.0).rgb;
    float gross = fbm(g * .23), mittel = fbm(g * .9 + 7.0);
    vec2 w = vTon.rg;
    w.r = smoothstep(.35, .65, w.r + (mittel - .5) * .25);
    w.g = clamp(1.0 - w.r, 0.0, 1.0) * smoothstep(.0, .12, vTon.g + vTon.r + (mittel - .5) * .3);
    float e = max(0.0, 1.0 - w.r - w.g);

    float dreck = smoothstep(.62, .95, mittel * .6 + gross * .45 + vTon.b * .55) * .9;
    farbe = a1 * w.r + a2 * w.g + a3 * e;
    nt = n1 * w.r + n2 * w.g + n3 * e;
    farbe = mix(farbe, a3 * .62, dreck * .8); nt = mix(nt, n3, dreck * .6);
    farbe *= 1.1 + .7 * gross;
    farbe = mix(vec3(.13, .12, .105), farbe, uMat); nt = mix(vec3(.5, .5, .75), nt, uMat);
    rauh = nt.b;

    float rinne = exp(-pow(vRinne.x / .34, 2.0));
    #define RINNE .12
    #ifdef TROCKEN
    float s0 = .50, s1 = .70, s2 = 0.0, s3 = .22;
    #else
    float s0 = .70, s1 = .755, s2 = 1.0, s3 = .05;
    #endif
    float senke = smoothstep(s0, s1, fbm(g * vec2(.62, .75) + 31.0) + RINNE * rinne);
    #ifndef TROCKEN
    senke *= smoothstep(.12, .09, sqrt(max(0.0, 1.0 - N.y * N.y)) / N.y);
    #endif
    nass = mix(.30, 1.0, senke) * (1.0 - .35 * e); farbe *= .90; farbe *= 1.0 - .2 * rinne;
    float pf = senke * max(smoothstep(.62, .40, rauh), s2 * smoothstep(.70, .98, senke));
    rauh = mix(rauh, .10, pf * .85); rauh = mix(rauh, rauh * .55, nass);
    vec2 nxy = (nt.xy * 2.0 - 1.0) * uRelief * mix(1.0, s3, pf);
    farbe *= mix(1.0, .55, nass);
  #else
    #ifdef LOCH
    vec4 s4 = texture2D(tFarbe, vUv2); if (s4.a < .42) discard; vec3 s = s4.rgb;
    #else
    vec3 s = texture2D(tFarbe, vUv2).rgb;
    #endif
    nt = texture2D(tNormal, vUv2).rgb;
    farbe = mix(vec3(1.0), s * 2.0, uMat) * vTon;
    float glatt = 1.0; vec2 kerbe = vec2(0.0);
    float hier = 0.0;
    #ifdef ALTER
    if (vHaus > .5) { int hn = int(vHaus - .5); vec4 uHaus = texelFetch(tHaus, ivec2(0, hn), 0), uAchse = texelFetch(tHaus, ivec2(1, hn), 0), uFeldU = texelFetch(tHaus, ivec2(2, hn), 0), uFeldB = texelFetch(tHaus, ivec2(3, hn), 0), art = texelFetch(tHaus, ivec2(4, hn), 0);
      #ifdef PUTZ
      if (art.w > .5) { s = texture2D(tFarbe2, vUv2).rgb; nt = texture2D(tNormal2, vUv2).rgb; farbe = mix(vec3(1.0), s * 2.0, uMat) * vTon; }
      #endif
      vec3 d = vOrt - uHaus.xyz; vec2 a = vec2(dot(d.xz, uAchse.xy), d.y); float q = dot(d.xz, uAchse.zw);
      vec2 f = vec2((a.x - uFeldU.x) / (uFeldU.y - uFeldU.x), (uFeldU.w - a.y) / (uFeldU.w - uFeldU.z)), mu = mix(uFeldB.xy, uFeldB.zw, clamp(f, .002, .998));
      vec2 b = (abs(N.y) > .7 ? vec2(a.x, q) : vec2(a.x + q, -a.y)) + uHaus.w * vec2(37.0, 19.0);
      vec2 bx = dFdx(b), by = dFdy(b); bool nah_ = dot(vOrt - cameraPosition, vOrt - cameraPosition) < 200.0;
      vec4 m1 = texture(tMasken, vec3(mu, 0.0)), m2 = texture(tMasken, vec3(mu, 1.0));
      hier = uMat * step(-.15, a.x - uFeldU.x) * step(a.x, uFeldU.y + .15) * smoothstep(0.0, .5, uFeldU.w - a.y) * smoothstep(.20, .09, abs(q - mix(uTiefe.x, uTiefe.y, m2.a)));
      if (hier > .01) {
      m1 *= hier * vec4(art.y, art.x, art.y, 1.0); m2.rgb *= hier * vec3(1.0, art.z * smoothstep(.75, .93, dot(N.xz, uAchse.zw)), 1.0);
      #ifdef WEICH
      #define SM(uv, m, e) textureGrad(tSchmutz, vec3(uv, e), bx * (m) * WEICH, by * (m) * WEICH)
      #define KB(w, x) max(w, fwidth(x))
      #else
      #define SM(uv, m, e) textureGrad(tSchmutz, vec3(uv, e), bx * (m), by * (m))
      #define KB(w, x) w
      #endif
      vec4 moos = vec4(0.0), russ = texture(tSchmutz, vec3(b / 2.1, 1.0)), rinne = vec4(0.0), salz = texture(tSchmutz, vec3(b / 1.4, 3.0));
      if (m1.g * MOOS > .05) moos = SM(b / 1.15, 1.0 / 1.15, 0.0);
      if (m1.b + m1.a > .02) rinne = SM(b * vec2(1.0 / 1.25, .30), vec2(1.0 / 1.25, .30), 2.0);
      #ifdef PUTZ
      if (m2.g > .02) {
      vec2 bp = b / 1.7; vec4 platz = SM(bp, 1.0 / 1.7, 5.0); float t = 1.0 - m2.g * .92, kb = KB(.035, platz.a), ab = smoothstep(t - kb, t + kb, platz.a);
      if (nah_ && ab > .0 && ab < 1.0) { vec2 e = vec2(.006, 0.0); kerbe += vec2(SM(bp + e.xy, 1.0 / 1.7, 5.0).a - platz.a, platz.a - SM(bp + e.yx, 1.0 / 1.7, 5.0).a) * -5.0 * smoothstep(.0, .3, ab) * smoothstep(1.0, .6, ab); }
      farbe = mix(farbe, platz.rgb * platz.rgb * (.5 + .5 * luma(vTon) / .35) * .95, ab); nt = mix(nt, vec3(.5 + (luma(platz.rgb) - .45) * .5, nt.gb), ab * .7);
      farbe *= 1.0 - .55 * smoothstep(t - .16, t - .02, platz.a) * (1.0 - ab);
      }
      #endif
      #ifdef KALK
      if (m2.g > .10) {
      vec2 bk = b / 2.3 + .37; float ka = SM(bk, 1.0 / 2.3, 5.0).a, tk = 1.0 - smoothstep(.10, .75, m2.g) * KALK, kk = KB(.0, ka), re = smoothstep(tk - .015 - kk, tk + .02 + kk, ka);
      if (nah_ && re > .0 && re < 1.0) { vec2 ek = vec2(.005, 0.0); kerbe += vec2(SM(bk + ek.xy, 1.0 / 2.3, 5.0).a - ka, ka - SM(bk + ek.yx, 1.0 / 2.3, 5.0).a) * 4.0 * smoothstep(.0, .3, re) * smoothstep(1.0, .6, re); }
      farbe *= 1.0 - .40 * smoothstep(tk - .06, tk - .01, ka) * (1.0 - re);
      farbe = mix(farbe, vec3(.50, .445, .36) * (.85 + .30 * salz.a - .30 * russ.a) * (.45 + 1.5 * luma(vTon)) * (.80 + .5 * luma(s)), re * .94); nt = mix(nt, vec3(.5, .5, .9), re * .62);
      }
      #endif
      #ifdef HOLZ
      float al_ = smoothstep(.30, .80, .55 * salz.a + .55 * russ.a + .35 * m2.r + .25 * m1.b) * hier; farbe = mix(farbe, vec3(luma(farbe)) * vec3(1.25, 1.12, .98) + .012, al_ * .72);
      #endif
      farbe *= 1.0 + ABRIEB * m2.r;
      float s_ = smoothstep(.06, .75, m2.b * (.25 + 1.2 * salz.a)); farbe = mix(farbe, vec3(.42, .41, .38) * (.4 + luma(vTon)), s_ * .55 * SALZ);
      float r_ = clamp(m1.b * (.04 + 1.45 * rinne.a), 0.0, 1.0); farbe = mix(farbe, farbe * rinne.rgb * rinne.rgb * 1.1, r_);
      if (m1.a > .02) { float ro_ = SM(b / vec2(.55, 1.3), 1.0 / vec2(.55, 1.3), 4.0).a, o_ = clamp(m1.a * ROST * (.18 + 1.3 * rinne.a + 1.2 * ro_), 0.0, 1.0); farbe = mix(farbe, mix(vec3(.50, .235, .085), vec3(.28, .105, .040), smoothstep(.6, 1.0, o_)) * (.45 + 1.1 * luma(vTon)), o_ * .92); }
      float k_ = clamp(m1.r * (.48 + 1.15 * russ.a), 0.0, 1.0); farbe *= mix(vec3(1.0), vec3(.20, .185, .17), k_);
      float g_ = m1.g * MOOS * (1.0 - .8 * smoothstep(.4, .8, N.y)), th = 1.0 - g_, p_ = smoothstep(th - .10, th + .14, moos.a * .92) * smoothstep(.05, .22, g_);
      farbe *= mix(vec3(1.0), vec3(.60, .64, .48), clamp(m1.g * 1.1, 0.0, 1.0));
      farbe = mix(farbe, moos.rgb * moos.rgb * vec3(.62, .55, .55) * (.45 + .8 * moos.a), p_ * .92);
      vec2 e2 = vec2(.008, 0.0); if (nah_ && p_ > .02) kerbe += vec2(moos.a - SM(b / 1.15 + e2.xy, 1.0 / 1.15, 0.0).a, SM(b / 1.15 + e2.yx, 1.0 / 1.15, 0.0).a - moos.a) * 1.6 * p_;
      nt.b = clamp(mix(nt.b * (1.0 - .32 * clamp(m1.g + .5 * r_, 0.0, 1.0)), 1.0, max(p_, k_ * .7)), 0.0, 1.0); glatt = 1.0 - .5 * p_;
    } }
    #endif
    #ifdef WAND
    if (hier < .98) {
    float fahne = fbm(vec2(vUv2.x * WAND * 2.6, vUv2.y * WAND * .28) + 3.0), fleck = fbm(vUv2 * WAND * .55 + 11.0);
    farbe *= mix(1.0, .50, (1.0 - hier) * uMat * smoothstep(.42, .70, fahne * .6 + fleck * .45)) ; farbe = mix(farbe, farbe * vec3(.78, .92, .62), (1.0 - hier) * smoothstep(.52, .72, fleck) * .6); }
    #endif
    rauh = clamp(mix(.8, nt.b * uRauh, uMat), .05, 1.0);
    vec2 nxy = (nt.xy * 2.0 - 1.0) * uRelief * uMat * glatt + kerbe;
  #endif
  #ifdef LACHE
  float lache = step(.995, N.y); nxy *= 1.0 - .93 * lache; rauh = mix(rauh, .10, lache); farbe *= 1.0 - .55 * lache;
  #endif
  vec3 nl = vec3(nxy, sqrt(max(.05, 1.0 - dot(nxy, nxy))));
  vec3 M = normalize(tangenten(N, vOrt, vUv2) * nl);
  { vec3 mx = dFdx(M), my = dFdy(M); rauh = sqrt(min(rauh * rauh + min(.5 * (dot(mx, mx) + dot(my, my)), .30), 1.0)); }
  vec3 gH = vHimmel, gL = vLampe;
  #ifdef BODEN
  vec2 ku = (vUv2 - uFeld.xz) / (uFeld.yw - uFeld.xz);
  vec2 kr2 = smoothstep(vec2(0.0), vec2(.02), ku) * smoothstep(vec2(1.0), vec2(.98), ku); float innen = kr2.x * kr2.y;
  if (innen > 0.0) {
    vec3 a = texture2D(tKarteH, ku).rgb, b = texture2D(tKarteL, ku).rgb;
    gH = mix(gH, a * a * uKarte.x, innen); gL = mix(gL, b * b * uKarte.y, innen);
  }
  #endif

  vec3 H = gH * uHelligkeit.x * clamp((.5 + .5 * M.y) / (.5 + .5 * N.y + .06), .35, 1.7);

  float kr = length(vRicht.xyz); vec3 Lr = vRicht.xyz / max(kr, 1e-4);
  float rel = max(dot(M, Lr) + .12, 0.0) / max(dot(N, Lr) + .12, .16);
  vec3 E = gL * uHelligkeit.y * mix(1.0, clamp(rel, REL, 2.4), clamp(kr * 1.1, 0.0, .95));
  #ifdef INNEN
  E *= 1.25 + (rausch(vec2(uZeit * 5.0, 3.0)) - .5) * .5 * exp(-distance(vOrt, uHerd) * .42);
  E /= 1.0 + luma(E) * .55;
  #else
  E /= 1.0 + luma(E) * .22;
  #endif
  vec3 aus = farbe * (H + E);

  float nv = max(dot(M, V), .02);
  float F = .04 + .96 * pow(1.0 - nv, 5.0);
  vec3 R = reflect(-V, M);
  float offen = clamp(luma(gH) * 26.0, 0.0, 1.0);
  #ifdef BODEN

    vec2 lr = vec2(cos(vRinne.y), sin(vRinne.y)), rr = vec2(R.x, -R.z);
    float quer = dot(rr, vec2(-lr.y, lr.x)), laengs = dot(rr, lr);
    float wand = min((3.0 - sign(quer) * clamp(vRinne.x, -2.6, 2.6)) / max(abs(quer), 1e-3), 24.0 / max(abs(laengs), 1e-3));
    float hoehe = wand * R.y;
    float frei = smoothstep(5.0, 9.0, hoehe);
    float gl = 1.0 - rauh; gl *= gl;
    vec3 sp = mix(vec3(.012, .012, .014) + gL * .25 * uHelligkeit.y, himmel(normalize(vec3(R.x, abs(R.y) + .02, R.z))) * mix(.3, 1.0, smoothstep(.05, .16, luma(gH))), frei);
    aus = mix(aus, aus * .8, nass) + sp * (F * 1.6 + .02 * nass) * gl * offen * uGlanz * uHelligkeit.x * 1.6;
    float al = max(rauh * rauh, .012);
    float sicht = clamp(luma(gL) * 3.0 + .15, 0.0, 1.0);
    for (int i = 0; i < ${NG}; i++) {
      vec3 d = uNah[i].xyz - vOrt; float q = dot(d, d); d *= inversesqrt(q);
      vec3 h = normalize(d + V); float nl_ = max(dot(M, d), 0.0);
      aus += uNahFarbe[i] * uNah[i].w * min(ggx(max(dot(M, h), 0.0), al), 60.0) * nl_ * F * sicht / (q + .3) * uGlanz;
    }
  #else
    vec3 glanz = himmel(normalize(vec3(R.x, max(R.y, 0.0), R.z))) * F * (1.0 - rauh) * offen * uGlanz * smoothstep(-.2, .5, R.y);
    vec3 h = normalize(Lr + V);
    glanz += gL * uHelligkeit.y * ggx(max(dot(M, h), 0.0), max(rauh * rauh, .03)) * F * kr * uGlanz * .7;
    #ifdef DING
    float mass = .02 + 1.3 * luma(aus);
    #else
    float mass = mix(.05 + 1.6 * luma(aus), 9.0, smoothstep(.30, .14, rauh));
    #endif
    glanz *= mass / (mass + luma(glanz));
    aus += glanz;
  #endif
  #ifdef DURCHSCHEINEND
    aus += farbe * gL * uHelligkeit.y * .15;
  #endif
  aus = dunst(aus, cameraPosition, vOrt);
  #ifdef BODEN
  float fl = .10 + .90 * pow(1.0 - max(dot(N, V), 0.0), 2.6);
  gl_FragColor = vec4(aus, 1.0 - clamp(fl * (.10 + 2.6 * pf) * mix(.30, 1.0, smoothstep(.70, .25, rauh)) * smoothstep(.80, .97, dot(M, N)) * exp(-distance(cameraPosition, vOrt) * .015), 0.0, .90));
  #elif defined(NASS)
  float eben = smoothstep(.965, .99, N.y), fl = .10 + .90 * pow(1.0 - max(dot(N, V), 0.0), 2.6);
  #ifdef LACHE
  float feucht = .75 * lache;
  #else
  float feucht = .10 + 1.1 * smoothstep(.66, .74, fbm(vOrt.xz * .62 + 31.0));
  #endif
  gl_FragColor = vec4(aus, 1.0 - clamp(eben * fl * NASS * feucht * smoothstep(.80, .97, dot(M, N)), 0.0, .88));
  #else
  gl_FragColor = vec4(aus, 1.0);
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const GLAS=`
uniform float uZeit; uniform vec2 uHelligkeit; uniform sampler2D tStuben;
centroid varying vec3 vOrt, vN, vTon, vHimmel, vLampe; centroid varying vec4 vRicht; centroid varying vec2 vUv2; centroid varying float vExtra;
${HIMMEL}
void main() {
  vec3 V = normalize(cameraPosition - vOrt), N = normalize(vN);
  vec2 u = vUv2 / vec2(.115, .15);
  vec2 z = floor(u), f = fract(u);
  float w = fwidth(u.x) + fwidth(u.y);
  float blei = smoothstep(.09 + w * .4, .05, min(min(f.x, 1.0 - f.x) , min(f.y, 1.0 - f.y) * 1.3));
  float zz = hash(z + vTon.b * 91.0);
  vec2 beule = (f - .5) * .5 + (vec2(rausch(vUv2 * 31.0), rausch(vUv2 * 31.0 + 9.0)) - .5) * .35;
  vec3 M = normalize(N + vec3(beule.x * N.z, beule.y, -beule.x * N.x) * .35);
  vec3 R = reflect(-V, M); float F = .05 + .95 * pow(1.0 - max(dot(M, V), .0), 5.0);
  vec3 aus = vec3(.010, .011, .013) + himmel(normalize(vec3(R.x, abs(R.y), R.z))) * F * 1.2 * clamp(dot(vHimmel, vec3(6.0)), .1, 1.0) * uHelligkeit.x;
  if (vExtra > .02) {
    float fl = .93 + .07 * sin(uZeit * 5.0 + vTon.b * 40.0) * rausch(vec2(uZeit * 2.0, vTon.b * 50.0));
    float unten = mix(1.15, .55, clamp(vUv2.y / 1.1, 0.0, 1.0));
    float schatten = .72 + .28 * smoothstep(.35, .6, fbm(vUv2 * 3.2 + vTon.b * 20.0));
    vec3 l = mix(vec3(1.0, .33, .07), vec3(1.0, .50, .16), .35 + .5 * zz) * (.7 + .5 * zz);

    vec3 quer = normalize(vec3(N.z, 0.0, -N.x)); vec2 weg = vec2(dot(-V, quer), -V.y) / max(dot(V, N), .12) * 1.3;
    float nr = floor(fract(vTon.b * 57.3 + vTon.r * 13.1) * 5.0);
    vec2 p = (vUv2 + weg + beule * .10 - vec2(.42, .50)) / 2.7 + .5; float im = smoothstep(.0, .06, min(min(p.x, 1.0 - p.x), min(p.y, 1.0 - p.y)));
    vec2 q = (clamp(p, .004, .996) + vec2(mod(nr, 2.0), 1.0 - floor(nr / 2.0))) * .5;
    vec3 raum = texture2D(tStuben, q, 1.0).rgb * im * vExtra * fl * 3.2;
    float zu = step(3.5, nr);
    aus += l * vExtra * .92 * fl * unten * schatten * mix(.15, 1.0, zu) + raum * (1.0 - zu);
  }
  aus *= 1.0 - blei * .88;
  aus = dunst(aus, cameraPosition, vOrt);
  gl_FragColor = vec4(aus, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const GLASINNEN=`
centroid varying vec3 vOrt, vTon; centroid varying vec2 vUv2;
${HIMMEL}
void main() {
  vec2 u = vUv2 / vec2(.115, .15), z = floor(u), f = fract(u); float w = fwidth(u.x) + fwidth(u.y);
  float blei = smoothstep(.09 + w * .4, .05, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y) * 1.3));
  vec3 aus = mix(vec3(.035, .055, .105), vec3(.10, .085, .10), smoothstep(.75, .0, vUv2.y)) * (.65 + .55 * hash(z + vTon.b * 91.0)) * (.8 + .4 * rausch(vUv2 * 17.0)) * (1.15 - length(f - .5) * .7);
  gl_FragColor = vec4(aus * (1.0 - blei * .9), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const GLUT=`
uniform float uZeit; uniform sampler2D tLaterne;
centroid varying vec3 vOrt, vN, vTon; centroid varying float vExtra; centroid varying vec2 vUv2;
${HIMMEL}
/** Kohlen: dunkle Brocken mit Aschehaut, in den Fugen glimmt es */
vec3 kohlen(vec3 o, vec3 ton, float n) {
  vec2 p = o.xz * 24.0 + o.y * vec2(9.0, 7.0); p += vec2(fbm(o.zx * 31.0 + o.y * 9.0), fbm(o.xz * 27.0 - o.y * 8.0)) * 2.2; vec2 z = floor(p), f = fract(p); float a = 9.0, b = 9.0, wer = 0.0;
  for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { vec2 g = vec2(i, j), h = vec2(hash(z + g), hash(z + g + 17.3)); float d = length(g + h * .8 + .1 - f); if (d < a) { b = a; a = d; wer = h.x; } else if (d < b) b = d; }
  float fuge = 1.0 - smoothstep(.0, .30, b - a), glut = clamp(fuge * (.25 + 1.3 * n) + smoothstep(.45, .95, wer) * (.25 + .8 * n), 0.0, 1.0);
  return mix(vec3(.012, .007, .005), mix(vec3(.10, .008, .0006), vec3(.55, .13, .010), glut * glut) * (.5 + vExtra), smoothstep(.10, .75, glut));
}
void main() {
  float n = fbm(vOrt.xz * 22.0 + vec2(uZeit * .25, vOrt.y * 13.0));
  float fl = .9 + .1 * sin(uZeit * 9.0 + vOrt.x * 5.0) * sin(uZeit * 5.3 + vOrt.z * 3.0);
  bool kohle = vTon.g < .4;
  vec2 q = vUv2 / 64.0 * 64.0 - vec2(.5, .38);
  float truebe = .75 + .35 * rausch(vUv2 * 5.0 + vOrt.xz * 3.0) ;
  float kern = exp(-dot(q * vec2(2.4, 1.9), q * vec2(2.4, 1.9)) * 1.5) * truebe;
  float docht = exp(-dot(q * vec2(9.0, 4.0), q * vec2(9.0, 4.0)));
  vec3 c = kohle ? kohlen(vOrt, vTon, n) * fl : (mix(vec3(.30, .085, .014), vec3(.95, .33, .055), kern) + vec3(1.5, .85, .28) * docht) * fl;
  if (vTon.g > .9) {
    if (vTon.b > .5) {
      vec2 u = vUv2; float nah = exp(-dot((u - vec2(.5, .43)) * vec2(2.2, 2.6), (u - vec2(.5, .43)) * vec2(2.2, 2.6)));
      vec3 s = texture2D(tLaterne, u + vec2(0.0, .006 * sin(uZeit * 7.0 + vOrt.x * 9.0)) * nah).rgb;
      c = s * s * (.6 + 2.2 * s) * mix(1.25, 1.75, nah) * fl + vec3(.42, .16, .028) * nah * smoothstep(.04, .3, s.r) * fl;
    } else {
      vec3 V = normalize(cameraPosition - vOrt); float m = clamp(dot(normalize(vN), V), 0.0, 1.0), y = vUv2.y;
      float fz = exp(-pow((y - .42) * 4.2, 2.0)) * pow(m, 5.0);
      c = (vec3(.26, .10, .022) + vec3(.62, .26, .055) * pow(m, 1.6) * smoothstep(1.05, .2, y) + vec3(2.1, 1.2, .42) * fz) * fl;
    }
  }
  gl_FragColor = vec4(dunst(c, cameraPosition, vOrt), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const FERN=`
centroid varying vec3 vOrt, vTon; centroid varying float vExtra; uniform float uZeit; ${HIMMEL}
void main() {
  vec3 d = normalize(vOrt - cameraPosition);

  float l = length(vOrt - cameraPosition);
  float f = (1.0 - exp(-l * .0036)) * exp(-max(vOrt.y - 12.0, 0.0) * .009);
  vec3 c = mix(vec3(.010, .012, .020) + max(vTon - .104, 0.0), dunstfarbe(d) * .92, clamp(f, 0.0, .93));
  if (vExtra > .5) c = vec3(1.0, .52, .18) * (.55 * exp(-l * .0016) + .08);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const ART={putz:{tex:"putz",kachel:2.5,rauh:1,relief:1,glanz:.5},bruchstein:{tex:"bruchstein",kachel:2,rauh:.85,relief:1,glanz:.9},balken:{tex:"balken",kachel:2,rauh:.9,relief:.9,glanz:.8},schindel:{tex:"balken",kachel:2,rauh:.75,relief:.8,glanz:1.1},ziegel:{tex:"grob",kachel:1.2,rauh:.7,relief:.6,glanz:1.1},grob:{tex:"grob",kachel:1,rauh:.8,relief:.5,glanz:.9},eisen:{tex:"grob",kachel:.8,rauh:.55,relief:.35,glanz:1.8},stoff:{tex:"segeltuch",kachel:1.7,rauh:1,relief:.8,glanz:.3,zweiseitig:true,durch:true},kram:{tex:"kram",kachel:32,rauh:1,relief:0,glanz:.25,durch:true,bild:true,loch:true},dinge:{tex:"dinge",kachel:32,rauh:1,relief:.9,glanz:1},fisch:{tex:"grob",kachel:.6,rauh:.3,relief:.15,glanz:3},tafel:{tex:"tafel",kachel:1,rauh:.8,relief:0,glanz:.5,bild:true},schilder:{tex:"schilder",kachel:1,rauh:.75,relief:0,glanz:.6,bild:true},karten:{tex:"karten",kachel:1,rauh:.7,relief:0,glanz:.6,bild:true}};const FOTO={putz:{tex:"foto_putz2",kachel:2.4,rauh:1,relief:.9,glanz:.5},bruchstein:{tex:"foto_stein",kachel:2.2,rauh:.95,relief:1.2,glanz:.8},quader:{tex:"foto_putz2",kachel:1.1,rauh:.95,relief:1.3,glanz:.8},balken:{tex:"foto_diele",kachel:1.7,rauh:.85,relief:1.1,glanz:1}};ART.quader=ART.bruchstein;ART.pflaster={tex:"pflaster",kachel:2.56,rauh:.8,relief:1,glanz:1};ART.platten={tex:"platten",kachel:3.2,rauh:.85,relief:1,glanz:1};ART.erde={tex:"erde",kachel:3,rauh:.95,relief:1,glanz:.6};const FEUCHT={pflaster:"1.1",platten:".9",erde:".35",eisen:"1.9"};const HOLZ=new Set(["balken","schindel"]);const DRAUSSEN=new Set((new URLSearchParams(location.search).get("foto")??"putz,bruchstein,quader,balken").split(","));export function stoff(name,bilder,innen=null,alter=null){const g=gemeinsam;const uni={...g,uKachel:{value:1},uRauh:{value:1},uRelief:{value:1},uGlanz:{value:1}};delete uni.karte;if(innen){uni.uSkalen={value:innen.skalen};uni.uHerd={value:innen.herd}}const def=innen?.hof?{DUNSTDICHTE:"0.0072",REL:"0.42",...innen.ding?{DING:1}:{}}:innen?{DUNSTDICHTE:"0.0010",INNEN:1,REL:innen.foto?"0.42":"0.0"}:{DUNSTDICHTE:"0.0072",REL:"0.0"};const bau=(frag,extra={})=>new THREE.ShaderMaterial({name,vertexShader:VERT,fragmentShader:frag,uniforms:uni,defines:{...def,...extra}});if(name==="glas"){uni.tStuben={value:bilder("stuben",true)};return bau(GLAS)}if(name==="innenglas")return bau(GLASINNEN);if(name==="glut"){uni.tLaterne={value:bilder("laterne",true)};return bau(GLUT)}if(name==="fern")return bau(FERN);if(name==="boden"){for(const[i,t]of[["","pflaster"],["2","platten"],["3","erde"]]){uni["tFarbe"+i]={value:bilder(t+"_f",true)};uni["tNormal"+i]={value:bilder(t+"_n",false)}}uni.tKarteH={value:bilder("../modelle/boden_himmel",false)};uni.tKarteL={value:bilder("../modelle/boden_lampe",false)};const k=g.karte;uni.uFeld={value:new THREE.Vector4(...k.feld)};uni.uKarte={value:new THREE.Vector2(k.himmel,k.lampe)};return bau(FRAG,{BODEN:1,...mit("spiegel")?{}:{TROCKEN:1}})}const a=(innen?.foto||!innen&&DRAUSSEN.has(name))&&FOTO[name]||(ART[name]??ART.grob);uni.uKachel.value=a.kachel;uni.uRauh.value=a.rauh;uni.uRelief.value=a.relief;uni.uGlanz.value=a.glanz;const tex=a.tex;uni.tFarbe={value:bilder(tex+(a.bild?"":"_f"),true)};uni.tNormal={value:a.bild?bilder("grob_n",false):bilder(tex+"_n",false)};if(alter){Object.assign(uni,alter);if(name==="putz"){uni.tFarbe2={value:bilder("foto_putz3_f",true)};uni.tNormal2={value:bilder("foto_putz3_n",false)}}}const m=bau(FRAG,{...a.loch?{LOCH:1}:{},...a.zweiseitig?{ZWEISEITIG:1}:{},...a.durch?{DURCHSCHEINEND:1,...innen?{}:{WIND:1}}:{},...mit("spiegel")&&innen?.hof&&!innen.ding&&FEUCHT[name]?{NASS:FEUCHT[name],...name==="eisen"?{LACHE:1}:{}}:{},.../putz|bruchstein/.test(name)?{WAND:a.kachel.toFixed(1)}:{},...alter?{ALTER:1,...name==="balken"?{HOLZ:1}:{},ROST:HOLZ.has(name)?".55":"1.0",MOOS:HOLZ.has(name)?".40":"1.0",...innen&&mit("alterweich")?{WEICH:"1.5"}:{},SALZ:HOLZ.has(name)?".3":".85",ABRIEB:HOLZ.has(name)?".75":".22",...name==="putz"?{PUTZ:1}:{},...name==="bruchstein"?{KALK:".70"}:{}}:{}});if(a.zweiseitig)m.side=THREE.DoubleSide;return m}export const NAH=NG;
