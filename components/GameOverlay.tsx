
import React from 'react';
import { GameState } from '../types';

interface GameOverlayProps {
  gameState: GameState;
  playerScore: number;
  aiScore: number;
  onStart: () => void;
  onRestart: () => void;
}

const OverlayButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
    <button
        onClick={onClick}
        className="mt-8 px-8 py-3 bg-red-600 text-white font-bold text-xl rounded-md hover:bg-red-500 transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-400/50 shadow-lg"
    >
        {children}
    </button>
);


export const GameOverlay: React.FC<GameOverlayProps> = ({ gameState, playerScore, aiScore, onStart, onRestart }) => {
  if (gameState === GameState.PLAYING) {
    return null;
  }
  
  const FinalScores = () => (
      <p className="text-2xl text-gray-300 mt-4">
          Final Score: Player <span className="font-bold text-yellow-400">{playerScore}</span> - AI <span className="font-bold text-cyan-400">{aiScore}</span>
      </p>
  );

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8 z-10 rounded-md">
      {gameState === GameState.MENU && (
        <>
          <h2 className="text-4xl font-extrabold text-white mb-4">Snake Versus</h2>
          <p className="text-gray-300 max-w-sm">Face off against a Gemini-powered AI. Use WASD or Arrow Keys to move. Don't hit the other snake or yourself!</p>
          <OverlayButton onClick={onStart}>Start Game</OverlayButton>
        </>
      )}
      {gameState === GameState.LOSE && (
        <>
          <h2 className="text-5xl font-extrabold text-red-500 mb-2">YOU LOSE</h2>
          <FinalScores />
          <OverlayButton onClick={onRestart}>Play Again</OverlayButton>
        </>
      )}
      {gameState === GameState.WIN && (
        <>
          <h2 className="text-5xl font-extrabold text-green-500 mb-2">YOU WIN!</h2>
          <FinalScores />
          <OverlayButton onClick={onRestart}>Play Again</OverlayButton>
        </>
      )}
      {gameState === GameState.DRAW && (
        <>
          <h2 className="text-5xl font-extrabold text-gray-400 mb-2">DRAW</h2>
          <FinalScores />
          <OverlayButton onClick={onRestart}>Play Again</OverlayButton>
        </>
      )}
    </div>
  );
};
