export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function arePositionsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

function isOppositeDirection(current, next) {
  return current.x + next.x === 0 && current.y + next.y === 0;
}

function cloneSegments(segments) {
  return segments.map((segment) => ({ ...segment }));
}

export function getAvailableFoodCells(width, height, snake) {
  const available = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const occupied = snake.some((segment) => segment.x === x && segment.y === y);
      if (!occupied) {
        available.push({ x, y });
      }
    }
  }

  return available;
}

export function placeFood(width, height, snake, rng = Math.random) {
  const available = getAvailableFoodCells(width, height, snake);

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(rng() * available.length);
  return available[index];
}

export function createInitialState(config = {}, rng = Math.random) {
  const width = config.width ?? 16;
  const height = config.height ?? 16;
  const startLength = Math.min(config.startLength ?? 3, width);
  const startX = Math.max(startLength - 1, Math.floor(width / 2));
  const startY = Math.floor(height / 2);
  const snake = Array.from({ length: startLength }, (_, index) => ({
    x: startX - index,
    y: startY,
  }));

  return {
    width,
    height,
    startLength,
    snake,
    direction: DIRECTIONS.right,
    pendingDirection: DIRECTIONS.right,
    food: placeFood(width, height, snake, rng),
    score: 0,
    bestScore: config.bestScore ?? 0,
    gameOver: false,
    paused: false,
    started: false,
    won: false,
  };
}

export function setDirection(state, name) {
  const next = DIRECTIONS[name];

  if (!next || state.gameOver) {
    return state;
  }

  const current = state.pendingDirection ?? state.direction;
  if (isOppositeDirection(current, next)) {
    return state;
  }

  return {
    ...state,
    pendingDirection: next,
    started: true,
  };
}

export function togglePause(state) {
  if (state.gameOver || !state.started) {
    return state;
  }

  return {
    ...state,
    paused: !state.paused,
  };
}

export function restartGame(state, rng = Math.random) {
  return createInitialState(
    {
      width: state.width,
      height: state.height,
      startLength: state.startLength,
      bestScore: state.bestScore,
    },
    rng
  );
}

export function tick(state, rng = Math.random) {
  if (state.gameOver || state.paused || !state.started) {
    return state;
  }

  const direction = state.pendingDirection ?? state.direction;
  const head = state.snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  const outsideBoard =
    nextHead.x < 0 ||
    nextHead.x >= state.width ||
    nextHead.y < 0 ||
    nextHead.y >= state.height;

  if (outsideBoard) {
    return {
      ...state,
      direction,
      gameOver: true,
      paused: false,
    };
  }

  const willEat = state.food && arePositionsEqual(nextHead, state.food);
  const nextSnake = [nextHead, ...cloneSegments(state.snake)];

  if (!willEat) {
    nextSnake.pop();
  }

  const hitSelf = nextSnake.slice(1).some((segment) => arePositionsEqual(segment, nextHead));
  if (hitSelf) {
    return {
      ...state,
      direction,
      gameOver: true,
      paused: false,
    };
  }

  const score = willEat ? state.score + 1 : state.score;
  const bestScore = Math.max(state.bestScore, score);
  const food = willEat ? placeFood(state.width, state.height, nextSnake, rng) : state.food;
  const won = willEat && food === null;

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    food,
    score,
    bestScore,
    gameOver: won,
    paused: false,
    won,
  };
}
