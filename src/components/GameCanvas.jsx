import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { CarPhysics, PHYSICS } from '../systems/physics.js';
import { ObstacleSpawner } from '../systems/obstacleSpawner.js';
import { checkCollision, createParticles, updateParticles } from '../systems/collisions.js';
import { soundSystem } from '../systems/soundSystem.js';
import { createEnvironment, updateEnvironment, disposeEnvironment } from './EnvironmentSystem.js';
import HUD from './HUD.jsx';

export default function GameCanvas({ onGameOver }) {
  const canvasRef = useRef(null);
  const gameStateRef = useRef({
    running: true,
    speed: PHYSICS.BASE_SPEED,
    xPos: 0,
    tilt: 0,
    nitroMeter: 100,
    score: 0,
    distance: 0,
    nitroActive: false,
    isNitroCooldown: false,
  });

  const [hudData, setHudData] = useState({
    speed: PHYSICS.BASE_SPEED,
    score: 0,
    distance: 0,
    nitroMeter: 100,
    nitroActive: false,
    isNitroCooldown: false,
  });

  const keysRef = useRef({
    left: false,
    right: false,
    up: false,
    nitro: false,
  });

  const keyProcessedRef = useRef({ left: false, right: false, nitro: false });

  useEffect(() => {
    soundSystem.init();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.018);

    const camera = new THREE.PerspectiveCamera(75, canvas.offsetWidth / canvas.offsetHeight, 0.1, 200);
    camera.position.set(0, 4, 8);
    camera.lookAt(0, 0, -10);

    // ============ LIGHTING ============
    const ambientLight = new THREE.AmbientLight(0x111111, 2);
    scene.add(ambientLight);

    const redLight1 = new THREE.PointLight(0xff002e, 8, 20);
    redLight1.position.set(-5, 3, 0);
    scene.add(redLight1);

    const redLight2 = new THREE.PointLight(0xff002e, 8, 20);
    redLight2.position.set(5, 3, 0);
    scene.add(redLight2);

    const headLight = new THREE.SpotLight(0xffffff, 3, 30, Math.PI / 6, 0.5);
    headLight.position.set(0, 5, 5);
    headLight.target.position.set(0, 0, -10);
    scene.add(headLight);
    scene.add(headLight.target);

    // ============ ROAD ============
    const textureLoader = new THREE.TextureLoader();

    const roadTexture = textureLoader.load('./assets/road_texture.jpg', (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 8);
    });

    const roadGeo = new THREE.PlaneGeometry(10, 80);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTexture,
      roughness: 0.8,
      metalness: 0.1,
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -0.01, -30);
    scene.add(road);

    const road2 = new THREE.Mesh(roadGeo, roadMat);
    road2.rotation.x = -Math.PI / 2;
    road2.position.set(0, -0.01, -110);
    scene.add(road2);

    const edgeGeo = new THREE.BoxGeometry(0.08, 0.05, 80);
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0xff002e });

    const leftEdge = new THREE.Mesh(edgeGeo, edgeMat);
    leftEdge.position.set(-5, 0, -30);
    scene.add(leftEdge);

    const rightEdge = new THREE.Mesh(edgeGeo, edgeMat);
    rightEdge.position.set(5, 0, -30);
    scene.add(rightEdge);

    for (let i = 0; i < 20; i++) {
      const laneGeo = new THREE.BoxGeometry(0.06, 0.04, 2);
      const laneMat = new THREE.MeshBasicMaterial({
        color: 0xff002e,
        transparent: true,
        opacity: 0.4,
      });
      const divider1 = new THREE.Mesh(laneGeo, laneMat);
      divider1.position.set(-PHYSICS.LANE_WIDTH / 2, 0, -i * 4);
      scene.add(divider1);

      const divider2 = new THREE.Mesh(laneGeo, laneMat);
      divider2.position.set(PHYSICS.LANE_WIDTH / 2, 0, -i * 4);
      scene.add(divider2);
    }

    // ============ ENVIRONMENT SYSTEM ============
    const environment = createEnvironment(scene, textureLoader);

    // ============ PLAYER CAR ============
    const carTexture = textureLoader.load('./assets/player_car.png');
    const carGeo = new THREE.PlaneGeometry(2.2, 1.2);
    const carMat = new THREE.MeshBasicMaterial({
      map: carTexture,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const carMesh = new THREE.Mesh(carGeo, carMat);
    carMesh.position.set(0, 0.6, 0);
    carMesh.rotation.x = -Math.PI / 2;
    scene.add(carMesh);

    const carGlowGeo = new THREE.PlaneGeometry(3, 1.5);
    const carGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff002e,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
    });
    const carGlow = new THREE.Mesh(carGlowGeo, carGlowMat);
    carGlow.position.set(0, 0.05, 0);
    carGlow.rotation.x = -Math.PI / 2;
    scene.add(carGlow);

    // ============ OBSTACLE SPRITES ============
    const obstacleTextures = {
      barrier: textureLoader.load('./assets/obstacle_barrier.png'),
      spike: textureLoader.load('./assets/obstacle_spike.png'),
      laser: textureLoader.load('./assets/laser_gate.png'),
    };

    const obstaclePool = [];
    for (let i = 0; i < 15; i++) {
      const geo = new THREE.PlaneGeometry(1.8, 1.2);
      const mat = new THREE.MeshBasicMaterial({
        map: obstacleTextures.barrier,
        transparent: true,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.6, -50);
      scene.add(mesh);
      obstaclePool.push(mesh);
    }

    // ============ PARTICLES ============
    const particleTexture = textureLoader.load('./assets/spark_particles.png');
    const particlePool = [];
    for (let i = 0; i < 50; i++) {
      const geo = new THREE.PlaneGeometry(0.3, 0.3);
      const mat = new THREE.MeshBasicMaterial({
        map: particleTexture,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      scene.add(mesh);
      particlePool.push({ mesh, active: false, vx: 0, vy: 0, vz: 0, life: 0 });
    }

    // ============ SYSTEMS ============
    const physics = new CarPhysics();
    const spawner = new ObstacleSpawner();
    let shakeIntensity = 0;

    // ============ KEY HANDLERS ============
    const handleKeyDown = (e) => {
      if (e.key === 'a' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (e.key === 'd' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.key === 'w' || e.key === 'ArrowUp') keysRef.current.up = true;
      if (e.key === 'Shift') keysRef.current.nitro = true;
      if (e.key === 'r' || e.key === 'R') {
        if (!gameStateRef.current.running) onGameOver(physics.score, physics.distance);
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'a' || e.key === 'ArrowLeft') { keysRef.current.left = false; keyProcessedRef.current.left = false; }
      if (e.key === 'd' || e.key === 'ArrowRight') { keysRef.current.right = false; keyProcessedRef.current.right = false; }
      if (e.key === 'w' || e.key === 'ArrowUp') keysRef.current.up = false;
      if (e.key === 'Shift') { keysRef.current.nitro = false; keyProcessedRef.current.nitro = false; }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // ============ GAME LOOP ============
    let lastTime = performance.now();
    let roadOffset = 0;
    let animId;
    let running = true;

    soundSystem.fadeIn('engineIdle', 500, 0.3);
    soundSystem.fadeOut('ambience', 500);

    function spawnCrashParticles(x) {
      const available = particlePool.filter(p => !p.active);
      for (let i = 0; i < Math.min(20, available.length); i++) {
        const p = available[i];
        p.active = true;
        p.mesh.visible = true;
        p.mesh.position.set(x, 0.6, 0.5);
        p.vx = (Math.random() - 0.5) * 0.15;
        p.vy = Math.random() * 0.12;
        p.vz = (Math.random() - 0.5) * 0.1;
        p.life = 1.0;
        p.mesh.material.opacity = 1;
      }
    }

    function gameLoop(timestamp) {
      if (!running) return;
      animId = requestAnimationFrame(gameLoop);

      const now = performance.now();
      const rawDelta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!gameStateRef.current.running) return;

      if (keysRef.current.left && !keyProcessedRef.current.left) {
        physics.moveLane(-1);
        keyProcessedRef.current.left = true;
      }
      if (keysRef.current.right && !keyProcessedRef.current.right) {
        physics.moveLane(1);
        keyProcessedRef.current.right = true;
      }
      physics.isAccelerating = keysRef.current.up;

      if (keysRef.current.nitro && !keyProcessedRef.current.nitro) {
        const activated = physics.activateNitro();
        keyProcessedRef.current.nitro = true;
        if (activated) soundSystem.play('nitro');
      }
      if (!keysRef.current.nitro) {
        physics.nitroActive = false;
      }

      const state = physics.update(rawDelta, keysRef.current);

      roadOffset += state.speed * rawDelta * 4;
      if (roadTexture.repeat) roadTexture.offset.y = roadOffset;

      road.position.z += state.speed * rawDelta * 60 * 0.3;
      road2.position.z += state.speed * rawDelta * 60 * 0.3;
      if (road.position.z > 50) road.position.z -= 160;
      if (road2.position.z > 50) road2.position.z -= 160;

      carMesh.position.x = state.xPos;
      carMesh.rotation.z = state.tilt * 0.5;
      carGlow.position.x = state.xPos;

      if (physics.nitroActive) {
        carGlow.material.opacity = 0.3 + Math.sin(Date.now() * 0.02) * 0.1;
        carGlow.material.color.set(0xff6600);
      } else {
        carGlow.material.opacity = 0.1;
        carGlow.material.color.set(0xff002e);
      }

      soundSystem.setVolume('engineIdle', 0.3 - (state.speed - PHYSICS.BASE_SPEED) * 0.2);
      soundSystem.setVolume('engineAccelerate', Math.min(0.6, (state.speed - PHYSICS.BASE_SPEED) * 1.5));
      if (state.speed > 0.5 && !soundSystem.isPlaying('engineAccelerate')) {
        soundSystem.play('engineAccelerate');
      }

      const activeObstacles = spawner.update(rawDelta, state.speed, state.score);

      obstaclePool.forEach((mesh, i) => {
        const obs = spawner.obstacles[i];
        if (obs && obs.active) {
          mesh.visible = true;
          mesh.position.set(obs.x, 0.6, obs.z);
          mesh.material.map = obstacleTextures[obs.type] || obstacleTextures.barrier;
          mesh.material.needsUpdate = true;
        } else {
          mesh.visible = false;
        }
      });

      const collision = checkCollision(state.xPos, spawner.obstacles);
      if (collision.hit) {
        gameStateRef.current.running = false;
        running = false;

        soundSystem.play('crash');
        soundSystem.stop('engineIdle');
        soundSystem.stop('engineAccelerate');
        soundSystem.fadeIn('ambience', 1500, 0.3);

        spawnCrashParticles(state.xPos);
        shakeIntensity = 0.5;

        setTimeout(() => {
          onGameOver(state.score, state.distance);
        }, 1500);
      }

      if (shakeIntensity > 0) {
        camera.position.x = (Math.random() - 0.5) * shakeIntensity;
        camera.position.y = 4 + (Math.random() - 0.5) * shakeIntensity;
        shakeIntensity *= 0.85;
      } else {
        const speedShake = state.speed > 1.0 ? (state.speed - 1.0) * 0.02 : 0;
        camera.position.x = (Math.random() - 0.5) * speedShake;
        camera.position.y = 4 + (Math.random() - 0.5) * speedShake;
      }

      camera.rotation.z = -state.tilt * 0.1;
      camera.position.x += -state.tilt * 0.3;

      particlePool.forEach(p => {
        if (!p.active) return;
        p.life -= rawDelta * 2;
        if (p.life <= 0) {
          p.active = false;
          p.mesh.visible = false;
          return;
        }
        p.mesh.position.x += p.vx;
        p.mesh.position.y += p.vy;
        p.mesh.position.z += p.vz;
        p.vy -= 0.005;
        p.mesh.material.opacity = p.life;
        p.mesh.rotation.z += 0.1;
      });

      const t = Date.now() * 0.001;
      redLight1.intensity = 6 + Math.sin(t * 2) * 2;
      redLight2.intensity = 6 + Math.sin(t * 2 + Math.PI) * 2;

      if (Math.floor(timestamp) % 3 === 0) {
        setHudData({
          speed: state.speed,
          score: state.score,
          distance: state.distance,
          nitroMeter: state.nitroMeter,
          nitroActive: physics.nitroActive,
          isNitroCooldown: physics.nitroCooldown,
        });
      }

      // ── Environment update ──
      updateEnvironment(environment, rawDelta, state.speed);

      renderer.render(scene, camera);
    }

    animId = requestAnimationFrame(gameLoop);

    const handleResize = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      running = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      disposeEnvironment(environment, scene);
      soundSystem.stop('engineIdle');
      soundSystem.stop('engineAccelerate');
    };
  }, [onGameOver]);

  return (
    <div className="absolute inset-0 w-full h-full">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ display: 'block' }}
      />
      <HUD
        speed={hudData.speed}
        score={hudData.score}
        distance={hudData.distance}
        nitroMeter={hudData.nitroMeter}
        nitroActive={hudData.nitroActive}
        isNitroCooldown={hudData.isNitroCooldown}
      />
      <div className="scanlines absolute inset-0 pointer-events-none" />
      <div className="vignette absolute inset-0 pointer-events-none" />
      {hudData.speed > 1.0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, transparent 40%, rgba(255,0,46,${(hudData.speed - 1.0) * 0.08}) 100%)`,
          }}
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(90deg,
            rgba(0,0,0,${Math.min(0.4, hudData.speed * 0.2)}) 0%,
            transparent 15%,
            transparent 85%,
            rgba(0,0,0,${Math.min(0.4, hudData.speed * 0.2)}) 100%
          )`,
        }}
      />
    </div>
  );
}