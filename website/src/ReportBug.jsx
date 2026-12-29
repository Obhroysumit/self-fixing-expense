import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import StatusPanel from './StatusPanel'

export default function ReportBug() {
  const [shot, setShot] = useState(null)
  const [note, setNote] = useState('')
  const canvasRef = useRef(null)
  const drawing = useRef(false)

  async function takeShot() {
    const url = await toPng(document.body, {
      backgroundColor: '#ffffff',
      filter: node => !node.dataset?.report,
    })
    setShot(url)
  }

  // show the screenshot on the canvas
  useEffect(() => {
    if (!shot) return
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      canvas.width = img.width
      canvas.height = img.height
      canvas.getContext('2d').drawImage(img, 0, 0)
    }
    img.src = shot
  }, [shot])

  function point(e) {
    const canvas = canvasRef.current
    const box = canvas.getBoundingClientRect()
    const scale = canvas.width / box.width
    return [(e.clientX - box.left) * scale, (e.clientY - box.top) * scale]
  }

  function start(e) {
    drawing.current = true
    const ctx = canvasRef.current.getContext('2d')
    ctx.strokeStyle = 'red'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(...point(e))
  }

  function move(e) {
    if (!drawing.current) return
    const ctx = canvasRef.current.getContext('2d')
    ctx.lineTo(...point(e))
    ctx.stroke()
  }

  function stop() {
    drawing.current = false
  }

  function close() {
    setShot(null)
    setNote('')
  }

   async function send() {
    const image = canvasRef.current.toDataURL('image/png')
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note, image }),
    }).catch(() => null)
    if (!res?.ok) return alert('Report could not be sent. Please check the server.')
    close()
  }

  return (
    <div data-report="true">
      <button onClick={takeShot}>Report a bug</button>
      <StatusPanel />

      {shot && (
        <div className="overlay">
          <div className="box">
            <p>Draw on the problem</p>
            <canvas
              ref={canvasRef}
              onPointerDown={start}
              onPointerMove={move}
              onPointerUp={stop}
              onPointerLeave={stop}
            />
            <textarea
              placeholder="What is wrong?"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <button onClick={send} disabled={!note.trim()}>Send</button>
            <button onClick={close}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}