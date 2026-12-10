import { BlendFunction, Effect } from 'postprocessing'
import { Uniform } from 'three'

const fragment = /* glsl */ `
  uniform float time;
  uniform float strength;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 p = uv * resolution + vec2(time * 61.0, time * 37.0);
    float n = fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    // multiplicative, so it stays well-behaved on over-bright (HDR) pixels
    outputColor = vec4(inputColor.rgb * (1.0 + (n - 0.5) * strength), inputColor.a);
  }
`

/** Animated film grain. */
export class GrainEffect extends Effect {
  constructor(strength = 0.3) {
    super('GrainEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([
        ['time', new Uniform(0)],
        ['strength', new Uniform(strength)],
      ]),
    })
  }

  update(_renderer: unknown, _inputBuffer: unknown, deltaTime = 0) {
    this.uniforms.get('time')!.value += deltaTime
  }
}
