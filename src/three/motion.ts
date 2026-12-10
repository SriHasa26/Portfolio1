/** Camera speed signals that drive the motion blur. */
export const motion = {
  /** scroll travel, progress-units per second */
  speed: 0,
  /** the camera's smoothed position along the path, 0..1 */
  t: 0,
  /** dolly travel through a door, dolly-units per second */
  dolly: 0,
}
