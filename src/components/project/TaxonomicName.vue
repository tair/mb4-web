<script setup lang="ts">
import { computed } from 'vue'
import { TAXA_COLUMN_NAMES, TaxaColumns, isExtinctTaxon } from '@/utils/taxa'
import { capitalizeFirstLetter } from '@/utils/string'

const props = defineProps<{
  taxon: { [key: string]: string }
  otu?: TaxaColumns
  showExtinctMarker?: boolean
  showAuthor?: boolean
  showSubGenus?: boolean
}>()

const SUB_COLUMN_NAMES = [
  TaxaColumns.SUBGENUS,
  TaxaColumns.SPECIFIC_EPITHET,
  TaxaColumns.SUBSPECIFIC_EPITHET,
  TaxaColumns.GENUS,
]

const isExtinct = computed(() => isExtinctTaxon(props.taxon))

const higherOrderName = computed(() => {
  const otu = getOtu()
  let gotOtu = false
  const names = []
  let lastName = ''
  for (const columnName of TAXA_COLUMN_NAMES) {
    if (columnName == TaxaColumns.GENUS) {
      break
    }

    if (columnName == otu) {
      gotOtu = true
    }
    const name = props.taxon[columnName]
    if (name?.length > 0) {
      lastName = name
      if (gotOtu) {
        names.push(name)
      }
    }
  }
  if (names.length > 0) {
    return names.join(' ')
  }
  for (const columnName of SUB_COLUMN_NAMES) {
    if (props.taxon[columnName]?.length > 0) {
      return ''
    }
  }
  return lastName
})

/**
 * Gets the OTU for the rank. This will default to genus if the specified one is not defeind or if it's lower than genus.
 */
function getOtu() {
  if (!TAXA_COLUMN_NAMES.includes(props.otu)) {
    return TaxaColumns.GENUS
  }
  switch (props.otu) {
    case TaxaColumns.SUBGENUS:
    case TaxaColumns.SPECIFIC_EPITHET:
    case TaxaColumns.SUBSPECIFIC_EPITHET:
      return TaxaColumns.GENUS
    default:
      return props.otu
  }
}

function getAuthor() {
  let author = props.taxon['scientific_name_author'] ?? ''
  if (props.taxon['scientific_name_year']) {
    if (props.taxon['scientific_name_author']) {
      author += ', '
    }
    author += props.taxon['scientific_name_year']
  }

  if (props.taxon['use_parens_for_author']) {
    author = `(${author})`
  }
  return author
}

/**
 * The parts of the name in display order. The template puts exactly one
 * space character between parts, so the name copies and reads as separate
 * words (MB4-484).
 */
const nameParts = computed(() => {
  const parts: { text: string; italic: boolean }[] = []
  if (higherOrderName.value) {
    parts.push({ text: higherOrderName.value, italic: false })
  }
  const genus = props.taxon['genus']
  if (genus) {
    parts.push({ text: capitalizeFirstLetter(genus), italic: true })
  }
  const subgenus = props.taxon['subgenus']
  if (props.showSubGenus && subgenus) {
    parts.push({ text: subgenus, italic: false })
  }
  const specificEpithet = props.taxon['specific_epithet']
  if (specificEpithet) {
    parts.push({ text: specificEpithet.toLocaleLowerCase(), italic: true })
  }
  const subspecificEpithet = props.taxon['subspecific_epithet']
  if (subspecificEpithet) {
    parts.push({ text: subspecificEpithet, italic: false })
  }
  if (props.showAuthor) {
    const author = getAuthor()
    if (author) {
      parts.push({ text: author, italic: false })
    }
  }
  return parts
})
</script>
<!--
  Keep the template on as few lines as possible: the spaces between name
  parts are written as {{ ' ' }} so that the Vue compiler's whitespace
  handling cannot remove or double them. Slot content (for example the
  specimen reference in SpecimenName.vue) brings its own leading space.
-->
<template>
  <span class="taxonName"
    ><template v-if="showExtinctMarker && isExtinct">†</template
    ><template v-for="(part, index) in nameParts" :key="index"
      ><template v-if="index > 0">{{ ' ' }}</template
      ><i v-if="part.italic">{{ part.text }}</i
      ><template v-else>{{ part.text }}</template></template
    ><slot></slot
  ></span>
</template>
<style scoped>
/* Ensure italic tags always work */
.taxonName i {
  font-style: italic !important;
}
</style>
