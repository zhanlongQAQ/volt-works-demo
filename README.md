# Volt Works (Playtest Demo)

A browser-based interactive game about the history of battery engineering — from manual wiring benches to automated factories.

**Live Playtest:** https://zhanlongqaq.github.io/volt-works-demo/

## Highlights

- **3D Factory Overview** powered by Three.js (`factory3d.js`)
- **Interactive Production Stations** (`stations.js`, `bench.js`, `station-art.js`)
- **R&D Lab & Tech Tree Progression** (`research.js`, `tree.js`, `career.js`, `contracts.js`)
- **Quick Play Mode** (`quick.html`) for jumping straight into station gameplay

## Run Locally

No build step required — serve the repository root with any static HTTP server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
