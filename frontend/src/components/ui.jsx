import { useEffect, useId, useRef, useState } from 'react'
import { IMAGE_ACCEPT, readImage } from '../lib/image'
import { compareValues } from '../lib/sort'
const cx = (...a) => a.filter(Boolean).join(' ')
/** `loading` disables the button and swaps its label for `loadingText` while a request runs. */
export const Button = ({
  variant = 'primary',
  loading = false,
  loadingText = 'Saving…',
  className,
  children,
  disabled,
  ...p
}) => (
  <button
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={cx(
      'rounded-md border px-4 py-2 text-sm font-semibold disabled:opacity-50',
      variant === 'primary'
        ? 'border-rose bg-rose text-white hover:bg-rose/90'
        : 'border-cocoa/25 bg-white text-cocoa hover:bg-cocoa/5',
      className,
    )}
    {...p}
  >
    {loading ? loadingText : children}
  </button>
)
export function Field({ label, error, as: Tag = 'input', className, ...props }) {
  const errorId = useId()
  return (
    <div className="text-sm font-medium">
      <label className="block">
        {label}
        <Tag
          className={cx(
            'mt-1 w-full rounded-md border bg-white px-3 py-2 text-sm',
            error ? 'border-rose' : 'border-cocoa/25',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
      </label>
      {error && (
        <span id={errorId} className="mt-1 block text-xs text-rose">
          {error}
        </span>
      )}
    </div>
  )
}
export const Input = (p) => <Field {...p} />
export const Select = (p) => <Field as="select" {...p} />
export const Textarea = (p) => <Field as="textarea" rows={4} {...p} />
export const Card = ({ className, ...p }) => (
  <div
    className={cx('rounded-lg border border-cocoa/15 bg-white p-5 shadow-sm', className)}
    {...p}
  />
)
export const Stat = ({ label, value }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-wide text-cocoa/60">{label}</p>
    <p className="mt-1 text-sm font-medium">{value}</p>
  </div>
)
export function Modal({ open, title, onClose, wide, children }) {
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-cocoa/50 p-4" onClick={onClose}>
      <Card
        role="dialog"
        aria-modal="true"
        className={cx('max-h-[90vh] w-full overflow-y-auto', wide ? 'max-w-2xl' : 'max-w-md')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl">{title}</h2>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </Card>
    </div>
  )
}
/**
 * A column with a `sortValue(row)` function gets a clickable header that sorts the rows.
 * Without a click the rows keep the order they were given in.
 */
export function Table({ columns, rows, empty = 'Nothing here yet.', pageSize }) {
  const [sort, setSort] = useState(null) // { key, dir: 'asc' | 'desc' }
  const [page, setPage] = useState(1)
  const sortColumn = columns.find((c) => c.key === sort?.key)
  const shown = sortColumn?.sortValue
    ? [...rows].sort(
        (a, b) =>
          compareValues(sortColumn.sortValue(a), sortColumn.sortValue(b)) *
          (sort.dir === 'asc' ? 1 : -1),
      )
    : rows

  const toggle = (key) => {
    setSort((now) => ({ key, dir: now?.key === key && now.dir === 'asc' ? 'desc' : 'asc' }))
    setPage(1)
  }

  // With a pageSize the table shows one page at a time. The page is clamped, so searching or
  // deleting rows never leaves you on a page that no longer exists.
  const pages = pageSize ? Math.max(1, Math.ceil(shown.length / pageSize)) : 1
  const current = Math.min(page, pages)
  const firstRow = pageSize ? (current - 1) * pageSize : 0
  const pageRows = pageSize ? shown.slice(firstRow, firstRow + pageSize) : shown

  return (
    <div className="overflow-x-auto rounded-lg border border-cocoa/15 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-cocoa/5 text-xs uppercase tracking-wide text-cocoa/70">
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className="p-3 font-semibold"
                aria-sort={
                  sort?.key === c.key
                    ? sort.dir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
              >
                {c.sortValue ? (
                  <button
                    type="button"
                    onClick={() => toggle(c.key)}
                    className="inline-flex items-center gap-1 uppercase hover:text-cocoa"
                  >
                    {c.label}
                    <span aria-hidden="true">
                      {sort?.key === c.key ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                  </button>
                ) : (
                  c.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.length ? (
            pageRows.map((r, i) => (
              <tr key={r.id ?? i} className="border-t border-cocoa/10">
                {columns.map((c) => (
                  <td key={c.key} className="p-3">
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="p-6 text-center" colSpan={columns.length}>
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-cocoa/10 p-3 text-xs">
          <span aria-live="polite">
            {firstRow + 1}–{firstRow + pageRows.length} of {shown.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded border border-cocoa/25 px-3 py-1 font-semibold disabled:opacity-40"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </button>
            <span>
              Page {current} of {pages}
            </span>
            <button
              type="button"
              className="rounded border border-cocoa/25 px-3 py-1 font-semibold disabled:opacity-40"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
const tone = {
  Pending: 'bg-amber-100 text-amber-900',
  Approved: 'bg-sky-100 text-sky-900',
  Confirmed: 'bg-emerald-100 text-emerald-900',
  Rejected: 'bg-red-100 text-red-900',
  Cancelled: 'bg-cocoa/10 text-cocoa',
  Available: 'bg-emerald-100 text-emerald-900',
  Reserved: 'bg-amber-100 text-amber-900',
  Draft: 'bg-cocoa/10 text-cocoa',
  Published: 'bg-emerald-100 text-emerald-900',
  Completed: 'bg-sky-100 text-sky-900',
  Active: 'bg-emerald-100 text-emerald-900',
  Inactive: 'bg-cocoa/10 text-cocoa',
}
export const StatusBadge = ({ status }) => (
  <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-semibold', tone[status])}>
    {status}
  </span>
)

export const Notice = ({ tone: kind = 'info', className, ...p }) => (
  <div
    role={kind === 'error' ? 'alert' : 'status'}
    className={cx(
      'rounded-md border px-4 py-3 text-sm',
      kind === 'error' && 'border-rose/40 bg-rose/10 text-rose',
      kind === 'success' && 'border-emerald-300 bg-emerald-50 text-emerald-900',
      kind === 'info' && 'border-cocoa/15 bg-white',
      className,
    )}
    {...p}
  />
)

/** A picture with a letter fallback. Size it with `className` (for example "h-12 w-12 text-lg"). */
export const Avatar = ({ src, name = '?', square = false, className = 'h-9 w-9' }) =>
  src ? (
    <img
      src={src}
      alt=""
      className={cx('shrink-0 object-cover', square ? 'rounded-lg' : 'rounded-full', className)}
    />
  ) : (
    <span
      className={cx(
        'grid shrink-0 place-items-center font-display font-semibold text-cocoa',
        square ? 'rounded-lg bg-blush/40' : 'rounded-full bg-blush',
        className,
      )}
    >
      {(name.trim()[0] ?? '?').toUpperCase()}
    </span>
  )

const PREVIEW = {
  round: 'h-20 w-20 rounded-full',
  square: 'h-20 w-20 rounded-lg',
  wide: 'h-20 w-32 rounded-lg',
}
/**
 * Pick a picture from the device. `value` is a data URL (or ''), and `onChange` receives the
 * shrunken data URL, or '' when the picture is removed. `max` is the longest side in pixels.
 */
export function ImageField({ label, value, onChange, shape = 'square', max = 800, hint, error }) {
  const input = useRef(null)
  const [problem, setProblem] = useState('')
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setProblem('')
      onChange(await readImage(file, { max }))
    } catch (err) {
      setProblem(err.message)
    }
  }
  const message = problem || error
  return (
    <div className="text-sm font-medium">
      <p>{label}</p>
      <div className="mt-1 flex items-center gap-4">
        {value ? (
          <img src={value} alt="" className={cx('shrink-0 object-cover', PREVIEW[shape])} />
        ) : (
          <span
            className={cx(
              'grid shrink-0 place-items-center border-2 border-dashed border-cocoa/25 bg-paper text-xs font-normal text-cocoa/60',
              PREVIEW[shape],
            )}
          >
            No picture
          </span>
        )}
        <div className="space-y-2">
          <input
            ref={input}
            type="file"
            accept={IMAGE_ACCEPT}
            onChange={pick}
            className="hidden"
            aria-label={label}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="ghost" onClick={() => input.current.click()}>
              {value ? 'Change picture' : 'Add picture'}
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setProblem('')
                  onChange('')
                }}
              >
                Remove
              </Button>
            )}
          </div>
          {hint && <p className="text-xs font-normal text-cocoa/60">{hint}</p>}
        </div>
      </div>
      {message && (
        <span role="alert" className="mt-1 block text-xs text-rose">
          {message}
        </span>
      )}
    </div>
  )
}
