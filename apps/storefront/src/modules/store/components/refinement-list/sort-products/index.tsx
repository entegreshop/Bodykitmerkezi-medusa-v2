"use client"

import FilterRadioGroup from "@modules/common/components/filter-radio-group"
import { SortOptions, SORT_OPTIONS_LIST } from "@lib/util/product-filters"

export type { SortOptions }

type SortProductsProps = {
  sortBy: SortOptions
  setQueryParams: (name: string, value: SortOptions) => void
  "data-testid"?: string
}

const SortProducts = ({
  "data-testid": dataTestId,
  sortBy,
  setQueryParams,
}: SortProductsProps) => {
  const handleChange = (value: SortOptions) => {
    setQueryParams("sortBy", value)
  }

  return (
    <FilterRadioGroup
      title="Sıralama"
      items={SORT_OPTIONS_LIST}
      value={sortBy}
      handleChange={handleChange}
      data-testid={dataTestId}
    />
  )
}

export default SortProducts
