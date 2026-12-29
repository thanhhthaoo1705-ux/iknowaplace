// The street's on-screen controls, drawn from the engine's renderVals() exactly as the prototype's template
// draws them (prototypes/central-street/journey-template.html, lines 98–315): the dive title, "← Map", the
// pointed-at place, the walk hint, "Uncover more candlelit places", the Street | List switch, the List view,
// the filter, the place panel, "The idea" and the no-3D notice.
// Saving uses the site's own saved list (by id, kept on the visitor's device) instead of the prototype's sample.
import { useCallback, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { hand } from '../../components/entry/Overlays'
import { googleEnabled } from '../../google/places'
import { places } from '../../data/places'
import { toggleSaved, useSavedIds } from '../../state/saved'
import type { StreetVals } from './engine.js'
import { CardPhoto, PanelPhoto, PanelSquares } from './LiveGoogle'
import { usePlacePhotos } from './liveDetails'

const HEART = 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z'
const BODONI = "'Bodoni Moda',serif"
const HAND = "'La Belle Aurore',cursive"
const RIBBON: CSSProperties = {
  background: 'linear-gradient(180deg,#4A0F16,#7A1E26 30%,#9A3038 50%,#7A1E26 72%,#3E0C12)',
  borderTop: '2px solid #D9B66E',
  borderBottom: '2px solid #D9B66E',
  fontFamily: BODONI,
  fontStyle: 'italic',
  fontWeight: 600,
  color: '#E8C985',
}

const byName = new Map(places.map((p) => [p.name, p]))

/** A List view card: its Google photo (if there is one), the place's words, and ♡. */
function ListCard({ card: c, google, saved }: { card: StreetVals['listItems'][number]; google: boolean; saved: string[] }) {
  const place = byName.get(c.n)
  const id = place?.id ?? ''
  const sv = saved.includes(id)
  const [photo, setPhoto] = useState(true)
  const noPhoto = useCallback(() => setPhoto(false), [])
  const hasPhoto = google && photo
  return (
    <li style={{ position: 'relative' }} data-photo={hasPhoto ? 'true' : 'false'}>
      <button type="button" className="lcard" onClick={(e) => c.open(e)}>
        {hasPhoto && <CardPhoto placeId={place?.googlePlaceId ?? ''} onNone={noPhoto} />}
        {c.pick && <Ribbon size="sm" />}
        <span className="lname" style={{ fontFamily: BODONI, fontSize: 28, lineHeight: 1.05, color: c.nameColor }}>
          {c.n}
        </span>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: '#C9D3E3' }}>{c.meta}</span>
        <span className="lwhy" style={{ fontSize: 15, lineHeight: 1.5, color: '#C9D3E3' }}>
          {c.d}
        </span>
        {c.ai && <span style={{ fontSize: 13, fontStyle: 'italic', color: '#8C96AB' }}>Suggested by AI</span>}
      </button>
      <button
        type="button"
        onClick={() => id && toggleSaved(id)}
        aria-pressed={sv}
        aria-label={(sv ? 'Remove ' : 'Save ') + c.n + (sv ? ' from saved' : '')}
        className="lheart"
        style={{ position: 'absolute', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 999, border: '1px solid rgba(201,211,227,.4)', background: 'rgba(10,14,25,.6)' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill={sv ? '#FF5A36' : 'none'} stroke="#F3F1EC" strokeWidth="1.5" aria-hidden="true">
          <path d={HEART} />
        </svg>
      </button>
    </li>
  )
}

function Ribbon({ size, children }: { size: 'sm' | 'md' | 'lg'; children?: ReactNode }) {
  const s = {
    sm: { pad: '3px 24px 3px 12px', cut: 11, font: 14, heart: 10, gap: 6 },
    md: { pad: '4px 26px 4px 12px', cut: 12, font: 15, heart: 11, gap: 7 },
    lg: { pad: '6px 32px 6px 16px', cut: 14, font: 17, heart: 12, gap: 8 },
  }[size]
  return (
    <span
      style={{
        ...RIBBON,
        alignSelf: 'flex-start',
        display: 'inline-flex',
        alignItems: 'center',
        gap: s.gap,
        padding: s.pad,
        clipPath: `polygon(0 0,100% 0,calc(100% - ${s.cut}px) 50%,100% 100%,0 100%)`,
        fontSize: s.font,
      }}
    >
      Insider's pick
      <span aria-hidden="true" style={{ fontFamily: "'Hanken Grotesk',sans-serif", fontStyle: 'normal', fontSize: s.heart }}>
        ♥
      </span>
      {children}
    </span>
  )
}

/** Street | List switch and the Filter button, at the right of the header (street only). */
export function StreetHeaderControls({ vals }: { vals: StreetVals }) {
  if (!vals.isStreet) return null
  return (
    // On a phone they take a row of their own under "Saved", clear of the logo.
    <span className="street-hud flex items-center gap-[14px] max-sm:basis-full max-sm:justify-end" style={{ zoom: 0.8625 }}>
      <button type="button" className="vsw" data-list={vals.listOn} data-one={vals.oneView} onClick={vals.toggleView} aria-label={vals.viewSay}>
        <span className="vsw-thumb" aria-hidden="true" />
        {vals.canStreet && (
          <span className="vsw-l" aria-hidden="true" data-on={vals.streetOn}>
            Street view
          </span>
        )}
        <span className="vsw-l" aria-hidden="true" data-on={vals.listOn}>
          List view
        </span>
      </button>
      {/* An empty Saved list has nothing to filter. */}
      {!(vals.isList && !vals.listItems.length) && (
        <button
          type="button"
          onClick={vals.openFilter}
          aria-expanded={vals.filterOpen === 'true'}
          style={{
            background: vals.filterBg,
            color: vals.filterFg,
            border: '1px solid rgba(255,90,54,.7)',
            borderRadius: 999,
            minHeight: 40,
            padding: '0 14px',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '.14em',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 6h18M6 12h12M10 18h4" />
          </svg>
          {vals.filterLabel}
        </button>
      )}
    </span>
  )
}

/** The area's name, large, during the dive into it. */
export function DiveTitle({ vals }: { vals: StreetVals }) {
  if (!vals.isDive) return null
  return (
    <div role="status" className="pointer-events-none flex flex-1 flex-col items-center justify-center text-center">
      <div
        className="dive-title"
        style={{ width: 'min-content', margin: '0 auto', fontFamily: BODONI, fontStyle: 'italic', fontSize: 'clamp(70px,11vw,170px)', lineHeight: 0.95, textShadow: '0 4px 40px rgba(0,0,0,.7)' }}
      >
        {vals.areaName}
      </div>
      <div className="dive-title" style={{ marginTop: 18, fontSize: 12, fontWeight: 700, letterSpacing: '.24em', textTransform: 'uppercase', color: '#C9D3E3' }}>
        {vals.areaSub}
      </div>
    </div>
  )
}

/** The floating pill at the bottom of a phone screen: the List view's controls and the place panel's. */
const PILL_NAV: CSSProperties = { position: 'absolute', left: '50%', bottom: 'calc(16px + env(safe-area-inset-bottom))', transform: 'translateX(-50%)', display: 'flex', alignItems: 'stretch', background: 'rgba(18,23,38,.94)', border: '1px solid rgba(201,211,227,.22)', borderRadius: 999, boxShadow: '0 10px 30px rgba(0,0,0,.45)', fontSize: 11, fontWeight: 700, letterSpacing: '.16em', textTransform: 'uppercase', pointerEvents: 'auto' }
const PILL_SPLIT = '1px solid rgba(201,211,227,.18)'
const PILL_ITEM: CSSProperties = { font: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 52, padding: '0 18px', whiteSpace: 'nowrap', color: '#F3F1EC', textDecoration: 'none' }
/** The place panel's pill holds four controls (← List, Book a table, Website, ♡), so it sits tighter to fit a phone. */
const PLACE_PILL_ITEM: CSSProperties = { ...PILL_ITEM, padding: '0 12px', letterSpacing: '.1em' }

/**
 * Phones: ← Map, Filter and ♡ Saved in a pill at the bottom, in thumb reach (owner, 22 Dec 2026; sketch C in
 * prototypes/phone-header/). The filter and place panel open above it.
 */
function PhonePill({ vals, savedCount }: { vals: StreetVals; savedCount: number }) {
  const canFilter = !(vals.isList && !vals.listItems.length) // an empty Saved list has nothing to filter
  return (
    <nav
      aria-label="List controls"
      style={{ ...PILL_NAV, zIndex: 5 }}
    >
      <button type="button" onClick={vals.backToMap} style={PILL_ITEM}>
        ← Map
      </button>
      {canFilter && (
        <button type="button" onClick={vals.openFilter} aria-expanded={vals.filterOpen === 'true'} style={{ ...PILL_ITEM, color: '#FF5A36', borderLeft: PILL_SPLIT }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 6h18M6 12h12M10 18h4" />
          </svg>
          {vals.filterLabel}
        </button>
      )}
      <Link to="/saved" aria-label={`Saved (${savedCount})`} style={{ ...PILL_ITEM, borderLeft: PILL_SPLIT }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="#FF5A36" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
        {savedCount}
      </Link>
    </nav>
  )
}

/**
 * Under the header on a street: "← Map", the List view, and at the bottom the walk's info and hints. On a phone
 * (`phone`) the logo and step line scroll away at the top of the list, and the controls sit in a pill at the bottom.
 */
export function StreetMain({ vals, listRef, phone = false, savedCount = 0 }: { vals: StreetVals; listRef: (el: HTMLDivElement | null) => void; phone?: boolean; savedCount?: number }) {
  const saved = useSavedIds()
  if (!vals.isStreet) return null
  return (
    <div className="street-hud hud flex h-full min-h-0 flex-col justify-between">
      <div style={{ display: phone ? 'none' : 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 3.5vw 0' }}>
        <button
          type="button"
          onClick={vals.backToMap}
          style={{ background: 'rgba(10,14,25,.45)', border: '1px solid rgba(201,211,227,.3)', borderRadius: 999, minHeight: 40, padding: '0 14px', fontSize: 11, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: '#C9D3E3' }}
        >
          ← Map
        </button>
      </div>

      {vals.isList && (
        <div ref={listRef} className="scroll" style={{ flex: 1, minHeight: 0, overflow: 'auto', pointerEvents: 'auto' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: phone ? '26px 20px 130px' : '22px 3.5vw 80px' }}>
            {phone && (
              <>
                <a href="#the-idea" onClick={(e) => vals.openIdea(e)} aria-label="iknowaplace: the idea" className={hand} style={{ display: 'inline-block', fontSize: 34, lineHeight: 1, color: '#F3F1EC', textDecoration: 'none' }}>
                  iknowaplace
                </a>
                {/* No step label here: the title and the line under it already say the occasion and area. */}
                <div style={{ height: 26 }} />
              </>
            )}
            <h1 style={{ margin: '0 0 6px', fontFamily: BODONI, fontWeight: 400, fontSize: 'clamp(36px,4vw,60px)', lineHeight: 1 }}>{vals.listTitle}</h1>
            <p style={{ margin: '0 0 34px', fontSize: 15, color: '#C9D3E3' }}>{vals.listSub}</p>
            <ul className={phone ? 'lgrid lgrid-lines' : 'lgrid'}>
              {vals.listItems.map((c) => (
                <ListCard key={c.n} card={c} google={vals.gOn && googleEnabled} saved={saved} />
              ))}
            </ul>
            <p style={{ margin: '56px 0 0', fontSize: 11, color: '#8C96AB' }}>{(vals.gOn && googleEnabled && vals.listItems.length ? 'Photos: Google Maps · ' : '') + 'Map data © OpenStreetMap contributors'}</p>
          </div>
        </div>
      )}
      {phone && vals.isList && <PhonePill vals={vals} savedCount={savedCount} />}

      {vals.isWalk && (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, padding: '0 3.5vw 26px' }}>
          <div className="s-rise" style={{ maxWidth: 520, minHeight: 150, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            {vals.infoFull && (
              <>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: '#C9D3E3' }}>{vals.infoEyebrow}</div>
                <div style={{ fontFamily: BODONI, fontSize: 'clamp(34px,3.6vw,56px)', lineHeight: 1.02, margin: '8px 0 10px', color: '#FF5A36', textShadow: '0 2px 24px rgba(0,0,0,.6)' }}>
                  {vals.infoName}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: '#C9D3E3' }}>{vals.infoMeta}</div>
              </>
            )}
          </div>
          <div
            style={{ position: 'absolute', left: '50%', bottom: 30, transform: 'translateX(-50%)', maxWidth: '90vw', textAlign: 'center', pointerEvents: 'none', fontSize: 11, fontWeight: 600, letterSpacing: '.2em', textTransform: 'uppercase', color: '#8C96AB' }}
          >
            {vals.walkHint}
          </div>
          {vals.showMore && (
            <div style={{ position: 'absolute', left: '50%', top: '76%', transform: 'translate(-50%,-50%)' }}>
              <div className="s-rise" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  onClick={vals.uncover}
                  style={{ minHeight: 54, padding: '0 32px', borderRadius: 999, border: '1px solid #FF5A36', background: 'rgba(10,14,25,.62)', backdropFilter: 'blur(6px)', color: '#FF5A36', fontSize: 15, fontWeight: 700, letterSpacing: '.06em', cursor: 'pointer' }}
                >
                  Uncover more candlelit places
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}


/** Over everything: the filter, the place panel, "The idea", and the notice when a device can't show 3D. */
export function StreetOverlays({
  vals,
  selRef,
  ideaRef,
  phone = false,
}: {
  vals: StreetVals
  selRef: (el: HTMLElement | null) => void
  ideaRef: (el: HTMLElement | null) => void
  /** Phones: the place panel's back, Book and Save sit in the bottom pill, like the List view's. */
  phone?: boolean
}) {
  const saved = useSavedIds()
  const sel = vals.sel
  const isSaved = saved.includes(sel.id)
  // Live from Google, only while a place is open (see LiveGoogle.tsx for what's left out when it's missing).
  const photoList = usePlacePhotos(vals.hasSel && vals.gOn ? sel.gid : '')
  const photos = photoList ?? []
  const [mainShown, setMainShown] = useState<{ name: string; shown: boolean }>()
  const main = photoList === undefined ? undefined : (photos[0] ?? null)
  const google = !!main && mainShown?.name === main.name && mainShown.shown
  const onMain = useCallback((shown: boolean) => main && setMainShown({ name: main.name, shown }), [main])
  const panelCredit = (google ? 'Photos: Google Maps · ' : '') + 'Map data © OpenStreetMap contributors'
  return (
    <div className="street-hud">
      {vals.noGL && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 35, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0e19', fontSize: 16 }}>
          This device can't show the 3D city.{' '}
          <button
            type="button"
            onClick={vals.noGLList}
            style={{ marginLeft: 8, minHeight: 44, padding: '0 6px', background: 'none', border: 0, color: '#F3F1EC', textDecoration: 'underline', fontSize: 16 }}
          >
            See every place as a list →
          </button>
        </div>
      )}

      {vals.showFilter && (
        <aside
          className="slidein"
          aria-label="Filter"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, zIndex: 35, width: 'min(420px,100%)', boxSizing: 'border-box', background: 'rgba(10,14,25,.93)', backdropFilter: 'blur(10px)', borderLeft: '1px solid rgba(201,211,227,.2)', padding: '30px 32px', display: 'flex', flexDirection: 'column', gap: 20, overflow: 'auto' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontFamily: BODONI, fontWeight: 400, fontSize: 40 }}>Filter</h2>
            <button
              type="button"
              onClick={vals.closeFilter}
              aria-label="Close the filter"
              style={{ minHeight: 44, minWidth: 44, background: 'none', border: '1px solid rgba(201,211,227,.4)', borderRadius: 999, fontSize: 16 }}
            >
              ×
            </button>
          </div>
          {vals.showPick && (
            <button
              type="button"
              role="switch"
              aria-checked={vals.pickOn === 'true'}
              onClick={vals.togglePick}
              style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', minHeight: 44, padding: 0, background: 'none', border: 0, color: '#F3F1EC', fontSize: 15, textAlign: 'left' }}
            >
              <Ribbon size="md" />
              <span>{vals.pickRest}</span>
              <span
                className="sw"
                aria-hidden="true"
                style={{ position: 'relative', flex: 'none', marginLeft: 'auto', width: 42, height: 24, boxSizing: 'border-box', borderRadius: 999, border: `1px solid ${vals.pickEdge}`, background: vals.pickTrack, transition: 'background .2s' }}
              >
                <span style={{ position: 'absolute', top: 2, left: vals.pickKnob, width: 18, height: 18, borderRadius: 999, background: vals.pickInk, transition: 'left .2s' }} />
              </span>
            </button>
          )}
          {vals.filterGroups.map((fg) => (
            <div key={fg.title} role="group" aria-label={fg.title}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: fg.titleColor, marginBottom: 10 }}>{fg.title}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {fg.opts.map((op) => (
                  <button
                    key={op.label}
                    type="button"
                    onClick={op.pick}
                    aria-pressed={op.pressed === 'true'}
                    style={{ minHeight: 40, padding: '0 14px', borderRadius: 999, border: `1px solid ${op.border}`, background: op.bg, color: op.fg, fontSize: 13 }}
                  >
                    {op.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
            {vals.filterSay}
          </p>
          <p aria-live="polite" style={{ margin: 0, minHeight: 20, fontSize: 13, color: '#FF8a66' }}>
            {vals.filterMsg}
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
            <button type="button" onClick={vals.clearFilter} style={{ minHeight: 50, padding: '0 20px', borderRadius: 999, border: '1px solid #C9D3E3', background: 'none' }}>
              Clear
            </button>
            <button type="button" onClick={vals.applyFilter} style={{ flex: 1, minHeight: 50, borderRadius: 999, border: 0, background: '#FF5A36', color: '#0a0e19', fontWeight: 700 }}>
              Show places
            </button>
          </div>
        </aside>
      )}

      {vals.hasSel && (
        <div>
          <div onClick={vals.close} aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 35, background: 'transparent', cursor: 'pointer' }} />
          <aside
            ref={selRef}
            tabIndex={-1}
            className="slidein"
            aria-label={sel.n}
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, zIndex: 35, width: 'min(460px,100%)', boxSizing: 'border-box', outline: 'none', background: 'rgba(10,14,25,.9)', backdropFilter: 'blur(10px)', borderLeft: '1px solid rgba(201,211,227,.2)', padding: phone ? '32px 34px 120px' : '32px 34px', display: 'flex', flexDirection: 'column', gap: 22, overflow: 'auto' }}
          >
            {!phone && <button
              type="button"
              onClick={vals.close}
              style={{ alignSelf: 'flex-end', minHeight: 44, padding: '0 14px', background: 'none', border: '1px solid rgba(201,211,227,.4)', borderRadius: 999, fontSize: 13, fontWeight: 500 }}
            >
              {vals.backLabel} ×
            </button>}
            {vals.selPick && <Ribbon size="lg" />}
            <h2 style={{ margin: '-8px 0 0', fontFamily: BODONI, fontWeight: 400, fontSize: 52, lineHeight: 0.98, color: vals.selNameColor }}>{sel.n}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 14, fontSize: 11, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', lineHeight: 1.7 }}>
              <div>
                <div style={{ color: '#8C96AB' }}>Where</div>
                {sel.a && <div>{sel.a}</div>}
                {sel.nb} · {sel.z}
              </div>
              <div>
                <div style={{ color: '#8C96AB' }}>What</div>
                {sel.t} · {sel.c}
              </div>
              <div>
                <div style={{ color: '#8C96AB' }}>Price</div>
                {sel.p}
              </div>
              {/* Only when the venue has a menu page of its own; otherwise the space stays empty (owner, 29 Dec 2026). */}
              {sel.m && (
                <div>
                  <div style={{ color: '#8C96AB' }}>Menu</div>
                  <a href={sel.m} target="_blank" rel="noopener" className="pmenu">
                    {sel.md ? 'See the drinks' : 'See the menu'} ↗
                  </a>
                </div>
              )}
            </div>
            <PanelPhoto key={`main ${sel.n}`} photo={main} alt={`Photo of ${sel.n}`} style={{ aspectRatio: '4/3' }} onResult={onMain} />
            <div style={{ background: '#F3F1EC', color: '#141B2D', padding: '22px 22px 18px', transform: 'rotate(-1.5deg)', boxShadow: '0 20px 40px rgba(0,0,0,.5)' }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: '#3F6A5E', marginBottom: 8 }}>Why it's on the list</div>
              <p style={{ margin: 0, fontFamily: HAND, fontSize: 20, lineHeight: 1.5 }}>{sel.d}</p>
            </div>
            {photoList && <PanelSquares key={`squares ${sel.n}`} photos={photos.slice(1, 3)} name={sel.n} />}
            {/* On a phone these live in the bottom pill instead (owner, 23 Dec 2026). */}
            {!phone && <div className="pacts">
              <a href={vals.bookHref} target="_blank" rel="noopener" className="pbtn" style={{ background: '#FF5A36', color: '#0a0e19', border: '1px solid #FF5A36' }}>
                Book a table ↗
              </a>
              {/* The venue's own website, between booking and saving (owner, 24 Dec 2026). */}
              {sel.w && (
                <a href={sel.w} target="_blank" rel="noopener" className="pbtn" style={{ border: '1px solid #C9D3E3', color: '#F3F1EC', fontSize: 13, fontWeight: 500 }}>
                  Website ↗
                </a>
              )}
              <button
                type="button"
                onClick={() => toggleSaved(sel.id)}
                aria-pressed={isSaved}
                className="pbtn"
                style={{ border: '1px solid #C9D3E3', background: 'none', color: '#F3F1EC', fontSize: 13, fontWeight: 500 }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill={isSaved ? '#FF5A36' : 'none'} stroke="#F3F1EC" strokeWidth="1.5" aria-hidden="true">
                  <path d={HEART} />
                </svg>
                {isSaved ? 'Saved' : 'Save'}
              </button>
            </div>}
            {vals.selAI && <p style={{ margin: '4px 0 0', color: '#C9D3E3', fontStyle: 'italic' }}>This place was suggested by AI</p>}
            <button type="button" className="p-sign" onClick={(e) => vals.openIdea(e)} aria-label="Whatever the occasion, iknowaplace. Read the idea" style={{ marginTop: 'auto' }}>
              <span style={{ display: 'block', fontFamily: BODONI, fontSize: 11, lineHeight: 1.5 }}>Whatever the occasion,</span>
              <span className="p-logo" style={{ display: 'block', marginTop: 4, fontFamily: HAND, fontSize: 28, lineHeight: 1.1, color: '#E9CF95' }}>
                iknowaplace
              </span>
            </button>
            <p style={{ margin: 0, fontSize: 11, color: '#8C96AB' }}>{panelCredit}</p>
          </aside>
          {phone && (
            <nav aria-label="Place controls" style={{ ...PILL_NAV, zIndex: 36 }}>
              <button type="button" onClick={vals.close} aria-label={vals.backLabel} style={PLACE_PILL_ITEM}>
                ← List
              </button>
              <a href={vals.bookHref} target="_blank" rel="noopener" style={{ ...PLACE_PILL_ITEM, color: '#FF5A36', borderLeft: PILL_SPLIT }}>
                Book a table ↗
              </a>
              {sel.w && (
                <a href={sel.w} target="_blank" rel="noopener" style={{ ...PLACE_PILL_ITEM, borderLeft: PILL_SPLIT }}>
                  Website ↗
                </a>
              )}
              {/* Just the heart, coral like the List view's pill: outlined until saved, then filled. */}
              <button type="button" onClick={() => toggleSaved(sel.id)} aria-pressed={isSaved} aria-label={isSaved ? `Saved: ${sel.n}` : `Save ${sel.n}`} style={{ ...PLACE_PILL_ITEM, justifyContent: 'center', minWidth: 46, borderLeft: PILL_SPLIT }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill={isSaved ? '#FF5A36' : 'none'} stroke="#FF5A36" strokeWidth="2.4" aria-hidden="true">
                  <path d={HEART} />
                </svg>
              </button>
            </nav>
          )}
        </div>
      )}

      {vals.showIdea && <Idea vals={vals} ideaRef={ideaRef} />}
    </div>
  )
}

/** "The idea" (About section): opened by the logo or a place panel's sign-off; Back or Escape returns. */
function Idea({ vals, ideaRef }: { vals: StreetVals; ideaRef: (el: HTMLElement | null) => void }) {
  return (
    <section className="idea s-rise" role="dialog" aria-modal="true" aria-labelledby="idea-h" tabIndex={-1} ref={ideaRef}>
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: -160, top: -200, width: 720, height: 900, transform: 'rotate(-14deg) skewX(-16deg)', filter: 'blur(26px)', display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 44, pointerEvents: 'none' }}
      >
        <div style={{ background: 'rgba(201,211,227,.075)' }} />
        <div style={{ background: 'rgba(201,211,227,.075)' }} />
        <div style={{ background: 'rgba(201,211,227,.06)' }} />
        <div style={{ background: 'rgba(201,211,227,.06)' }} />
      </div>
      <div
        className="flicker"
        aria-hidden="true"
        style={{ position: 'fixed', right: -260, bottom: -320, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(233,207,149,.16),rgba(233,207,149,.05) 55%,rgba(233,207,149,0))', pointerEvents: 'none' }}
      />
      <div className="idea-in">
        <button
          type="button"
          onClick={vals.closeIdea}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: 0, background: 'none', border: 0, fontFamily: "'Hanken Grotesk',system-ui,sans-serif", fontSize: 14, fontWeight: 500, letterSpacing: '.04em' }}
        >
          <span aria-hidden="true" style={{ color: '#FF5A36' }}>
            ←
          </span>
          Back
        </button>
        <div className="idea-stage">
          <p className="i-label">
            <span aria-hidden="true" style={{ width: 28, height: 1, background: '#FF5A36' }} />
            The idea
          </p>
          <h2 id="idea-h" style={{ width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
            About iknowaplace
          </h2>
          <p className="i-p i-p1">
            <span className="i-inlogo">iknowaplace</span> is a love letter to London’s candlelit corners, written by someone with a soft spot for dim lights and a good evening out…
          </p>
          <p className="i-p i-p2">the cosy neighbourhood restaurants, the little wine bars and the places you’ll want to linger a little longer</p>
          <p className="i-p i-p3">from tall, wax-dripping candles to tiny tealights barely bigger than a coin, no flame is too small</p>
          <button type="button" className="i-sign" onClick={vals.ideaFind} aria-label="Whatever the occasion… iknowaplace. Find a candlelit place">
            <span className="i-sign1">Whatever the occasion…</span>
            <span className="i-logo">iknowaplace</span>
          </button>
          <button type="button" className="i-find" onClick={vals.ideaFind}>
            Find a candlelit place{' '}
            <span aria-hidden="true" style={{ color: '#FF5A36' }}>
              →
            </span>
          </button>
          <figure className="i-fig i-taper">
            <img src="/journey/about/about-taper.jpg" alt="A brass candelabra of tall cream tapers, thick with dripped wax, on a worn green table in a dim wine bar" style={{ aspectRatio: '4/5' }} />
          </figure>
          <figure className="i-fig i-table">
            <img src="/journey/about/about-table.jpg" alt="A candlelit table for two just left behind, wine glasses, bread and napkins, by leather chairs and dark panelling" style={{ aspectRatio: '3/2' }} />
          </figure>
        </div>
      </div>
    </section>
  )
}
