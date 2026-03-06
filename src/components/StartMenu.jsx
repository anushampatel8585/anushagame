import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { soundSystem } from '../systems/soundSystem';

export default function StartMenu({ onStart }) {
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const btnRef = useRef(null);
  const overlayRef = useRef(null);
  const menuRef = useRef(null);
  const [musicStarted, setMusicStarted] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    soundSystem.init();

    const tl = gsap.timeline();

    // Initial state
    gsap.set([titleRef.current, subtitleRef.current, btnRef.current], {
      opacity: 0,
      y: 30,
    });
    gsap.set(overlayRef.current, { opacity: 1 });

    tl.to(overlayRef.current, { opacity: 0, duration: 1.5, ease: 'power2.inOut' })
      .to(titleRef.current, {
        opacity: 1, y: 0, duration: 1.2, ease: 'power3.out'
      }, '-=0.5')
      .to(subtitleRef.current, {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
      }, '-=0.6')
      .to(btnRef.current, {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
      }, '-=0.4');

    // Start ambient music
    setTimeout(() => {
      soundSystem.fadeIn('ambience', 2000, 0.35);
      setMusicStarted(true);
    }, 1000);

    return () => {
      tl.kill();
    };
  }, []);

  const handleStart = () => {
    soundSystem.play('uiClick');

    const tl = gsap.timeline({
      onComplete: () => onStart()
    });

    tl.to(menuRef.current, {
      opacity: 0,
      scale: 1.05,
      duration: 0.8,
      ease: 'power2.inOut'
    });
  };

  const toggleMute = () => {
    const isMuted = soundSystem.toggleMute();
    setMuted(isMuted);
  };

  return (
    <div
      ref={menuRef}
      className="absolute inset-0 flex flex-col items-center justify-center z-50"
      style={{
        backgroundImage: 'url(./assets/menu_background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Black fade overlay */}
      <div ref={overlayRef} className="absolute inset-0 bg-black z-20 pointer-events-none" />

      {/* Scanlines */}
      <div className="scanlines absolute inset-0 z-10" />

      {/* Red gradient vignette */}
      <div className="absolute inset-0 z-10"
        style={{
          background: 'radial-gradient(ellipse at center bottom, rgba(139,0,0,0.4) 0%, transparent 70%)'
        }}
      />

      {/* Content */}
      <div className="relative z-30 flex flex-col items-center gap-8 px-4">

        {/* Top decorative line */}
        <div className="flex items-center gap-4 w-full max-w-lg">
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, #ff002e)' }} />
          <span className="font-orbitron text-xs tracking-[0.4em]" style={{ color: '#ff002e', textShadow: '0 0 8px #ff002e' }}>
            SYS://BOOT
          </span>
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, #ff002e, transparent)' }} />
        </div>

        {/* Main title */}
        <div ref={titleRef} className="text-center select-none">
          <div
            className="font-orbitron font-black leading-none tracking-widest glitch-text"
            data-text="CYBER"
            style={{
              fontSize: 'clamp(4rem, 12vw, 9rem)',
              color: '#ff002e',
              textShadow: '0 0 20px #ff002e, 0 0 40px #ff002e, 0 0 80px rgba(255,0,46,0.5)',
              letterSpacing: '0.15em',
            }}
          >
            CYBER
          </div>
          <div
            className="font-orbitron font-black leading-none"
            style={{
              fontSize: 'clamp(3rem, 10vw, 7rem)',
              color: '#ffffff',
              textShadow: '0 0 15px rgba(255,255,255,0.5)',
              letterSpacing: '0.25em',
              marginTop: '-0.1em',
            }}
          >
            DRIVE
          </div>
        </div>

        {/* Subtitle */}
        <div ref={subtitleRef} className="text-center">
          <p
            className="font-audiowide text-sm tracking-[0.5em] uppercase"
            style={{ color: 'rgba(255, 0, 46, 0.8)', textShadow: '0 0 10px rgba(255,0,46,0.5)' }}
          >
            Neon Asphalt Edition
          </p>

          {/* Decorative dots */}
          <div className="flex justify-center gap-2 mt-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: i === 2 ? '#ff002e' : 'rgba(255,0,46,0.3)',
                  boxShadow: i === 2 ? '0 0 8px #ff002e' : 'none'
                }}
              />
            ))}
          </div>
        </div>

        {/* Stats */}
        <div
          ref={subtitleRef}
          className="flex gap-8 font-orbitron text-xs"
          style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '0.2em' }}
        >
          <span>3 LANES</span>
          <span style={{ color: 'rgba(255,0,46,0.5)' }}>◆</span>
          <span>INFINITE</span>
          <span style={{ color: 'rgba(255,0,46,0.5)' }}>◆</span>
          <span>NITRO</span>
        </div>

        {/* Start Button */}
        <button
          ref={btnRef}
          className="cyber-btn mt-4"
          onClick={handleStart}
          style={{ fontSize: '1rem', padding: '18px 64px', letterSpacing: '0.3em' }}
        >
          IGNITE ENGINE
        </button>

        {/* Controls hint */}
        <div
          className="font-orbitron text-xs text-center mt-2 leading-relaxed"
          style={{ color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em' }}
        >
          <div>← → / A D &nbsp;|&nbsp; STEER &nbsp;&nbsp; W / ↑ &nbsp;|&nbsp; ACCELERATE &nbsp;&nbsp; SHIFT &nbsp;|&nbsp; NITRO</div>
        </div>

        {/* Bottom line */}
        <div className="flex items-center gap-4 w-full max-w-lg">
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,0,46,0.5))' }} />
          <span className="font-orbitron text-xs" style={{ color: 'rgba(255,0,46,0.4)', letterSpacing: '0.3em' }}>
            V2077
          </span>
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(255,0,46,0.5), transparent)' }} />
        </div>
      </div>

      {/* Mute button */}
      <button
        onClick={toggleMute}
        className="absolute bottom-6 right-6 z-30 font-orbitron text-xs px-4 py-2"
        style={{
          color: muted ? 'rgba(255,0,46,0.4)' : '#ff002e',
          border: '1px solid rgba(255,0,46,0.3)',
          background: 'rgba(0,0,0,0.5)',
          letterSpacing: '0.2em',
          cursor: 'pointer',
        }}
      >
        {muted ? '🔇 MUTED' : '🔊 SOUND'}
      </button>

      {/* Version */}
      <div
        className="absolute bottom-6 left-6 font-orbitron text-xs z-30"
        style={{ color: 'rgba(255,0,46,0.3)', letterSpacing: '0.2em' }}
      >
        CYBER DRIVE © 2077
      </div>
    </div>
  );
}
