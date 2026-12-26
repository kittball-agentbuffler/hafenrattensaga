import*as THREE from"three";import{gemeinsam,NAH}from"./stoffe.js";import{HIMMEL}from"./himmel.glsl.js";import{staerke}from"./grafik.js";import{FINGER}from"./finger.js";import{Takt}from"./takt.js";import{Aufloesung}from"./aufloesung.js";const VOLL="varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0.0, 1.0); }";const TIEFE=`
uniform sampler2D tTiefe; uniform vec2 uNF; uniform vec2 uTan;
float weit(vec2 p) { float d = texture2D(tTiefe, p).r * 2.0 - 1.0; return 2.0 * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }
vec3 ort(vec2 p) { float z = weit(p); return vec3((p * 2.0 - 1.0) * uTan * z, -z); }`;const AO=`
varying vec2 u; uniform vec2 uPx; uniform float uRadius; ${TIEFE}
void main() {
  vec2 voll = vec2(textureSize(tTiefe, 0)), u = (floor(u * voll - .25) + .5) / voll;          // Mitte eines Bildpunkts; auf der Grenze zwischen zweien gab die Rundung Streifen auf Wasser und Pfützen
  vec3 P = ort(u); if (-P.z > 45.0 || -P.z < .1) { gl_FragColor = vec4(1.0); return; }
  vec3 l = P - ort(u - vec2(uPx.x, 0.0)), r = ort(u + vec2(uPx.x, 0.0)) - P, o = ort(u + vec2(0.0, uPx.y)) - P, n = P - ort(u - vec2(0.0, uPx.y));
  vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(n.z) < abs(o.z) ? n : o));
  float w = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, s = 0.0;
  float weg = min(uRadius / (uTan.y * -P.z) * .5, .16);
  for (int i = 0; i < 12; i++) {
    float t = (float(i) + .5) / 12.0, a = w + float(i) * 2.39996; vec2 q = u + vec2(cos(a) * uTan.y / uTan.x, sin(a)) * weg * t;
    vec3 v = ort(q); if (-v.z < .1) continue; v -= P; float d = length(v);
    s += max(dot(N, v) / max(d, 1e-3) - .08, 0.0) * smoothstep(uRadius * 1.6, uRadius * .3, d);
  }
  gl_FragColor = vec4(clamp(1.0 - s / 12.0 * 2.6, 0.0, 1.0));
}`;const HELL=`
varying vec2 u; uniform sampler2D tQ; uniform vec2 uQ;
void main() { vec3 s = vec3(0.0); for (int i = 0; i < 4; i++) { vec3 c = min(texture2D(tQ, u + (vec2(float(i & 1), float(i >> 1)) - .5) * uQ * 2.0).rgb, vec3(6.0)); float h = dot(c, vec3(.3, .59, .11)); s += c * smoothstep(.55, 1.5, h) / (1.0 + h); } gl_FragColor = vec4(s * .25, 1.0); }`;const KLEIN=`
varying vec2 u; uniform sampler2D tQ; uniform vec2 uQ;
void main() { vec3 s = texture2D(tQ, u).rgb * 4.0; for (int i = 0; i < 4; i++) s += texture2D(tQ, u + (vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0) * uQ).rgb; gl_FragColor = vec4(s / 8.0, 1.0); }`;const GROSS=`
varying vec2 u; uniform sampler2D tQ; uniform vec2 uQ; uniform float uTeil;
void main() { vec3 s = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 e = vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0; s += texture2D(tQ, u + e * uQ * .5).rgb * 2.0 + texture2D(tQ, u + (i < 2 ? vec2(e.x, 0.0) : vec2(0.0, e.x)) * uQ).rgb; } gl_FragColor = vec4(s / 12.0 * uTeil, 1.0); }`;const DUNST=`
varying vec2 u; uniform mat4 uZurWelt; uniform vec4 uNah[${NAH}]; uniform vec3 uNahFarbe[${NAH}]; uniform float uKraft, uZeit; ${TIEFE}
void main() {
  vec3 P = ort(u); float weg = length(P); vec3 d = mat3(uZurWelt) * (P / weg), A = uZurWelt[3].xyz, s = vec3(0.0);
  for (int i = 0; i < ${NAH}; i++) {
    if (uNah[i].w <= 0.0) continue;
    vec3 q = A - uNah[i].xyz; float b = dot(d, q), h2 = max(dot(q, q) - b * b, 0.0); if (h2 > 14.0) continue;
    float k = inversesqrt(h2 + .16), l = k * (atan((weg + b) * k) - atan(b * k));
    vec3 n = q + d * clamp(-b, 0.0, weg);                                                       // nächster Punkt an der Lampe: unter dem Deckel ist es heller
    float zug = .78 + .22 * sin(n.x * 1.7 + A.x * .3 + uZeit * .35) * sin(n.y * 2.3 - uZeit * .22 + n.z * 1.9);
    s += uNahFarbe[i] * uNah[i].w * l * pow(1.0 - sqrt(h2 / 14.0), 2.6) * mix(1.0, .34, smoothstep(-.35, .5, n.y)) * zug;
  }
  s *= uKraft * .030; gl_FragColor = vec4(s / (1.0 + dot(s, vec3(.3, .59, .11)) * 9.0), 1.0);      // dicht an der Lampe nicht milchig werden
}`;const SPIEGEL=`
varying vec2 u; uniform sampler2D tBild; uniform mat4 uZurWelt; uniform float uZeit, uWasser; ${TIEFE}
vec2 aufs(vec3 p) { return p.xy / (-p.z * uTan) * .5 + .5; }
void main() {
  gl_FragColor = vec4(0.0); if (texture2D(tBild, u).a > .985) return;
  vec3 P = ort(u); vec3 W = (uZurWelt * vec4(P, 1.0)).xyz, welle = vec3(sin(W.x * 7.0 + sin(W.z * 5.0)) * .010, 1.0, sin(W.z * 8.0 + sin(W.x * 6.0)) * .010); bool wasser = abs(W.y - uWasser) < .22;
  if (wasser) welle = vec3(sin(W.x * 1.3 + uZeit * .9 + 1.6 * sin(W.z * .9 - uZeit * .5)) * .030 + sin(W.x * 3.9 - uZeit * 1.7 + 1.3 * sin(W.z * 3.1)) * .022, 1.0, sin(W.z * 1.7 - uZeit * .8 + 1.5 * sin(W.x * .8)) * .032 + sin(W.z * 4.7 + uZeit * 1.9 + sin(W.x * 3.7)) * .024);      // Hafenbecken (hafenwasser.js)
  vec3 oben = transpose(mat3(uZurWelt)) * normalize(welle);
  vec3 R = reflect(normalize(P), oben); float w = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float t = .12 + .1 * w, schritt = .22 * (.8 + .4 * w), vor = 0.0; vec2 q = u; bool da = false;
  for (int i = 0; i < 22; i++) {
    vec3 p = P + R * t; if (p.z > -.1) break; q = aufs(p); if (q.x < 0.0 || q.x > 1.0 || q.y > 1.0 || q.y < 0.0) break;
    float z = weit(q), a = -p.z - z; if (a > 0.0 && a < schritt * (.35 + 1.1 * abs(R.z)) + .14) { da = true; break; }
    vor = t; t += schritt; schritt *= 1.24;
  }
  if (!da) { if (wasser) return;                                                                                    // nichts getroffen: vielleicht der Himmel über dem Horizont, mit Wolken und Mond
    q = aufs(P + R * 900.0); if (R.z > -.02 || q.x < 0.0 || q.x > 1.0 || q.y > 1.0 || q.y < 0.0 || weit(q) < 600.0) return; t = 47.0;
  }
  float a = vor, b = t; if (da) for (int i = 0; i < 4; i++) { float m = (a + b) * .5; vec3 p = P + R * m; q = aufs(p); if (-p.z > weit(q)) b = m; else a = m; }
  vec3 c = min(texture2D(tBild, q).rgb, vec3(3.0)); vec2 r = smoothstep(vec2(0.0), vec2(.10), q) * smoothstep(vec2(1.0), vec2(.86), q);
  float k = r.x * r.y * smoothstep(64.0, 30.0, t); gl_FragColor = vec4(c * k, k);
}`;const ENDE=`
varying vec2 u; uniform sampler2D tGlut; uniform float uGlut; uniform sampler2D tBild, tAO; uniform vec2 uPx; uniform float uStark; uniform vec3 uFarbe; uniform sampler2D tDunst, tSpiegel; uniform vec3 uMehr; uniform vec4 uNebel; uniform float uZeit; uniform mat4 uZurWelt; ${TIEFE} ${HIMMEL}
void main() {
  vec4 b = texture2D(tBild, u); float z = weit(u), s = 0.0, g = 0.0;
  for (int i = -2; i <= 1; i++) for (int j = -2; j <= 1; j++) {
    vec2 q = u + (vec2(float(i), float(j)) + .5) * uPx; float k = max(0.0, 1.0 - abs(weit(q) - z) / (.03 + z * .02)) + 1e-3; s += texture2D(tAO, q).r * k; g += k;
  }
  if (uMehr.y > 0.0 && b.a < .985) {                                                            // nasser Boden: senkrecht verwischt, wie Licht auf rauem Stein
    vec4 r = vec4(0.0); for (int i = 0; i < 5; i++) for (int j = 0; j < 4; j++) r += texture2D(tSpiegel, u + vec2(float(j) - 1.5, float(i) - 2.0) * uPx) * .05;
    float m = (1.0 - b.a) * uMehr.y; b.rgb = b.rgb * (1.0 - .55 * m * r.a) + r.rgb * m;
  }
  if (uNebel.z > 0.0 && uMehr.x > 0.0) {                                                        // Talnebel: unten dicht, nach oben dünn, in ziehenden Schichten. Fängt erst in der Ferne an, der Weg bleibt klar
    vec3 P = ort(u); float weg = length(P); vec3 d = mat3(uZurWelt) * (P / weg), A = uZurWelt[3].xyz; float l = min(weg, 700.0) - uNebel.w;
    if (l > 0.0) {
      float k = 1.0 / uNebel.y, dy = abs(d.y) < 1e-3 ? 1e-3 : d.y, h = A.y + d.y * uNebel.w - uNebel.x; vec3 W = A + d * (l + uNebel.w);
      float t = uNebel.z * exp(-h * k) * (1.0 - exp(-dy * k * l)) / (dy * k), zug = rausch(vec2(W.x * .011 + W.z * .006 + uZeit * .012, W.y * .16 + W.z * .009)) + .5 * rausch(vec2(W.x * .03 - uZeit * .02, W.y * .33 + W.z * .02));
      float a = min(1.0 - exp(-max(t, 0.0) * (.35 + 1.1 * zug)), .86); b.rgb = mix(b.rgb, dunstfarbe(d) * 1.12, a);
    }
  }
  float ao = pow(s / g, uStark); float hell = dot(b.rgb, vec3(.3, .59, .11));
  gl_FragColor = vec4(b.rgb * mix(mix(vec3(ao), vec3(1.0), .12 * vec3(1.0, .5, .25)), vec3(1.0), smoothstep(.35, .9, hell)) + texture2D(tGlut, u).rgb * uGlut * (1.0 - .88 * smoothstep(.18, .75, hell)) + texture2D(tDunst, u).rgb * uMehr.x, 1.0);     // Flammen bleiben hell, Schatten im Kerzenlicht sind warm
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // Farbabstimmung nach allem anderen: x Farbkraft, y Kontrast, z Wärme. (1, 1, 0) lässt das Bild, wie es ist
  vec3 c = gl_FragColor.rgb; float g2 = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g2), c, uFarbe.x); c = (c - .32) * uFarbe.y + .32; c *= 1.0 + uFarbe.z * vec3(.16, .02, -.20);
  // Farbstimmung: Schatten ins Blaugrüne, Mitten und Lichter ins Honiggelbe, dazu ein Hauch mehr Tiefe. Die Helligkeit bleibt
  float h3 = dot(c, vec3(.3, .59, .11)); vec3 f = c * mix(vec3(.90, 1.0, 1.16), vec3(1.045, 1.0, .925), smoothstep(.03, .42, h3)); f = mix(vec3(dot(f, vec3(.3, .59, .11))), f, 1.10); f += (f - .30) * .06 * smoothstep(.10, .35, h3);
  c = mix(c, f, uMehr.z); c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.0;      // gegen Stufen im Nachthimmel
  gl_FragColor.rgb = clamp(c, 0.0, 1.0);
}`;export class Schatten{constructor(renderer,szene,kamera){Object.assign(this,{renderer,szene,kamera,an:true});const g=renderer.getDrawingBufferSize(new THREE.Vector2);this.bild=new THREE.WebGLRenderTarget(g.x,g.y,{type:THREE.HalfFloatType,samples:FINGER?2:4,depthTexture:new THREE.DepthTexture(g.x,g.y,THREE.UnsignedIntType)});this.ao=new THREE.WebGLRenderTarget(g.x>>1,g.y>>1,{depthBuffer:false});const t={tTiefe:{value:this.bild.depthTexture},uNF:{value:new THREE.Vector2},uTan:{value:new THREE.Vector2},uPx:{value:new THREE.Vector2}};const s=(fragmentShader,uniforms)=>new THREE.ShaderMaterial({vertexShader:VOLL,fragmentShader,uniforms,depthTest:false,depthWrite:false});this.mAO=s(AO,{...t,uRadius:{value:.42}});this.mAO.toneMapped=false;this.mEnde=s(ENDE,{...t,tBild:{value:this.bild.texture},tAO:{value:this.ao.texture},uStark:{value:1.25},tGlut:{value:null},uGlut:{value:.24},uFarbe:{value:new THREE.Vector3(1,1,0)},tDunst:{value:null},tSpiegel:{value:null},uMehr:{value:new THREE.Vector3}});const q=(f,mehr={})=>{const m=s(f,{tQ:{value:null},uQ:{value:new THREE.Vector2},uTeil:{value:1}});m.toneMapped=false;return Object.assign(m,mehr)};this.stufen=[4,8,16,32].map(t2=>Object.assign(new THREE.WebGLRenderTarget(Math.ceil(g.x/t2),Math.ceil(g.y/t2),{type:THREE.HalfFloatType,depthBuffer:false}),{teiler:t2}));this.mHell=q(HELL);this.mKlein=q(KLEIN);this.mGross=q(GROSS,{blending:THREE.AdditiveBlending,transparent:true});this.mEnde.uniforms.tGlut.value=this.stufen[0].texture;this.gleiten=FINGER?new Takt:new Aufloesung;this.zurWelt={value:new THREE.Matrix4};const halb=()=>new THREE.WebGLRenderTarget(g.x>>1,g.y>>1,{type:THREE.HalfFloatType,depthBuffer:false});this.dunst=halb();this.spiegel=halb();this.mDunst=s(DUNST,{...t,uZurWelt:this.zurWelt,uNah:gemeinsam.uNah,uNahFarbe:gemeinsam.uNahFarbe,uKraft:{value:1},uZeit:gemeinsam.uZeit});this.mSpiegel=s(SPIEGEL,{...t,uZurWelt:this.zurWelt,tBild:{value:this.bild.texture},uZeit:gemeinsam.uZeit,uWasser:gemeinsam.uWasser});for(const m of[this.mDunst,this.mSpiegel])m.toneMapped=false;Object.assign(this.mEnde.uniforms,{tDunst:{value:this.dunst.texture},tSpiegel:{value:this.spiegel.texture},uZurWelt:this.zurWelt,uNebel:gemeinsam.uNebel,uZeit:gemeinsam.uZeit,uDicht:gemeinsam.uDicht,uAbend:gemeinsam.uAbend});this.mEnde.defines={DUNSTDICHTE:"0.0072"};this.flaeche=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.mAO);this.flaeche.frustumCulled=false;this.buehne=new THREE.Scene;this.buehne.add(this.flaeche);this.g=new THREE.Vector2;this.t=t}vorbereiten(w){for(const[m,z]of[[this.mAO,this.ao],[this.mDunst,this.dunst],[this.mSpiegel,this.spiegel],[this.mHell,this.stufen[0]],[this.mKlein,this.stufen[1]],[this.mGross,this.stufen[1]],[this.mEnde,null]]){this.flaeche.material=m;w.programme(this.buehne,z)}}malen(){const{renderer:r,kamera:k,g,t}=this;if(!this.an){r.setRenderTarget(null);r.render(this.szene,k);return}r.getDrawingBufferSize(g);this.gleiten.bild();g.multiplyScalar(this.gleiten.teil).floor();if(g.x!==this.bild.width||g.y!==this.bild.height){this.bild.setSize(g.x,g.y);for(const z of[this.ao,this.dunst,this.spiegel])z.setSize(g.x>>1,g.y>>1);for(const s of this.stufen)s.setSize(Math.ceil(g.x/s.teiler),Math.ceil(g.y/s.teiler))}t.uNF.value.set(k.near,k.far);const h=Math.tan(k.fov*Math.PI/360);t.uTan.value.set(h*k.aspect,h);t.uPx.value.set(2/g.x,2/g.y);r.setRenderTarget(this.bild);r.render(this.szene,k);r.info.autoReset=false;this.flaeche.material=this.mAO;r.setRenderTarget(this.ao);r.render(this.buehne,k);r.autoClear=false;if(!(FINGER&&this.gleiten.stufe>2)&&this.leute?.bild(k))r.render(this.leute.szene,k);const M=this.mEnde.uniforms.uMehr.value.set(staerke("dunstlicht"),staerke("spiegel","spiegelung"),staerke("stimmung"));this.zurWelt.value.copy(k.matrixWorld);const voll=(m,nach)=>{this.flaeche.material=m;r.setRenderTarget(nach);r.render(this.buehne,k)};if(M.x>0)voll(this.mDunst,this.dunst);if(M.y>0)voll(this.mSpiegel,this.spiegel);gemeinsam.uWasser.value=-999;if(this.mEnde.uniforms.uGlut.value>0){const Z=this.stufen,zieh=(m,von,nach)=>{m.uniforms.tQ.value=von.texture;m.uniforms.uQ.value.set(1/von.width,1/von.height);this.flaeche.material=m;r.setRenderTarget(nach);r.render(this.buehne,k)};zieh(this.mHell,this.bild,Z[0]);for(let i=1;i<4;i++)zieh(this.mKlein,Z[i-1],Z[i]);for(let i=3;i>0;i--)zieh(this.mGross,Z[i],Z[i-1])}r.autoClear=true;this.flaeche.material=this.mEnde;r.setRenderTarget(null);r.render(this.buehne,k);r.info.autoReset=true}}
