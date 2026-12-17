import { useId, useState, type ReactNode } from 'react'
import { PLACE_TYPE_LABELS } from '../data/vocabulary'
import { isFilterShown, type FilterOptions, type Filters } from '../listing/listing'
import SourceLabel from './SourceLabel'
import { chip, secondaryButton, textLink } from './styles'

type FilterBarProps = {
  options: FilterOptions
  filters: Filters
  onChange: (filters: Filters) => void
}

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

// A "Filters" button that opens price (a ceiling, pick one), cuisine and type (pick any).
// Only options with places in the current results appear, each with how many places it leaves, e.g. "French (4)".
// Counts appear only in the filter, nowhere else in the UI (owner, 17 Dec 2026).
export default function FilterBar({ options, filters, onChange }: FilterBarProps) {
  // "Up to" the most expensive band shown is the same as "Any price", so it's left out.
  const topBand = options.price.at(-1)
  const priceOptions = options.price.filter((o) => o !== topBand || o.selected)

  const showPrice = isFilterShown(options.price)
  const showCuisine = isFilterShown(options.cuisine)
  const showType = isFilterShown(options.type)
  const showPicks = options.picks.shown
  const activeCount =
    (filters.picksOnly ? 1 : 0) + (filters.maxPrice ? 1 : 0) + filters.cuisines.length + filters.types.length
  const active = activeCount > 0

  const [open, setOpen] = useState(false)
  const panelId = useId()

  if (!showPicks && !showPrice && !showCuisine && !showType && !active) return null

  return (
    <div className="space-y-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={secondaryButton}
      >
        Filters{active && ` · ${activeCount}`}
        <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>

      <div id={panelId} hidden={!open} className="space-y-4">
        {showPicks && (
          <PicksSwitch
            on={filters.picksOnly === true}
            count={options.picks.count}
            onToggle={() => onChange({ ...filters, picksOnly: filters.picksOnly ? undefined : true })}
          />
        )}

        {showPrice && (
          <Group legend="Price">
            <Option selected={!filters.maxPrice} onClick={() => onChange({ ...filters, maxPrice: undefined })}>
              Any ({options.anyPriceCount})
            </Option>
            {priceOptions.map((o) => (
              <Option
                key={o.value}
                selected={o.selected}
                onClick={() => onChange({ ...filters, maxPrice: o.selected ? undefined : o.value })}
              >
                Up to {o.value} ({o.count})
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
                {o.value} ({o.count})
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
                {PLACE_TYPE_LABELS[o.value]} ({o.count})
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
    </div>
  )
}

// "Insider's pick only (n)" with a switch (owner, 17 Dec 2026): the card's Insider's pick label, then plain text, then the switch.
function PicksSwitch({ on, count, onToggle }: { on: boolean; count: number; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className="flex min-h-11 w-full items-center gap-2 text-left text-sm"
    >
      <span className="flex">
        <SourceLabel place={{ source: 'insider', favourite: true }} />
      </span>
      <span>only ({count})</span>
      <span
        aria-hidden="true"
        className={`relative ml-auto h-6 w-11 shrink-0 rounded-full border motion-safe:transition-colors ${
          on ? 'border-ember bg-ember' : 'border-parchment/40 bg-parchment/15'
        }`}
      >
        <span
          className={`absolute top-0.5 h-[18px] w-[18px] rounded-full motion-safe:transition-[left] ${
            on ? 'left-[22px] bg-night' : 'left-0.5 bg-parchment'
          }`}
        />
      </span>
    </button>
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
