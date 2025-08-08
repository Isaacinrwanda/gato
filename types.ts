
export type Coordinate = {
  x: number;
  y: number;
};

export enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT,
}

export type Snake = {
  name: string;
  color: string;
  body: Coordinate[];
  direction: Direction;
  score: number;
};

export enum GameState {
  MENU,
  PLAYING,
  LOSE,
  WIN,
  DRAW,
}
