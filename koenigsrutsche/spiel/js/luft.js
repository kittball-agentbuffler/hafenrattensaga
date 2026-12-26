import*as THREE from"three";import{HIMMEL}from"./himmel.glsl.js";import{gemeinsam}from"./stoffe.js";import{mit}from"./grafik.js";import{ferne,gewaesser,DOMFEUER,HAFEN,MOND}from"./ferne.js";import{funkenflug}from"./funkenflug.js";import{hafenwasser}from"./hafenwasser.js";const KOPF=`
attribute vec4 iOrt; attribute vec4 iArt; varying vec2 vU; varying vec4 vA; varying vec3 vW; uniform float uZeit;
`;function schilder(liste,vert,frag,uni,additiv,reihenfolge,deckt=false){const g=new THREE.InstancedBufferGeometry;g.setAttribute("position",new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute("iOrt",new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap(l=>[...l.ort,l.gross])),4));g.setAttribute("iArt",new THREE.InstancedBufferAttribute(new Float32Array(liste.flatMap(l=>l.art)),4));g.instanceCount=liste.length;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:KOPF+vert,fragmentShader:`uniform float uZeit; uniform vec2 uSchein; varying vec2 vU; varying vec4 vA; varying vec3 vW;
${HIMMEL}
${frag}`,uniforms:uni,defines:{DUNSTDICHTE:"0.0072"},transparent:true,depthWrite:false,blending:THREE.CustomBlending,...deckt?{blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}:additiv?{blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}:{blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));m.frustumCulled=false;m.renderOrder=reihenfolge;return m}const V_AUFRECHT=`void main() { vU = position.xy; vA = iArt;
  vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
  vec3 w = iOrt.xyz + r * position.x * iOrt.w * .62 + vec3(0, 1, 0) * (position.y * 1.75 - .28) * iOrt.w; vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`;const V_HOF=`void main() { vU = position.xy * vec2(1., 2.) - vec2(0., 1.); vA = iArt; vec4 v = viewMatrix * vec4(iOrt.xyz, 1.0);
  float l = length(v.xyz); vW = iOrt.xyz; v.xyz *= 1.0 + .14 / l; v.xy += vU * iOrt.w * (1.0 + l * .012); gl_Position = projectionMatrix * v; }`;const V_RAUCH=`void main() {
  float t = fract(uZeit * iArt.y + iArt.x); float a = iArt.x * 40.0 + floor(uZeit * iArt.y + iArt.x) * 3.1;
  vU = position.xy * vec2(1., 2.) - vec2(0., 1.); float c = cos(a + t * 1.2), s = sin(a + t * 1.2);
  vec2 q = vec2(vU.x * c - vU.y * s, vU.x * s + vU.y * c) * iOrt.w * (.35 + 1.5 * t);
  vec3 w = iOrt.xyz + vec3(1.1, 3.4, .5) * iArt.w * t * iOrt.w + vec3(sin(a) * .3, 0., cos(a) * .3) * t * iOrt.w;
  vec4 v = viewMatrix * vec4(w, 1.0); v.xy += q; vW = w; vA = vec4(t, iArt.z, a, -v.z);
  gl_Position = projectionMatrix * v; }`;const F_FLAMME=`const float STARK = .5;
void main() {
  vec2 u = vU; float y = u.y; float z = uZeit * 1.0 + vA.x * 17.0;
  float n = fbm(vec2(u.x * 2.2 + vA.x * 9.0, y * 2.4 - z * 2.1)); float n2 = fbm(vec2(u.x * 5.0 - vA.x * 5.0, y * 4.5 - z * 3.3));
  float x = u.x + (n - .47) * 1.1 * y + (n2 - .47) * .35 * y;
  float form = (1.0 - y) * .75 + .06; float k = 1.0 - smoothstep(form * .25, form, abs(x));
  k *= smoothstep(0.0, .10, y) * smoothstep(1.0, .55, y + (n2 - .5) * .7);
  k = pow(clamp(k * (.55 + n), 0.0, 1.0), 1.25);
  // Außen dunkles Rot, innen Gelb, dazwischen züngeln dunklere Fäden. Die Flamme verdeckt, was hinter ihr liegt: Nur dazugezählt würde sie vor hellem Stein weiß
  float zunge = fbm(vec2(u.x * 7.0 + vA.x * 13.0 + (n - .5) * 1.6, y * 3.2 - z * 2.6)); float w = clamp(k * 1.05 - y * .28 + (zunge - .48) * .9, 0.0, 1.0);
  vec3 c = mix(vec3(.30, .030, .003), vec3(.80, .17, .014), smoothstep(.05, .45, w)); c = mix(c, vec3(1.0, .40, .050), smoothstep(.40, .75, w)); c = mix(c, vec3(1.15, .68, .19), smoothstep(.74, 1.0, w));
  float l = length(vW - cameraPosition), st = uSchein.y * vA.y * exp(-l * .004), da = smoothstep(.02, .38, k);
  gl_FragColor = vec4(c * STARK * da * st, da * .82);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const F_KERZE=`void main() {
  float y = vU.y, x = vU.x + .16 * y * sin(uZeit * 3.1 + vA.x * 40.0) * rausch(vec2(uZeit * 1.7, vA.x * 90.0));
  float form = .30 * sqrt(clamp(y * 5.0, 0.0, 1.0)) * pow(1.0 - y, .8); float k = 1.0 - smoothstep(form * .35, form + .02, abs(x)); k *= smoothstep(1.0, .8, y);
  gl_FragColor = vec4(mix(vec3(1.0, .50, .12), vec3(1.0, .86, .55), k * smoothstep(.0, .35, y)) * k * 2.4 * uSchein.y, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;const F_HOF=`void main() {
  float d = length(vU); float a = pow(max(1.0 - d, 0.0), 2.6) * .20 + exp(-d * d * 90.0) * .55;
  float l = length(vW - cameraPosition);
  gl_FragColor = vec4(vA.rgb * a * vA.a * uSchein.x * (.95 + .05 * sin(uZeit * 7.0 + vW.x * 9.0)) * smoothstep(.2, 1.6, l), 1.0);
  #include <colorspace_fragment>
}`;const F_RAUCH=`void main() {
  float d = length(vU); if (d > 1.0) discard;
  float n = fbm(vU * 1.6 + vA.z); float a = smoothstep(1.0, .15, d + (n - .5) * .9) * smoothstep(0.0, .12, vA.x) * pow(1.0 - vA.x, 1.4) * vA.y * smoothstep(.4, 2.5, vA.w);
  vec3 c = mix(vec3(.10, .115, .15), vec3(.42, .24, .12), pow(1.0 - vA.x, 5.0) * .8);
  c = dunst(c, cameraPosition, vW);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a);
}`;export function ortsWeite(name,daten){if(name==="kettenkai")return{netze:[hafenwasser(-1.4,daten)],nebel:new THREE.Vector4(-1.4,5,.0035,45)};if(name==="stadtmauer")return{netze:mit("ferne")?[ferne(new THREE.Matrix4().makeRotationY(25*Math.PI/180).setPosition(30,-14,-20)),gewaesser(-20.6,[40,-10],12)]:[],nebel:new THREE.Vector4(-19,9,.01,25)};return{netze:[],nebel:null}}export function ortsLampen(liste,p){const l=(liste??[]).map(l2=>[(l2.x-p.x)**2+(l2.y-p.y)**2+(l2.z-p.z)**2,l2]).sort((a,b)=>a[0]-b[0]),n=gemeinsam.uNah.value.length,weit=l[n]?.[0]??1e9;gemeinsam.uNah.value.forEach((v,i)=>{const e=l[i];if(!e){v.w=0;return}v.set(e[1].x,e[1].y,e[1].z,e[1].w*.27*Math.min(1,(Math.sqrt(weit)-Math.sqrt(e[0]))/2));gemeinsam.uNahFarbe.value[i].set(1,.56,.24)})}export function luft(daten,uZeit){const uni={uZeit,uSchein:gemeinsam.uSchein,uAbend:gemeinsam.uAbend,uDicht:gemeinsam.uDicht},g=new THREE.Group,strasse=!!daten.weg;if(strasse&&mit("ferne")){g.add(ferne());if(mit("hafen"))g.add(gewaesser(HAFEN,[-57,14.7],5,[86,274]));daten={...daten,lichter:daten.lichter.map(l=>l.art==="domfeuer"?{...l,ort:DOMFEUER.toArray(),gross:17}:l)}}if(mit("funken")&&(strasse||daten.lichter.length))g.add(funkenflug(daten,!strasse));const feuer=daten.lichter.filter(l=>l.art==="feuer"||l.art==="domfeuer");g.add(schilder(feuer.flatMap((l,i)=>[0,1].map(k=>({ort:[l.ort[0]+(k-.5)*.1*l.gross,l.ort[1],l.ort[2]],gross:l.gross*(k?.8:1),art:[i*.37+k*.5,l.art==="domfeuer"?1.3:1,0,0]}))),V_AUFRECHT,F_FLAMME,uni,true,5,true));const kerzen=daten.lichter.filter(l=>l.art==="kerze");if(kerzen.length)g.add(schilder(kerzen.map((l,i)=>({ort:l.ort,gross:l.gross,art:[i*.37,.9,0,0]})),V_AUFRECHT,F_KERZE,uni,true,5));const hof=daten.lichter.filter(l=>(l.staerke>0||l.art==="domfeuer")&&l.art!=="tuer"&&!l.still).map(l=>({ort:l.ort,gross:l.art==="feuer"?1.9:l.art==="domfeuer"?60:l.art==="glut"?.6:l.art==="kerze"?.34:l.art==="fern"?3*Math.sqrt(l.staerke*l.gross):.95*Math.sqrt(l.staerke),art:l.art==="feuer"?[1,.4,.11,.5]:l.art==="domfeuer"?[1,.36,.08,.35]:l.art==="glut"?[1,.25,.05,.3]:l.art==="kerze"?[1,.55,.2,.4]:l.art==="raum"?[1,.55,.2,.4]:[1,.56,.22,.62]}));g.add(schilder(hof,V_HOF,F_HOF,uni,true,6));const rauch=[];const fahne=(ort,gross,dichte,tempo,n,hoch)=>{for(let i=0;i<n;i++)rauch.push({ort,gross,art:[i/n+Math.random()*.04,tempo,dichte,hoch]})};for(const l of daten.lichter){if(Math.abs(l.ort[0])>100)continue;if(l.art==="feuer"&&daten.rauch.length)fahne([l.ort[0],l.ort[1]+.5,l.ort[2]],.55,.28,.16,9,1.4);if(l.art==="dampf")fahne(l.ort,.3,.3,.22,7,.9);if(l.art==="glut")fahne([l.ort[0],l.ort[1]+.1,l.ort[2]],.26,.2,.2,6,1.2)}for(const r of daten.rauch)fahne(r.ort,1.1*r.gross,.34,.07,9,1.6);g.add(schilder(rauch,V_RAUCH,F_RAUCH,uni,false,4));return g}const F_HIMMEL_ALT=`uniform float uZeit; varying vec3 vD; ${HIMMEL}
    void main() { vec3 d = normalize(vD); vec3 c = himmel(d); float y = max(d.y, 0.0);
      vec2 p = d.xz / (y + .16); float n = fbm(p * 1.1 + vec2(uZeit * .004, 0.0)), n2 = fbm(p * 2.7 + 4.0 + vec2(uZeit * .006, 0.0));
      float w = smoothstep(.46, .78, n * .72 + n2 * .33) * smoothstep(.0, .12, y);
      float s = clamp(dot(d, SONNE), 0.0, 1.0);
      vec3 wolke = mix(vec3(.035, .05, .085), vec3(.75, .30, .16), pow(s, 2.5) * exp(-y * 3.0)) * mix(vec3(1.0), vec3(.42, .36, .42), uAbend); c = mix(c, wolke, w * .75);
      vec2 st = d.xz / (y + .3) * 60.0; vec2 zi = floor(st); float h = hash(zi);
      float stern = step(.985, h) * smoothstep(.12, .0, length(fract(st) - .5)) * smoothstep(.25, .7, y) * (1.0 - w) * (.6 + .4 * sin(uZeit * 2.0 + h * 90.0));
      c += vec3(.55, .6, .7) * stern * (.5 + .5 * uAbend);
      c = mix(c, dunstfarbe(d), smoothstep(.03, -.01, d.y));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;const F_HIMMEL=`uniform float uZeit; uniform vec3 uMond; varying vec3 vD; ${HIMMEL}
    float decke(vec2 p) { float q = fbm(p * .55 + vec2(uZeit * .0025, 3.0)); return fbm(p * vec2(.95, 1.5) + q * 1.7 + vec2(uZeit * .006, uZeit * .002)); }
    void main() { vec3 d = normalize(vD); vec3 c = himmel(d); float y = max(d.y, 0.0), s = clamp(dot(d, SONNE), 0.0, 1.0), nacht = .5 + .5 * uAbend;
      // Mond: nicht ganz voll, mit Meeren und einem Hof im Dunst
      float mw = acos(clamp(dot(d, uMond), -1.0, 1.0)), hof = exp(-mw * 9.0) * .16 + exp(-mw * 30.0) * .30; c += vec3(.42, .52, .72) * hof * nacht * .55;
      vec3 mx = normalize(cross(vec3(0.0, 1.0, 0.0), uMond)), my = cross(uMond, mx); vec2 m = vec2(dot(d, mx), dot(d, my)) / .033; float mr = length(m), scheibe = smoothstep(1.0, .955, mr) * step(0.0, dot(d, uMond));
      // Sterne, dichter in einem Band quer über den Himmel
      vec2 st = d.xz / (y + .3) * 60.0; vec2 zi = floor(st); float h = hash(zi), band = exp(-pow(dot(d, vec3(.42, .25, .87)) * 3.2, 2.0));
      float stern = smoothstep(.990 - .010 * band, 1.0, h) * smoothstep(.10, .0, length(fract(st) - .5 - (vec2(hash(zi + 3.0), hash(zi + 8.0)) - .5) * .6)) * smoothstep(.10, .5, y) * (.65 + .35 * sin(uZeit * (1.0 + 3.0 * fract(h * 77.0)) + h * 900.0));
      c += (mix(vec3(.60, .70, 1.0), vec3(1.0, .80, .60), fract(h * 531.0)) * stern * 1.8 + vec3(.020, .024, .042) * band * smoothstep(.3, .75, fbm(d.xz * 5.0 / (y + .5))) * smoothstep(.15, .6, y)) * nacht * (1.0 - s * .8) * (1.0 - scheibe);
      if (scheibe > 0.0) { vec3 K = vec3(m, sqrt(max(1.0 - mr * mr, 0.0))); float tag = smoothstep(-.05, .42, dot(K, normalize(vec3(-.62, -.10, .78)))), meer = smoothstep(.40, .66, fbm(m * 1.5 + 4.0)); c = mix(c, mix(c * .95, vec3(.92, .90, .82) * .50 * (1.0 - .52 * meer) * (.93 + .14 * rausch(m * 9.0)), tag), scheibe); }      // die Schattenseite bleibt Himmel
      // Wolken ziehen, ihr Rand brennt zur Sonne hin und schimmert am Mond
      if (y > .004) { vec2 p = d.xz / (y + .16); float n = decke(p) + (rausch(p * 9.0 + uZeit * .01) - .5) * .045, w = smoothstep(.47, .72, n) * smoothstep(.0, .10, y);
        if (w > .003) { float n2 = decke(p + SONNE.xz * .22), rand = clamp((n - n2) * 4.2 + .38, 0.0, 1.0), dick = smoothstep(.52, .82, n);
          vec3 glut = mix(vec3(1.05, .42, .20), vec3(.62, .22, .24), smoothstep(.0, .45, y)) * mix(vec3(1.0), vec3(.46, .38, .46), uAbend) * pow(.5 + .5 * dot(d, SONNE), 2.2) * exp(-y * 1.5);
          vec3 wolke = mix(vec3(.050, .062, .105), vec3(.026, .032, .060), dick) * mix(1.15, .62, uAbend) + glut * (.16 + .95 * rand * rand) + vec3(.50, .60, .82) * exp(-mw * 6.0) * (.25 + rand) * (1.0 - dick) * .30 * nacht;
          c = mix(c, wolke, w * mix(.90, .72, scheibe)); } }
      c = mix(c, dunstfarbe(d), smoothstep(.03, -.01, d.y));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;export function himmelskuppel(uZeit){const m=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uZeit,uAbend:gemeinsam.uAbend,uDicht:gemeinsam.uDicht},defines:{DUNSTDICHTE:"0.0072"},vertexShader:"varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }",fragmentShader:mit("himmel")?F_HIMMEL:F_HIMMEL_ALT}));m.material.uniforms.uMond={value:MOND};m.frustumCulled=false;m.renderOrder=1;return m}
