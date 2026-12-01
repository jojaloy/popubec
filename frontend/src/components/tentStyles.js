// Shared colours for tent tiles. Reserved tents are tinted by the status of the application
// that holds them: Approved (waiting for the tenant to confirm) or Confirmed.
export const TENT_LEGEND = [
  { label: 'Available', className: 'border-emerald-300 bg-emerald-100 text-emerald-900' },
  {
    label: 'Approved (awaiting confirmation)',
    className: 'border-amber-300 bg-amber-200 text-cocoa',
  },
  { label: 'Confirmed', className: 'border-blush bg-blush text-cocoa' },
]

export function tentTone(tent) {
  if (tent.status === 'Available') return TENT_LEGEND[0].className
  return tent.application?.status === 'Confirmed'
    ? TENT_LEGEND[2].className
    : TENT_LEGEND[1].className
}
