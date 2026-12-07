import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import useBusy from '../hooks/useBusy'
import { Avatar, Button, Card, ImageField, Input, Select, Textarea } from '../components/ui'
const CATEGORIES = ['Thrift clothing', 'Food', 'Crafts', 'Accessories', 'Home & decor', 'Other']
const MAX_DESC = 200
export default function EditProfile() {
  const { user } = useAuth(),
    { tenants, saveProfile } = useApp()
  const tenant = tenants.find((t) => t.id === user.tenantId)
  const [f, setF] = useState({
    name: tenant?.name ?? user.name,
    category: tenant?.category ?? '',
    description: tenant?.description ?? '',
    contact: tenant?.contact ?? '',
    image: tenant?.image ?? user.avatar ?? '',
  })
  const [busy, run] = useBusy()
  const [errs, setErrs] = useState({}),
    [saved, setSaved] = useState(false)
  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value })
    setSaved(false)
  }
  const setImage = (image) => {
    setF({ ...f, image })
    setSaved(false)
  }
  const submit = async (e) => {
    e.preventDefault()
    const v = {}
    if (!f.name.trim()) v.name = 'Business name is required.'
    if (!f.category) v.category = 'Pick a category.'
    if (f.description.length > MAX_DESC) v.description = `Keep it under ${MAX_DESC} characters.`
    setErrs(v)
    if (Object.keys(v).length) return
    const result = await run(() =>
      saveProfile({
        name: f.name.trim(),
        category: f.category,
        description: f.description.trim(),
        contact: f.contact.trim(),
        image: f.image,
      }),
    )
    if (!result) return
    if (!result.ok)
      return setErrs(Object.keys(result.errors).length ? result.errors : { name: result.error })
    setSaved(true)
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <h1 className="text-3xl">My profile</h1>
        <p className="mt-1 text-sm text-cocoa/70">This is what visitors see about your business.</p>
        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          <ImageField
            label="Profile picture"
            shape="square"
            max={400}
            value={f.image}
            onChange={setImage}
            hint="Your logo or a photo of your tent."
            error={errs.image}
          />
          <Input label="Business name" value={f.name} onChange={set('name')} error={errs.name} />
          <Select
            label="Category"
            value={f.category}
            onChange={set('category')}
            error={errs.category}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Textarea
            label="Description"
            value={f.description}
            onChange={set('description')}
            error={errs.description}
          />
          <p className="-mt-2.5 text-right text-xs text-cocoa/55">
            {f.description.length}/{MAX_DESC}
          </p>
          <Input
            label="Contact (optional)"
            placeholder="Facebook page, Instagram, or phone"
            value={f.contact}
            onChange={set('contact')}
          />
          <Button type="submit" className="w-full" loading={busy}>
            Save profile
          </Button>
          {saved && (
            <p
              role="status"
              className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-sm font-semibold text-emerald-900"
            >
              Profile saved.
            </p>
          )}
        </form>
      </Card>
      <Card className="self-start md:sticky md:top-24">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-cocoa/55">Preview</h2>
        <div className="mt-3 rounded-2xl border border-cocoa/10 bg-paper/70 p-4">
          <div className="flex items-center gap-3.5">
            <Avatar
              src={f.image}
              name={f.name || 'Business'}
              square
              className="h-14 w-14 text-xl"
            />
            <div className="min-w-0">
              <h3 className="text-xl">{f.name.trim() || 'Your business name'}</h3>
              <span className="mt-0.5 inline-block rounded-full bg-blush/25 px-2.5 py-0.5 text-xs font-semibold text-rose">
                {f.category || 'Category'}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm text-cocoa/80">
            {f.description.trim() || 'Your description will show here.'}
          </p>
          {f.contact.trim() && (
            <p className="mt-2.5 text-xs font-medium text-cocoa/70">Contact: {f.contact.trim()}</p>
          )}
        </div>
        {tenant && (
          <Link
            to={`/tenants/${tenant.id}`}
            className="mt-4 inline-flex items-center text-sm font-semibold text-rose hover:underline"
          >
            View public profile →
          </Link>
        )}
      </Card>
    </div>
  )
}
