import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function HUD({ speed, score, distance, nitroMeter, nitroActive, isNitroCooldown }) {
  const nitroBarRef = useRef(null);
  const speedValueRef = useRef(null);

  // Speed in km/h display (mapped from game speed)
  const displaySpeed = Math.floor(speed * 300);

  // Nitro color based on state
  const nitroColor = nitroActive
    ? '#ff6600'
    : isNitroCooldown
      ? '#440000'
      : nitroMeter > 50
        ? '#ff002e'
        : '#8b0000';

  return (
    <div className="absolute inset-0 pointer-events-none z-20 font-orbitron select-none">

      {/* Speed lines effect at high speed */}
      {speed > 0.8 && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute h-px"
              style={{
                top: `${10 + i * 7}%`,
                left: 0,
                width: `${20 + Math.random() * 30}%`,
                background: 'linear-gradient(90deg, transparent, rgba(255,0,46,0.15))',
                transform: 'translateX(-100%)',
                animation: `speedLine ${0.3 + i * 0.08}s linear infinite`,
                animationDelay: `${i * 0.05}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Top bar - Score & Distance */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-8 items-center">
        <div className="hud-panel px-4 py-2 text-center" style={{
          clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
        }}>
          <div className="text-xs tracking-[0.3em] mb-0.5" style={{ color: 'rgba(255,0,46,0.5)' }}>SCORE</div>
          <div className="text-xl font-bold" style={{ color: '#ff002e', textShadow: '0 0 10px #ff002e' }}>
            {score.toLocaleString().padStart(6, '0')}
          </div>
        </div>

        <div className="hud-panel px-4 py-2 text-center" style={{
          clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
        }}>
          <div className="text-xs tracking-[0.3em] mb-0.5" style={{ color: 'rgba(255,0,46,0.5)' }}>DISTANCE</div>
          <div className="text-xl font-bold" style={{ color: 'rgba(255,255,255,0.9)' }}>
            {distance.toLocaleString()}m
          </div>
        </div>
      </div>

      {/* Bottom Left - Speedometer */}
      <div className="absolute bottom-6 left-6">
        <div className="hud-panel p-4 relative" style={{
          clipPath: 'polygon(16px 0%, 100% 0%, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0% 100%, 0% 0%)',
          minWidth: '140px',
        }}>
          {/* Speedometer image */}
          <div className="flex items-center gap-3">
            <img
              src="./assets/speedometer.png"
              alt="speed"
              className="w-12 h-12 object-contain"
              style={{ filter: 'hue-rotate(300deg) saturate(2) brightness(1.2)' }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div>
              <div className="text-xs tracking-[0.2em]" style={{ color: 'rgba(255,0,46,0.5)' }}>KM/H</div>
              <div
                className="text-3xl font-black leading-none"
                style={{
                  color: '#ff002e',
                  textShadow: speed > 0.9 ? '0 0 20px #ff002e, 0 0 40px #ff002e' : '0 0 10px #ff002e'
                }}
              >
                {displaySpeed}
              </div>
            </div>
          </div>

          {/* Speed indicator bar */}
          <div className="mt-2 w-full h-1 bg-black/50" style={{ border: '1px solid rgba(255,0,46,0.2)' }}>
            <div
              className="h-full transition-all duration-100"
              style={{
                width: `${(speed / 1.8) * 100}%`,
                background: speed > 1.2 ? 'linear-gradient(90deg, #8b0000, #ff6600)' : 'linear-gradient(90deg, #8b0000, #ff002e)',
                boxShadow: '0 0 6px rgba(255,0,46,0.8)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Right - Nitro meter */}
      <div className="absolute bottom-6 right-6">
        <div className="hud-panel p-4" style={{
          clipPath: 'polygon(0% 0%, calc(100% - 16px) 0%, 100% 16px, 100% 100%, 0% 100%)',
          minWidth: '150px',
        }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs tracking-[0.2em]" style={{ color: 'rgba(255,0,46,0.5)' }}>NITRO</span>
            {nitroActive && (
              <span
                className="text-xs font-bold animate-pulse"
                style={{ color: '#ff6600', textShadow: '0 0 8px #ff6600', letterSpacing: '0.2em' }}
              >
                BOOST!
              </span>
            )}
            {isNitroCooldown && !nitroActive && (
              <span className="text-xs" style={{ color: 'rgba(255,0,46,0.3)', letterSpacing: '0.2em' }}>RECHARGE</span>
            )}
          </div>

          {/* Nitro segments */}
          <div className="flex gap-1">
            {[...Array(10)].map((_, i) => {
              const filled = (nitroMeter / 100) * 10 > i;
              return (
                <div
                  key={i}
                  className="flex-1 h-4"
                  style={{
                    background: filled
                      ? (nitroActive ? `rgba(255,102,0,${0.6 + i * 0.04})` : `rgba(255,0,46,${0.4 + i * 0.06})`)
                      : 'rgba(255,0,46,0.05)',
                    border: `1px solid ${filled ? (nitroActive ? 'rgba(255,102,0,0.5)' : 'rgba(255,0,46,0.4)') : 'rgba(255,0,46,0.1)'}`,
                    boxShadow: filled && nitroActive ? '0 0 6px rgba(255,102,0,0.6)' : filled ? '0 0 4px rgba(255,0,46,0.4)' : 'none',
                    transition: 'all 0.1s',
                  }}
                />
              );
            })}
          </div>

          {/* Shift hint */}
          {!nitroActive && !isNitroCooldown && nitroMeter > 20 && (
            <div className="text-center mt-1 text-xs" style={{ color: 'rgba(255,0,46,0.25)', letterSpacing: '0.2em' }}>
              [SHIFT]
            </div>
          )}
        </div>
      </div>

      {/* HUD dashboard image overlay (bottom) */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl pointer-events-none opacity-30">
        <img
          src="./assets/hud_dashboard.png"
          alt=""
          className="w-full object-contain"
          style={{ filter: 'hue-rotate(300deg) saturate(3) brightness(0.6)' }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>

      {/* Nitro flame overlay */}
      {nitroActive && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none">
          <img
            src="./assets/nitro_flame.png"
            alt=""
            className="w-32 h-32 object-contain animate-pulse"
            style={{
              filter: 'brightness(1.5) saturate(2)',
              transform: 'translateX(-50%) scaleX(-1)',
              position: 'absolute',
              bottom: '120px',
              left: '50%',
            }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      )}

      {/* Corner decorations */}
      <div className="absolute top-4 left-4">
        <div className="w-8 h-8" style={{
          borderTop: '2px solid rgba(255,0,46,0.4)',
          borderLeft: '2px solid rgba(255,0,46,0.4)',
        }} />
      </div>
      <div className="absolute top-4 right-4">
        <div className="w-8 h-8" style={{
          borderTop: '2px solid rgba(255,0,46,0.4)',
          borderRight: '2px solid rgba(255,0,46,0.4)',
        }} />
      </div>
      <div className="absolute bottom-4 left-4">
        <div className="w-8 h-8" style={{
          borderBottom: '2px solid rgba(255,0,46,0.4)',
          borderLeft: '2px solid rgba(255,0,46,0.4)',
        }} />
      </div>
      <div className="absolute bottom-4 right-4">
        <div className="w-8 h-8" style={{
          borderBottom: '2px solid rgba(255,0,46,0.4)',
          borderRight: '2px solid rgba(255,0,46,0.4)',
        }} />
      </div>
    </div>
  );
}
