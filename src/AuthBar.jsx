import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { login, register, deleteAccount } from './api'
import './AuthBar.css'

const T = {
  uz: {
    hint: "Kirsangiz, ma'lumotlaringiz bulutda saqlanadi va telefon almashtirsangiz ham yo'qolmaydi. Kirish shart emas.",
    login: 'Kirish',
    register: "Ro'yxatdan o'tish",
    logout: 'Chiqish',
    email: 'Email',
    password: 'Parol (kamida 8 belgi)',
    submit: 'Davom etish',
    cancel: 'Bekor qilish',
    toReg: "Akkauntingiz yo'qmi? Ro'yxatdan o'ting",
    toLogin: 'Akkauntingiz bormi? Kiring',
    synced: "Bulutga saqlanmoqda",
    del: "Akkauntni o'chirish",
    delConfirm: "Akkaunt va bulutdagi barcha ma'lumotlar butunlay o'chiriladi. Davom etasizmi?",
    errCreds: "Email yoki parol noto'g'ri",
    errExists: "Bu email allaqachon ro'yxatdan o'tgan",
    errInput: "Email noto'g'ri yoki parol 8 belgidan qisqa",
    errNet: "Serverga ulanib bo'lmadi",
  },
  en: {
    hint: 'Sign in to keep your data in the cloud so it survives a phone change. Signing in is optional.',
    login: 'Sign in',
    register: 'Sign up',
    logout: 'Sign out',
    email: 'Email',
    password: 'Password (at least 8 characters)',
    submit: 'Continue',
    cancel: 'Cancel',
    toReg: "Don't have an account? Sign up",
    toLogin: 'Already have an account? Sign in',
    synced: 'Saved to the cloud',
    del: 'Delete account',
    delConfirm: 'Your account and all cloud data will be permanently deleted. Continue?',
    errCreds: 'Wrong email or password',
    errExists: 'This email is already registered',
    errInput: 'Invalid email or password shorter than 8 characters',
    errNet: 'Could not reach the server',
  },
  tr: {
    hint: 'Giriş yaparsanız verileriniz bulutta saklanır, telefon değiştirseniz de kaybolmaz. Giriş zorunlu değildir.',
    login: 'Giriş yap',
    register: 'Kayıt ol',
    logout: 'Çıkış',
    email: 'E-posta',
    password: 'Şifre (en az 8 karakter)',
    submit: 'Devam',
    cancel: 'İptal',
    toReg: 'Hesabınız yok mu? Kayıt olun',
    toLogin: 'Hesabınız var mı? Giriş yapın',
    synced: 'Buluta kaydediliyor',
    del: 'Hesabı sil',
    delConfirm: 'Hesabınız ve buluttaki tüm verileriniz kalıcı olarak silinecek. Devam edilsin mi?',
    errCreds: 'E-posta veya şifre hatalı',
    errExists: 'Bu e-posta zaten kayıtlı',
    errInput: 'E-posta geçersiz veya şifre 8 karakterden kısa',
    errNet: 'Sunucuya ulaşılamadı',
  },
}

export default function AuthBar({ token, onAuth, onLogout }) {
  const { i18n } = useTranslation()
  const s = T[i18n.resolvedLanguage] || T.uz

  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const fn = mode === 'login' ? login : register
      const { token: tk } = await fn(email.trim(), password)
      setPassword('')
      setOpen(false)
      onAuth(tk)
    } catch (ex) {
      setErr(
        ex.status === 401 ? s.errCreds
        : ex.status === 409 ? s.errExists
        : ex.status === 422 ? s.errInput
        : s.errNet
      )
    } finally {
      setBusy(false)
    }
  }

  const removeAccount = async () => {
    if (!window.confirm(s.delConfirm)) return
    try {
      await deleteAccount()
      onLogout()
    } catch {
      alert(s.errNet)
    }
  }

  if (token) {
    return (
      <section className="auth">
        <div className="auth-row">
          <span className="auth-ok">☁ {s.synced}</span>
          <div>
            <button className="auth-btn" onClick={onLogout}>{s.logout}</button>{' '}
            <button className="auth-btn danger" onClick={removeAccount}>{s.del}</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="auth">
      <div className="auth-row">
        <p className="auth-hint">{s.hint}</p>
        {!open && (
          <button className="auth-btn primary" onClick={() => setOpen(true)}>
            {s.login} / {s.register}
          </button>
        )}
      </div>

      {open && (
        <form onSubmit={submit}>
          <input
            type="email"
            placeholder={s.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder={s.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
          {err && <div className="auth-err">{err}</div>}
          <button className="auth-btn primary" disabled={busy}>
            {mode === 'login' ? s.login : s.register}
          </button>
          <button
            type="button"
            className="auth-switch"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr('') }}
          >
            {mode === 'login' ? s.toReg : s.toLogin}
          </button>
          <button type="button" className="auth-switch" onClick={() => setOpen(false)}>
            {s.cancel}
          </button>
        </form>
      )}
    </section>
  )
}
