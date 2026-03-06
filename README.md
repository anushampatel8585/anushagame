# 🚗 CYBER DRIVE — Neon Asphalt Edition

A cyberpunk cinematic car obstacle game built with React, Three.js, GSAP & Howler.js.

## 🎮 Controls

| Key | Action |
|-----|--------|
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |
| `W` / `↑` | Accelerate |
| `SHIFT` | Nitro Boost |

## 🛠️ Setup

### Prerequisites
- Node.js 18+
- npm

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Build for Production

```bash
npm run build
```

Output goes to `/dist` folder.

## 📁 Assets

Place your assets in `/public/assets/` and sounds in `/public/sounds/`.

Required files:
- `assets/menu_background.png`
- `assets/game_over_background.png`
- `assets/cyber_city_background.jpg`
- `assets/player_car.png`
- `assets/road_texture.jpg`
- `assets/obstacle_barrier.png`
- `assets/obstacle_spike.png`
- `assets/laser_gate.png`
- `assets/hud_dashboard.png`
- `assets/speedometer.png`
- `assets/nitro_flame.png`
- `assets/spark_particles.png`
- `sounds/cyberpunk_ambience.mp3`
- `sounds/engine_idle.mp3`
- `sounds/engine_accelerate.mp3`
- `sounds/nitro_boost.mp3`
- `sounds/car_crash.mp3`
- `sounds/ui_click.mp3`

## 🚀 Deploy to Netlify

1. Push to GitHub
2. Connect repo on netlify.com
3. Build command: `npm run build`
4. Publish directory: `dist`

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)
