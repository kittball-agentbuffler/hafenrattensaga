export const HIMMEL=`
uniform float uDicht;
uniform float uAbend;
const vec3 SONNE = vec3(-0.99428, 0.02093, -0.10466);
vec3 himmel(vec3 d) {
  float z = clamp(d.y, 0.0, 1.0);
  float s = clamp(dot(d, SONNE), 0.0, 1.0);
  float t = 1.0 - exp(-z * 3.2);
  vec3 c = mix(vec3(.105, .150, .235), vec3(.020, .045, .115), t) * mix(vec3(1.0), vec3(.30, .32, .42), uAbend);
  c += vec3(.42, .20, .22) * mix(vec3(1.0), vec3(.17, .11, .14), uAbend) * s * s * exp(-z * 4.5);
  c += vec3(1.25, .50, .16) * mix(vec3(1.0), vec3(.50, .33, .22), uAbend) * pow(s, 6.0) * exp(-z * 11.0);
  return c;
}
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rausch(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * rausch(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float luma3(vec3 c) { return dot(c, vec3(.3, .59, .11)); }

vec3 dunstfarbe(vec3 d) {
  vec3 h = normalize(vec3(d.x, max(d.y, 0.0) * .5 + .05, d.z));
  vec3 c = himmel(h) * .60; return mix(c, vec3(luma3(c)) * vec3(1.05, .98, 1.0), .22);
}
vec3 dunst(vec3 c, vec3 auge, vec3 ort) {
  vec3 v = ort - auge; float l = length(v);
  float hoch = exp(-max(ort.y - 2.0, 0.0) * .035);
  float f = 1.0 - exp(-l * DUNSTDICHTE * uDicht * hoch);
  return mix(c, dunstfarbe(v / l), f);
}
`;
