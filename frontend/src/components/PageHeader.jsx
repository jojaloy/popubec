export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cocoa/10 pb-4">
      <div>
        <h1 className="text-3xl tracking-tight text-cocoa">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-cocoa/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
