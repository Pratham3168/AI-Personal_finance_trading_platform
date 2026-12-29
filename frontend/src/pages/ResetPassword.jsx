import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import OtpInput from '../components/auth/OtpInput'
import PasswordStrength, { PASSWORD_RULES } from '../components/auth/PasswordStrength'
import { Alert, Button, Field, PasswordInput } from '../components/ui'
import { authApi } from '../api/auth'

const COOLDOWN = 60 // seconds, matches the backend resend cooldown

export default function ResetPassword() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const email = state?.email
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [info, setInfo] = useState(state?.message || '')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(COOLDOWN)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  if (!email) return <Navigate to="/forgot-password" replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setInfo('')
    const next = {}
    if (!/^\d{6}$/.test(otp)) next.otp = 'Enter the 6-digit code from your email.'
    if (!PASSWORD_RULES.every(([, test]) => test(password))) next.newPassword = 'Your password does not meet all the rules.'
    if (confirm !== password) next.confirm = 'Passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    try {
      const res = await authApi.resetPassword(email, otp, password)
      navigate('/login', { replace: true, state: { message: res.message } })
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const onResend = async () => {
    setFormError('')
    setErrors({})
    setResending(true)
    try {
      const res = await authApi.forgotPassword(email)
      setInfo(res.message)
      setOtp('')
      setCooldown(COOLDOWN)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={<>Enter the 6-digit code for <span className="font-medium text-fg">{email}</span> and choose a new password. The code expires in 10 minutes.</>}
      footer={
        <>
          <Link to="/forgot-password" className="font-semibold text-accent-text hover:underline">Use another email</Link>
          <span className="mx-2 text-subtle" aria-hidden>·</span>
          <Link to="/login" className="font-semibold text-accent-text hover:underline">Back to sign in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {info && <Alert type="info">{info}</Alert>}
        {formError && <Alert>{formError}</Alert>}

        <div>
          <OtpInput value={otp} onChange={setOtp} error={!!errors.otp} disabled={loading} autoFocus />
          {errors.otp && <p role="alert" className="mt-2 text-sm text-negative">{errors.otp}</p>}
        </div>

        <Field label="New password" htmlFor="newPassword" error={errors.newPassword}>
          <PasswordInput id="newPassword" autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)} error={errors.newPassword} />
          <PasswordStrength password={password} />
        </Field>

        <Field label="Confirm new password" htmlFor="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={confirm}
            onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
        </Field>

        <div className="space-y-3">
          <Button type="submit" loading={loading}>Reset password</Button>
          <Button type="button" variant="secondary" onClick={onResend} loading={resending} disabled={cooldown > 0}>
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </Button>
        </div>
      </form>
    </AuthLayout>
  )
}
