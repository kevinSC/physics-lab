import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('explains the simulation in neutral Spanish', async t => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { App } = await vite.ssrLoadModule('/src/main.tsx')
  const html = renderToStaticMarkup(createElement(App))
  assert.match(html, /Cambia la velocidad inicial y el ángulo/)
  assert.match(html, /Prueba con 30° y 60°/)
  assert.match(html, /Compara las escalas de los ejes/)
})
