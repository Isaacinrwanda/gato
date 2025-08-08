
import React from 'react';
import { GRID_SIZE, SNAKE_COLOR, AI_SNAKE_COLOR } from '../constants';
import { type Snake, type Coordinate } from '../types';

interface GameBoardProps {
  playerSnake: Snake;
  aiSnake: Snake;
  food: Coordinate;
}

export const GameBoard: React.FC<GameBoardProps> = ({ playerSnake, aiSnake, food }) => {
  const cells = [];

  const isPlayerSegment = (x: number, y: number) => playerSnake.body.some(s => s.x === x && s.y === y);
  const isPlayerHead = (x: number, y: number) => playerSnake.body[0].x === x && playerSnake.body[0].y === y;
  const isAiSegment = (x: number, y: number) => aiSnake.body.some(s => s.x === x && s.y === y);
  const isAiHead = (x: number, y: number) => aiSnake.body[0].x === x && aiSnake.body[0].y === y;

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      let cellClass = 'bg-gray-800/50';

      const isFood = food.x === x && food.y === y;

      if (isFood) {
        cellClass = 'bg-red-500 shadow-[0_0_10px_theme(colors.red.500)]';
      } else if (isPlayerSegment(x, y)) {
        cellClass = SNAKE_COLOR;
        if (isPlayerHead(x, y)) cellClass += ' shadow-[0_0_10px_theme(colors.yellow.500)]';
      } else if (isAiSegment(x, y)) {
        cellClass = AI_SNAKE_COLOR;
        if (isAiHead(x, y)) cellClass += ' shadow-[0_0_10px_theme(colors.cyan.400)]';
      }

      cells.push(<div key={`${x}-${y}`} className={`aspect-square rounded-sm ${cellClass} transition-colors duration-100`}></div>);
    }
  }

  return (
    <div
      className="grid border-2 border-gray-700 bg-gray-800 shadow-2xl shadow-black/50"
      style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, width: 'clamp(300px, 90vmin, 700px)' }}
    >
      {cells}
    </div>
  );
};
