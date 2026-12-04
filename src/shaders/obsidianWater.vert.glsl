uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec3 pos = position;
  float wave = sin(pos.x * 1.15 + uTime * 0.9) * 0.035 + cos(pos.z * 0.95 - uTime * 0.7) * 0.03;
  pos.y += wave;
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
