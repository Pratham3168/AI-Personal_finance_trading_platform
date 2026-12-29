import { useState } from 'react'
import { BadgeCheck, CircleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, Badge, Button, Card, Field, Input, PageHeader, PasswordInput } from '../components/ui'
import PasswordStrength, { PASSWORD_RULES } from '../components/auth/PasswordStrength'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/format'

function Section({ title, description, onSubmit, action, children }) {
  return (
    <Card className="overflow-hidden">
      <form onSubmit={onSubmit} noValidate>
        <div className="border-b border-line px-5 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-fg">{title}</h2>
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        </div>
        <div className="space-y-5 p-5 sm:p-6">{children}</div>
        <div className="flex justify-end border-t border-line px-5 py-4 sm:px-6">{action}</div>
      </form>
    </Card>
  )
}

function DetailsForm() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({ fullName: user.fullName, phone: user.phone })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const fullName = form.fullName.trim()
  const phone = form.phone.trim()
  const changed = fullName !== user.fullName || phone !== user.phone

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setErrors((p) => ({ ...p, [e.target.name]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const next = {}
    if (fullName.length < 2 || fullName.length > 100) next.fullName = 'Full name must be 2 to 100 characters.'
    if (!/^\+?[0-9]{10,15}$/.test(phone)) next.phone = 'Enter 10 to 15 digits, with an optional + at the start.'
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    try {
      await updateProfile({ fullName, phone })
      setForm({ fullName, phone })
      toast.success('Profile updated')
    } catch (err) {
      if (err.status === 409) setErrors({ phone: err.message })
      else {
        setErrors(err.fieldErrors || {})
        setFormError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Section title="Your details" description="Update your name and phone number." onSubmit={onSubmit}
      action={<Button type="submit" block={false} loading={loading} disabled={!changed}>Save changes</Button>}>
      {formError && <Alert>{formError}</Alert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="fullName" error={errors.fullName}>
          <Input id="fullName" name="fullName" autoComplete="name" value={form.fullName} onChange={onChange} error={errors.fullName} />
        </Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={onChange} error={errors.phone} />
        </Field>
      </div>
    </Section>
  )
}

const EMPTY = { current: '', next: '', confirm: '' }

function PasswordForm() {
  const { changePassword } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setErrors((p) => ({ ...p, [e.target.name]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const bad = {}
    if (!form.current) bad.current = 'Enter your current password.'
    if (!PASSWORD_RULES.every(([, test]) => test(form.next))) bad.next = 'Your password does not meet all the rules.'
    else if (form.next === form.current) bad.next = 'Choose a password different from the current one.'
    if (form.confirm !== form.next) bad.confirm = 'Passwords do not match.'
    setErrors(bad)
    if (Object.keys(bad).length) return
    setLoading(true)
    try {
      const res = await changePassword(form.current, form.next)
      setForm(EMPTY)
      toast.success(res.message)
    } catch (err) {
      if (err.status === 400) setErrors({ current: err.message })
      else {
        setErrors({ current: err.fieldErrors?.currentPassword, next: err.fieldErrors?.newPassword })
        setFormError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  const field = (name, label, autoComplete) => (
    <Field label={label} htmlFor={name} error={errors[name]}>
      <PasswordInput id={name} name={name} autoComplete={autoComplete} value={form[name]} onChange={onChange} error={errors[name]} />
    </Field>
  )

  return (
    <Section title="Change password" description="Your other devices will be signed out." onSubmit={onSubmit}
      action={<Button type="submit" block={false} loading={loading}>Change password</Button>}>
      {formError && <Alert>{formError}</Alert>}
      <div className="sm:w-[calc(50%-0.625rem)]">{field('current', 'Current password', 'current-password')}</div>
      <div>
        <div className="grid gap-5 sm:grid-cols-2">
          {field('next', 'New password', 'new-password')}
          {field('confirm', 'Confirm new password', 'new-password')}
        </div>
        <PasswordStrength password={form.next} />
      </div>
    </Section>
  )
}

export default function Profile() {
  const { user } = useAuth()
  const initials = user.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
  const Status = user.isVerified ? BadgeCheck : CircleAlert

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Profile" description="Manage your account details and password." />
      <div className="grid items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <Card variant="hero" className="p-6 text-center lg:sticky lg:top-24">
          <span aria-hidden className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br from-accent to-accent-2 text-2xl font-semibold text-accent-fg">
            {initials}
          </span>
          <p className="mt-4 break-words text-xl font-semibold text-fg">{user.fullName}</p>
          <p className="mt-1 break-all text-sm text-muted">{user.email}</p>
          <Badge tone={user.isVerified ? 'positive' : 'warning'} className="mt-3 inline-flex items-center gap-1.5">
            <Status className="h-4 w-4" aria-hidden />
            {user.isVerified ? 'Email verified' : 'Email not verified'}
          </Badge>
          <dl className="mt-6 border-t border-line pt-4 text-left text-sm">
            {user.createdAt && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Member since</dt>
                <dd className="font-medium text-fg">{formatDate(user.createdAt.slice(0, 10))}</dd>
              </div>
            )}
          </dl>
          <p className="mt-3 text-left text-xs text-subtle">Your email can’t be changed.</p>
        </Card>
        <div className="space-y-6">
          <DetailsForm />
          <PasswordForm />
        </div>
      </div>
    </div>
  )
}