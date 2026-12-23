import nodemailer from 'nodemailer'

let testOtpEmailSender = null

export function isOtpEmailConfigured() {
  if (process.env.NODE_ENV === 'test' && testOtpEmailSender) {
    return true
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, AUTH_EMAIL_FROM } = process.env
  const port = Number(process.env.SMTP_PORT || 587)
  if (!SMTP_HOST || !AUTH_EMAIL_FROM || !Number.isInteger(port) || port < 1) {
    return false
  }
  if (Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD)) {
    return false
  }
  return true
}

function getTransporter() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, AUTH_EMAIL_FROM } = process.env
  const port = Number(process.env.SMTP_PORT || 587)

  if (!SMTP_HOST || !AUTH_EMAIL_FROM || !Number.isInteger(port) || port < 1) {
    throw new Error('SMTP_HOST, SMTP_PORT, and AUTH_EMAIL_FROM must be configured.')
  }
  if (Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD)) {
    throw new Error('Both SMTP_USER and SMTP_PASSWORD must be configured together.')
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === 'true',
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    ...(SMTP_USER ? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } } : {}),
  })
}

export async function sendOtpEmail(email, code) {
  if (process.env.NODE_ENV === 'test' && testOtpEmailSender) {
    return testOtpEmailSender(email, code)
  }

  const transporter = getTransporter()
  await transporter.sendMail({
    from: process.env.AUTH_EMAIL_FROM,
    to: email,
    subject: 'Your Personal Expense Tracker verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
  })
}

export async function sendPasswordResetEmail(email, token) {
  const transporter = getTransporter()
  await transporter.sendMail({
    from: process.env.AUTH_EMAIL_FROM,
    to: email,
    subject: 'Reset your Personal Expense Tracker password',
    text: `Your password reset token is ${token}. It expires in 15 minutes. Enter this token on the password reset screen. If you did not request a reset, you can ignore this email.`,
  })
}

export function setTestOtpEmailSender(sender) {
  if (process.env.NODE_ENV !== 'test' || typeof sender !== 'function') {
    throw new Error('The OTP email test sender can only be set in test mode.')
  }
  testOtpEmailSender = sender
}
