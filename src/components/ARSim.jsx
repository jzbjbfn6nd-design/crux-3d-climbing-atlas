import React, { useEffect, useRef, useState } from 'react'

// A *simulated* on-device AR registration flow. No real camera / VPS — it
// dramatizes the offline pipeline from the research: coarse GPS+compass fix →
// manual "tap to align" → on-device tracking holds the line.
export default function ARSim({ crag, route, onClose }) {
  const [phase, setPhase] = useState('gps') // gps → align → locked
  const wrapRef = useRef()

  useEffect(() => {
    const t = setTimeout(() => setPhase('align'), 1600)
    return () => clearTimeout(t)
  }, [])

  // map (u,v) → viewport coords inside a 360x620 portrait frame
  const VW = 360
  const VH = 620
  const pts = route.line.map(([u, v]) => [
    40 + ((u - 0.06) / 0.88) * (VW - 80),
    VH - 70 - ((v - 0.05) / 0.9) * (VH - 150),
  ])
  const poly = pts.map((p) => p.join(',')).join(' ')
  // misaligned ghost (before lock): shifted + skewed
  const ghost = pts
    .map(([x, y], i) => [x + 16 + Math.sin(i) * 5, y - 22 + Math.cos(i) * 4].join(','))
    .join(' ')

  const status = {
    gps: { label: 'Acquiring GPS + compass…', cls: 'is-wait' },
    align: { label: 'Tap the base of the route to align', cls: 'is-act' },
    locked: { label: 'Locked · tracking on-device', cls: 'is-ok' },
  }[phase]

  const handleViewportClick = () => {
    if (phase === 'align') setPhase('locked')
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="ar-phone" onClick={(e) => e.stopPropagation()} ref={wrapRef}>
        {/* simulated camera feed */}
        <div className="ar-cam" onClick={handleViewportClick} style={{ '--rock': crag.rockColor }}>
          <div className="ar-cam-rock" />
          <div className="ar-cam-grain" />

          {/* offline banner */}
          <div className="ar-top">
            <span className="ar-pill ar-pill-off">● OFFLINE</span>
            <span className="ar-pill">on-device tracking</span>
            <span className="ar-pill ar-pill-x">no&nbsp;VPS</span>
          </div>

          {/* scanning reticle during gps */}
          {phase === 'gps' && (
            <div className="ar-scan">
              <div className="ar-scan-line" />
              <div className="ar-reticle" />
            </div>
          )}

          {/* route overlay */}
          <svg className="ar-svg" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice">
            {phase !== 'locked' && (
              <polyline
                points={ghost}
                fill="none"
                stroke={route.color}
                strokeWidth="5"
                strokeOpacity="0.4"
                strokeDasharray="9 9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <polyline
              points={poly}
              fill="none"
              stroke={route.color}
              strokeWidth={phase === 'locked' ? 6 : 4}
              strokeOpacity={phase === 'locked' ? 1 : 0.85}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={phase === 'locked' ? 'ar-route-locked' : ''}
            />
            {/* start marker */}
            <circle cx={pts[0][0]} cy={pts[0][1]} r="9" fill={route.color} />
            <circle cx={pts[0][0]} cy={pts[0][1]} r="9" fill="none" stroke="#fff" strokeWidth="2" />
            {phase === 'align' && (
              <circle cx={pts[0][0]} cy={pts[0][1]} r="22" fill="none" stroke="#fff" strokeWidth="2" className="ar-ping" />
            )}
            {/* top anchor */}
            <rect x={pts[pts.length - 1][0] - 11} y={pts[pts.length - 1][1] - 4} width="22" height="8" rx="2" fill={route.color} />
          </svg>

          {/* route badge when locked */}
          {phase === 'locked' && (
            <div className="ar-routebadge" style={{ borderColor: route.color }}>
              <span className="ar-routebadge-grade" style={{ color: route.color }}>{route.grade}</span>
              <span className="ar-routebadge-name">{route.name}</span>
            </div>
          )}

          {/* status HUD */}
          <div className={`ar-status ${status.cls}`}>
            <span className="ar-status-dot" />
            {status.label}
          </div>
        </div>

        {/* phone chrome footer */}
        <div className="ar-foot">
          <div>
            <strong>AR preview</strong> · {crag.name}
            <div className="ar-foot-sub">Simulated. Real registration runs on-device — no cloud, no signal.</div>
          </div>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
