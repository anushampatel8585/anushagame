import { PHYSICS } from './physics.js';

export function checkCollision(carX, obstacles) {
  const carHalfW = PHYSICS.CAR_WIDTH / 2;
  const carZ = 0; // car is always at z=0 in screen space

  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    if (!obs.active) continue;

    const obsHalfW = PHYSICS.OBSTACLE_WIDTH / 2;

    // Check X overlap
    const xOverlap = Math.abs(carX - obs.x) < (carHalfW + obsHalfW - 0.2);

    // Check Z overlap (obstacle approaching from -Z to +Z)
    const zOverlap = obs.z > -1.5 && obs.z < 1.5;

    if (xOverlap && zOverlap) {
      return { hit: true, obstacle: obs };
    }
  }

  return { hit: false };
}

export function createParticles(x, y, count = 20) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 1,
      size: Math.random() * 6 + 2,
      color: Math.random() > 0.5 ? '#ff002e' : '#ff6600',
    });
  }
  return particles;
}

export function updateParticles(particles, delta) {
  return particles
    .map(p => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + 0.3, // gravity
      life: p.life - delta * 2,
    }))
    .filter(p => p.life > 0);
}
