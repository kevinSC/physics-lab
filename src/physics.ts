export const g = 9.81

// Launch and landing are at the same height, with no air resistance.
export function launch(speed: number, degrees: number) {
  const angle = degrees * Math.PI / 180
  const vx = speed * Math.cos(angle)
  const vy = speed * Math.sin(angle)
  const duration = 2 * vy / g
  const height = vy ** 2 / (2 * g)
  const range = vx * duration

  function at(t: number) {
    return { x: vx * t, y: g * t * (duration - t) / 2, vertical: vy - g * t }
  }

  return { duration, height, range, vy, at }
}
