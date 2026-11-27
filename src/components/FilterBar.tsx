import type { ReactNode } from 'react'
import { PLACE_TYPE_LABELS } from '../data/vocabulary'
import { isFilterShown, type FilterOptions, type Filters } from '../listing/listing'
import { chip, textLink } from './styles'

type FilterBarProps = {
  options: FilterOptions
  filters: Filters
  onChange: (filters: Filters) => void
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

// Price (a ceiling, pick one), cuisine and type (pick any). Each option shows how many
// places you'd see. Options come from filterOptions(), so only useful ones appear.
export default function FilterBar({ options, filters, onChange }: FilterBarProps) {
  // "Up to" the most expensive band shown is the same as "Any price", so it's left out.
  const topBand = options.price.at(-1)
  const priceOptions = options.price.filter((o) => o !== topBand || o.selected)
  const anyPriceCount = topBand?.count ?? 0

  const showPrice = isFilterShown(options.price)
  const showCuisine = isFilterShown(options.cuisine)
  const showType = isFilterShown(options.type)
  const active = filters.maxPrice !== undefined || filters.cuisines.length > 0 || filters.types.length > 0

  if (!showPrice && !showCuisine && !showType && !active) return null

  return (
    <div className="space-y-4">
      {showPrice && (
        <Group legend="Price">
          <Option selected={!filters.maxPrice} onClick={() => onChange({ ...filters, maxPrice: undefined })}>
            Any · {anyPriceCount}
          </Option>
          {priceOptions.map((o) => (
            <Option
              key={o.value}
              selected={o.selected}
              onClick={() => onChange({ ...filters, maxPrice: o.selected ? undefined : o.value })}
            >
              Up to {o.value} · {o.count}
            </Option>
          ))}
        </Group>
      )}

      {showCuisine && (
        <Group legend="Cuisine">
          {options.cuisine.map((o) => (
            <Option
              key={o.value}
              selected={o.selected}
              onClick={() => onChange({ ...filters, cuisines: toggle(filters.cuisines, o.value) })}
            >
              {o.value} · {o.count}
            </Option>
          ))}
        </Group>
      )}

      {showType && (
        <Group legend="Type">
          {options.type.map((o) => (
            <Option
              key={o.value}
              selected={o.selected}
              onClick={() => onChange({ ...filters, types: toggle(filters.types, o.value) })}
            >
              {PLACE_TYPE_LABELS[o.value]} · {o.count}
            </Option>
          ))}
        </Group>
      )}

      {active && (
        <button type="button" className={`text-sm ${textLink}`} onClick={() => onChange({ cuisines: [], types: [] })}>
          Clear filters
        </button>
      )}
    </div>
  )
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium opacity-80">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={chip(selected)}>
      {children}
    </button>
  )
}
