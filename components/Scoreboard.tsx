
import React from 'react';

interface ScoreboardProps {
  playerScore: number;
  aiScore: number;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({ playerScore, aiScore }) => {
  return (
    <div className="flex justify-around w-full max-w-md mx-auto">
      <div className="flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-yellow-500">PLAYER</h2>
        <p className="text-5xl font-extrabold text-white">{playerScore}</p>
      </div>
      <div className="flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-cyan-400">AI</h2>
        <p className="text-5xl font-extrabold text-white">{aiScore}</p>
      </div>
    </div>
  );
};
