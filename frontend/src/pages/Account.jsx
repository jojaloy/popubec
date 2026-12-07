import { useState } from 'react'
import { Avatar, Button, Card, ImageField, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFeedback } from '../context/FeedbackContext'
import useBusy from '../hooks/useBusy'

/** Profile page for shoppers and organizers. Business owners edit their profile instead. */
export default function Account() {
  const { user, role, updateAccount } = useAuth()
  const { toast } = useFeedback()
  const [busy, run] = useBusy()
  const [name, setName] = useState(user.name)
  const [avatar, setAvatar] = useState(user.avatar ?? '')
  const [errs, setErrs] = useState({})

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setErrs({ name: 'Your name is required.' })
    setErrs({})
    const result = await run(() => updateAccount({ name: name.trim(), avatar }))
    if (!result) return
    if (!result.ok)
      return setErrs(Object.keys(result.errors).length ? result.errors : { name: result.error })
    toast.success('Profile saved.')
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <h1 className="text-3xl">My profile</h1>
        <p className="mt-1 text-sm text-cocoa/70">Your name and picture show in the menu.</p>
        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          <ImageField
            label="Profile picture"
            shape="round"
            max={256}
            value={avatar}
            onChange={setAvatar}
            hint="JPG, PNG, WebP or GIF. It is resized for you."
            error={errs.avatar}
          />
          <Input
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errs.name}
          />
          <Input label="Email" value={user.email} readOnly disabled />
          <Button type="submit" className="w-full" loading={busy}>
            Save profile
          </Button>
        </form>
      </Card>
      <Card className="self-start md:sticky md:top-24">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-cocoa/55">Preview</h2>
        <div className="mt-3 flex items-center gap-3.5 rounded-2xl border border-cocoa/10 bg-paper/70 p-4">
          <Avatar src={avatar} name={name || user.name} className="h-14 w-14 text-xl" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{name.trim() || 'Your name'}</p>
            <p className="mt-0.5 inline-block rounded-full bg-blush/25 px-2.5 py-0.5 text-[11px] font-semibold text-rose">
              {role}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
