import { PHYSICS } from './physics.js';

const OBSTACLE_TYPES = ['barrier', 'spike', 'laser'];
const OBSTACLE_IMAGES = {
  barrier: './assets/obstacle_barrier.png',
  spike: './assets/obstacle_spike.png',
  laser: './assets/laser_gate.png',
};

let obstacleId = 0;

export class ObstacleSpawner {
  constructor() {
    this.obstacles = [];
    this.spawnTimer = 0;
    this.spawnInterval = 2.5;
    this.pool = [];
    this.maxObstacles = 15;
  }

  getFromPool() {
    const inactive = this.obstacles.find(o => !o.active);
    if (inactive) return inactive;
    if (this.obstacles.length < this.maxObstacles) {
      const newObs = this.createObstacle();
      this.obstacles.push(newObs);
      return newObs;
    }
    return null;
  }

  createObstacle() {
    return {
      id: obstacleId++,
      active: false,
      x: 0,
      z: -40,
      type: 'barrier',
      lane: 1,
      image: OBSTACLE_IMAGES.barrier,
    };
  }

  spawn(gameSpeed) {
    // Sometimes spawn 2 obstacles in different lanes
    const numToSpawn = Math.random() > 0.7 ? 2 : 1;
    const usedLanes = new Set();

    for (let i = 0; i < numToSpawn; i++) {
      const obs = this.getFromPool();
      if (!obs) continue;

      let lane;
      do {
        lane = Math.floor(Math.random() * 3);
      } while (usedLanes.has(lane));

      usedLanes.add(lane);

      const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];

      obs.active = true;
      obs.lane = lane;
      obs.x = PHYSICS.LANES[lane];
      obs.z = -45;
      obs.type = type;
      obs.image = OBSTACLE_IMAGES[type];
    }
  }

  update(delta, gameSpeed, score) {
    // Decrease spawn interval as score increases
    this.spawnInterval = Math.max(0.8, 2.5 - score * 0.001);

    this.spawnTimer += delta;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawn(gameSpeed);
      this.spawnTimer = 0;
    }

    // Move obstacles toward player
    this.obstacles.forEach(obs => {
      if (!obs.active) return;
      obs.z += gameSpeed * delta * 60 * 0.35;

      // Deactivate if passed
      if (obs.z > 8) {
        obs.active = false;
      }
    });

    return this.obstacles.filter(o => o.active);
  }

  reset() {
    this.obstacles.forEach(o => { o.active = false; });
    this.spawnTimer = 0;
    this.spawnInterval = 2.5;
  }
}
