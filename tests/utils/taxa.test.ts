import { describe, expect, test } from '@jest/globals'

import {
  TaxaColumns,
  compareTaxonNames,
  getTaxonName,
  isExtinctTaxon,
  sortTaxaAlphabetically,
} from '@/utils/taxa'

// MB4-484: taxon names must use single spaces, with no leading space.
describe('getTaxonName', () => {
  test('joins genus and species with one space and no leading space', () => {
    const taxon = { genus: 'Phacoides', specific_epithet: 'pectinatus' }
    expect(getTaxonName(taxon)).toBe('Phacoides pectinatus')
  })

  test('puts the extinct marker directly against the name', () => {
    const taxon = {
      genus: 'Phacoides',
      specific_epithet: 'pectinatus',
      is_extinct: '1',
    }
    expect(getTaxonName(taxon)).toBe('†Phacoides pectinatus')
    expect(getTaxonName(taxon, TaxaColumns.GENUS, false)).toBe(
      'Phacoides pectinatus'
    )
  })

  test('does not treat is_extinct "0" as extinct', () => {
    const taxon = { genus: 'Phacoides', is_extinct: '0' }
    expect(getTaxonName(taxon)).toBe('Phacoides')
  })

  test('returns an empty string for a taxon with no names', () => {
    expect(getTaxonName({})).toBe('')
  })
})

describe('isExtinctTaxon', () => {
  test.each([
    [1, true],
    ['1', true],
    [true, true],
    [0, false],
    ['0', false],
    [false, false],
    [null, false],
    [undefined, false],
  ])('is_extinct %p -> %p', (value, expected) => {
    expect(isExtinctTaxon({ is_extinct: value })).toBe(expected)
  })
})

describe('compareTaxonNames', () => {
  test('is consistent when names are empty', () => {
    expect(compareTaxonNames('', '')).toBe(0)
    expect(compareTaxonNames('', 'Phacoides')).toBeLessThan(0)
    expect(compareTaxonNames('Phacoides', '')).toBeGreaterThan(0)
  })

  test('sorts unnamed taxa first, then alphabetically', () => {
    const taxa = [
      { genus: 'Lucina' },
      {},
      { genus: 'Codakia' },
      {},
      { genus: 'Phacoides' },
    ]
    const sorted = sortTaxaAlphabetically(taxa).map((t) => t.genus ?? '')
    expect(sorted).toEqual(['', '', 'Codakia', 'Lucina', 'Phacoides'])
  })
})
