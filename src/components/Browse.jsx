import React, { useMemo, useState } from 'react'

const FILTERS = [
  { id: 'all', label: 'All crags' },
  { id: 'Israel', label: '🇮🇱 Israel' },
  { id: 'France', label: '🇫🇷 France' },
  { id: 'Sport', label: 'Sport' },
  { id: 'Bouldering', label: 'Bouldering' },
]

export default function Browse({ crags, onOpen, offlineSet }) {
  const [filter, setFilter] = useState('all')

  const shown = useMemo(() => {
    return crags.filter((c) => {
      if (filter === 'all') return true
      if (filter === 'Israel' || filter === 'France') return c.country === filter
      return c.type.includes(filter)
    })
  }, [crags, filter])

  return (
    <div className="browse">
      <header className="hero">
        <div className="hero-brand">
          <span className="logo">▲</span> CRUX
          <span className="hero-beta">prototype</span>
        </div>
        <h1 className="hero-title">
          3D climbing topos that work <em>where the signal doesn&apos;t.</em>
        </h1>
        <p className="hero-sub">
          Fully interactive 3D crag models — downloadable, offline-first, and built hand-in-hand with the
          developers who bolt and maintain the rock.
        </p>
        <div className="hero-stats">
          <Stat n={crags.length} l="crags" />
          <Stat n={crags.reduce((a, c) => a + c.routeCount, 0)} l="routes mapped" />
          <Stat n="2" l="launch markets" />
          <Stat n="0" l="bars of signal needed" />
        </div>
      </header>

      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`chip ${filter === f.id ? 'chip-on' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid">
        {shown.map((c) => (
          <button key={c.id} className="card" onClick={() => onOpen(c.id)}>
            <div className="card-thumb" style={{ '--rock': c.rockColor }}>
              <div className="card-thumb-rock" />
              <div className="card-thumb-lines">
                <span /><span /><span />
              </div>
              <span className="card-flag">{c.flag}</span>
              {offlineSet.has(c.id) && <span className="card-offline">⤓ offline</span>}
            </div>
            <div className="card-body">
              <div className="card-row">
                <h3>{c.name}</h3>
                <span className="card-region">{c.region}</span>
              </div>
              <p className="card-blurb">{c.blurb}</p>
              <div className="card-meta">
                <span className="tag">{c.type}</span>
                <span className="tag tag-quiet">{c.rock}</span>
                <span className="tag tag-quiet">{c.routeCount} routes</span>
              </div>
              <div className="card-dev">
                <span className="card-dev-dot" />
                Topo by <strong>{c.developer}</strong>
              </div>
            </div>
          </button>
        ))}
      </div>

      <footer className="browse-foot">
        Prototype · sample data · differentiators on display: <b>offline-first 3D</b> ·{' '}
        <b>developer revenue-share</b> · <b>on-device AR</b> · <b>greenfield markets</b>
      </footer>
    </div>
  )
}

function Stat({ n, l }) {
  return (
    <div className="stat">
      <span className="stat-n">{n}</span>
      <span className="stat-l">{l}</span>
    </div>
  )
}
