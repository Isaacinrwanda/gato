
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { GameBoard } from './components/GameBoard';
import { Scoreboard } from './components/Scoreboard';
import { GameOverlay } from './components/GameOverlay';
import {
  GRID_SIZE,
  TICK_RATE,
  SNAKE_COLOR,
  AI_SNAKE_COLOR,
  INITIAL_SNAKE_BODY,
  INITIAL_SNAKE_DIRECTION,
  INITIAL_AI_SNAKE_BODY,
  INITIAL_AI_SNAKE_DIRECTION,
} from './constants';
import { GameState, type Snake, type Coordinate, Direction } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const createInitialPlayerSnakeState = (): Snake => ({
  name: 'Player',
  color: SNAKE_COLOR,
  body: INITIAL_SNAKE_BODY,
  direction: INITIAL_SNAKE_DIRECTION,
  score: 0,
});

const createInitialAiSnakeState = (): Snake => ({
  name: 'AI',
  color: AI_SNAKE_COLOR,
  body: INITIAL_AI_SNAKE_BODY,
  direction: INITIAL_AI_SNAKE_DIRECTION,
  score: 0,
});

const directionMap: { [key: string]: Direction } = {
  'UP': Direction.UP,
  'DOWN': Direction.DOWN,
  'LEFT': Direction.LEFT,
  'RIGHT': Direction.RIGHT,
};

