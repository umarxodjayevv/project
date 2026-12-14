import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import './App.css'
import { LANGS } from './i18n'
import { parseDate, diffDays, classify, nextCycle } from './cycle'
import AuthBar from './AuthBar'
import { getToken, setToken as storeToken, listCycles, addCycle } from './api'

function loadState() {
  try {
    return JSON.parse(localStorage.getItem('state'))
  } catch {
    return null
  }
}

const fromCloud = (c) => ({ last: c.start_date, cycle: c.cycle_length, plen: c.period_length })
const toCloud = (s) => ({ start_date: s.last, cycle_length: s.cycle, period_length: s.plen })

function App() {
  const { t, i18n } = useTranslation()
  const [saved, setSaved] = useState(loadState)
  const [form, setForm] = useState(saved ?? { last: '', cycle: 28, plen: 5 })
  const [view, setView] = useState(() => (saved ? parseDate(saved.last) : new Date()))
  const [token, setTokenState] = useState(getToken)

  const lang = i18n.resolvedLanguage
  const months = t('months', { returnObjects: true })
  const dow = t('dow', { returnObjects: true })
  const locale = t('locale')

  // Holatni bir joyda yangilash (ekran + brauzer xotirasi)
  const persist = (next) => {
    setSaved(next)
    setForm(next)
    setView(parseDate(next.last))
    try {
      localStorage.setItem('state', JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }

  const logout = () => {
    storeToken(null)
    setTokenState(null)
  }

  const handleApiError = (e) => {
    if (e.status === 401 || e.status === 403) logout()
  }

  // Sahifa ochilganda, agar kirgan bo'lsa, bulutdagi oxirgi siklni yuklaymiz
  useEffect(() => {
    if (!token) return
    listCycles()
      .then((list) => {
        if (list.length > 0) persist(fromCloud(list[0]))
      })
      .catch(handleApiError)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Kirgandan keyin: bulutda ma'lumot bo'lsa uni olamiz, bo'lmasa brauzerdagisini yuklaymiz
  const onAuth = async (tk) => {
    storeToken(tk)
    setTokenState(tk)
    try {
      const list = await listCycles()
      if (list.length > 0) persist(fromCloud(list[0]))
      else if (saved) await addCycle(toCloud(saved))
    } catch (e) {
      handleApiError(e)
    }
  }

  const changeLang = (l) => {
    i18n.changeLanguage(l)
    document.documentElement.lang = l
    try {
      localStorage.setItem('lang', l)
    } catch {
      /* ignore */
    }
  }

  const fmt = (d) => d.toLocaleDateString(locale, { day: 'numeric', month: 'long' })

  const calculate = () => {
    if (!form.last) {
      alert(t('needDate'))
      return
    }
    let cycle = parseInt(form.cycle, 10)
    let plen = parseInt(form.plen, 10)
    if (!(cycle >= 15 && cycle <= 60)) cycle = 28
    if (!(plen >= 1 && plen <= 12)) plen = 5
    const next = { last: form.last, cycle, plen }

    const changed =
      !saved || saved.last !== next.last || saved.cycle !== next.cycle || saved.plen !== next.plen
    persist(next)
    if (token && changed) addCycle(toCloud(next)).catch(handleApiError)
  }

  const clearData = () => {
    try {
      localStorage.removeItem('state')
    } catch {
      /* ignore */
    }
    setSaved(null)
    setForm({ last: '', cycle: 28, plen: 5 })
  }

  const shiftMonth = (n) => setView(new Date(view.getFullYear(), view.getMonth() + n, 1))

  // Kalendar kataklari
  const y = view.getFullYear()
  const m = view.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  const today = new Date()

  const cells = []
  for (let i = 0; i < offset; i++) cells.push(<div key={`e${i}`} className="day empty" />)
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const kind = saved ? classify(date, saved) : ''
    const isToday = diffDays(date, today) === 0
    cells.push(
      <div key={d} className={`day ${kind} ${isToday ? 'today' : ''}`}>
        {d}
      </div>
    )
  }

  const next = saved ? nextCycle(saved) : null
  const warn = saved && (saved.cycle < 21 ? t('wShort') : saved.cycle > 35 ? t('wLong') : null)

  return (
    <div className="wrap">
      <header>
        <h1>{t('title')}</h1>
        <div className="langs">
          {LANGS.map((l) => (
            <button key={l} className={l === lang ? 'on' : ''} onClick={() => changeLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <AuthBar token={token} onAuth={onAuth} onLogout={logout} />

      <section className="card">
        <p className="sub">{t('sub')}</p>
        <div className="grid">
          <div>
            <label htmlFor="last">{t('last')}</label>
            <input
              id="last"
              type="date"
              value={form.last}
              onChange={(e) => setForm({ ...form, last: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="cycle">{t('cycle')}</label>
            <input
              id="cycle"
              type="number"
              min="15"
              max="60"
              value={form.cycle}
              onChange={(e) => setForm({ ...form, cycle: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="plen">{t('plen')}</label>
            <input
              id="plen"
              type="number"
              min="1"
              max="12"
              value={form.plen}
              onChange={(e) => setForm({ ...form, plen: e.target.value })}
            />
          </div>
        </div>
        <button className="btn" onClick={calculate}>{t('go')}</button>
        <button className="link" onClick={clearData}>{t('clear')}</button>
        {warn && <div className="warn">{warn}</div>}
      </section>

      {next && (
        <section className="card">
          <div className="results">
            <div className="res r-period">
              <small>{t('next')}</small>
              <b>{fmt(next.start)}</b>
            </div>
            <div className="res r-ovu">
              <small>{t('ovu')}</small>
              <b>{fmt(next.ovu)}</b>
            </div>
            <div className="res r-fert">
              <small>{t('fert')}</small>
              <b>{fmt(next.fertileStart)} – {fmt(next.fertileEnd)}</b>
            </div>
          </div>
        </section>
      )}

      <section className="card">
        <div className="nav">
          <button onClick={() => shiftMonth(-1)} aria-label="prev">‹</button>
          <h2>{months[m]} {y}</h2>
          <button onClick={() => shiftMonth(1)} aria-label="next">›</button>
        </div>
        <div className="cal">
          {dow.map((d) => <div key={d} className="dow">{d}</div>)}
          {cells}
        </div>
        <div className="legend">
          <span><i style={{ background: 'var(--pink)' }} />{t('l1')}</span>
          <span><i style={{ background: '#fde6ee' }} />{t('l2')}</span>
          <span><i style={{ background: '#d6f0e5' }} />{t('l3')}</span>
          <span><i style={{ background: 'var(--purple)' }} />{t('l4')}</span>
        </div>
      </section>

      <section className="card">
        <p className="note">{t('disc')}</p>
        <p className="note">{t('priv')}</p>
      </section>
    </div>
  )
}

export default App
