// Physics constants
export const PHYSICS = {
  BASE_SPEED: 0.3,
  MAX_SPEED: 1.2,
  NITRO_SPEED: 1.8,
  ACCELERATION: 0.002,
  DECELERATION: 0.003,
  LANE_WIDTH: 2.8,
  LANES: [-2.8, 0, 2.8], // Left, Center, Right
  CAR_WIDTH: 1.2,
  CAR_HEIGHT: 0.6,
  OBSTACLE_WIDTH: 1.4,
  OBSTACLE_HEIGHT: 0.8,
};

export class CarPhysics {
  constructor() {
    this.speed = PHYSICS.BASE_SPEED;
    this.targetSpeed = PHYSICS.BASE_SPEED;
    this.currentLane = 1; // 0=left, 1=center, 2=right
    this.xPos = PHYSICS.LANES[1];
    this.targetX = PHYSICS.LANES[1];
    this.tilt = 0;
    this.targetTilt = 0;
    this.nitroActive = false;
    this.nitroCooldown = false;
    this.nitroMeter = 100;
    this.distance = 0;
    this.score = 0;
    this.isMovingLeft = false;
    this.isMovingRight = false;
    this.isAccelerating = false;
  }

  update(delta, keys) {
    const { isAccelerating, nitroActive } = this;

    // Speed management
    if (nitroActive && this.nitroMeter > 0) {
      this.targetSpeed = PHYSICS.NITRO_SPEED;
      this.nitroMeter = Math.max(0, this.nitroMeter - delta * 30);
      if (this.nitroMeter <= 0) {
        this.nitroActive = false;
        this.nitroCooldown = true;
        setTimeout(() => {
          this.nitroCooldown = false;
        }, 3000);
      }
    } else if (isAccelerating) {
      this.targetSpeed = PHYSICS.MAX_SPEED;
    } else {
      this.targetSpeed = PHYSICS.BASE_SPEED + (this.distance * 0.0001);
    }

    // Nitro recharge
    if (!this.nitroActive && !this.nitroCooldown) {
      this.nitroMeter = Math.min(100, this.nitroMeter + delta * 8);
    }

    // Smooth speed
    const speedDiff = this.targetSpeed - this.speed;
    if (speedDiff > 0) {
      this.speed = Math.min(this.targetSpeed, this.speed + PHYSICS.ACCELERATION);
    } else {
      this.speed = Math.max(this.targetSpeed, this.speed - PHYSICS.DECELERATION);
    }

    // Lane movement
    this.xPos += (this.targetX - this.xPos) * 0.15;

    // Tilt
    this.tilt += (this.targetTilt - this.tilt) * 0.1;
    if (Math.abs(this.targetX - this.xPos) < 0.05) {
      this.targetTilt = 0;
    }

    // Distance & score
    this.distance += this.speed * delta * 60;
    this.score = Math.floor(this.distance / 10);

    return {
      speed: this.speed,
      xPos: this.xPos,
      tilt: this.tilt,
      nitroMeter: this.nitroMeter,
      score: this.score,
      distance: Math.floor(this.distance),
    };
  }

  moveLane(direction) {
    const newLane = this.currentLane + direction;
    if (newLane >= 0 && newLane <= 2) {
      this.currentLane = newLane;
      this.targetX = PHYSICS.LANES[this.currentLane];
      this.targetTilt = direction * -0.3;
    }
  }

  activateNitro() {
    if (!this.nitroCooldown && this.nitroMeter > 10) {
      this.nitroActive = true;
      return true;
    }
    return false;
  }

  reset() {
    this.speed = PHYSICS.BASE_SPEED;
    this.targetSpeed = PHYSICS.BASE_SPEED;
    this.currentLane = 1;
    this.xPos = PHYSICS.LANES[1];
    this.targetX = PHYSICS.LANES[1];
    this.tilt = 0;
    this.targetTilt = 0;
    this.nitroActive = false;
    this.nitroCooldown = false;
    this.nitroMeter = 100;
    this.distance = 0;
    this.score = 0;
  }
}
