// Phone List view header options: the same cards on every option (real places, as the List view shows them).
const PLACES = [
  { n: 'Impala', m: 'Soho · Restaurant · £££', w: 'Industrial interiors meet the bold flavours of North African cooking. A date spot for people who prefer a little noise.', pick: true },
  { n: 'Brutto', m: 'Farringdon · Restaurant · £££', w: 'A Florentine trattoria with very low lighting, music you can hear and a lively New York-style bar. Classic and cosy.', pick: true },
  { n: 'WC Bloomsbury', m: 'Bloomsbury · Wine bar · ££', w: "Another former Victorian public toilet turned candlelit wine bar, tucked off Lamb's Conduit Street.", pick: true },
  { n: 'Bourne & Hollingsworth Buildings', m: 'Clerkenwell · Restaurant · £££', w: 'A sprawling, plant-filled townhouse with candlelit greenhouses and cosy corners, ideal for a romantic evening.', ai: true },
  { n: 'The Hart', m: 'Marylebone · Pub · ££', w: 'Four floors of cosy pub interiors, narrow staircases, wooden panelling and fireplaces.', pick: true },
  { n: "L'Oscar", m: 'Holborn · Restaurant · ££££', w: 'Mirrored ceilings, an illuminated onyx bar and a dramatically theatrical interior.' },
  { n: 'Experimental Cocktail Club', m: 'Chinatown · Cocktail bar · ££', w: 'Hidden behind an unassuming door in Chinatown, three floors of candlelit cocktail bar.' },
  { n: 'Soraya', m: 'Marylebone · Restaurant · £££', w: 'Burgundy curtains, glass chandeliers and candles everywhere. Persian-inspired sharing plates in a jewel box of a room.', pick: true },
]
const HEART = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f3f1ec" stroke-width="1.8" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>'

document.querySelector('.cards').innerHTML = PLACES.map((p) => `
  <li class="${p.pick ? 'pick' : ''}">
    <div class="photo"><button class="heart" aria-label="Save ${p.n}">${HEART}</button></div>
    ${p.pick ? '<span class="ribbon">Insider’s pick ♥</span>' : ''}
    <h2 class="name">${p.n}</h2>
    <p class="meta caps">${p.m}</p>
    <p class="why">${p.w}</p>
    ${p.ai ? '<p class="ai">Suggested by AI</p>' : ''}
  </li>`).join('')

// Options that react to scrolling read this: how far down, and which way the last scroll went.
let lastY = 0
window.addEventListener('scroll', () => {
  const y = window.scrollY
  document.body.classList.toggle('scrolled', y > 8)
  if (Math.abs(y - lastY) > 6) {
    document.body.classList.toggle('going-down', y > lastY && y > 120)
    lastY = y
  }
}, { passive: true })
