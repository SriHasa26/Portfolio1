export const particleVertex = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec3 aA;      // "PORTFOLIO"
  attribute vec3 aB;      // "SRI HASA"
  attribute vec2 aRand;

  uniform float uAssemble;
  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  uniform float uViewH;
  uniform vec2 uMouse;
  uniform float uRadius;
  uniform float uStrength;

  varying float vAlpha;

  const float PI = 3.14159265;
  float ease(float x) { return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

  void main() {
    // per-particle staggered progress
    float a = ease(clamp((uAssemble - aRand.x * 0.45) / 0.55, 0.0, 1.0));
    float m = ease(clamp((uMorph - aRand.y * 0.45) / 0.55, 0.0, 1.0));

    vec3 p = mix(mix(aScatter, aA, a), aB, m);

    // swirl / arc while particles are in flight
    float flight = sin(a * PI) + sin(m * PI);
    p.xy += vec2(sin(uTime * 1.3 + aRand.x * 20.0), cos(uTime * 1.1 + aRand.y * 20.0)) * 0.03 * flight;
    p.z += (aRand.x - 0.5) * 0.12 * flight;

    // subtle shimmer once settled
    p.xy += vec2(sin(uTime * 0.8 + aRand.x * 40.0), cos(uTime * 0.9 + aRand.y * 40.0)) * 0.0012;

    // mouse repulsion (local units, text plane)
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float f = smoothstep(uRadius, 0.0, dist);
    p.xy += normalize(d + 1e-5) * f * uStrength;
    p.z += f * uStrength * 1.5;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float tw = 0.75 + 0.25 * sin(uTime * 2.0 + aRand.x * 60.0);
    // world-size -> pixel-size
    gl_PointSize = uSize * (0.7 + aRand.y * 0.6) * tw * 0.5 * projectionMatrix[1][1] * uViewH / -mv.z;
    vAlpha = mix(0.25, 0.95, a) * (0.55 + 0.45 * aRand.y) * tw;
  }
`

export const particleFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float s = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor * (0.8 + s * 0.6), vAlpha * s);
  }
`
