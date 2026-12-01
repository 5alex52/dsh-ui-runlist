/**
 * Build both halves into the committed lib/ artifacts.
 *
 * The browser half stays CommonJS with `require` for React and the one shared
 * store module; the wrapper registers it with the shell's
 * `window.__ModuleLoader__` and injects the stylesheet under a stable id, so a
 * reload replaces the previous copy instead of stacking duplicates.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(readFileSync(`${root}/package.json`, 'utf8'))
const css = readFileSync(`${root}/src/client/styles.css`, 'utf8')

/** Modules the shell seeds in its frozen module table; the bundle requires them. */
const EXTERNALS = ['react', 'react/jsx-runtime', 'react-dom', '@deepseek-ai/dsh-client-store']

mkdirSync(`${root}/lib`, { recursive: true })

const client = await build({
  entryPoints: [`${root}/src/client/index.ts`],
  absWorkingDir: root,
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  external: EXTERNALS,
  legalComments: 'none',
  logLevel: 'silent',
})
const clientBody = client.outputFiles[0].text

const wrapper = `// Generated from src/client by scripts/build.mjs; do not edit.
;(function () {
  var registry = window.__ModuleLoader__
  if (registry === undefined || typeof registry.load !== 'function') {
    console.error('${pkg.name}: window.__ModuleLoader__ is unavailable')
    return
  }
  var previous = document.getElementById('${pkg.name}-style')
  if (previous !== null) previous.remove()
  var style = document.createElement('style')
  style.id = '${pkg.name}-style'
  style.textContent = ${JSON.stringify(css)}
  document.head.appendChild(style)
  registry.load({
    id: '${pkg.name}',
    factory: function (require) {
      var module = { exports: {} }
      var exports = module.exports
${clientBody}
      return module.exports
    },
  })
})()
`
writeFileSync(`${root}/lib/client.js`, wrapper)

const host = await build({
  entryPoints: [`${root}/src/index.ts`],
  absWorkingDir: root,
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  legalComments: 'none',
  logLevel: 'silent',
})
writeFileSync(`${root}/lib/index.js`, host.outputFiles[0].text)

console.log(`lib/client.js: ${wrapper.length} bytes`)
console.log(`lib/index.js: ${host.outputFiles[0].text.length} bytes`)
