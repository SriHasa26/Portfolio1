import * as THREE from 'three'

const dir = new THREE.Vector3()

/**
 * Sideways offset (stage-local x) that puts an object `depth` units in front of the camera on the
 * centre of the screen. The camera is yawed slightly along its path, so x = 0 is not centred.
 */
export function viewAxisX(camera: THREE.Camera, depth: number) {
  camera.getWorldDirection(dir)
  return (dir.x / -dir.z) * depth
}
