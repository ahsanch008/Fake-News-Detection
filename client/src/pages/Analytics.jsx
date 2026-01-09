import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, PieChart, Shield, TrendingUp, Globe } from 'lucide-react'

export default function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://localhost:3001/analytics')
      .then(r => r.json())
      .then(j => { if (j.status === 'ok') setData(j); else setError(j.message || 'error') })
      .catch(e => setError(String(e.message || e)))
  }, [])

  const totals = data?.totals || { total: 0, real: 0, fake: 0, avg_confidence: null }
  const time = data?.time || { last_24h: 0, last_7d: 0 }
  const topDomains = data?.top_domains || []
  const hist = data?.confidence_hist || []

  const realPct = totals.total ? Math.round((totals.real / totals.total) * 100) : 0
  const fakePct = totals.total ? Math.round((totals.fake / totals.total) * 100) : 0
  const avgConfPct = totals.avg_confidence != null ? Math.round(totals.avg_confidence * 100) : 0

  return (
    <div className="min-h-screen flex flex-col items-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-6xl z-10">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-cyan-400" />
            <h1 className="text-3xl font-bold text-white">Analytics</h1>
          </div>
          <p className="text-slate-400">Live metrics aggregated from recent analyses</p>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center mb-6">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="text-slate-400 text-sm">Total Analyses</div>
            <div className="text-3xl font-bold text-white mt-2">{totals.total}</div>
            <div className="mt-4 text-sm text-slate-500">24h: {time.last_24h} · 7d: {time.last_7d}</div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="text-slate-400 text-sm">Real vs Fake</div>
            <div className="mt-4 flex items-end gap-4">
              <div className="flex-1">
                <div className="h-28 bg-slate-800 rounded-lg overflow-hidden flex items-end">
                  <div style={{ height: `${realPct}%` }} className="flex-1 bg-emerald-500/80" />
                  <div style={{ height: `${fakePct}%` }} className="flex-1 bg-red-500/80" />
                </div>
                <div className="mt-2 text-xs text-slate-400">Real {realPct}% · Fake {fakePct}%</div>
              </div>
              <PieChart className="w-5 h-5 text-slate-500" />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="text-slate-400 text-sm">Average Confidence</div>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div style={{ width: `${avgConfPct}%` }} className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full" />
              </div>
              <TrendingUp className="w-5 h-5 text-slate-500" />
            </div>
            <div className="mt-2 text-sm text-slate-400">{avgConfPct}%</div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4 text-slate-400">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Confidence Histogram</span>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {hist.map((b, i) => (
                <div key={i} className="text-center">
                  <div className="h-24 bg-slate-800 rounded-lg overflow-hidden flex items-end">
                    <div style={{ height: `${Math.min(100, b.count * 10)}%` }} className="w-full bg-cyan-500/80" />
                  </div>
                  <div className="mt-2 text-xs text-slate-400">{b.range}%</div>
                  <div className="text-xs text-white">{b.count}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4 text-slate-400">
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium uppercase tracking-wider">Top Domains</span>
            </div>
            <div className="space-y-3">
              {topDomains.length === 0 && <div className="text-slate-500 text-sm">No domain data</div>}
              {topDomains.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-900/50 border border-white/5">
                  <span className="text-white text-sm">{d.domain}</span>
                  <span className="text-slate-400 text-sm">{d.count}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

