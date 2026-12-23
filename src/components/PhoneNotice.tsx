import CircleNote from './CircleNote'

// "An insider's tip" for phone visitors: the site is at its best on a laptop, where each area has a 3D
// candlelit street to walk (phones get the List view only, see device.ts). First thing on every visit
// (owner, 23 Dec 2026); the entry film waits on its first frame until "Lead the way" is tapped
// (JourneyStage holds it). Nothing is remembered between visits.
export default function PhoneNotice({ onClose }: { onClose: () => void }) {
  return (
    <CircleNote
      title="An insider’s tip"
      text="Come back on a laptop and I’ll walk you down each neighbourhood’s candlelit street. For now, here’s the list: same places, same glow."
      button="Lead the way"
      onClose={onClose}
    />
  )
}
