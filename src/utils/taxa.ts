export enum TaxaColumns {
  SUPRASPECIFIC_CLADE = 'supraspecific_clade',
  KINGDOM = 'higher_taxon_kingdom',
  PHYLUM = 'higher_taxon_phylum',
  CLASS = 'higher_taxon_class',
  SUBCLASS = 'higher_taxon_subclass',
  INFRACLASS = 'higher_taxon_infraclass',
  COHORT = 'higher_taxon_cohort',
  SUPERORDER = 'higher_taxon_superorder',
  ORDER = 'higher_taxon_order',
  SUBORDER = 'higher_taxon_suborder',
  INFRAORDER = 'higher_taxon_infraorder',
  SUPERFAMILY = 'higher_taxon_superfamily',
  FAMILY = 'higher_taxon_family',
  SUBFAMILY = 'higher_taxon_subfamily',
  TRIBE = 'higher_taxon_tribe',
  SUBTRIBE = 'higher_taxon_subtribe',
  GENUS = 'genus',
  SUBGENUS = 'subgenus',
  SPECIFIC_EPITHET = 'specific_epithet',
  SUBSPECIFIC_EPITHET = 'subspecific_epithet',
}

export enum TaxaFriendlyNames {
  SUPRASPECIFIC_CLADE = 'supraspecific clade',
  KINGDOM = 'kingdom',
  PHYLUM = 'phylum',
  CLASS = 'class',
  SUBCLASS = 'subclass',
  INFRACLASS = 'infraclass',
  COHORT = 'cohort',
  SUPERORDER = 'superorder',
  ORDER = 'order',
  SUBORDER = 'suborder',
  INFRAORDER = 'infraorder',
  SUPERFAMILY = 'superfamily',
  FAMILY = 'family',
  SUBFAMILY = 'subfamily',
  TRIBE = 'tribe',
  SUBTRIBE = 'subtribe',
  GENUS = 'genus',
  SUBGENUS = 'subgenus',
  SPECIFIC_EPITHET = 'species',
  SUBSPECIFIC_EPITHET = 'subspecies',
}

export const nameColumnMap: Map<TaxaColumns, TaxaFriendlyNames> = new Map([
  [TaxaColumns.SUPRASPECIFIC_CLADE, TaxaFriendlyNames.SUPRASPECIFIC_CLADE],
  [TaxaColumns.KINGDOM, TaxaFriendlyNames.KINGDOM],
  [TaxaColumns.PHYLUM, TaxaFriendlyNames.PHYLUM],
  [TaxaColumns.CLASS, TaxaFriendlyNames.CLASS],
  [TaxaColumns.SUBCLASS, TaxaFriendlyNames.SUBCLASS],
  [TaxaColumns.INFRACLASS, TaxaFriendlyNames.INFRACLASS],
  [TaxaColumns.COHORT, TaxaFriendlyNames.COHORT],
  [TaxaColumns.SUPERORDER, TaxaFriendlyNames.SUPERORDER],
  [TaxaColumns.ORDER, TaxaFriendlyNames.ORDER],
  [TaxaColumns.SUBORDER, TaxaFriendlyNames.SUBORDER],
  [TaxaColumns.INFRAORDER, TaxaFriendlyNames.INFRAORDER],
  [TaxaColumns.SUPERFAMILY, TaxaFriendlyNames.SUPERFAMILY],
  [TaxaColumns.FAMILY, TaxaFriendlyNames.FAMILY],
  [TaxaColumns.SUBFAMILY, TaxaFriendlyNames.SUBFAMILY],
  [TaxaColumns.TRIBE, TaxaFriendlyNames.TRIBE],
  [TaxaColumns.SUBTRIBE, TaxaFriendlyNames.SUBTRIBE],
  [TaxaColumns.GENUS, TaxaFriendlyNames.GENUS],
  [TaxaColumns.SUBGENUS, TaxaFriendlyNames.SUBGENUS],
  [TaxaColumns.SPECIFIC_EPITHET, TaxaFriendlyNames.SPECIFIC_EPITHET],
  [TaxaColumns.SUBSPECIFIC_EPITHET, TaxaFriendlyNames.SUBSPECIFIC_EPITHET],
])

