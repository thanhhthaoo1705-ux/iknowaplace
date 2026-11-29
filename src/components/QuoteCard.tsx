// "Blind date with a book": a place described in words, wrapped like a parcel in brown
// paper and string. On the detail page it carries the "why it's on the list" line; as
// BookCover it stands in for a card's photo when there isn't one (see docs/PRODUCT.md).

const paper =
  'relative overflow-hidden bg-[#c9a77c] text-[#2b2018] shadow-[inset_0_0_60px_rgba(80,50,20,0.35)] ' +
  // faint paper fibres, drawn with gradients (no image to download)
  "[background-image:repeating-linear-gradient(115deg,rgba(255,255,255,0.05)_0_2px,transparent_2px_7px),repeating-linear-gradient(25deg,rgba(60,35,10,0.05)_0_1px,transparent_1px_9px)]"

/** The string tied round the parcel: one band down, one across. */
function Twine() {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-y-0 right-[5%] w-1.5 bg-[#efe6d8]/70 shadow-sm" />
      <span aria-hidden="true" className="absolute inset-x-0 top-[22%] h-1.5 bg-[#efe6d8]/70 shadow-sm" />
    </>
  )
}

export function QuoteCard({ text }: { text: string }) {
  return (
    <figure className={`${paper} rounded-2xl px-8 py-10 sm:px-12`}>
      <Twine />
      <figcaption className="relative mb-4 inline-block -rotate-2 rounded-sm bg-[#efe6d8] px-3 py-1 text-xs font-medium tracking-[0.15em] text-[#2b2018] uppercase shadow">
        Why it's on the list
      </figcaption>
      <blockquote className="relative font-[family-name:var(--font-display)] text-2xl leading-snug italic sm:text-3xl">
        “{text}”
      </blockquote>
    </figure>
  )
}

export function BookCover({ name, neighbourhood, className = '' }: { name: string; neighbourhood: string; className?: string }) {
  return (
    <div className={`${paper} flex flex-col items-center justify-center gap-2 p-6 text-center ${className}`}>
      <Twine />
      <p className="relative font-[family-name:var(--font-display)] text-2xl leading-tight">{name}</p>
      <p className="relative text-xs tracking-[0.15em] uppercase opacity-70">{neighbourhood}</p>
    </div>
  )
}
