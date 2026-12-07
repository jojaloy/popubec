import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useBusy from '../hooks/useBusy'
import { Button, Card, Input } from '../components/ui'
export default function Login() {
  const { user, login } = useAuth(),
    go = useNavigate(),
    loc = useLocation()
  const [f, setF] = useState({ email: '', password: '' }),
    [err, setErr] = useState('')
  const [busy, run] = useBusy()
  if (user) return <Navigate to="/" replace />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    if (!f.email || !f.password) return setErr('Please enter your email and password.')
    const r = await run(() => login(f.email, f.password))
    if (!r) return
    if (!r.ok) return setErr(r.error)
    go(loc.state?.from || (r.user.role === 'Admin' ? '/admin' : '/'), { replace: true })
  }
  return (
    <Card className="mx-auto max-w-md p-6 sm:p-7">
      <div className="mb-5">
        <h1 className="text-3xl">Log in</h1>
        <p className="mt-1 text-sm text-cocoa/65">Welcome back to The Popubec.</p>
      </div>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={f.email}
          onChange={set('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={f.password}
          onChange={set('password')}
        />
        {err && (
          <p role="alert" className="rounded-xl bg-rose/10 px-3 py-2 text-xs font-medium text-rose">
            {err}
          </p>
        )}
        <Button type="submit" className="w-full" loading={busy} loadingText="Logging in…">
          Log in
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-cocoa/75">
        New here?{' '}
        <Link to="/register" className="font-semibold text-rose hover:underline">
          Create an account
        </Link>
      </p>
      <div className="mt-5 rounded-xl border border-blush/40 bg-blush/20 p-3.5 text-xs leading-relaxed text-cocoa/80">
        <p className="font-semibold text-cocoa">Demo accounts</p>
        <p className="mt-1">
          admin@popubec.ph / admin123 · tenant@popubec.ph / tenant123 · user@popubec.ph / user123
        </p>
      </div>
    </Card>
  )
}
