import { gradeToDiff, diffColor } from '../util/grades.js'

// ---------------------------------------------------------------------------
// Sample data for the prototype. Two launch markets from the research:
// Israel (greenfield — no comprehensive digital guide) and France (contested,
// paper-loyal). Each route carries a "developer credit" to surface the
// revenue-share differentiator, and an offline payload to surface offline-first.
// ---------------------------------------------------------------------------

// Deterministic wandering line up the wall. u = across (0..1), v = up (0..1).
function genLine(seed, startU) {
  const pts = []
  const n = 6
  let u = startU
  for (let i = 0; i < n; i++) {
    const v = i / (n - 1)
    u += Math.sin(seed * 12.9 + i * 4.7) * 0.05 + Math.cos(seed * 7.3 + i * 2.1) * 0.03
    pts.push([clamp(u, 0.06, 0.94), v * 0.9 + 0.05])
  }
  return pts
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

const RAW = [
  {
    id: 'arbel',
    name: 'Mount Arbel',
    country: 'Israel',
    flag: '🇮🇱',
    region: 'Lower Galilee',
    type: 'Sport · Multi-pitch',
    rock: 'Limestone',
    rockColor: '#b9a07e',
    blurb:
      'A 110 m limestone cliff plunging to the Sea of Galilee — the most storied wall in Israel, never before mapped in 3D.',
    developer: 'Galilee Climbers Collective',
    developerNote: 'Your subscription funds bolt replacement on the Arbel cliff.',
    offlineMB: 84,
    sectors: [
      {
        id: 'arbel-main',
        name: 'Main Cliff',
        routes: [
          { id: 'r1', name: 'Galilee Arête', grade: '5c', type: 'Sport', stars: 2, fa: 'Y. Nachmias, 2009', bolts: 8 },
          { id: 'r2', name: 'Tabgha Direct', grade: '6a+', type: 'Sport', stars: 3, fa: 'D. Shadmi, 2011', bolts: 10 },
          { id: 'r3', name: 'Kinneret Crack', grade: '6c', type: 'Trad', stars: 2, fa: 'O. Bar, 2013', bolts: 0 },
          { id: 'r4', name: 'Magdala Roof', grade: '7a', type: 'Sport', stars: 2, fa: 'T. Levi, 2016', bolts: 12 },
        ],
      },
      {
        id: 'arbel-sunset',
        name: 'Sunset Wall',
        routes: [
          { id: 'r5', name: 'Sea of Galilee', grade: '7b+', type: 'Sport', stars: 3, fa: 'A. Cohen, 2018', bolts: 14 },
          { id: 'r6', name: 'Genosar Slab', grade: '5b', type: 'Sport', stars: 1, fa: 'Y. Nachmias, 2009', bolts: 7 },
        ],
      },
    ],
  },
  {
    id: 'timna',
    name: 'Timna Park',
    country: 'Israel',
    flag: '🇮🇱',
    region: 'Arava Valley',
    type: 'Sport',
    rock: 'Sandstone',
    rockColor: '#c06a3e',
    model: '/models/timna.glb', // real photogrammetry capture
    modelScale: 34, // target size of the largest dimension in world units
    blurb:
      'Red desert sandstone pillars near Eilat. Remote, scorching, and entirely off the grid — a perfect offline-first test bed.',
    developer: 'Eilat Climbing Club',
    developerNote: 'Profit shared with the openers maintaining the desert anchors.',
    offlineMB: 61,
    sectors: [
      {
        id: 'timna-pillars',
        name: "Solomon's Pillars",
        routes: [
          { id: 't1', name: 'Copper Line', grade: '6a', type: 'Sport', stars: 2, fa: 'R. Azoulay, 2014', bolts: 9 },
          { id: 't2', name: 'King Solomon', grade: '6c+', type: 'Sport', stars: 3, fa: 'R. Azoulay, 2015', bolts: 11 },
          { id: 't3', name: 'Red Canyon', grade: '5c', type: 'Sport', stars: 1, fa: 'N. Peled, 2017', bolts: 8 },
        ],
      },
      {
        id: 'timna-mushroom',
        name: 'The Mushroom',
        routes: [
          { id: 't4', name: 'Pillar Direct', grade: '7a', type: 'Sport', stars: 2, fa: 'G. Tal, 2019', bolts: 10 },
          { id: 't5', name: 'Arava Heat', grade: '7c', type: 'Sport', stars: 2, fa: 'G. Tal, 2021', bolts: 13 },
        ],
      },
    ],
  },
  {
    id: 'ceuse',
    name: 'Céüse',
    country: 'France',
    flag: '🇫🇷',
    region: 'Hautes-Alpes',
    type: 'Sport',
    rock: 'Limestone',
    rockColor: '#9aa6ae',
    blurb:
      'A blue-grey limestone crescent at 2 000 m — widely called the finest sport crag on Earth. Home of Biographie.',
    developer: 'OmegaRoc',
    developerNote: '100% of guidebook income funds re-bolting at Céüse.',
    offlineMB: 112,
    sectors: [
      {
        id: 'ceuse-bio',
        name: 'Biographie',
        routes: [
          { id: 'c1', name: 'Biographie', grade: '9a+', type: 'Sport', stars: 3, fa: 'C. Sharma, 2001', bolts: 16 },
          { id: 'c2', name: 'Le Cadre', grade: '7c+', type: 'Sport', stars: 2, fa: 'historic', bolts: 13 },
          { id: 'c3', name: 'Festival', grade: '8a', type: 'Sport', stars: 2, fa: 'historic', bolts: 14 },
        ],
      },
      {
        id: 'ceuse-berlin',
        name: 'Berlin',
        routes: [
          { id: 'c4', name: 'Berlin', grade: '8b+', type: 'Sport', stars: 3, fa: 'historic', bolts: 15 },
          { id: 'c5', name: 'Carnage', grade: '8c', type: 'Sport', stars: 3, fa: 'historic', bolts: 16 },
          { id: 'c6', name: 'Ami de Personne', grade: '7b', type: 'Sport', stars: 1, fa: 'historic', bolts: 12 },
        ],
      },
    ],
  },
  {
    id: 'font',
    name: 'Fontainebleau',
    country: 'France',
    flag: '🇫🇷',
    region: 'Île-de-France',
    type: 'Bouldering',
    rock: 'Sandstone',
    rockColor: '#cbb892',
    blurb:
      'The cradle of bouldering — thousands of sandstone blocks in a forest south of Paris. A community-mapped maze.',
    developer: 'Bleau.info community',
    developerNote: 'We link straight to the paper topo — buying it supports the openers.',
    offlineMB: 48,
    sectors: [
      {
        id: 'font-cuvier',
        name: 'Cuvier',
        routes: [
          { id: 'f1', name: 'La Marie-Rose', grade: '6a', type: 'Boulder', stars: 3, fa: 'R. Mizrahi, 1946', bolts: 0 },
          { id: 'f2', name: "L'Angle Ben's", grade: '6b', type: 'Boulder', stars: 2, fa: 'historic', bolts: 0 },
          { id: 'f3', name: 'Rainbow Rocket', grade: '7a+', type: 'Boulder', stars: 3, fa: 'historic', bolts: 0 },
        ],
      },
      {
        id: 'font-franchard',
        name: 'Franchard',
        routes: [
          { id: 'f4', name: 'Big Boss', grade: '8a', type: 'Boulder', stars: 3, fa: 'historic', bolts: 0 },
          { id: 'f5', name: 'Tristesse', grade: '7b+', type: 'Boulder', stars: 2, fa: 'historic', bolts: 0 },
        ],
      },
    ],
  },
]

// Enrich every route with a difficulty value, color and a 3D line.
export const CRAGS = RAW.map((crag) => {
  let idx = 0
  const total = crag.sectors.reduce((n, s) => n + s.routes.length, 0)
  const sectors = crag.sectors.map((sector) => ({
    ...sector,
    routes: sector.routes.map((route) => {
      const d = gradeToDiff(route.grade)
      const startU = 0.12 + (idx / Math.max(1, total - 1)) * 0.76
      const enriched = {
        ...route,
        cragId: crag.id,
        sectorName: sector.name,
        number: idx + 1,
        d,
        color: diffColor(d),
        line: genLine(idx + 1, startU),
      }
      idx += 1
      return enriched
    }),
  }))
  return { ...crag, sectors, routeCount: total }
})

export function allRoutes(crag) {
  return crag.sectors.flatMap((s) => s.routes)
}
