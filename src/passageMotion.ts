import { CatmullRomCurve3, Euler, MathUtils, Quaternion, Vector3 } from 'three'

export const STEP_COUNT = 12
export const RISE = .175
export const TREAD = .34
export const LANDING = STEP_COUNT * RISE
export const DOOR_Z = -6.15
const EYE_HEIGHT = 1.64

const path = new CatmullRomCurve3([
  [0, 0, 4.2], [0, 0, 1.15], [0, .09, .17], [0, .67, -.97],
  [0, 1.49, -2.59], [0, 2.02, -3.72], [0, LANDING, -4.48],
  [0, LANDING, -5.32], [0, LANDING, -7.05], [0, LANDING, -8.6],
].map(([x,y,z]) => new Vector3(x,y + EYE_HEIGHT,z)))
path.arcLengthDivisions = 1024
path.updateArcLengths()

// Integrate a quintic speed ramp. Both acceleration and velocity are
// continuous at each join, including the slow approach to the door.
function speedIntegral(progress: number, start: number, end: number) {
  const t = MathUtils.clamp((progress - start) / (end - start), 0, 1)
  return (end - start) * t**4 * (2.5 - 3*t + t*t) + Math.max(progress - end, 0)
}

function travel(progress: number) {
  return 1.22 * speedIntegral(progress, 0, .14)
    - 1.11 * speedIntegral(progress, .60, .81)
    + 2.58 * speedIntegral(progress, .89, .94)
    - 2.69 * speedIntegral(progress, .975, 1)
}

const length = travel(1)
const openingPitch = new Quaternion().setFromEuler(new Euler(.125, 0, 0))
const landingPitch = new Quaternion().setFromEuler(new Euler(-.012, 0, 0))
const galleryPitch = new Quaternion().setFromEuler(new Euler(.028, 0, 0))
const cursorRotation = new Quaternion()
const cursorEuler = new Euler(0, 0, 0, 'YXZ')

export function passagePose(progress: number, position: Vector3, rotation: Quaternion, cursorX = 0, cursorY = 0, speed = 0) {
  const distance = travel(MathUtils.clamp(progress, 0, 1)) / length
  path.getPointAt(distance, position)
  const clearance = 1 - MathUtils.smootherstep(progress, .67, .84)
    + MathUtils.smootherstep(progress, .94, 1)
  position.x += .045 * cursorX * clearance
  position.y += .012 * cursorY * clearance

  rotation.slerpQuaternions(openingPitch, landingPitch, MathUtils.smootherstep(distance, .25, .68))
  rotation.slerp(galleryPitch, MathUtils.smootherstep(distance, .84, 1))
  cursorEuler.set(.016 * cursorY * clearance - .008 * MathUtils.clamp(speed, -1, 1) * clearance,
    -.025 * cursorX * clearance, 0)
  rotation.multiply(cursorRotation.setFromEuler(cursorEuler))

  return {
    angle: Math.PI/2 * MathUtils.smootherstep(progress, .775, .899),
    light: MathUtils.smootherstep(progress, .78, .925),
    reveal: MathUtils.smootherstep(progress, .975, 1),
  }
}
