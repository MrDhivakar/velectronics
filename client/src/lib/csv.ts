export interface Line { mpn: string; quantity: string; note: string }
function rows(text: string): string[][] {
  const first = text.split(/\r?\n/, 1)[0]
  const delim = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0]
  const out: string[][] = []
  let row: string[] = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (c === '"' && cell === '') quoted = true
    else if (c === delim) { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(cell); out.push(row); row = []; cell = ''
    } else cell += c
  }
  row.push(cell); out.push(row)
  return out.filter((r) => r.some((v) => v.trim()))
}
/** Reads a BOM with a header row. Needs a part number column and a quantity column. */
export function parseBom(text: string): Line[] {
  const [head, ...body] = rows(text.replace(/^\uFEFF/, ''))
  if (!head) throw new Error('The file is empty.')
  const h = head.map((v) => v.trim().toLowerCase())
  const find = (re: RegExp) => h.findIndex((v) => re.test(v))
  const mpn = find(/mpn|part\s*(no|num|number|#)|^part$/)
  const qty = find(/qty|quantity/)
  const note = find(/ref|designator|desc|note/)
  if (mpn < 0 || qty < 0) throw new Error('Header row needs an "MPN" (or "Part Number") column and a "Qty" column.')
  if (!body.length) throw new Error('No parts found under the header row.')
  if (body.length > 500) throw new Error('Maximum 500 lines per request.')
  return body.map((r) => ({ mpn: (r[mpn] ?? '').trim(), quantity: (r[qty] ?? '').trim(), note: note < 0 ? '' : (r[note] ?? '').trim().slice(0, 150) }))
}
