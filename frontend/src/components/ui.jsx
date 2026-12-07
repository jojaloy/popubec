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
      'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
      variant === 'primary'
        ? 'border-rose bg-rose text-white shadow-sm shadow-rose/20 hover:bg-rose/90'
        : 'border-cocoa/20 bg-white text-cocoa hover:border-cocoa/35 hover:bg-cocoa/[0.03]',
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
    <div className="text-sm font-medium text-cocoa/90">
      <label className="block">
        <span className="text-xs font-semibold uppercase tracking-wide text-cocoa/65">{label}</span>
        <Tag
          className={cx(
            'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-normal text-cocoa transition-colors placeholder:text-cocoa/40 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/15 disabled:cursor-not-allowed disabled:bg-paper disabled:text-cocoa/60',
            error ? 'border-rose' : 'border-cocoa/20 hover:border-cocoa/35',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
      </label>
      {error && (
        <span id={errorId} className="mt-1.5 block text-xs font-medium text-rose">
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
    className={cx(
      'rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_3px_rgba(74,50,40,0.04),0_6px_18px_rgba(74,50,40,0.03)]',
      !className?.includes('p-0') && 'p-5',
      className,
    )}
    {...p}
  />
)
export const Stat = ({ label, value }) => (
  <div>
    <p className="text-[11px] font-semibold uppercase tracking-wider text-cocoa/55">{label}</p>
    <p className="mt-1 text-sm font-semibold text-cocoa">{value}</p>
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
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-cocoa/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <Card
        role="dialog"
        aria-modal="true"
        className={cx(
          'max-h-[90vh] w-full overflow-y-auto p-6 shadow-xl',
          wide ? 'max-w-2xl' : 'max-w-md',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-cocoa/10 pb-3">
          <h2 className="text-xl">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-cocoa/60 transition-colors hover:bg-cocoa/10 hover:text-cocoa"
          >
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
    <div className="overflow-x-auto rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_3px_rgba(74,50,40,0.04),0_6px_18px_rgba(74,50,40,0.03)]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-cocoa/10 bg-paper/80 text-[11px] uppercase tracking-wider text-cocoa/60">
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                className="px-4 py-3 font-semibold"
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
                    className="inline-flex cursor-pointer items-center gap-1.5 uppercase transition-colors hover:text-cocoa"
                  >
                    {c.label}
                    <span aria-hidden="true" className="text-[10px]">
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
              <tr
                key={r.id ?? i}
                className="border-t border-cocoa/[0.07] transition-colors first:border-t-0 hover:bg-paper/60"
              >
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3.5 align-middle">
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="px-4 py-10 text-center text-cocoa/60" colSpan={columns.length}>
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-cocoa/10 bg-paper/40 px-4 py-3 text-xs text-cocoa/70">
          <span aria-live="polite" className="font-medium">
            {firstRow + 1}–{firstRow + pageRows.length} of {shown.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-cocoa/20 bg-white px-3 py-1.5 font-semibold text-cocoa transition-colors hover:bg-cocoa/[0.04] disabled:cursor-not-allowed disabled:opacity-40"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              Previous
            </button>
            <span className="px-1 font-medium">
              Page {current} of {pages}
            </span>
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-cocoa/20 bg-white px-3 py-1.5 font-semibold text-cocoa transition-colors hover:bg-cocoa/[0.04] disabled:cursor-not-allowed disabled:opacity-40"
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
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Approved: 'bg-sky-50 text-sky-800 ring-sky-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Rejected: 'bg-red-50 text-red-800 ring-red-200',
  Cancelled: 'bg-cocoa/5 text-cocoa/70 ring-cocoa/15',
  Available: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Reserved: 'bg-amber-50 text-amber-800 ring-amber-200',
  Draft: 'bg-cocoa/5 text-cocoa/70 ring-cocoa/15',
  Published: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Completed: 'bg-sky-50 text-sky-800 ring-sky-200',
  Active: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Inactive: 'bg-cocoa/5 text-cocoa/70 ring-cocoa/15',
}
export const StatusBadge = ({ status }) => (
  <span
    className={cx(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
      tone[status],
    )}
  >
    {status}
  </span>
)

export const Notice = ({ tone: kind = 'info', className, ...p }) => (
  <div
    role={kind === 'error' ? 'alert' : 'status'}
    className={cx(
      'rounded-xl border px-4 py-3 text-sm leading-relaxed',
      kind === 'error' && 'border-rose/30 bg-rose/[0.06] text-rose',
      kind === 'success' && 'border-emerald-200 bg-emerald-50/80 text-emerald-900',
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
  square: 'h-20 w-20 rounded-xl',
  wide: 'h-20 w-32 rounded-xl',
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
    <div className="text-sm font-medium text-cocoa/90">
      <p className="text-xs font-semibold uppercase tracking-wide text-cocoa/65">{label}</p>
      <div className="mt-2 flex items-center gap-4">
        {value ? (
          <img
            src={value}
            alt=""
            className={cx('shrink-0 border border-cocoa/10 object-cover shadow-xs', PREVIEW[shape])}
          />
        ) : (
          <span
            className={cx(
              'grid shrink-0 place-items-center border-2 border-dashed border-cocoa/20 bg-paper text-xs font-normal text-cocoa/55',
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
        <span role="alert" className="mt-1.5 block text-xs font-medium text-rose">
          {message}
        </span>
      )}
    </div>
  )
}
