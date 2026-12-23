import CircleNote from './CircleNote'

// "A small confession": shown once a day, on laptop and phone, the first time a Google photo is held back
// because this visitor's daily share is used up (owner, 23 Dec 2026; google/places.ts sends the signal).
// Honest about why, without the number. The candle glow stands in for the photos from then on.
export default function PhotoNotice({ onClose }: { onClose: () => void }) {
  return (
    <CircleNote
      title="A small confession"
      text={"The photos come from Google, and each one costs me a little, so everyone gets a daily share.\nYou’ve seen yours. They’ll light up again after midnight, the places stay put."}
      button="Carry on"
      onClose={onClose}
    />
  )
}
