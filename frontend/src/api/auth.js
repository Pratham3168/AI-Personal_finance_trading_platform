// import { request } from './client'

// export const authApi = {
//   signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
//   verifyOtp: (email, otp) => request('/auth/verify-otp', { method: 'POST', body: { email, otp } }),
//   resendOtp: (email) => request('/auth/resend-otp', { method: 'POST', body: { email } }),
//   login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
//   logout: () => request('/auth/logout', { method: 'POST' }),
//   me: () => request('/auth/me'),
// }


import { request } from './client'

export const authApi = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  verifyOtp: (email, otp) => request('/auth/verify-otp', { method: 'POST', body: { email, otp } }),
  resendOtp: (email) => request('/auth/resend-otp', { method: 'POST', body: { email } }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PUT', body: payload }),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', { method: 'POST', body: { currentPassword, newPassword } }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (email, otp, newPassword) =>
    request('/auth/reset-password', { method: 'POST', body: { email, otp, newPassword } }),
}
