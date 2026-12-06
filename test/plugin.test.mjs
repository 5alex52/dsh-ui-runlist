import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import vm from 'node:vm'
import * as react from 'react'
import * as jsxRuntime from 'react/jsx-runtime'

/**
 * Load the committed bundle into a small fake browser and return what it
 * registered, exactly as the shell's module table would see it.
 */
function boot(overrides = {}) {
  const source = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
  const registrations = []
  const styles = new Map()
  const document = {
    head: { appendChild: (element) => { styles.set(element.id, element.textContent) } },
    createElement: () => ({ id: '', textContent: '' }),
    getElementById: (id) => (styles.has(id) ? { remove: () => { styles.delete(id) } } : null),
  }
  const window = {
    __ModuleLoader__: { load: (entry) => { registrations.push(entry) } },
  }
  const sandbox = {
    window,
    document,
    console,
    setInterval,
    clearInterval,
    setTimeout,
    clearTimeout,
    Date,
    Map,
    Object,
    String,
    Number,
    Math,
    Array,
    JSON,
    Reflect,
    Error,
    Promise,
    ...overrides,
  }
  vm.runInContext(source, vm.createContext(sandbox))
  return { registrations, styles }
}

/** The one shared module the bundle requires, with the shape the renderer supplies. */
function storeModule() {
  return {
    defineStore: (decl) => ({
      spec: decl,
      create: () => ({
        getSnapshot: () => decl.init(),
        subscribe: () => () => {},
        actions: { toggle: () => {} },
      }),
    }),
  }
}

/** Evaluate the registered bundle factory against the platform modules. */
function bundleModule(registrations) {
  return registrations[0].factory((spec) => {
    if (spec === 'react') return react
    if (spec === 'react/jsx-runtime') return jsxRuntime
    if (spec === '@deepseek-ai/dsh-client-store') return storeModule()
    throw new Error(`unexpected require: ${spec}`)
  })
}

describe('committed client bundle', () => {
  it('registers under the package name and injects one stylesheet', () => {
    const { registrations, styles } = boot()
    assert.equal(registrations.length, 1)
    assert.equal(registrations[0].id, 'dsh-ui-runlist')
    assert.ok(styles.has('dsh-ui-runlist-style'))
    assert.match(styles.get('dsh-ui-runlist-style'), /\.dsh-runlist-trigger/)
    assert.match(styles.get('dsh-ui-runlist-style'), /\.dsh-runlist-surface/)
  })

  it('binds the shipped footer seat through the client context', () => {
    const module = bundleModule(boot().registrations)
    // The bundle's array comes from the VM realm, so compare a host-realm copy.
    assert.deepEqual(Array.from(module.inject), ['slots', 'uiWorkspace', 'locale'])

    const opened = []
    const registered = []
    const ctx = {
      effect: (execute) => execute(),
      locale: { register: (namespace, dictionaries) => { registered.push(['locale', namespace, dictionaries]); return () => {} } },
      slots: {
        inject: (slot, register) => { registered.push(['inject', slot]); register() },
        register: (options, component) => {
          registered.push(['register', options, component])
          return () => {}
        },
      },
      uiWorkspace: { openSession: (sessionId) => { opened.push(sessionId) } },
    }
    module.apply(ctx)

    const dictionary = registered.find(entry => entry[0] === 'locale')
    assert.equal(dictionary[1], 'runlist')
    assert.deepEqual(Object.keys(dictionary[2]).sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'])
    for (const language of Object.keys(dictionary[2])) {
      assert.ok('trigger.label' in dictionary[2][language], language + ' lacks trigger.label')
      assert.ok('section.title' in dictionary[2][language], language + ' lacks section.title')
    }
    // The seat must be one every shipped ui-sidebar declares: an unpublished
    // seat mounts nowhere, which is exactly the bug this port fixes.
    assert.deepEqual(registered.find(entry => entry[0] === 'inject'), ['inject', 'sidebar.footer.action'])

    const registration = registered.find(entry => entry[0] === 'register')
    assert.equal(registration[1].name, 'sidebar.footer.action')
    assert.equal(registration[1].id, 'ui-runlist')
    assert.equal(registration[1].locale, 'runlist')
    assert.equal(typeof registration[1].store.create, 'function')
    assert.equal(typeof registration[2], 'function')

    registration[1].inject().openSession('session-1')
    assert.deepEqual(opened, ['session-1'])
  })

  it('never waits on a seat the release does not declare', () => {
    const timeouts = []
    const { registrations } = boot({
      setTimeout: (callback, ms) => { timeouts.push({ callback, ms }); return timeouts.length },
      clearTimeout: () => {},
    })
    const module = bundleModule(registrations)
    const ctx = {
      effect: (execute) => execute(),
      locale: { register: () => () => {} },
      slots: {
        inject: (slot, register) => { register(); return () => {} },
        register: () => () => {},
      },
      uiWorkspace: { openSession: () => {} },
    }
    module.apply(ctx)
    // A footer seat is declared by every shipped sidebar, so the plugin has no
    // deadline logic left to fire.
    assert.equal(timeouts.length, 0)
  })
})
