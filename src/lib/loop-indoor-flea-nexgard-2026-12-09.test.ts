import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const indoorPath = fileURLToPath(
  new URL('../../content/posts/pet/indoor-cat-flea-cause.md', import.meta.url),
)
const nexgardPath = fileURLToPath(
  new URL('../../content/posts/pet/nexgard-dog-guide.md', import.meta.url),
)

const indoor = readFileSync(indoorPath, 'utf8')
const nexgard = readFileSync(nexgardPath, 'utf8')

const ALLOWED_INDOOR = new Set(['yaFOovyO8ac', 'bEXlYyzm0WQ'])
const ALLOWED_NEXGARD = new Set(['MFppScuKzeM'])

const FORBIDDEN_IDS = [
  'CiN-gOTx1i8',
  '-dlwkEXJ_Jg',
  'QlCa-I83UNc',
  'yDTdyhyFEoI',
  'GERGlgYfF50',
  'A-OpDysFxl4',
  'yYP6UrhNh8Q',
  '7YDKAQ',
]

const BANNED =
  /獣医師監修|最強|確実|100%|最安|最新|\*\*/

function mttagIds(text: string): string[] {
  return [...text.matchAll(/mttag\.com\/s\/([A-Za-z0-9_-]+)/g)].map((m) => m[1])
}

function internalAnchorIds(body: string): string[] {
  return [...body.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])
}

function assertAnchorsExist(body: string) {
  for (const id of internalAnchorIds(body)) {
    assert.ok(body.includes(`id="${id}"`), `anchor target missing: #${id}`)
  }
}

function assertPurposeOrdering(body: string, label: string) {
  const vetAt = body.indexOf('受診')
  const purposeAt = body.indexOf('目的別の見方')
  const productAt = body.indexOf('mttag.com')
  assert.ok(vetAt >= 0, `${label}: 受診 missing`)
  assert.ok(purposeAt > vetAt, `${label}: purpose must follow 受診`)
  assert.ok(productAt > purposeAt, `${label}: purpose must precede first mttag link`)
}

test('loop 2026-12-09 both articles have purpose block, pr disclosure, confirm date', () => {
  for (const body of [indoor, nexgard]) {
    assert.match(body, /updated: "2026-10-31"/)
    assert.match(body, /目的別の見方/)
    assert.match(body, /PR・広告を含む記事です/)
    assert.match(body, /確認日：2026-10-31/)
    assert.doesNotMatch(body, BANNED)
    for (const id of FORBIDDEN_IDS) {
      assert.equal(body.includes(id), false, `forbidden id: ${id}`)
    }
    assertAnchorsExist(body)
  }
})

test('indoor cat flea cause purpose ordering and shop link copy', () => {
  assertPurposeOrdering(indoor, 'indoor-cat-flea-cause')
  assert.deepEqual([...new Set(mttagIds(indoor))].sort(), ['bEXlYyzm0WQ', 'yaFOovyO8ac'])
  for (const id of mttagIds(indoor)) {
    assert.equal(ALLOWED_INDOOR.has(id), true, `id not allowed: ${id}`)
  }
  assert.match(indoor, /体重・月齢・対象を確認したうえで/)
  assert.match(indoor, /id="indoor-cat-flea-products"/)
})

test('nexgard dog guide purpose ordering and shop link copy', () => {
  assertPurposeOrdering(nexgard, 'nexgard-dog-guide')
  assert.deepEqual([...new Set(mttagIds(nexgard))].sort(), ['MFppScuKzeM'])
  for (const id of mttagIds(nexgard)) {
    assert.equal(ALLOWED_NEXGARD.has(id), true, `id not allowed: ${id}`)
  }
  assert.match(nexgard, /体重・月齢・対象を確認したうえで/)
  assert.match(nexgard, /id="nexgard-dog-product"/)
})