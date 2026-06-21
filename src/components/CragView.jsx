import React, { useEffect, useMemo, useState } from 'react'
import CragWall from '../three/CragWall.jsx'
import { allRoutes } from '../data/crags.js'
import { gradeBand } from '../util/grades.js'

export default function CragView({ crag, onBack, offline, onDownload, onOpenAR }) {
  const routes = useMemo(() => allRoutes(crag), [crag])
  const [selectedId, setSelectedId] = useState(null)
  const [showLabels, setShowLabels] = useState(true)
  const selected = routes.find((r) => r.id === selectedId) || null

  // Nudge react-three-fiber to re-measure its container. In embedded/preview
  // contexts r3f's ResizeObserver can read 0 on mount and leave the canvas at
  // its 300x150 default; a resize event forces a correct re-measure.
  useEffect(() => {
    const fire = () => window.dispatchEvent(new Event('resize'))
    const timers = [60, 200, 500].map((t) => setTimeout(fire, t))
    return () => timers.forEach(clearTimeout)
  }, [crag.id])

  return (
    <div className="crag">
      {/* ---- 3D stage ---- */}
      <div className="stage">
        <CragWall
          crag={crag}
          routes={routes}
          selectedId={selectedId}
          onSelect={setSelectedId}
          showLabels={showLabels}
        />

        <div className="stage-top">
          <button className="btn btn-ghost" onClick={onBack}>← Crags</button>
          <div className="stage-title">
            <span className="stage-flag">{crag.flag}</span>
            <div>
              <div className="stage-name">{crag.name}</div>
              <div className="stage-region">{crag.region} · {crag.rock}</div>
            </div>
          </div>
          <div className="stage-badges">
            <span className="badge badge-safe">◎ stay-found</span>
            {offline.state === 'done' && <span className="badge badge-off">⤓ offline</span>}
          </div>
        </div>

        <div className="stage-tools">
          <button className={`tool ${showLabels ? 'tool-on' : ''}`} onClick={() => setShowLabels((s) => !s)}>
            # labels
          </button>
          <span className="stage-hint">drag to orbit · scroll to zoom · tap a line</span>
        </div>
      </div>

      {/* ---- sidebar ---- */}
      <aside className="panel">
        <DownloadCard crag={crag} offline={offline} onDownload={onDownload} />

        {selected ? (
          <RouteDetail crag={crag} route={selected} onOpenAR={() => onOpenAR(selected)} onClear={() => setSelectedId(null)} />
        ) : (
          <div className="panel-hint">
            <p>{crag.blurb}</p>
            <p className="panel-hint-cta">Select a route to see its line, grade and the developers behind it.</p>
          </div>
        )}

        <div className="routelist">
          {crag.sectors.map((sector) => (
            <div key={sector.id} className="sector">
              <div className="sector-head">{sector.name}</div>
              {sector.routes.map((r) => (
                <button
                  key={r.id}
                  className={`route ${selectedId === r.id ? 'route-on' : ''}`}
                  onClick={() => setSelectedId(r.id)}
                >
                  <span className="route-num" style={{ background: r.color }}>{r.number}</span>
                  <span className="route-name">{r.name}</span>
                  <span className="route-stars">{'★'.repeat(r.stars)}</span>
                  <span className="route-grade" style={{ color: r.color }}>{r.grade}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

function DownloadCard({ crag, offline, onDownload }) {
  if (offline.state === 'done') {
    return (
      <div className="dl dl-done">
        <div className="dl-row">
          <span className="dl-ic">⤓</span>
          <div>
            <strong>Available offline</strong>
            <div className="dl-sub">{crag.offlineMB} MB · works with zero signal at the crag</div>
          </div>
        </div>
      </div>
    )
  }
  if (offline.state === 'loading') {
    return (
      <div className="dl">
        <div className="dl-row">
          <span className="dl-ic dl-spin">◴</span>
          <div style={{ flex: 1 }}>
            <strong>Downloading 3D model…</strong>
            <div className="dl-bar"><div className="dl-bar-fill" style={{ width: `${offline.pct}%` }} /></div>
          </div>
        </div>
      </div>
    )
  }
  return (
    <button className="dl dl-action" onClick={onDownload}>
      <span className="dl-ic">⤓</span>
      <div>
        <strong>Download for offline</strong>
        <div className="dl-sub">{crag.offlineMB} MB · then climb fully off-grid</div>
      </div>
    </button>
  )
}

function RouteDetail({ crag, route, onOpenAR, onClear }) {
  return (
    <div className="rd">
      <div className="rd-head">
        <span className="rd-num" style={{ background: route.color }}>{route.number}</span>
        <div className="rd-title">
          <div className="rd-name">{route.name}</div>
          <div className="rd-sector">{route.sectorName} · {route.type}</div>
        </div>
        <button className="rd-x" onClick={onClear}>✕</button>
      </div>

      <div className="rd-grade" style={{ borderColor: route.color }}>
        <span className="rd-grade-big" style={{ color: route.color }}>{route.grade}</span>
        <span className="rd-grade-band">{gradeBand(route.d)}</span>
        <span className="rd-grade-stars">{'★'.repeat(route.stars)}{'☆'.repeat(3 - route.stars)}</span>
      </div>

      <div className="rd-facts">
        <Fact k="First ascent" v={route.fa} />
        <Fact k="Protection" v={route.bolts ? `${route.bolts} bolts` : 'Trad / pads'} />
      </div>

      <button className="btn btn-ar" onClick={onOpenAR}>
        ◉ View on the wall in AR <span className="btn-tag">beta</span>
      </button>

      <div className="rd-dev">
        <div className="rd-dev-head">
          <span className="card-dev-dot" />
          Topo by <strong>{crag.developer}</strong>
        </div>
        <p className="rd-dev-note">{crag.developerNote}</p>
        <div className="rd-dev-share">
          <span>Your subscription funds</span>
          <strong style={{ color: route.color }}>
            {route.bolts ? `${Math.max(2, Math.round(route.bolts / 3))} bolts` : 'pad & access upkeep'}
          </strong>
          <span>on this route</span>
        </div>
      </div>
    </div>
  )
}

function Fact({ k, v }) {
  return (
    <div className="fact">
      <span className="fact-k">{k}</span>
      <span className="fact-v">{v}</span>
    </div>
  )
}
