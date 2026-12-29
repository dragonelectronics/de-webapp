import { MAURITIUS_TOWNS } from '../data/mauritius-towns'

/** Ignore accents, capitals, hyphens and apostrophes; treat "St" as "Saint". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\bst\b/g, 'saint')
}

const searchable = MAURITIUS_TOWNS.map((town) => ({
  town,
  names: [town.label.split(',')[0] || '', ...(town.aliases || [])].map(normalize),
}))

/** Lower is better; null means no match. */
function scoreName(name: string, q: string): number | null {
  if (name === q) return 0
  if (name.startsWith(q)) return 1
  if (` ${name}`.includes(` ${q}`)) return 2
  // "flicenflac", "ville bague" / "villebague"
  const compactQuery = q.replace(/ /g, '')
  if (compactQuery.length >= 3 && name.replace(/ /g, '').startsWith(compactQuery)) return 3
  // Words in any order: "flacq centre"
  const nameWords = name.split(' ')
  if (q.split(' ').every((word) => nameWords.some((nameWord) => nameWord.startsWith(word)))) return 4
  return null
}

export function searchMauritiusTowns(query: string, limit = 8) {
  const q = normalize(query)
  if (q.length < 2) return []

  return searchable
    .flatMap(({ town, names }) => {
      const scores = names.map((name) => scoreName(name, q)).filter((score) => score !== null)
      return scores.length ? [{ town, score: Math.min(...scores) }] : []
    })
    // Stable sort: equal scores keep the list order (largest places first)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ town }) => ({ id: town.id, label: town.label, lng: town.lng, lat: town.lat }))
}
