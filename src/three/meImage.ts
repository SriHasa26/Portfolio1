import * as THREE from 'three'
import { isMobile } from '../lib/perf'

export interface Cutout {
  texture: THREE.Texture
  /** width / height of the cut-out, exact */
  aspect: number
}

/**
 * Loads the transparent cut-out of the owner (made at the photo's native resolution by
 * scripts/make-cutout.py): the lossless PNG on desktop, the lighter WebP on phones.
 * Returns null if the file is missing: nothing is shown then.
 */
export async function loadCutout(renderer: THREE.WebGLRenderer): Promise<Cutout | null> {
  const url = isMobile() ? '/me-cutout.webp' : '/me-cutout.png'
  try {
    const texture = await new THREE.TextureLoader().loadAsync(url)
    const img = texture.image as HTMLImageElement
    texture.colorSpace = THREE.SRGBColorSpace // photo is sRGB
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    // premultiplied alpha: filtering never mixes in background-coloured texels (no hair halos)
    texture.premultiplyAlpha = true
    texture.needsUpdate = true
    return { texture, aspect: img.naturalWidth / img.naturalHeight }
  } catch {
    return null
  }
}
