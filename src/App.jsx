import React, { useState, useCallback } from 'react';
import StartMenu from './components/StartMenu.jsx';
import GameCanvas from './components/GameCanvas.jsx';
import GameOver from './components/GameOver.jsx';

const STATES = {
  MENU: 'menu',
  PLAYING: 'playing',
  GAMEOVER: 'gameover',
};

export default function App() {
  const [gameState, setGameState] = useState(STATES.MENU);
  const [finalScore, setFinalScore] = useState(0);
  const [finalDistance, setFinalDistance] = useState(0);

  const handleStart = useCallback(() => {
    setGameState(STATES.PLAYING);
  }, []);

  const handleGameOver = useCallback((score, distance) => {
    setFinalScore(score);
    setFinalDistance(distance);
    setGameState(STATES.GAMEOVER);
  }, []);

  const handleRestart = useCallback(() => {
    setGameState(STATES.PLAYING);
  }, []);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Game canvas always mounted when playing or game over (keep for transition) */}
      {gameState === STATES.PLAYING && (
        <GameCanvas key={Date.now()} onGameOver={handleGameOver} />
      )}

      {/* Start menu */}
      {gameState === STATES.MENU && (
        <StartMenu onStart={handleStart} />
      )}

      {/* Game over screen */}
      {gameState === STATES.GAMEOVER && (
        <GameOver
          score={finalScore}
          distance={finalDistance}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
