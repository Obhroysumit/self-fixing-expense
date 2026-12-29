import express from 'express'
import mongoose from 'mongoose'
import { mkdir, writeFile } from 'node:fs/promises'
import dns from 'node:dns'
import { startWorker } from './agent.js'

process.loadEnvFile()
dns.setServers(['8.8.8.8', '1.1.1.1'])
await mongoose.connect(process.env.MONGO_URL)

const Report = mongoose.model('Report', new mongoose.Schema({
  note: String,
  imagePath: String,
  status: { type: String, default: 'waiting' },
  message: { type: String, default: '' },
  diff: String,
}, { timestamps: true }))

const app = express()
app.use(express.json({ limit: '10mb' }))

app.post('/api/reports', async (req, res) => {
  const { note, image } = req.body
  const prefix = 'data:image/png;base64,'
  if (typeof note !== 'string' || !note.trim() || note.length > 500 ||
      typeof image !== 'string' || !image.startsWith(prefix)) {
    return res.status(400).json({ error: 'Note ya screenshot sahi nahi hai' })
  }

  const report = new Report({ note: note.trim() })
  await mkdir('reports', { recursive: true })
  report.imagePath = `reports/${report._id}.png`
  await writeFile(report.imagePath, image.slice(prefix.length), 'base64')
  await report.save()
  res.status(201).json(report)
})

app.get('/api/reports', async (req, res) => {
  res.json(await Report.find().sort({ createdAt: 1 }))
})

app.listen(3001, '127.0.0.1', () => console.log('Server: http://127.0.0.1:3001'))
startWorker(Report)