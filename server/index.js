import express from 'express'
import cors from 'cors'
import { spawn } from 'child_process'
import axios from 'axios'
import * as cheerio from 'cheerio'
import path from 'path'
import { fileURLToPath } from 'url'
import 'dotenv/config'
import { MongoClient } from 'mongodb'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json({ limit: '1mb' }))

// MongoDB
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/NewsLens'
const mongoDbName = process.env.MONGO_DB || 'NewsLens'
let db, historyCol, analyticsCol
async function initDb() {
  const client = new MongoClient(mongoUri)
  await client.connect()
  db = client.db(mongoDbName)
  historyCol = db.collection('history')
  analyticsCol = db.collection('analytics')
}

function scrapeFromUrl(u) {
  return axios.get(u, { timeout: 10000 }).then(r => {
    const $ = cheerio.load(r.data)
    const parts = []
    $('h1,h2,h3,p').each((_, el) => {
      const t = $(el).text()
      if (t && t.trim()) parts.push(t.trim())
    })
    return parts.join(' ')
  })
}

function runPredict(text) {
  return new Promise((resolve, reject) => {
    const script = path.resolve(__dirname, '../model/src/predict.py')
    const p = spawn('python', [script], { cwd: path.resolve(__dirname, '..') })
    let out = ''
    let err = ''
    p.stdout.on('data', d => { out += d.toString() })
    p.stderr.on('data', d => { err += d.toString() })
    p.on('close', code => {
      if (code !== 0) return reject(new Error(err || 'predict failed'))
      try {
        const j = JSON.parse(out.trim())
        resolve(j)
      } catch (e) {
        reject(e)
      }
    })
    p.stdin.write(text || '')
    p.stdin.end()
  })
}

app.post('/predict', async (req, res) => {
  try {
    if (!historyCol) await initDb()
    const { title, text, url } = req.body || {}
    let input = ''
    if (url && typeof url === 'string') {
      const scraped = await scrapeFromUrl(url)
      input = scraped
    } else {
      const t = [title || '', text || ''].join(' ').trim()
      input = t
    }
    if (!input) return res.status(400).json({ status: 'error', message: 'no input' })
    const result = await runPredict(input)
    const doc = {
      input: {
        title: title || null,
        url: url || null,
        text: (text || '').slice(0, 4000)
      },
      result,
      ts: Date.now(),
      domain: url ? (() => { try { return new URL(url).hostname } catch { return null } })() : null
    }
    await historyCol.insertOne(doc)
    const incs = { total: 1, sumConfidence: typeof result.confidence === 'number' ? result.confidence : 0 }
    if (result.label === 'real') incs.real = 1
    if (result.label === 'fake') incs.fake = 1
    await analyticsCol.updateOne(
      { _id: 'global' },
      { $inc: incs, $set: { updatedAt: new Date() } },
      { upsert: true }
    )
    res.json({ status: 'ok', ...result })
  } catch (e) {
    res.status(500).json({ status: 'error', message: String(e.message || e) })
  }
})

app.post('/retrain', async (req, res) => {
  try {
    const script = path.resolve(__dirname, '../model/src/train.py')
    const p = spawn('python', [script], { cwd: path.resolve(__dirname, '..') })
    let out = ''
    let err = ''
    p.stdout.on('data', d => { out += d.toString() })
    p.stderr.on('data', d => { err += d.toString() })
    p.on('close', code => {
      if (code !== 0) return res.status(500).json({ status: 'error', message: err || 'train failed' })
      try {
        const j = JSON.parse(out.trim())
        res.json({ status: 'ok', ...j })
      } catch {
        res.json({ status: 'ok', output: out })
      }
    })
  } catch (e) {
    res.status(500).json({ status: 'error', message: String(e.message || e) })
  }
})

// History APIs
app.get('/history', async (req, res) => {
  try {
    if (!historyCol) await initDb()
    const limit = Math.min(parseInt(req.query.limit || '50', 10) || 50, 200)
    const skip = parseInt(req.query.skip || '0', 10) || 0
    const items = await historyCol.find({}, { projection: { _id: 0 } }).sort({ ts: -1 }).skip(skip).limit(limit).toArray()
    res.json({ status: 'ok', items })
  } catch (e) {
    res.status(500).json({ status: 'error', message: String(e.message || e) })
  }
})

app.delete('/history', async (req, res) => {
  try {
    if (!historyCol) await initDb()
    await historyCol.deleteMany({})
    await analyticsCol.updateOne({ _id: 'global' }, { $set: { total: 0, real: 0, fake: 0, sumConfidence: 0, updatedAt: new Date() } }, { upsert: true })
    res.json({ status: 'ok' })
  } catch (e) {
    res.status(500).json({ status: 'error', message: String(e.message || e) })
  }
})

// Analytics API
app.get('/analytics', async (req, res) => {
  try {
    if (!historyCol) await initDb()
    const now = Date.now()
    const dayMs = 24 * 60 * 60 * 1000
    const weekMs = 7 * dayMs
    const last24h = await historyCol.countDocuments({ ts: { $gte: now - dayMs } })
    const last7d = await historyCol.countDocuments({ ts: { $gte: now - weekMs } })
    const aggTopDomains = await historyCol.aggregate([
      { $match: { domain: { $ne: null } } },
      { $group: { _id: '$domain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]).toArray()
    const global = await analyticsCol.findOne({ _id: 'global' })
    const total = global?.total || 0
    const real = global?.real || 0
    const fake = global?.fake || 0
    const avgConfidence = total > 0 ? (global?.sumConfidence || 0) / total : null

    const histBuckets = [0, 0.25, 0.5, 0.75, 1]
    const histAgg = await historyCol.aggregate([
      { $match: { 'result.confidence': { $type: 'double' } } },
      { $project: { c: '$result.confidence' } },
      { $bucket: { groupBy: '$c', boundaries: histBuckets, default: 'other', output: { count: { $sum: 1 } } } }
    ]).toArray()
    const confidence_hist = [
      { range: '0-25', count: histAgg.find(x => x._id === 0)?.count || 0 },
      { range: '25-50', count: histAgg.find(x => x._id === 0.25)?.count || 0 },
      { range: '50-75', count: histAgg.find(x => x._id === 0.5)?.count || 0 },
      { range: '75-100', count: histAgg.find(x => x._id === 0.75)?.count || 0 }
    ]
    res.json({ status: 'ok', totals: { total, real, fake, avg_confidence: avgConfidence }, time: { last_24h: last24h, last_7d: last7d }, top_domains: aggTopDomains.map(d => ({ domain: d._id, count: d.count })), confidence_hist })
  } catch (e) {
    res.status(500).json({ status: 'error', message: String(e.message || e) })
  }
})

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

const port = 3001
initDb().then(() => {
  app.listen(port, () => {})
}).catch(() => {
  app.listen(port, () => {})
})