const directionToString = (dir: Direction): string => {
    return Direction[dir];
}

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [playerSnake, setPlayerSnake] = useState<Snake>(createInitialPlayerSnakeState);
  const [aiSnake, setAiSnake] = useState<Snake>(createInitialAiSnakeState);
  const [food, setFood] = useState<Coordinate>({ x: 15, y: 12 });

  const aiDirectionRef = useRef<Direction>(INITIAL_AI_SNAKE_DIRECTION);
  const isFetchingMove = useRef(false);

  const generateFood = (bodies: Coordinate[][]): Coordinate => {
    const allSegments = bodies.flat();
    while (true) {
      const newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!allSegments.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        return newFood;
      }
    }
  };

  const resetGame = useCallback(() => {
    const initialPlayerSnake = createInitialPlayerSnakeState();
    const initialAiSnake = createInitialAiSnakeState();
    setPlayerSnake(initialPlayerSnake);
    setAiSnake(initialAiSnake);
    aiDirectionRef.current = initialAiSnake.direction;
    setFood(generateFood([initialPlayerSnake.body, initialAiSnake.body]));
    setGameState(GameState.PLAYING);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    setPlayerSnake(prevSnake => {
      let newDirection = prevSnake.direction;
      switch (e.key) {
        case 'w': case 'ArrowUp':
          if (prevSnake.direction !== Direction.DOWN) newDirection = Direction.UP;
          break;
        case 's': case 'ArrowDown':
          if (prevSnake.direction !== Direction.UP) newDirection = Direction.DOWN;
          break;
        case 'a': case 'ArrowLeft':
          if (prevSnake.direction !== Direction.RIGHT) newDirection = Direction.LEFT;
          break;
        case 'd': case 'ArrowRight':
          if (prevSnake.direction !== Direction.LEFT) newDirection = Direction.RIGHT;
          break;
      }
      return { ...prevSnake, direction: newDirection };
    });
  }, []);

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [gameState, handleKeyDown]);

  const getAIMove = useCallback(async (pSnake: Snake, aSnake: Snake, f: Coordinate) => {
    if (isFetchingMove.current) return;
    isFetchingMove.current = true;

    const systemInstruction = `You are a Snake game AI. The board is ${GRID_SIZE}x${GRID_SIZE} and wraps around. You control the 'AI Snake'. Your goal is to eat the food. Avoid all snake bodies. Respond with only one word: UP, DOWN, LEFT, or RIGHT.`;
    const stringifyBody = (body: Coordinate[]) => body.map(c => `(${c.x},${c.y})`).join(',');
    const prompt = `Game state: Your snake (AI) head is at (${aSnake.body[0].x},${aSnake.body[0].y}) and body is [${stringifyBody(aSnake.body)}]. Player snake is at [${stringifyBody(pSnake.body)}]. Food is at (${f.x},${f.y}). Your current direction is ${directionToString(aSnake.direction)}. What is your next move?`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction,
            thinkingConfig: { thinkingBudget: 0 }
        }
      });
      const move = response.text.trim().toUpperCase();
      if (directionMap[move] !== undefined) {
        const newDirection = directionMap[move];
        const isOpposite = (dir1: Direction, dir2: Direction) => 
            (dir1 === Direction.UP && dir2 === Direction.DOWN) ||
            (dir1 === Direction.DOWN && dir2 === Direction.UP) ||
            (dir1 === Direction.LEFT && dir2 === Direction.RIGHT) ||
            (dir1 === Direction.RIGHT && dir2 === Direction.LEFT);

        if (!isOpposite(newDirection, aSnake.direction)) {
          aiDirectionRef.current = newDirection;
        }
      }
    } catch (error) {
      console.error("Error fetching AI move:", error);
    } finally {
      isFetchingMove.current = false;
    }
  }, []);

  useEffect(() => {
    if (gameState !== GameState.PLAYING) return;
    const interval = setInterval(() => {
      getAIMove(playerSnake, aiSnake, food);
    }, 500);
    return () => clearInterval(interval);
  }, [gameState, playerSnake, aiSnake, food, getAIMove]);

  useEffect(() => {
    if (gameState !== GameState.PLAYING) return;

    const gameInterval = setInterval(() => {
      let newPlayerSnake = { ...playerSnake, body: [...playerSnake.body] };
      let newAiSnake = { ...aiSnake, body: [...aiSnake.body], direction: aiDirectionRef.current };

      const moveSnake = (snake: Snake) => {
        const newBody = [...snake.body];
        let head = { ...newBody[0] };
        switch (snake.direction) {
          case Direction.UP: head.y -= 1; break;
          case Direction.DOWN: head.y += 1; break;
          case Direction.LEFT: head.x -= 1; break;
          case Direction.RIGHT: head.x += 1; break;
        }
        // Wall wrap-around logic
        head.x = (head.x + GRID_SIZE) % GRID_SIZE;
        head.y = (head.y + GRID_SIZE) % GRID_SIZE;
        newBody.unshift(head);
        return { ...snake, body: newBody };
      };

      newPlayerSnake = moveSnake(newPlayerSnake);
      newAiSnake = moveSnake(newAiSnake);

      const playerHead = newPlayerSnake.body[0];
      const aiHead = newAiSnake.body[0];

      // Collision detection
      const playerSelfCollision = newPlayerSnake.body.slice(1).some(s => s.x === playerHead.x && s.y === playerHead.y);
      const aiSelfCollision = newAiSnake.body.slice(1).some(s => s.x === aiHead.x && s.y === aiHead.y);
      const playerHitsAi = newAiSnake.body.some(s => s.x === playerHead.x && s.y === playerHead.y);
      const aiHitsPlayer = newPlayerSnake.body.some(s => s.x === aiHead.x && s.y === aiHead.y);

      if (playerHead.x === aiHead.x && playerHead.y === aiHead.y) {
        setGameState(GameState.DRAW);
        return;
      }
      if (playerSelfCollision || playerHitsAi) {
        setGameState(GameState.LOSE);
        return;
      }
      if (aiSelfCollision || aiHitsPlayer) {
        setGameState(GameState.WIN);
        return;
      }

      // Food eating
      let newFood = food;
      let foodEaten = false;
      if (playerHead.x === food.x && playerHead.y === food.y) {
        newPlayerSnake.score++;
        foodEaten = true;
      } else {
        newPlayerSnake.body.pop();
      }

      if (aiHead.x === food.x && aiHead.y === food.y) {
        newAiSnake.score++;
        foodEaten = true;
      } else {
        newAiSnake.body.pop();
      }

      if (foodEaten) {
        newFood = generateFood([newPlayerSnake.body, newAiSnake.body]);
        setFood(newFood);
      }

      setPlayerSnake(newPlayerSnake);
      setAiSnake(newAiSnake);

    }, TICK_RATE);

    return () => clearInterval(gameInterval);
  }, [gameState, playerSnake, aiSnake, food]);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 font-mono">
      <h1 className="text-5xl font-bold text-white mb-2 tracking-wider">SNAKE VERSUS</h1>
      <div className="mb-6 w-full">
        <Scoreboard playerScore={playerSnake.score} aiScore={aiSnake.score} />
      </div>
      <div className="relative">
        <GameOverlay gameState={gameState} playerScore={playerSnake.score} aiScore={aiSnake.score} onStart={resetGame} onRestart={resetGame} />
        <GameBoard playerSnake={playerSnake} aiSnake={aiSnake} food={food} />
      </div>
      <div className="mt-6 text-center text-gray-500 text-sm">
        <p><span className="font-bold text-yellow-600">Controls:</span> Use WASD or Arrow keys to move.</p>
        <p>First to crash loses. Avoid snakes and eat food to score!</p>
      </div>
    </div>
  );
};

export default App;
