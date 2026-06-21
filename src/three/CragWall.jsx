import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Line, Html, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// Resets camera + orbit target when the active crag changes, without remounting
// the Canvas (a remount re-triggers r3f's flaky resize-measure → 300x150 canvas).
function CameraRig({ position, target = [0, 0, 0] }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  useEffect(() => {
    camera.position.set(position[0], position[1], position[2])
    camera.updateProjectionMatrix()
    if (controls) {
      controls.target.set(target[0], target[1], target[2])
      controls.update()
    }
  }, [position[0], position[1], position[2], target[0], target[1], target[2], controls, camera])
  return null
}

// Procedural wall dimensions (world units) for crags without a real model.
const W = 18
const H = 20
const SEG_X = 120
const SEG_Y = 130

// --- deterministic value-noise + fbm, used for the craggy displacement -------
function vnoise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const r = (a, b) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
    return n - Math.floor(n)
  }
  const n00 = r(xi, yi)
  const n10 = r(xi + 1, yi)
  const n01 = r(xi, yi + 1)
  const n11 = r(xi + 1, yi + 1)
  return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v
}
function fbm(x, y) {
  let amp = 1
  let freq = 1
  let sum = 0
  let norm = 0
  for (let i = 0; i < 4; i++) {
    sum += amp * vnoise(x * freq, y * freq)
    norm += amp
    amp *= 0.5
    freq *= 2
  }
  return sum / norm
}
function surfaceZ(x, y) {
  const big = (fbm(x * 0.12 + 4, y * 0.12 + 9) - 0.5) * 3.4
  const detail = (fbm(x * 0.55 + 1, y * 0.55 + 7) - 0.5) * 1.1
  return big + detail
}
function routePoint([u, v]) {
  const x = (u - 0.5) * W
  const y = v * H - H / 2
  const z = surfaceZ(x, y) + 0.22
  return [x, y, z]
}

// --- a single route line. Takes pre-computed 3D points -----------------------
function RouteLine({ route, points, selected, dimmed, onSelect, showLabels }) {
  if (!points || points.length < 2) return null
  const start = points[0]
  const top = points[points.length - 1]
  const width = selected ? 6.5 : dimmed ? 1.5 : 3.2
  const opacity = dimmed ? 0.32 : 1
  return (
    <group>
      <Line
        points={points}
        color={route.color}
        lineWidth={width}
        transparent
        opacity={opacity}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(route.id)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
        }}
      />
      <mesh position={start}>
        <sphereGeometry args={[selected ? 0.26 : 0.18, 16, 16]} />
        <meshBasicMaterial color={route.color} transparent opacity={opacity} />
      </mesh>
      <mesh position={top}>
        <boxGeometry args={[0.5, 0.16, 0.16]} />
        <meshBasicMaterial color={route.color} transparent opacity={opacity} />
      </mesh>
      {(showLabels || selected) && (
        <Html position={start} center distanceFactor={16} zIndexRange={[20, 0]}>
          <div
            onClick={(e) => {
              e.stopPropagation()
              onSelect(route.id)
            }}
            style={{
              transform: 'translateY(-26px)',
              background: route.color,
              color: '#0c0f14',
              fontWeight: 800,
              fontSize: 13,
              lineHeight: 1,
              padding: '4px 7px',
              borderRadius: 7,
              border: selected ? '2px solid #fff' : '2px solid rgba(0,0,0,.25)',
              boxShadow: '0 3px 8px rgba(0,0,0,.4)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'system-ui, sans-serif',
            }}
          >
            {route.number}
            {selected && <span style={{ marginLeft: 6, fontWeight: 700 }}>{route.grade}</span>}
          </div>
        </Html>
      )}
    </group>
  )
}

// =================== PROCEDURAL CRAG (no real model) =========================
function Wall({ rockColor }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(W, H, SEG_X, SEG_Y)
    const pos = g.attributes.position
    const base = new THREE.Color(rockColor)
    const colors = new Float32Array(pos.count * 3)
    const zs = new Float32Array(pos.count)
    let minZ = Infinity
    let maxZ = -Infinity
    for (let i = 0; i < pos.count; i++) {
      const z = surfaceZ(pos.getX(i), pos.getY(i))
      pos.setZ(i, z)
      zs[i] = z
      if (z < minZ) minZ = z
      if (z > maxZ) maxZ = z
    }
    for (let i = 0; i < pos.count; i++) {
      const t = (zs[i] - minZ) / Math.max(0.001, maxZ - minZ)
      const shade = 0.62 + t * 0.5
      const grain = 0.92 + vnoise(pos.getX(i) * 1.7 + 3, pos.getY(i) * 1.7) * 0.16
      const k = shade * grain
      colors[i * 3] = Math.min(1, base.r * k)
      colors[i * 3 + 1] = Math.min(1, base.g * k)
      colors[i * 3 + 2] = Math.min(1, base.b * k)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [rockColor])

  return (
    <mesh geometry={geo} receiveShadow castShadow>
      <meshStandardMaterial vertexColors roughness={0.96} metalness={0.02} />
    </mesh>
  )
}

