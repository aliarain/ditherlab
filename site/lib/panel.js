// The settings list shared by the component showcase and the studio.
const mine = (tag, attrs) => {
  const el = document.createElement('dither-' + tag)
  for (const [k, v] of Object.entries(attrs)) if (v !== false) el.setAttribute(k, v === true ? '' : v)
  return el
}
/** Add one labelled control. kind: 'text' | 'check' | 'color' | [choices] | [min, max, step, shown at first] */
export function row(box, label, kind, start, onset) {
  const l = document.createElement('label'), text = label[0].toUpperCase() + label.slice(1), slides = typeof kind[0] === 'number'
  const input = Array.isArray(kind)
    ? slides ? mine('slider', { label: text, min: kind[0], max: kind[1], step: kind[2], value: start }) : mine('select', { options: kind.join(), value: start })
    : kind === 'check' ? mine('check', { label: text, checked: start }) : Object.assign(document.createElement('input'), { type: kind, value: start })
  l.append(text, input)
  if (slides) l.append(Object.assign(document.createElement('output'), { value: start }))
  input.oninput = () => {
    if (slides) l.lastChild.value = input.value
    onset(kind === 'check' ? input.checked : input.value)
  }
  box.append(l)
}
/** One control for each setting in the catalogue. read(name) gives the attribute or null, write(name, value) stores it, false meaning "remove". */
export function settings(box, spec, read, write) {
  for (const [k, s] of Object.entries(spec)) {
    const now = read(k)
    row(box, k, s === true ? 'check' : s === '' ? 'text' : s, s === true ? now !== null : now ?? (s === '' ? '' : s[3] ?? s[0]), v => write(k, v === '' ? false : v))
  }
}
