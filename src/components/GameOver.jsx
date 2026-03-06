import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { soundSystem } from '../systems/soundSystem';

export default function GameOver({ score, distance, onRestart }) {
  const containerRef = useRef(null);
  const scoreRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    // Animate in
    gsap.fromTo(containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5 }
    );

    gsap.fromTo(titleRef.current,
      { scale: 1.5, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.5)', delay: 0.3 }
    );

    gsap.fromTo(scoreRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.6 }
    );

    // Glitch effect on title
    const glitchInterval = setInterval(() => {
      gsap.to(titleRef.current, {
        x: (Math.random() - 0.5) * 10,
        duration: 0.05,
        yoyo: true,
        repeat: 3,
        onComplete: () => gsap.set(titleRef.current, { x: 0 })
      });
    }, 2000);

    return () => clearInterval(glitchInterval);
  }, []);

  const handleRestart = () => {
    soundSystem.play('uiClick');
    gsap.to(containerRef.current, {
      opacity: 0,
      scale: 0.95,
      duration: 0.4,
      ease: 'power2.inOut',
      onComplete: onRestart
    });
  };

  const getGrade = (score) => {
    if (score > 5000) return { grade: 'S+', color: '#ffcc00' };
    if (score > 3000) return { grade: 'S', color: '#ff6600' };
    if (score > 1500) return { grade: 'A', color: '#ff002e' };
    if (score > 800) return { grade: 'B', color: '#cc0022' };
    if (score > 300) return { grade: 'C', color: '#880015' };
    return { grade: 'D', color: '#440008' };
  };

  const { grade, color } = getGrade(score);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex flex-col items-center justify-center z-50"
      style={{
        backgroundImage: 'url(./assets/game_over_background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlays */}
      <div className="absolute inset-0 bg-black/70" />
      <div className="scanlines absolute inset-0" />
      <div className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(139,0,0,0.3) 0%, transparent 70%)'
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 w-full max-w-lg">

        {/* GAME OVER title with glitch */}
        <div ref={titleRef} className="text-center select-none">
          <div
            className="font-orbitron font-black glitch-text"
            data-text="GAME OVER"
            style={{
              fontSize: 'clamp(2.5rem, 8vw, 5rem)',
              color: '#ff002e',
              textShadow: '0 0 20px #ff002e, 0 0 40px rgba(255,0,46,0.5)',
              letterSpacing: '0.15em',
            }}
          >
            GAME OVER
          </div>
          <div
            className="font-audiowide text-sm mt-1"
            style={{ color: 'rgba(255,0,46,0.6)', letterSpacing: '0.5em' }}
          >
            SYSTEM TERMINATED
          </div>
        </div>

        {/* Score panel */}
        <div
          ref={scoreRef}
          className="w-full hud-panel p-6 relative"
          style={{
            clipPath: 'polygon(16px 0%, 100% 0%, calc(100% - 16px) 100%, 0% 100%)',
          }}
        >
          {/* Corner decorations */}
          <div className="absolute top-0 left-4 w-12 h-px" style={{ background: '#ff002e' }} />
          <div className="absolute bottom-0 right-4 w-12 h-px" style={{ background: '#ff002e' }} />

          {/* Grade */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="font-orbitron text-xs mb-1" style={{ color: 'rgba(255,0,46,0.5)', letterSpacing: '0.3em' }}>
                PERFORMANCE
              </div>
              <div
                className="font-orbitron font-black"
                style={{
                  fontSize: '4rem',
                  color,
                  textShadow: `0 0 20px ${color}`,
                  lineHeight: 1,
                }}
              >
                {grade}
              </div>
            </div>

            {/* Stats */}
            <div className="text-right space-y-3">
              <div>
                <div className="font-orbitron text-xs" style={{ color: 'rgba(255,0,46,0.5)', letterSpacing: '0.2em' }}>FINAL SCORE</div>
                <div
                  className="font-orbitron font-bold text-2xl"
                  style={{ color: '#ff002e', textShadow: '0 0 10px #ff002e' }}
                >
                  {score.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="font-orbitron text-xs" style={{ color: 'rgba(255,0,46,0.5)', letterSpacing: '0.2em' }}>DISTANCE</div>
                <div className="font-orbitron font-bold text-xl" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  {distance.toLocaleString()}m
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px mb-4" style={{ background: 'linear-gradient(90deg, transparent, #ff002e, transparent)' }} />

          {/* Performance bars */}
          <div className="space-y-2">
            {[
              { label: 'SPEED MASTERY', value: Math.min(100, (score / 50)) },
              { label: 'SURVIVAL TIME', value: Math.min(100, (distance / 100)) },
              { label: 'REFLEXES', value: Math.min(100, 40 + Math.random() * 50) },
            ].map(({ label, value }) => (
              <div key={label}>
                <div className="flex justify-between font-orbitron text-xs mb-1"
                  style={{ color: 'rgba(255,0,46,0.6)', letterSpacing: '0.15em' }}
                >
                  <span>{label}</span>
                  <span>{Math.floor(value)}%</span>
                </div>
                <div className="w-full h-1.5 bg-black/50 rounded-none" style={{ border: '1px solid rgba(255,0,46,0.2)' }}>
                  <div
                    className="h-full"
                    style={{
                      width: `${value}%`,
                      background: 'linear-gradient(90deg, #8b0000, #ff002e)',
                      boxShadow: '0 0 8px rgba(255,0,46,0.8)',
                      transition: 'width 1s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col items-center gap-3 w-full">
          <button
            className="cyber-btn w-full max-w-xs"
            onClick={handleRestart}
            style={{ letterSpacing: '0.3em' }}
          >
            RESTART DRIVE
          </button>

          <div className="font-orbitron text-xs" style={{ color: 'rgba(255,0,46,0.3)', letterSpacing: '0.2em' }}>
            PRESS R TO RESTART
          </div>
        </div>
      </div>
    </div>
  );
}