function ProceduralScene({ crag, routes, selectedId, onSelect, showLabels }) {
  return (
    <>
      <color attach="background" args={['#dfe7ee']} />
      <fog attach="fog" args={['#d2dde7', 34, 78]} />
      <hemisphereLight args={['#eaf2ff', '#6b5a47', 0.7]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[10, 18, 12]}
        intensity={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={60}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <Wall rockColor={crag.rockColor} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -H / 2 - 0.4, 6]} receiveShadow>
        <planeGeometry args={[120, 80]} />
        <meshStandardMaterial color="#7d8a5c" roughness={1} />
      </mesh>
      {routes.map((r) => (
        <RouteLine
          key={r.id}
          route={r}
          points={r.line.map(routePoint)}
          selected={selectedId === r.id}
          dimmed={selectedId && selectedId !== r.id}
          onSelect={onSelect}
          showLabels={showLabels}
        />
      ))}
      <OrbitControls makeDefault target={[0, 0, 0]} minDistance={9} maxDistance={42} maxPolarAngle={Math.PI * 0.52} enablePan panSpeed={0.6} />
      <CameraRig position={[0, 1.5, 27]} />
    </>
  )
}

// =================== REAL MODEL CRAG (GLB photogrammetry) ====================
function ModelScene({ crag, routes, selectedId, onSelect, showLabels }) {
  const target = crag.modelScale || 34
  const { scene } = useGLTF(crag.model)
  const groupRef = useRef()
  const [draped, setDraped] = useState(null)

  // center + scale the model to origin, and fix the missing normals.
  const { position, scale } = useMemo(() => {
    scene.traverse((o) => {
      if (o.isMesh) {
        if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals()
        if (o.material) {
          o.material.metalness = 0
          o.material.roughness = 1
          o.material.side = THREE.DoubleSide
        }
      }
    })
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const s = target / Math.max(size.x, size.y, size.z)
    return { position: [-center.x * s, -center.y * s, -center.z * s], scale: s }
  }, [scene, target])

  // drape the route lines onto the real surface by raycasting straight down.
  useEffect(() => {
    const g = groupRef.current
    if (!g) return
    g.updateMatrixWorld(true)
    const wbox = new THREE.Box3().setFromObject(g)
    const ray = new THREE.Raycaster()
    const down = new THREE.Vector3(0, -1, 0)
    const spanX = wbox.max.x - wbox.min.x
    const spanZ = wbox.max.z - wbox.min.z
    const project = (line) =>
      line.map(([u, v]) => {
        const x = wbox.min.x + u * spanX
        const z = wbox.min.z + (0.12 + v * 0.76) * spanZ
        ray.set(new THREE.Vector3(x, wbox.max.y + 10, z), down)
        const hit = ray.intersectObject(g, true)[0]
        if (hit) return [hit.point.x, hit.point.y + 0.12, hit.point.z]
        return [x, (wbox.min.y + wbox.max.y) / 2, z]
      })
    setDraped(routes.map((r) => ({ id: r.id, points: project(r.line) })))
  }, [scene, routes, position, scale])

  return (
    <>
      <color attach="background" args={['#e7ddcf']} />
      <fog attach="fog" args={['#e2d6c4', target * 1.4, target * 3.4]} />
      <hemisphereLight args={['#fff4e2', '#5a4836', 0.55]} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[1, 2, 1.4]} intensity={0.45} />

      <group ref={groupRef} position={position} scale={scale}>
        <primitive object={scene} />
      </group>

      {draped &&
        draped.map((d) => {
          const route = routes.find((r) => r.id === d.id)
          return (
            <RouteLine
              key={d.id}
              route={route}
              points={d.points}
              selected={selectedId === d.id}
              dimmed={selectedId && selectedId !== d.id}
              onSelect={onSelect}
              showLabels={showLabels}
            />
          )
        })}

      <OrbitControls makeDefault target={[0, 0, 0]} minDistance={target * 0.4} maxDistance={target * 2.4} maxPolarAngle={Math.PI * 0.49} enablePan panSpeed={0.6} />
      <CameraRig position={[0, target * 0.5, target * 1.15]} />
    </>
  )
}

function Loader() {
  return (
    <Html center>
      <div style={{ color: '#5a4836', fontFamily: 'system-ui, sans-serif', fontWeight: 700, fontSize: 14, background: 'rgba(255,255,255,.7)', padding: '10px 16px', borderRadius: 10, whiteSpace: 'nowrap' }}>
        Loading 3D model…
      </div>
    </Html>
  )
}

export default function CragWall({ crag, routes, selectedId, onSelect, showLabels }) {
  const isModel = !!crag.model
  const t = crag.modelScale || 34
  const camera = isModel
    ? { position: [0, t * 0.5, t * 1.15], fov: 42 }
    : { position: [0, 1.5, 27], fov: 42 }

  return (
    <Canvas shadows dpr={[1, 2]} camera={camera} onPointerMissed={() => onSelect(null)}>
      {isModel ? (
        <Suspense fallback={<Loader />}>
          <ModelScene crag={crag} routes={routes} selectedId={selectedId} onSelect={onSelect} showLabels={showLabels} />
        </Suspense>
      ) : (
        <ProceduralScene crag={crag} routes={routes} selectedId={selectedId} onSelect={onSelect} showLabels={showLabels} />
      )}
    </Canvas>
  )
}

export { routePoint }
