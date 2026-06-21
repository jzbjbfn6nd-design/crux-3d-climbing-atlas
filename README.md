# CRUX — 3D Climbing Atlas (prototype)

A working prototype of a Red-Point-style **3D climbing topo app**, built to test the
differentiation strategy from the research report. Targets the two launch markets in
that report: **Israel** (greenfield — no comprehensive digital guide) and **France**
(contested, paper-loyal).

## Run it

```bash
npm install
npm run dev      # → http://localhost:5174
```

## What the prototype demonstrates

| Feature | Where | Maps to research |
|---|---|---|
| Interactive **3D crag wall** — orbit, zoom, displaced rock, route lines colored by grade | crag view | The hero / lowest-risk slice; the on-screen 3D viewer that delivers most of the value without hard AR |
| **Offline download** (simulated) with "works with zero signal" | sidebar | Offline-first — and free, *inverting* Red-Point's paywalled offline |
| **Developer revenue-share** credit per route ("your subscription funds N bolts") | route detail | The #1 differentiator: win route developers & guidebook authors (27 Crags 50%-share, OmegaRoc bolting model) |
| **On-device AR** simulation: GPS fix → tap-to-align → locked, "no VPS" | "View on the wall in AR" | Offline AR registration without Google VPS (needs internet + Street View) |
| **Israel + France** sample crags | browse | The two target markets |
| Grade-aware topo color ramp (green → red → purple) | everywhere | Standard climbing-topo readability |

## Stack

React 18 · Vite · three.js · @react-three/fiber · @react-three/drei. No backend, no network
calls — everything runs client-side (true to the offline-first thesis).

## What's real vs. mocked

- **Real:** the 3D rendering, route-line mapping onto the surface, grade→color logic, all
  UI/UX and navigation. **Timna Park loads a real photogrammetry model** (`public/models/timna.glb`,
  ~396k tris) — auto-centered/scaled, with route lines draped onto the actual surface by raycasting.
- **Procedural:** the other crags use a generated stand-in rock wall (swap in a `.glb` per crag
  via the `model` field in `data/crags.js` to make them real too).
- **Mocked (by design):** offline download and AR registration are simulated (real AR needs a
  phone + on-device tracking). Draped lines follow the captured surface; true per-route line
  authoring in 3D is the next step.

## Structure

```
src/
  data/crags.js        sample Israel + France crags, sectors, routes, developer credits
  util/grades.js       grade → difficulty → topo color
  three/CragWall.jsx   the 3D viewer (wall geometry, route lines, orbit controls)
  components/
    Browse.jsx         landing / crag grid + filters
    CragView.jsx       3D stage + sidebar (download, route list, route detail)
    ARSim.jsx          simulated on-device AR registration flow
  App.jsx              state + routing between views
```
