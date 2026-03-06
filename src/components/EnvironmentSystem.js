import * as THREE from 'three';

/**
 * EnvironmentSystem
 * Pure Three.js environment module — integrates directly into GameCanvas scene.
 * Call createEnvironment(scene, textureLoader) once to set up.
 * Call updateEnvironment(delta, gameSpeed) every frame.
 */

export function createEnvironment(scene, textureLoader) {
  const env = {
    skybox: null,
    buildingGroups: [],
    streetLights: [],
    rainSystem: null,
    neonGlows: [],
    lights: {},
    _dispose: [],
  };

  // ─────────────────────────────────────────
  // 1. CITY SKYBOX
  // ─────────────────────────────────────────
  const skyGeo = new THREE.SphereGeometry(150, 32, 16);
  const skyTex = textureLoader.load('./environment/cyber_city_skybox.jpeg');
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTex,
    side: THREE.BackSide,
  });
  const skybox = new THREE.Mesh(skyGeo, skyMat);
  skybox.position.set(0, 10, -20);
  scene.add(skybox);
  env.skybox = skybox;
  env._dispose.push(skyGeo, skyMat, skyTex);

  // ─────────────────────────────────────────
  // 2. MOVING BUILDINGS — parallax layers
  // ─────────────────────────────────────────
  const buildingTex = textureLoader.load('./environment/neon_buildings.jpeg');
  buildingTex.wrapS = THREE.RepeatWrapping;
  buildingTex.wrapT = THREE.RepeatWrapping;

  // Three depth layers — far / mid / near — each moves at different speed
  const buildingLayers = [
    { z: -50, xOffset: 9,  width: 80, height: 22, repeat: [4, 1], speed: 0.04, y: 10 },
    { z: -28, xOffset: 10, width: 60, height: 16, repeat: [3, 1], speed: 0.12, y: 7  },
    { z: -14, xOffset: 11, width: 40, height: 10, repeat: [2, 1], speed: 0.22, y: 4  },
  ];

  buildingLayers.forEach((layer) => {
    [-1, 1].forEach((side) => {
      // Two segments per side so we can loop them
      for (let seg = 0; seg < 2; seg++) {
        const geo = new THREE.PlaneGeometry(layer.width, layer.height);
        const tex = buildingTex.clone();
        tex.needsUpdate = true;
        tex.repeat.set(...layer.repeat);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(
          side * layer.xOffset,
          layer.y,
          layer.z - seg * layer.width
        );
        scene.add(mesh);
        env.buildingGroups.push({ mesh, layer, seg, side });
        env._dispose.push(geo, mat, tex);
      }
    });
  });

  // ─────────────────────────────────────────
  // 3. STREET LIGHTS
  // ─────────────────────────────────────────
  const lightPoleTex = textureLoader.load('./environment/street_lights.jpeg');
  const glowTex = textureLoader.load('./particles/neon_light_glow.jpeg');

  const LIGHT_SPACING = 8;
  const LIGHT_COUNT = 14; // per side

  for (let i = 0; i < LIGHT_COUNT; i++) {
    [-1, 1].forEach((side) => {
      const z = -i * LIGHT_SPACING;

      // Pole sprite
      const poleGeo = new THREE.PlaneGeometry(0.8, 4);
      const poleMat = new THREE.MeshBasicMaterial({
        map: lightPoleTex,
        transparent: true,
      });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(side * 7, 1.8, z);
      scene.add(pole);

      // Neon glow sprite (additive)
      const glowGeo = new THREE.PlaneGeometry(3.5, 3.5);
      const glowMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        color: new THREE.Color(0xff002e),
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      glow.position.set(side * 7, 4.2, z);
      scene.add(glow);

      // Actual Three.js point light (every other pole for perf)
      if (i % 2 === 0) {
        const ptLight = new THREE.PointLight(0xff002e, 3, 12);
        ptLight.position.set(side * 6.5, 4, z);
        scene.add(ptLight);
        env.lights[`pole_${side}_${i}`] = ptLight;
      }

      env.streetLights.push({ pole, glow, z, side, baseZ: z, index: i });
      env._dispose.push(poleGeo, poleMat, glowGeo, glowMat);
    });
  }

  // ─────────────────────────────────────────
  // 4. RAIN PARTICLE SYSTEM
  // ─────────────────────────────────────────
  const RAIN_COUNT = 600;
  const rainPositions = new Float32Array(RAIN_COUNT * 3);
  const rainVelocities = new Float32Array(RAIN_COUNT);

  for (let i = 0; i < RAIN_COUNT; i++) {
    rainPositions[i * 3 + 0] = (Math.random() - 0.5) * 30;  // x
    rainPositions[i * 3 + 1] = Math.random() * 20;           // y
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 20; // z
    rainVelocities[i] = 6 + Math.random() * 6;               // fall speed
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));

  const rainTex = textureLoader.load('./particles/rain_particle.jpeg');
  const rainMat = new THREE.PointsMaterial({
    map: rainTex,
    size: 0.18,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    color: new THREE.Color(0x8888ff),
    sizeAttenuation: true,
  });

  const rain = new THREE.Points(rainGeo, rainMat);
  scene.add(rain);

  env.rainSystem = {
    points: rain,
    geo: rainGeo,
    positions: rainPositions,
    velocities: rainVelocities,
    count: RAIN_COUNT,
  };
  env._dispose.push(rainGeo, rainMat, rainTex);

  // ─────────────────────────────────────────
  // 5. AMBIENT NEON GLOW PLANES (building windows)
  // ─────────────────────────────────────────
  const glowColors = [0xff002e, 0xff4400, 0xcc0033, 0xff0066];
  for (let i = 0; i < 20; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const geo = new THREE.PlaneGeometry(
      1.5 + Math.random() * 2,
      0.8 + Math.random() * 1.5
    );
    const mat = new THREE.MeshBasicMaterial({
      color: glowColors[i % glowColors.length],
      transparent: true,
      opacity: 0.12 + Math.random() * 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      side * (9 + Math.random() * 4),
      3 + Math.random() * 12,
      -8 - Math.random() * 50
    );
    scene.add(mesh);
    env.neonGlows.push({ mesh, baseOpacity: mat.opacity, phase: Math.random() * Math.PI * 2 });
    env._dispose.push(geo, mat);
  }

  // ─────────────────────────────────────────
  // 6. CINEMATIC LIGHTING
  // ─────────────────────────────────────────

  // Moon directional light (cold blue-white)
  const moonLight = new THREE.DirectionalLight(0x4466aa, 0.8);
  moonLight.position.set(-10, 30, -20);
  scene.add(moonLight);
  env.lights.moon = moonLight;

  // Red ambient
  const redAmbient = new THREE.AmbientLight(0x220005, 3);
  scene.add(redAmbient);
  env.lights.redAmbient = redAmbient;

  // Far city glow (large soft point light)
  const cityGlow = new THREE.PointLight(0xff002e, 4, 120);
  cityGlow.position.set(0, 20, -80);
  scene.add(cityGlow);
  env.lights.cityGlow = cityGlow;

  return env;
}

