
import { type Coordinate, Direction } from './types';

export const GRID_SIZE: number = 25;
export const TICK_RATE: number = 100;

export const SNAKE_COLOR: string = 'bg-yellow-600';
export const INITIAL_SNAKE_BODY: Coordinate[] = [
  { x: 12, y: 20 },
  { x: 11, y: 20 },
  { x: 10, y: 20 },
];
export const INITIAL_SNAKE_DIRECTION: Direction = Direction.RIGHT;

export const AI_SNAKE_COLOR: string = 'bg-cyan-500';
export const INITIAL_AI_SNAKE_BODY: Coordinate[] = [
  { x: 12, y: 4 },
  { x: 11, y: 4 },
  { x: 10, y: 4 },
];
export const INITIAL_AI_SNAKE_DIRECTION: Direction = Direction.RIGHT;
