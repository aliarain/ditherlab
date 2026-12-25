// For pages without a bundler: loads only the components a page uses, when it first uses them.
const asked = new Set()
function load(root) {
  for (const el of [root, ...root.querySelectorAll?.(':not(:defined)') ?? []]) {
    const name = el.localName?.match(/^dither-([a-z]+)$/)?.[1]
    if (!name || asked.has(name) || customElements.get(el.localName)) continue
    asked.add(name)
    import(name === 'lab' ? '../index.js' : `./${name}.js`).catch(() => console.error(`dheet: there is no dither-${name}`))
  }
}
load(document)
new MutationObserver(changes => { for (const c of changes) c.addedNodes.forEach(load) }).observe(document, { childList: true, subtree: true })
