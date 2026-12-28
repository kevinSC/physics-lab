import test from 'node:test'
import assert from 'node:assert/strict'
import { launch } from '../src/physics.ts'

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`)
}

test('matches the analytical range, height and duration at 45°', () => {
  const shot = launch(20, 45)
  near(shot.range, 400 / 9.81)
  near(shot.height, 100 / 9.81)
  near(shot.duration, 20 * Math.SQRT2 / 9.81)
})

test('preserves symmetry, peak height and impact at the slider limits', () => {
  for (const v of [5, 50]) for (const a of [5, 85]) {
    const { duration, height, range, at } = launch(v, a)
    near(at(0).y, 0)
    near(at(duration / 2).vertical, 0)
    near(at(duration / 2).y, height)
    near(at(duration / 2).x, range / 2)
    near(at(duration).x, range)
    near(at(duration).y, 0)
    near(at(duration).vertical, -at(0).vertical)
  }
})

test('complementary angles have the same range but different peak heights', () => {
  near(launch(25, 30).range, launch(25, 60).range)
  assert.ok(launch(25, 60).height > launch(25, 30).height)
})
