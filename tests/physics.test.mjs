import test from 'node:test'
import assert from 'node:assert/strict'
import { launch } from '../src/physics.ts'

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`)
}

test('45°: alcance, altura y tiempo analíticos', () => {
  const shot = launch(20, 45)
  near(shot.range, 400 / 9.81)
  near(shot.height, 100 / 9.81)
  near(shot.duration, 20 * Math.SQRT2 / 9.81)
})

test('simetría, vértice e impacto en los extremos de los controles', () => {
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

test('ángulos complementarios comparten alcance, pero no altura', () => {
  near(launch(25, 30).range, launch(25, 60).range)
  assert.ok(launch(25, 60).height > launch(25, 30).height)
})
