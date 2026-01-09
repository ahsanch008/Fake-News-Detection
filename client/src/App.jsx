import React from 'react'
import { Routes, Route } from 'react-router-dom'
import InputPage from './pages/Input.jsx'
import ResultPage from './pages/Result.jsx'
import AnalyticsPage from './pages/Analytics.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<InputPage />} />
      <Route path="/result" element={<ResultPage />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
    </Routes>
  )
}
