// Hero backdrop: slow "ink in water" field in the brand colours, drawn with a single fragment shader.
// Pauses when off screen; renders one still frame when reduced motion is requested.
import { WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh, Vector2, Color } from 'three';

const frag = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uInk, uTeal, uSage, uCopper;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02 + 3.1; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.2;
  vec2 m = (uMouse - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.2;
  float t = uTime * 0.045;
  float d = length(p - m);
  p += (p - m) * 0.18 * exp(-d * 1.6);              // gentle push away from the pointer
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 3.2 * r);
  vec3 col = mix(uInk, uTeal, smoothstep(0.25, 0.85, f) * 0.85);
  col = mix(col, uSage, smoothstep(0.62, 0.95, length(q)) * 0.35);
  float vein = smoothstep(0.012, 0.0, abs(f - 0.58)) * 0.55 + smoothstep(0.02, 0.0, abs(r.x - 0.52)) * 0.2;
  col = mix(col, uCopper, vein * 0.7);
  col *= 0.78 + 0.22 * smoothstep(1.6, 0.0, length((uv - 0.5) * vec2(1.4, 1.0)));  // vignette
  gl_FragColor = vec4(col, 1.0);
}`;

export function initInk(canvas, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
  } catch {
    return null; // no WebGL: the CSS background of the hero shows instead
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uRes: { value: new Vector2(1, 1) },
    uTime: { value: 0 },
    uMouse: { value: new Vector2(0.6, 0.45) },
    uInk: { value: new Color('#20282b') },
    uTeal: { value: new Color('#225b62') },
    uSage: { value: new Color('#447c74') },
    uCopper: { value: new Color('#a66846') },
  };
  const mat = new ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: frag,
  });
  scene.add(new Mesh(new PlaneGeometry(2, 2), mat));

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  };
  size();
  window.addEventListener('resize', size);

  const target = new Vector2(0.6, 0.45);
  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  let start = performance.now();
  const frame = (now) => {
    if (visible) {
      uniforms.uTime.value = (now - start) / 1000;
      uniforms.uMouse.value.lerp(target, 0.035);
      renderer.render(scene, camera);
    }
    if (!reduced) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return renderer;
}
