import { toggleSaved, useSavedIds } from '../state/saved'

type SaveButtonProps = {
  id: string
  name: string
  className?: string
  /** Called before the change, with whether the place was saved (used for "Undo"). */
  onToggle?: (wasSaved: boolean) => void
}

// The ♡ toggle. aria-pressed tells screen readers whether the place is saved.
export default function SaveButton({ id, name, className = '', onToggle }: SaveButtonProps) {
  const saved = useSavedIds().includes(id)
  return (
    <button
      type="button"
      onClick={() => {
        onToggle?.(saved)
        toggleSaved(id)
      }}
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      className={`inline-flex size-11 items-center justify-center rounded-full bg-night/70 text-2xl leading-none text-ember hover:bg-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${className}`}
    >
      <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
    </button>
  )
}
