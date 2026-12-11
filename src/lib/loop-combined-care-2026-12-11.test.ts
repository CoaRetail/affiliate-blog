import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const catPath = fileURLToPath(
  new URL('../../content/posts/pet/cat-flea-tick-combined-care.md', import.meta.url),
)
const dogPath = fileURLToPath(
  new URL('../../content/posts/pet/dog-flea-tick-heartworm-combined.md', import.meta.url),
)

const cat = readFileSync(catPath, 'utf8')
const dog = readFileSync(dogPath, 'utf8')

const EXPECTED_CAT_IDS = ['bEXlYyzm0WQ', 'yaFOovyO8ac'] as const
const EXPECTED_DOG_IDS = ['L7IrW864-jY', 'MFppScuKzeM', 'PadhsxDEeZQ'] as const

const ALLOWED_CAT = new Set(EXPECTED_CAT_IDS)
const ALLOWED_DOG = new Set(EXPECTED_DOG_IDS)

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

test('loop 2026-12-11 both articles have purpose block, pr disclosure, confirm date', () => {
  for (const body of [cat, dog]) {
    assert.match(body, /updated: "2026-10-31"/)
    assert.match(body, /目的別の見方/)
    assert.match(body, /PR・広告を含む記事です/)
    assert.doesNotMatch(body, BANNED)
    for (const id of FORBIDDEN_IDS) {
      assert.equal(body.includes(id), false, `forbidden id: ${id}`)
    }
    assertAnchorsExist(body)
  }
})

test('cat flea tick combined care purpose ordering and unchanged mttag ids', () => {
  assertPurposeOrdering(cat, 'cat-flea-tick-combined-care')
  assert.deepEqual([...new Set(mttagIds(cat))].sort(), [...EXPECTED_CAT_IDS].sort())
  for (const id of mttagIds(cat)) {
    assert.equal(ALLOWED_CAT.has(id as (typeof EXPECTED_CAT_IDS)[number]), true, `id not allowed: ${id}`)
  }
  assert.match(cat, /体重・月齢・対象を確認したうえで/)
  assert.match(cat, /id="cat-flea-tick-products"/)
})

test('dog flea tick heartworm combined purpose ordering and unchanged mttag ids', () => {
  assertPurposeOrdering(dog, 'dog-flea-tick-heartworm-combined')
  assert.deepEqual([...new Set(mttagIds(dog))].sort(), [...EXPECTED_DOG_IDS].sort())
  for (const id of mttagIds(dog)) {
    assert.equal(ALLOWED_DOG.has(id as (typeof EXPECTED_DOG_IDS)[number]), true, `id not allowed: ${id}`)
  }
  assert.match(dog, /体重・月齢・対象を確認したうえで/)
  assert.match(dog, /id="dog-combined-products"/)
})