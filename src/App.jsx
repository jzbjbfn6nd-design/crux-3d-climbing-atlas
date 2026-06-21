import React, { useCallback, useRef, useState } from 'react'
import { CRAGS } from './data/crags.js'
import Browse from './components/Browse.jsx'
import CragView from './components/CragView.jsx'
import ARSim from './components/ARSim.jsx'

export default function App() {
  const [cragId, setCragId] = useState(null)
  const [offline, setOffline] = useState({}) // cragId -> { state, pct }
  const [arRoute, setArRoute] = useState(null)
  const timers = useRef({})

  const crag = CRAGS.find((c) => c.id === cragId) || null
  const offlineSet = new Set(Object.keys(offline).filter((k) => offline[k]?.state === 'done'))
  const cragOffline = offline[cragId] || { state: 'idle', pct: 0 }

  const startDownload = useCallback(() => {
    if (!cragId) return
    clearInterval(timers.current[cragId])
    setOffline((o) => ({ ...o, [cragId]: { state: 'loading', pct: 0 } }))
    timers.current[cragId] = setInterval(() => {
      setOffline((o) => {
        const cur = o[cragId] || { pct: 0 }
        const next = Math.min(100, (cur.pct || 0) + Math.random() * 16 + 7)
        if (next >= 100) {
          clearInterval(timers.current[cragId])
          return { ...o, [cragId]: { state: 'done', pct: 100 } }
        }
        return { ...o, [cragId]: { state: 'loading', pct: next } }
      })
    }, 180)
  }, [cragId])

  return (
    <div className="app">
      {crag ? (
        <CragView
          crag={crag}
          offline={cragOffline}
          onBack={() => setCragId(null)}
          onDownload={startDownload}
          onOpenAR={(route) => setArRoute(route)}
        />
      ) : (
        <Browse crags={CRAGS} onOpen={setCragId} offlineSet={offlineSet} />
      )}

      {arRoute && crag && (
        <ARSim crag={crag} route={arRoute} onClose={() => setArRoute(null)} />
      )}
    </div>
  )
}
