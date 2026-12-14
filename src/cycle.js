const DAY = 86400000

export const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

export const diffDays = (a, b) =>
  Math.round(
    (Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) -
      Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / DAY
  )

// Ovulatsiya ~ keyingi hayzdan 14 kun oldin; unumli kunlar: ovulyatsiyadan 5 kun oldin va 1 kun keyin
export function cycleInfo(start, cycle, plen) {
  const ovu = addDays(start, cycle - 14)
  return {
    start,
    periodEnd: addDays(start, plen - 1),
    ovu,
    fertileStart: addDays(ovu, -5),
    fertileEnd: addDays(ovu, 1),
  }
}

// Berilgan kun qaysi turga tegishli: "ovu" | "period" | "pred" | "fertile" | ""
export function classify(date, { last, cycle, plen }) {
  const start = parseDate(last)
  const k = Math.floor(diffDays(date, start) / cycle)
  for (const i of [k, k + 1]) {
    const ci = cycleInfo(addDays(start, i * cycle), cycle, plen)
    if (diffDays(date, ci.ovu) === 0) return 'ovu'
    if (diffDays(date, ci.start) >= 0 && diffDays(date, ci.periodEnd) <= 0)
      return i === 0 ? 'period' : 'pred'
    if (diffDays(date, ci.fertileStart) >= 0 && diffDays(date, ci.fertileEnd) <= 0)
      return 'fertile'
  }
  return ''
}

// Bugundan keyingi (yoki bugungi) hayz sikli ma'lumoti
export function nextCycle({ last, cycle, plen }, today = new Date()) {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  let n = addDays(parseDate(last), cycle)
  while (diffDays(n, t) < 0) n = addDays(n, cycle)
  return cycleInfo(n, cycle, plen)
}
