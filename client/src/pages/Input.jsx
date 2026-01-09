import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, FileText, Link, Type, Search, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function InputPage() {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const body = { title: title || undefined, text: text || undefined, url: url || undefined }
      const r = await fetch('http://localhost:3001/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const j = await r.json()
      if (j.status !== 'ok') throw new Error(j.message || 'error')
      navigate('/result', { state: { input: body, result: { label: j.label, confidence: j.confidence }, ts: Date.now() } })
    } catch (err) {
      setError(String(err.message || err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-3xl z-10 flex flex-col items-center">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-cyan-950/30 border border-cyan-500/20 mb-6">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span className="text-xs font-medium text-cyan-400 tracking-wide uppercase">AI-Powered Detection</span>
          </div>
          
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-10 h-10 text-cyan-400 fill-cyan-400/10" />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">NewsLens</h1>
          </div>
          
          <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
            Detect misinformation instantly with our advanced AI analysis. Paste any news article and uncover the truth in seconds.
          </p>
        </motion.div>

        {/* Main Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ delay: 0.1 }}
          className="w-full relative"
        >
          {/* Corner Accents */}
          <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-cyan-500/50 rounded-tl-xl" />
          <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-cyan-500/50 rounded-tr-xl" />
          <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-cyan-500/50 rounded-bl-xl" />
          <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-cyan-500/50 rounded-br-xl" />

          <div className="glass-card p-1">
            <div className="bg-[#0f172a]/80 rounded-xl p-6 md:p-8 backdrop-blur-sm">
              <form onSubmit={onSubmit} className="space-y-6">
                
                {/* News Title */}
                <div>
                  <label className="label-text">
                    <Type className="w-4 h-4" />
                    <span>News Title</span>
                  </label>
                  <input 
                    className="input-field" 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    placeholder="Enter the headline or title..." 
                  />
                </div>

                {/* News Body */}
                <div>
                  <label className="label-text">
                    <FileText className="w-4 h-4" />
                    <span>News Body</span>
                  </label>
                  <textarea 
                    className="input-field min-h-[200px] resize-none" 
                    value={text} 
                    onChange={e => setText(e.target.value)} 
                    placeholder="Paste the full article content here..." 
                  />
                </div>

                {/* Source URL */}
                <div>
                  <label className="label-text">
                    <Link className="w-4 h-4" />
                    <span>Source URL <span className="text-slate-600 font-normal ml-1">(optional)</span></span>
                  </label>
                  <input 
                    className="input-field" 
                    value={url} 
                    onChange={e => setUrl(e.target.value)} 
                    placeholder="https://example.com/article" 
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading} 
                  className="btn-primary w-full group"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">Analyzing...</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      Detect Fake News
                    </span>
                  )}
                </button>

                {error && (
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                    {error}
                  </div>
                )}
              </form>
            </div>
          </div>
        </motion.div>

        {/* Footer Features */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 text-center w-full"
        >
          <div>
            <h3 className="text-white font-bold text-lg mb-1">Fast Analysis</h3>
            <p className="text-slate-500 text-sm">Results in seconds</p>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg mb-1">High Accuracy</h3>
            <p className="text-slate-500 text-sm">Advanced ML models</p>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg mb-1">Free to Use</h3>
            <p className="text-slate-500 text-sm">No sign-up required</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
