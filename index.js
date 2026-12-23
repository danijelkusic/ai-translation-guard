// Copyright (C) 2026 Danijel Kusić. SPDX-License-Identifier: AGPL-3.0-only
const protectedToken = /https?:\/\/[^\s<>"')\]]+|(?:mailto|tel):[^\s<>"')\]]+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\{\{[^{}]+\}\}|\{[A-Za-z_][A-Za-z0-9_.-]*\}|(?<![\p{L}\p{N}])[-+]?\d+(?:[.,]\d+)*(?:[ \t]*(?:W\/m²K|W\/\(mK\)|mm|cm|m²|m³|kg|m|%|°C)(?![\p{L}\p{N}]))?/giu
const code = /(?<![\p{L}\p{N}])(?=[A-Z0-9-]*[A-Z])(?=[A-Z0-9-]*\d)[A-Z0-9]+(?:-[A-Z0-9]+)*(?![\p{L}\p{N}])/gu
const tag = /<!--[\s\S]*?-->|<\/?[A-Za-z][A-Za-z0-9:-]*(?:\s[^>\r\n]*?)?\s*\/?>/gu
const translatable = /(\s(?:aria-label|alt|title)\s*=\s*)(["'])(.*?)\2/giu
const markdown = /^\s{0,3}(?:#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|>\s+)|^\s*\x60{3,}[\w-]*\s*$|^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/gmu

function collect(text) {
  if (typeof text !== 'string') throw new TypeError('Expected a string')
  const groups = { link: [], literal: [], code: [], token: [], markup: [] }
  // Mask complete spans so digits in a URL or a model are counted only once.
  const plain = text.replace(/\x60[^\x60\r\n]+\x60/gu, value => {
    groups.literal.push(value)
    return ' '
  }).replace(tag, value => {
    groups.markup.push(value.replace(translatable, '$1$2$2'))
    return ' '
  }).replace(/\]\(\s*([^\s)]+)(?:\s+"[^"]*")?\s*\)/gu, (_, url) => {
    groups.link.push(url)
    return ' '
  }).replace(/https?:\/\/[^\s<>"')\]]+/gu, url => {
    groups.link.push(url.replace(/[.,!?;]+$/u, ''))
    return ' '
  }).replace(code, value => {
    groups.code.push(value)
    return ' '
  })
  groups.token = plain.match(protectedToken) || []
  groups.markup.push(...(text.match(markdown) || []).map(s => s.trim()))
  return groups
}

// Keep multiplicities while permitting a translator to rearrange phrases.
function difference(left, right) {
  const counts = new Map()
  for (const value of right) counts.set(value, (counts.get(value) || 0) + 1)
  return left.filter(value => {
    if (!counts.get(value)) return true
    counts.set(value, counts.get(value) - 1)
    return false
  })
}

export function checkTranslation(source, target) {
  const a = collect(source)
  const b = collect(target)
  const issues = []
  for (const kind of Object.keys(a)) {
    if (kind === 'markup') {
      if (JSON.stringify(a.markup) !== JSON.stringify(b.markup))
        issues.push({kind, expected: a.markup, actual: b.markup})
      continue
    }
    const missing = difference(a[kind], b[kind])
    const added = difference(b[kind], a[kind])
    if (missing.length || added.length) issues.push({kind, missing, added})
  }
  return {ok: issues.length === 0, issues}
}