export function getTaxonName(
  taxon: { [key: string]: string },
  otu = TaxaColumns.GENUS,
  showExtinctMarker = true
): string {
  if (!taxon) {
    return ''
  }

  let gotOtu = false
  const names = []
  let lastName = ''
  for (const columnName of TAXA_COLUMN_NAMES) {
    if (columnName == otu) {
      gotOtu = true
    }
    const name = taxon[columnName]
    if (name?.length > 0) {
      lastName = name
      if (gotOtu) {
        names.push(name)
      }
    }
  }

  const name = names.length > 0 ? names.join(' ') : lastName
  // No leading space, and the extinct marker sits directly against the name,
  // matching TaxonomicName.vue (MB4-484).
  return (showExtinctMarker && isExtinctTaxon(taxon) ? '†' : '') + name
}

/**
 * Whether the taxon is marked extinct. The API sends is_extinct as a number
 * or as the strings "0"/"1", so "0" must not count as extinct.
 */
export function isExtinctTaxon(taxon: { [key: string]: unknown }): boolean {
  const value = taxon?.is_extinct
  return value === 1 || value === '1' || value === true
}

/**
 * Compares two taxon names for sorting. Empty names sort first, and two empty
 * names compare equal, so the comparison stays consistent either way round.
 */
export function compareTaxonNames(nameA: string, nameB: string): number {
  if (!nameA || !nameB) {
    return (nameA ? 1 : 0) - (nameB ? 1 : 0)
  }
  return nameA.localeCompare(nameB)
}

export const TAXA_COLUMN_NAMES: string[] = Object.values(TaxaColumns)

// Common taxonomic units used in matrix forms (subset of all available taxa columns)
export const MATRIX_OTU_OPTIONS = [
  TaxaColumns.SUPRASPECIFIC_CLADE,
  TaxaColumns.CLASS,
  TaxaColumns.SUBCLASS,
  TaxaColumns.ORDER,
  TaxaColumns.SUPERFAMILY,
  TaxaColumns.FAMILY,
  TaxaColumns.SUBFAMILY,
  TaxaColumns.GENUS,
  TaxaColumns.SPECIFIC_EPITHET,
  TaxaColumns.SUBSPECIFIC_EPITHET,
] as const

/**
 * Gets taxonomic unit options for dropdown lists in matrix forms
 * @returns Array of objects with value and label properties for dropdown options
 */
export function getTaxonomicUnitOptions() {
  return MATRIX_OTU_OPTIONS.map((column) => {
    const friendlyName = nameColumnMap.get(column) || column
    // Capitalize the first letter to match existing dropdown format
    const label = friendlyName.charAt(0).toUpperCase() + friendlyName.slice(1)
    return {
      value: column,
      label: label,
    }
  })
}

/**
 * Gets the display label for a taxonomic unit column
 * @param column The taxonomic column enum value
 * @returns The friendly display name
 */
export function getTaxonomicUnitLabel(column: TaxaColumns): string {
  return nameColumnMap.get(column) || column
}

/**
 * Sorts taxa alphabetically by their taxonomic name
 * @param taxa Array of taxa to sort
 * @param otu Operational taxonomic unit to use for sorting (defaults to GENUS)
 * @returns A new array of taxa sorted alphabetically
 */
export function sortTaxaAlphabetically(
  taxa: Array<{ [key: string]: any }>,
  otu: TaxaColumns = TaxaColumns.GENUS
): Array<{ [key: string]: any }> {
  return [...taxa].sort((a, b) =>
    compareTaxonNames(
      getTaxonName(a, otu, false),
      getTaxonName(b, otu, false)
    )
  )
}
