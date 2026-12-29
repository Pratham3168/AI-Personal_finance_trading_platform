import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { Alert, Button, Field, Input } from '../components/ui'
import { authApi } from '../api/auth'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const value = email.trim()
    if (!value) return setError('Enter your email address.')
    setLoading(true)
    try {
      const res = await authApi.forgotPassword(value)
      navigate('/reset-password', { state: { email: value, message: res.message } })
    } catch (err) {
      setError(err.fieldErrors?.email || '')
      if (!err.fieldErrors?.email) setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your account email to get a reset code."
      footer={<Link to="/login" className="font-semibold text-accent-text hover:underline">Back to sign in</Link>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert>{formError}</Alert>}
        <Field label="Email address" htmlFor="email" error={error}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" autoFocus
            value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} error={error} />
        </Field>
        <Button type="submit" loading={loading}>Send reset code</Button>
      </form>
    </AuthLayout>
  )
}