/**
 * Call this every frame inside the game loop.
 * @param {object} env    - returned from createEnvironment()
 * @param {number} delta  - seconds since last frame
 * @param {number} gameSpeed - current game speed (0.3 – 1.8)
 */
export function updateEnvironment(env, delta, gameSpeed) {
  if (!env) return;
  const t = Date.now() * 0.001;
  const moveSpeed = gameSpeed * delta * 60;

  // ── Buildings parallax scroll ──
  env.buildingGroups.forEach(({ mesh, layer, side }) => {
    mesh.position.z += layer.speed * moveSpeed;
    // Loop back when segment passes camera
    if (mesh.position.z > 20) {
      mesh.position.z -= layer.width * 2;
    }
  });

  // ── Street lights scroll ──
  env.streetLights.forEach((light) => {
    light.pole.position.z += 0.22 * moveSpeed;
    light.glow.position.z += 0.22 * moveSpeed;

    // Recycle
    if (light.pole.position.z > 12) {
      const shift = 14 * 8; // LIGHT_COUNT * LIGHT_SPACING
      light.pole.position.z -= shift;
      light.glow.position.z -= shift;
    }

    // Glow flicker
    const flicker = 0.45 + 0.1 * Math.sin(t * 4 + light.index * 1.3);
    light.glow.material.opacity = flicker;
  });

  // ── Rain ──
  if (env.rainSystem) {
    const { positions, velocities, count, geo } = env.rainSystem;
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] -= velocities[i] * delta; // fall
      positions[i * 3 + 2] += gameSpeed * delta * 15; // move with road
      // Respawn above
      if (positions[i * 3 + 1] < -1) {
        positions[i * 3 + 1] = 18 + Math.random() * 5;
        positions[i * 3 + 0] = (Math.random() - 0.5) * 30;
      }
      if (positions[i * 3 + 2] > 10) {
        positions[i * 3 + 2] = -60 + Math.random() * 10;
      }
    }
    geo.attributes.position.needsUpdate = true;
  }

  // ── Neon window glows flicker ──
  env.neonGlows.forEach((g) => {
    g.mesh.material.opacity = g.baseOpacity * (0.7 + 0.3 * Math.sin(t * 1.5 + g.phase));
  });

  // ── Pulse city glow ──
  if (env.lights.cityGlow) {
    env.lights.cityGlow.intensity = 3 + Math.sin(t * 0.5) * 1.5;
  }

  // ── Point lights on poles flicker ──
  Object.keys(env.lights).forEach((key) => {
    if (key.startsWith('pole_')) {
      env.lights[key].intensity = 2.5 + Math.sin(t * 6 + parseFloat(key.split('_')[2]) * 0.8) * 0.8;
    }
  });
}

/**
 * Dispose all Three.js objects created by this system.
 */
export function disposeEnvironment(env, scene) {
  if (!env) return;

  const removeFromScene = (obj) => {
    if (obj && obj.parent) scene.remove(obj);
  };

  env.buildingGroups.forEach(({ mesh }) => removeFromScene(mesh));
  env.streetLights.forEach(({ pole, glow }) => { removeFromScene(pole); removeFromScene(glow); });
  env.neonGlows.forEach(({ mesh }) => removeFromScene(mesh));
  if (env.rainSystem) removeFromScene(env.rainSystem.points);
  if (env.skybox) removeFromScene(env.skybox);
  Object.values(env.lights).forEach((l) => removeFromScene(l));

  env._dispose.forEach((resource) => {
    if (resource && resource.dispose) resource.dispose();
  });
}