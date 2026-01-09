import React, { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, AlertTriangle, CheckCircle, XCircle, ArrowLeft, RotateCcw, Clock } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function ResultPage() {
  const nav = useNavigate()
  const { state } = useLocation()
  const [history, setHistory] = useState([])
  
  const payload = useMemo(() => {
    if (state && state.result && state.input) return state
    return null
  }, [state])

  useEffect(() => {
    fetch('http://localhost:3001/history?limit=5')
      .then(r => r.json())
      .then(j => { if (j.status === 'ok') setHistory(j.items || []) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    // When navigating from Input, the server has already saved the record.
    // Refresh recent history.
    if (state && state.result && state.input) {
      fetch('http://localhost:3001/history?limit=5')
        .then(r => r.json())
        .then(j => { if (j.status === 'ok') setHistory(j.items || []) })
        .catch(() => {})
    }
  }, [state])

  if (!payload) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <div className="text-center">
          <p className="mb-4 text-slate-400">No result found.</p>
          <button onClick={() => nav('/')} className="btn-primary">Go Home</button>
        </div>
      </div>
    )
  }

  const isFake = payload.result.label !== 'real'
  const confidence = payload.result.confidence || 0
  const confidencePercent = (confidence * 100).toFixed(0)

  return (
    <div className="min-h-screen flex flex-col items-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className={`absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${isFake ? 'bg-red-600/10' : 'bg-emerald-600/10'}`} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-4xl z-10 flex flex-col gap-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            <Shield className="w-6 h-6 text-cyan-400" />
            <span className="text-xl font-bold text-white">NewsLens</span>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-2">Analysis Complete</h1>
          <p className="text-slate-400">Here's what our AI found about the submitted article.</p>
        </motion.div>

        {/* Result Card (Center Stage) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ delay: 0.1 }}
          className={`glass-card p-8 md:p-12 text-center relative overflow-hidden border-t-4 ${isFake ? 'border-t-red-500' : 'border-t-emerald-500'}`}
        >
          <div className={`absolute inset-0 opacity-10 ${isFake ? 'bg-red-500' : 'bg-emerald-500'}`} />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${isFake ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'}`}>
              {isFake ? <XCircle className="w-12 h-12" /> : <CheckCircle className="w-12 h-12" />}
            </div>

            <h2 className={`text-4xl font-bold mb-2 ${isFake ? 'text-red-500' : 'text-emerald-500'}`}>
              {isFake ? 'Likely Fake' : 'Likely Real'}
            </h2>
            
            <p className="text-slate-400 text-base mb-8 max-w-md mx-auto">
              Our AI has analyzed the content and determined its authenticity based on linguistic patterns and verified data sources.
            </p>

            <div className="w-full max-w-lg mb-2 flex justify-between text-sm font-medium">
              <span className="text-slate-400">Confidence Level</span>
              <span className="text-white">{confidencePercent}%</span>
            </div>
            
            <div className="w-full max-w-lg h-4 bg-slate-800 rounded-full overflow-hidden mb-8">
              <motion.div 
                initial={{ width: 0 }} 
                animate={{ width: `${confidencePercent}%` }} 
                transition={{ duration: 1, ease: "easeOut" }}
                className={`h-full rounded-full ${isFake ? 'bg-gradient-to-r from-red-600 to-red-400' : 'bg-gradient-to-r from-emerald-600 to-emerald-400'}`}
              />
            </div>

            <div className="bg-[#f59e0b]/10 border border-[#f59e0b]/20 rounded-lg p-4 flex items-start gap-3 text-left max-w-lg w-full">
              <AlertTriangle className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" />
              <p className="text-[#f59e0b] text-sm leading-relaxed">
                This is an AI-powered analysis. Always verify important news through multiple reliable sources.
              </p>
            </div>
          </div>
        </motion.div>

        {/* History Section (Full Width) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          className="glass-card p-6 md:p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-5 h-5" />
              <span className="text-lg font-medium uppercase tracking-wider">Recent Analysis History</span>
            </div>
            <button onClick={() => nav('/analytics')} className="text-xs text-cyan-400 hover:text-white transition">
              View Analytics
            </button>
          </div>
          
          <div className="space-y-3">
            {history.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-white/5 hover:border-white/10 transition cursor-pointer group" onClick={() => nav('/result', { state: h })}>
                <div className="truncate flex-1 pr-4">
                  <div className="text-base text-white truncate font-medium group-hover:text-cyan-400 transition">{h.input.title || h.input.url || h.input.text?.slice(0, 50) || 'Untitled'}</div>
                  <div className="text-sm text-slate-500 mt-1">{new Date(h.ts).toLocaleString()}</div>
                </div>
                <div className={`text-sm font-bold px-3 py-1.5 rounded-lg border ${h.result.label === 'real' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/10' : 'text-red-400 border-red-400/20 bg-red-400/10'}`}>
                  {h.result.label === 'real' ? 'REAL' : 'FAKE'}
                </div>
              </div>
            ))}
            {history.length === 0 && <div className="text-slate-500 text-center py-8 italic">No recent history available</div>}
          </div>
        </motion.div>

        {/* Action Buttons (Bottom) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mt-4 pb-10"
        >
          <button onClick={() => nav('/')} className="px-8 py-4 rounded-xl border border-white/10 text-white hover:bg-white/5 transition flex items-center justify-center gap-2 font-medium">
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </button>
          <button onClick={() => nav('/')} className="btn-primary min-w-[200px]">
            <RotateCcw className="w-5 h-5 mr-2" />
            Analyze Another
          </button>
        </motion.div>

      </div>
    </div>
  )
}
