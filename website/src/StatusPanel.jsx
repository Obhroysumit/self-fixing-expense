import { useEffect, useRef, useState } from 'react'

export default function StatusPanel() {
  const [reports, setReports] = useState([])
  const seen = useRef(null)

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/reports').catch(() => null)
      if (!res?.ok) return
      const data = await res.json()
      const fixed = data.filter(r => r.status === 'fixed').map(r => r._id)
      if (seen.current && fixed.some(id => !seen.current.includes(id))) location.reload()
      seen.current = fixed
      setReports(data)
    }
    load()
    const timer = setInterval(load, 2000)
    return () => clearInterval(timer)
  }, [])

  async function undo() {
    const res = await fetch('/api/undo', { method: 'POST' })
    if (!res.ok) return alert((await res.json()).error)
    location.reload()
  }

  return (
    <section>
      <button onClick={undo}>Undo last fix</button>
      <ul>
        {reports.slice(-5).map(r => (
          <li key={r._id}><b>{r.status}</b>: {r.note}<br />{r.message}</li>
        ))}
      </ul>
    </section>
  )
}