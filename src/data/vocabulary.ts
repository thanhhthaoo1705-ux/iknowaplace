// The locked vocabulary from docs/PRODUCT.md.
// Renaming a value means re-tagging every place, so change these with care.

export const OCCASIONS = [
  'date-night',
  'special-occasion',
  'friends-night-out',
  'family',
  'just-me',
] as const
export type Occasion = (typeof OCCASIONS)[number]

export const PLACE_TYPES = ['restaurant', 'wine-bar', 'cocktail-bar', 'pub'] as const
export type PlaceType = (typeof PLACE_TYPES)[number]

export const PRICE_BANDS = ['£', '££', '£££', '££££'] as const
export type PriceBand = (typeof PRICE_BANDS)[number]

export const ZONES = ['Central', 'North', 'East', 'South', 'West'] as const
export type Zone = (typeof ZONES)[number]

export const CUISINE_GROUPS = [
  'British & Irish',
  'French',
  'Italian & pizza',
  'Spanish & Portuguese',
  'Greek & Middle Eastern',
  'Indian & South Asian',
  'Chinese',
  'Japanese',
  'Korean',
  'Southeast Asian',
  'African & Caribbean',
  'Latin American',
  'American & burgers',
  'Modern & global',
  'Small plates & snacks',
  'Bar',
] as const
export type CuisineGroup = (typeof CUISINE_GROUPS)[number]

/** Words shown on screen for each place type. */
export const PLACE_TYPE_LABELS: Record<PlaceType, string> = {
  restaurant: 'Restaurant',
  'wine-bar': 'Wine bar',
  'cocktail-bar': 'Cocktail bar',
  pub: 'Pub',
}

/** Words shown on screen for each occasion. */
export const OCCASION_LABELS: Record<Occasion, string> = {
  'date-night': 'Date night',
  'special-occasion': 'Special occasion',
  'friends-night-out': "Friends' night out",
  family: 'Family',
  'just-me': 'Just me',
}
