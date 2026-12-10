import { BlendFunction, Effect } from 'postprocessing'
import { Uniform } from 'three'

const fragment = /* glsl */ `
  uniform float strength;
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 dir = uv - 0.5;
    vec4 sum = vec4(0.0);
    float total = 0.0;
    for (int i = 0; i < 8; i++) {
      float t = float(i) / 7.0;
      float w = 1.0 - t * 0.6;
      sum += texture2D(inputBuffer, uv - dir * strength * t) * w;
      total += w;
    }
    outputColor = sum / total;
  }
`

/** Radial "push-in" blur; strength is driven by camera speed. */
export class ZoomBlurEffect extends Effect {
  constructor() {
    super('ZoomBlurEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([['strength', new Uniform(0)]]),
    })
  }
  set strength(v: number) {
    this.uniforms.get('strength')!.value = v
  }
}
