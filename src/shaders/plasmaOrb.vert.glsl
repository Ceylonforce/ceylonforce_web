uniform float uTime;
uniform float uShatter;
uniform float uHold;
uniform vec2 uMouse;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vNoise;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3D(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

void main() {
  vLocalPos = position;
  float n1 = noise3D(position * 2.2 + vec3(uTime * 0.45, -uTime * 0.3, uTime * 0.25));
  float n2 = noise3D(position * 4.5 - vec3(uTime * 0.6, uTime * 0.35, -uTime * 0.4));
  float n = n1 * 0.65 + n2 * 0.35;
  vNoise = n;

  // Organic breathing + magnetic cursor warp + shatter burst on Phase 02
  float disp = (n - 0.5) * (0.24 + uHold * 0.35 + uShatter * 0.72);
  vec3 mousePull = vec3(uMouse.x, uMouse.y, 0.0) * 0.22 * max(0.0, dot(normalize(position), normalize(vec3(uMouse.x, uMouse.y, 0.6))));
  vec3 displaced = position + normal * disp + mousePull;

  vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = worldPosition.xyz;
  vNormal = normalize(normalMatrix * normal);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
